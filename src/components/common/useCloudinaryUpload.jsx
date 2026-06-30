import { useCallback, useRef, useState } from "react";
import { signedUpload } from "./cloudinary";

/**
 * useCloudinaryUpload — manages one or many signed direct uploads to Cloudinary.
 *
 * @param {"service_photo"|"service_video"|"document"|"avatar"} type
 * @param {object} options { multiple?: boolean, onSuccess?: (asset) => void }
 */
export const useCloudinaryUpload = (type, options = {}) => {
  const { multiple = false, onSuccess } = options;
  const [uploads, setUploads] = useState({}); // key -> { progress, status, error, asset }
  const keyCounter = useRef(0);

  const upload = useCallback(
    async (file) => {
      const key = `upl_${++keyCounter.current}`;
      setUploads((u) => ({ ...u, [key]: { progress: 0, status: "uploading" } }));
      try {
        const asset = await signedUpload(file, type, (p) => {
          setUploads((u) => ({ ...u, [key]: { progress: p, status: "uploading" } }));
        });
        setUploads((u) => ({ ...u, [key]: { progress: 100, status: "done", asset } }));
        onSuccess?.(asset);
        return { key, asset };
      } catch (e) {
        setUploads((u) => ({ ...u, [key]: { progress: 0, status: "error", error: e.message } }));
        return { key, error: e.message };
      }
    },
    [type, onSuccess],
  );

  const uploadMany = useCallback(
    async (files) => {
      if (!multiple) return [await upload(files[0])];
      return Promise.all(files.map((f) => upload(f)));
    },
    [upload, multiple],
  );

  const clear = useCallback((key) => {
    setUploads((u) => {
      const next = { ...u };
      if (key) delete next[key];
      else return {};
      return next;
    });
  }, []);

  const isBusy = Object.values(uploads).some((u) => u.status === "uploading");

  return { uploads, upload, uploadMany, clear, isBusy };
};
