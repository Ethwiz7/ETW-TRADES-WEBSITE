/**
 * Serves Cloudinary images at the size they're shown, in a modern format
 * (WebP/AVIF) and compressed, instead of the full-size original upload.
 * Other URLs are returned unchanged.
 */
export function img(url: string | undefined, width: number): string {
  if (!url) return "";
  const marker = "/image/upload/";
  if (!url.includes("res.cloudinary.com") || !url.includes(marker)) return url;
  const [before, after] = url.split(marker);
  // Leave URLs that already carry a transformation alone.
  if (/^[a-z]{1,3}_[^/]+\//.test(after) && !/^v\d+\//.test(after)) return url;
  return `${before}${marker}f_auto,q_auto,c_limit,w_${Math.round(width)}/${after}`;
}

/**
 * A link that saves the original picture to the visitor's device under a readable name.
 * Browsers ignore the `download` attribute for files on another site (they open them
 * instead), so Cloudinary is asked to send the file as an attachment.
 */
export function downloadUrl(url: string, title = ""): string {
  const marker = "/image/upload/";
  if (!url.includes("res.cloudinary.com") || !url.includes(marker)) return url;
  const slug = title.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  const [before, after] = url.split(marker);
  return `${before}${marker}fl_attachment:${slug || "etw-trades"}/${after}`;
}
