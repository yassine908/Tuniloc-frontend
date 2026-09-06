import { apiUrl, authHeaders, httpPost } from "./http";

/**
 * Cloudinary signed direct-upload helpers.
 *
 * Flow:
 *   1. ask Laravel for a signed upload payload (GET /cloudinary/signature/{type})
 *   2. XHR the file straight to Cloudinary with the signature + file
 *   3. POST {public_id, media_type} to /temp-images so Laravel verifies the
 *      asset via the Admin API and persists a TempImage row
 *
 * The file never transits the Laravel server, so large videos won't hit PHP's
 * timeout. Server-side limits (size/format/duration) are enforced by Laravel
 * on step 3 — client-side checks here are only a UX convenience.
 */

const MEDIA_TYPES = {
  service_photo: {
    label: "photo d'annonce",
    accept: "image/jpeg,image/png,image/webp",
    maxSize: 10 * 1024 * 1024,
  },
  service_video: {
    label: "vidéo d'annonce",
    accept: "video/mp4,video/webm,video/quicktime",
    maxSize: 100 * 1024 * 1024,
    maxDuration: 120,
  },
  document: {
    label: "document",
    accept: "application/pdf,image/jpeg,image/png",
    maxSize: 10 * 1024 * 1024,
  },
  avatar: {
    label: "avatar",
    accept: "image/jpeg,image/png,image/webp",
    maxSize: 5 * 1024 * 1024,
  },
};

export const getMediaConfig = (type) => MEDIA_TYPES[type];

export const validateClientSide = (file, type) => {
  const cfg = MEDIA_TYPES[type];
  if (!cfg) return "Type de média inconnu";
  if (file.size > cfg.maxSize) {
    return `Fichier trop volumineux (max ${Math.round(cfg.maxSize / 1024 / 1024)} Mo)`;
  }
  return null;
};

/**
 * Request a signed-upload payload from Laravel.
 * @param {"service_photo"|"service_video"|"document"|"avatar"} type
 */
export const fetchSignature = async (type) => {
  const res = await fetch(`${apiUrl}cloudinary/signature/${type}`, {
    method: "GET",
    headers: authHeaders(),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || "Impossible d'obtenir la signature d'upload");
  }
  const json = await res.json();
  return json.data;
};

/**
 * Upload a single file directly to Cloudinary with a signed payload.
 * Reports progress via the onProgress callback (0-100).
 * Returns the Cloudinary response JSON (includes public_id + secure_url).
 */
export const uploadToCloudinary = (file, signature, onProgress) =>
  new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", signature.api_key);
    formData.append("timestamp", signature.timestamp);
    formData.append("signature", signature.signature);
    if (signature.folder) formData.append("folder", signature.folder);
    if (signature.tags) formData.append("tags", signature.tags);
    if (signature.transformation) formData.append("transformation", signature.transformation);
    if (signature.type && signature.type !== "upload") {
      formData.append("type", signature.type);
    }

    const xhr = new XMLHttpRequest();
    xhr.open("POST", signature.upload_url);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      const body = JSON.parse(xhr.responseText || "{}");
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(body);
      } else {
        reject(new Error(body.error?.message || "Échec de l'upload Cloudinary"));
      }
    };

    xhr.onerror = () => reject(new Error("Erreur réseau lors de l'upload"));
    xhr.send(formData);
  });

/**
 * Register a signed-upload asset with Laravel (verification + TempImage row).
 * Returns the TempImage model.
 */
export const registerTempMedia = async (publicId, mediaType) => {
  const res = await httpPost("temp-images", { public_id: publicId, media_type: mediaType });
  const json = await res.json();
  if (!res.ok || json.status === false) {
    throw new Error(json.message || "Échec de l'enregistrement du média");
  }
  return json.data;
};

/**
 * Full signed-upload pipeline for a single file:
 * signature -> upload to Cloudinary -> register with Laravel.
 * @returns {Promise<{public_id, secure_url, tempId}>}
 */
export const signedUpload = async (file, type, onProgress) => {
  const err = validateClientSide(file, type);
  if (err) throw new Error(err);

  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch(`${apiUrl}uploads/${type}`, {
    method: "POST",
    headers: { Accept: "application/json", ...(authHeaders().Authorization ? { Authorization: authHeaders().Authorization } : {}) },
    body: formData,
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.status === false) {
    throw new Error(body.message || body.errors?.file?.[0] || "Échec de l'upload");
  }
  const uploadId = body.data.id;
  onProgress?.(25);

  let result = body.data;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const statusResponse = await fetch(`${apiUrl}uploads/${uploadId}`, { headers: authHeaders() });
    const statusBody = await statusResponse.json().catch(() => ({}));
    result = statusBody.data || result;
    if (result.scan_status === "rejected") throw new Error(result.error_message || "Fichier rejeté après vérification");
    onProgress?.(Math.min(95, 25 + attempt));
    if (result.scan_status === "clean") break;
  }
  if (result.scan_status !== "clean") throw new Error("La vérification du fichier a expiré");
  onProgress?.(100);

  return {
    public_id: result.public_id,
    secure_url: result.secure_url,
    tempId: result.temp_image_id,
  };
};
