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
