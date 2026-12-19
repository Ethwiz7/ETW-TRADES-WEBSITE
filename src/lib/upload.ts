import { getStorageInstance } from "./firebase";

const cloudinary = {
  cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME ?? "",
  uploadPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET ?? "",
  folder: import.meta.env.VITE_CLOUDINARY_FOLDER ?? "etw-trades",
};

export const MAX_IMAGE_MB = 8;
export const MAX_FILE_MB = 30;

/** Uploads an image to Cloudinary and returns its public URL. */
export async function uploadImage(file: File, folder = "content"): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file (PNG, JPG, WEBP or GIF).");
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) throw new Error(`That image is over ${MAX_IMAGE_MB} MB. Use a smaller one.`);
  if (!cloudinary.cloudName || !cloudinary.uploadPreset) throw new Error("Image uploads aren't set up. Add the VITE_CLOUDINARY_* values to .env.");
  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", cloudinary.uploadPreset);
  body.append("folder", `${cloudinary.folder}/${folder}`);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudinary.cloudName}/image/upload`, { method: "POST", body });
  if (!response.ok) throw new Error("The image upload failed. Check your connection and try again.");
  const data = (await response.json()) as { secure_url?: string };
  if (!data.secure_url) throw new Error("The image host returned no link. Try again.");
  return data.secure_url;
}

/** Uploads a document (PDF etc.) to Firebase Storage and returns its download URL. */
export async function uploadFile(file: File, folder: string, onProgress?: (percent: number) => void): Promise<{ url: string; path: string }> {
  if (file.size > MAX_FILE_MB * 1024 * 1024) throw new Error(`That file is over ${MAX_FILE_MB} MB.`);
  const storage = await getStorageInstance();
  const { ref, uploadBytesResumable, getDownloadURL } = await import("firebase/storage");
  const safeName = file.name.replace(/[^\w.-]+/g, "-");
  const path = `${folder}/${Date.now()}-${safeName}`;
  const task = uploadBytesResumable(ref(storage, path), file, { contentType: file.type || "application/octet-stream" });
  await new Promise<void>((resolve, reject) => {
    task.on("state_changed", (s) => onProgress?.(Math.round((s.bytesTransferred / s.totalBytes) * 100)), reject, () => resolve());
  });
  return { url: await getDownloadURL(task.snapshot.ref), path };
}

export function formatBytes(n?: number) {
  if (!n) return "";
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
