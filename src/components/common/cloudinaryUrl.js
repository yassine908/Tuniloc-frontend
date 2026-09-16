import { fileUrl } from "./http";

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "";

const LEGACY_BASE = `${fileUrl}uploads/services/`;

const SIZE_PRESETS = {
  thumb: { w: 160, h: 120, crop: "fill", gravity: "auto", q: "auto", f: "auto" },
  small: { w: 480, q: "auto", f: "auto" },
  large: { w: 1280, q: "auto", f: "auto" },
  full: { w: 1920, q: "auto", f: "auto" },
};

const buildTransformation = (preset) => {
  const parts = [];
  const cfg = SIZE_PRESETS[preset] || SIZE_PRESETS.large;
  if (cfg.f) parts.push(`f_${cfg.f}`);
  if (cfg.q) parts.push(`q_${cfg.q}`);
  if (cfg.w) parts.push(`w_${cfg.w}`);
  if (cfg.h) parts.push(`h_${cfg.h}`);
  if (cfg.crop) parts.push(`c_${cfg.crop}`);
  if (cfg.gravity) parts.push(`g_${cfg.gravity}`);
  return parts.join(",");
};

const insertTransformation = (url, transformation) => {
  if (!url) return url;
  const marker = "/upload/";
  const idx = url.indexOf(marker);
  if (idx === -1) return url;
  return `${url.slice(0, idx + marker.length)}${transformation}/${url.slice(idx + marker.length)}`;
};

const buildFromPublicId = (publicId, transformation) => {
  if (!CLOUD_NAME || !publicId) return null;
  const resType = "image";
  return `https://res.cloudinary.com/${CLOUD_NAME}/${resType}/upload/${transformation}/${publicId}`;
};

const isLocalStoragePath = (value) =>
  value.startsWith("storage/") || value.startsWith("uploads/");

const localStorageUrl = (value) => {
  const clean = value.startsWith("/") ? value.slice(1) : value;
  return `${fileUrl}${clean}`;
};

/**
 * Resolve an arbitrary string value (legacy filename, full Cloudinary URL,
 * or raw public_id) to a display URL with the requested transformation.
 * @param {string} value
 * @param {string} transformation
 * @returns {string|null}
 */
const resolveStringUrl = (value, transformation) => {
  if (!value) return null;

  // Already a full Cloudinary URL — inject transformation if possible
  if (value.startsWith("https://res.cloudinary.com/") || value.startsWith("http://res.cloudinary.com/")) {
    return transformation ? insertTransformation(value, transformation) : value;
  }

  // Other absolute URL (legacy storage URL, external, etc.) — use as-is
  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  // Laravel storage paths are relative in the API response and must point
  // to the backend host, not to the Vite frontend host.
  if (isLocalStoragePath(value)) {
    return localStorageUrl(value);
  const clean = value.startsWith("/") ? value.slice(1) : value;

  // Local storage paths (e.g. storage/proprieté/...)
  if (clean.startsWith("storage/") || clean.startsWith("proprieté/") || clean.startsWith("propriete/")) {
    return `${fileUrl}${clean}`;
  }

  // Looks like a Cloudinary public_id (contains a folder, no extension, or
  // starts with the configured cloud folder e.g. "tuniloc/services/...")
  if (CLOUD_NAME) {
    const fromPublic = buildFromPublicId(value, transformation);
    if (fromPublic) return fromPublic;
  }

  // Legacy local-storage path (filename or "services/xxx.jpg")
  const legacyPath = clean.startsWith("uploads/") ? clean : `uploads/services/large/${clean}`;
  return `${fileUrl}${legacyPath}`;
};

/**
 * Resolve a service image (or raw image descriptor) to a display URL.
 */
export const serviceImageUrl = (img, size = "large") => {
  if (!img) return null;

  const transformation = buildTransformation(size);

  // 1. Optimised Cloudinary URL from public_id
  if (img.public_id) {
    const fromPublic = buildFromPublicId(img.public_id, transformation);
    if (fromPublic) return fromPublic;
  }

  // 2. Cloudinary secure_url or local storage URL — inject a transformation if possible
  if (img.secure_url) {
    if (img.secure_url.startsWith("http://") || img.secure_url.startsWith("https://")) {
      return transformation ? insertTransformation(img.secure_url, transformation) : img.secure_url;
    }
    return localStorageUrl(img.secure_url);
      return transformation && img.secure_url.includes("/upload/")
        ? insertTransformation(img.secure_url, transformation)
        : img.secure_url;
    }
    const cleanSecure = img.secure_url.startsWith("/") ? img.secure_url.slice(1) : img.secure_url;
    return `${fileUrl}${cleanSecure}`;
  }

  // 3. Legacy local storage
  if (img.name) {
    if (img.name.includes("/")) {
      const cleanName = img.name.startsWith("/") ? img.name.slice(1) : img.name;
      return `${fileUrl}${cleanName}`;
    }
    return `${LEGACY_BASE}${size}/${img.name}`;
  }

  // 4. Raw string (public_id, URL, or legacy path)
  if (typeof img === "string") {
    return resolveStringUrl(img, transformation);
  }

  return null;
};

/**
 * Resolve the cover/main image URL for a service.
 *
 * Priority:
 *   1. `service.image` (legacy column storing a Cloudinary secure_url or a
 *      legacy local-storage path).
 *   2. First entry of `service.images` (gallery of ServiceImage rows with
 *      public_id / secure_url).
 *
 * @param {{image?:string, images?:Array}} service
 * @param {"thumb"|"small"|"large"|"full"} size
 * @returns {string|null}
 */
export const coverImageUrl = (service, size = "small") => {
  if (!service) return null;
  const transformation = buildTransformation(size);

  if (service.image) {
    const url = resolveStringUrl(service.image, transformation);
    if (url) return url;
  }

  const first = service.images?.[0];
  if (first) return serviceImageUrl(first, size);

  return null;
};