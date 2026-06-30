import { useRef, useState } from "react";
import { useCloudinaryUpload } from "./useCloudinaryUpload";
import { getMediaConfig, validateClientSide } from "./cloudinary";

/**
 * <CloudinaryUpload> — file picker that uploads directly to Cloudinary with a
 * progress bar. Calls onUploaded(asset) for each successful upload.
 *
 * Props:
 *   type: "service_photo" | "service_video" | "document" | "avatar"
 *   multiple: boolean
 *   onUploaded: (asset) => void   // asset = { public_id, secure_url, tempId }
 *   label: string (button label override)
 *   className: string
 */
const CloudinaryUpload = ({ type, multiple = false, onUploaded, label, className = "" }) => {
  const inputRef = useRef(null);
  const [pickError, setPickError] = useState(null);
  const cfg = getMediaConfig(type);
  const { uploads, uploadMany, isBusy } = useCloudinaryUpload(type, {
    multiple,
    onSuccess: onUploaded,
  });

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    setPickError(null);
    if (!files.length) return;

    for (const f of files) {
      const err = validateClientSide(f, type);
      if (err) {
        setPickError(`${f.name}: ${err}`);
        e.target.value = "";
        return;
      }
    }

    await uploadMany(files);
    e.target.value = "";
  };

  return (
    <div className={className}>
      <input
        ref={inputRef}
        type="file"
        accept={cfg.accept}
        multiple={multiple}
        onChange={handleFiles}
        style={{ display: "none" }}
      />
      <button
        type="button"
        className="btn btn-outline-primary"
        disabled={isBusy}
        onClick={() => inputRef.current?.click()}
      >
        {isBusy ? "Upload en cours…" : label || `Choisir ${cfg.label}`}
      </button>

      {pickError && <div className="text-danger mt-2" style={{ fontSize: "0.85rem" }}>{pickError}</div>}

      {Object.entries(uploads).map(([key, u]) => (
        <div key={key} className="mt-2">
          <div className="d-flex align-items-center" style={{ gap: "0.5rem" }}>
            <div className="progress flex-grow-1" style={{ height: "8px" }}>
              <div
                className={`progress-bar ${u.status === "error" ? "bg-danger" : u.status === "done" ? "bg-success" : ""}`}
                style={{ width: `${u.progress}%` }}
              />
            </div>
            <span style={{ fontSize: "0.8rem", minWidth: "3rem", textAlign: "right" }}>
              {u.status === "error" ? "échec" : u.status === "done" ? "ok" : `${u.progress}%`}
            </span>
          </div>
          {u.status === "error" && (
            <div className="text-danger" style={{ fontSize: "0.8rem" }}>{u.error}</div>
          )}
        </div>
      ))}
    </div>
  );
};

export default CloudinaryUpload;
