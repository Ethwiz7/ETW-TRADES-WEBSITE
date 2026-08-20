/**
 * Cloudinary unsigned-upload configuration for education/blog imagery.
 *
 * Replace the placeholders with a Cloudinary cloud name and unsigned upload
 * preset. The upload preset should be restricted to images and your chosen
 * folder (for example: etw-trades/education).
 */
export const cloudinaryConfig = {
  cloudName: "yy4rtegv",
  uploadPreset: "ETW TRADES",
  folder: "etw-trades/education",
};

export function isCloudinaryConfigured() {
  return !Object.values(cloudinaryConfig).some((value) =>
    value.includes("PASTE_"),
  );
}

export async function uploadEducationImage(file: File): Promise<string> {
  if (!isCloudinaryConfigured()) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Could not read this image."));
      reader.readAsDataURL(file);
    });
  }

  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", cloudinaryConfig.uploadPreset);
  body.append("folder", cloudinaryConfig.folder);
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/image/upload`,
    { method: "POST", body },
  );
  if (!response.ok) {
    throw new Error("Cloudinary could not upload this image.");
  }
  const data = (await response.json()) as { secure_url?: string };
  if (!data.secure_url) {
    throw new Error("Cloudinary returned no image URL.");
  }
  return data.secure_url;
}