import DOMPurify from "dompurify";
import { img } from "./image";

/** Sanitises admin-written HTML and makes outside links open safely in a new tab. */
export function safeHtml(html: string | undefined): string {
  if (!html) return "";
  // Links typed without a scheme ("example.com") would otherwise be dropped
  // by the sanitiser, so give them https:// first.
  const raw = new DOMParser().parseFromString(html, "text/html");
  raw.querySelectorAll("a[href]").forEach((a) => {
    const href = a.getAttribute("href")!.trim();
    if (href && !/^([a-z][a-z0-9+.-]*:|\/|#)/i.test(href)) a.setAttribute("href", `https://${href}`);
  });
  // Pasted text often carries its own fonts, colours and sizes; the site's styles should win.
  const clean = DOMPurify.sanitize(raw.body.innerHTML, { ADD_ATTR: ["target"], ADD_TAGS: ["iframe"], FORBID_TAGS: ["font", "style"], FORBID_ATTR: ["style", "class", "face", "color", "size", "align", "width", "height", "bgcolor"], ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|tel:|\/|#)/i });
  const doc = new DOMParser().parseFromString(clean, "text/html");
  doc.querySelectorAll("a[href]").forEach((a) => {
    if (/^https?:/i.test(a.getAttribute("href")!)) {
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener noreferrer");
    }
  });
  doc.querySelectorAll("img").forEach((image) => {
    image.setAttribute("src", img(image.getAttribute("src") ?? "", 1400));
    image.setAttribute("loading", "lazy");
    image.setAttribute("decoding", "async");
    if (!image.hasAttribute("alt")) image.setAttribute("alt", "");
  });
  doc.querySelectorAll("iframe").forEach((f) => {
    if (!/^https:\/\/(www\.)?(youtube(-nocookie)?\.com|player\.vimeo\.com)\//.test(f.getAttribute("src") ?? "")) f.remove();
  });
  // Clips kept on this site or on Cloudinary. They never start by themselves.
  doc.querySelectorAll("video").forEach((v) => {
    if (!/^(\/(?!\/)|https:\/\/res\.cloudinary\.com\/)/.test(v.getAttribute("src") ?? "")) return v.remove();
    v.removeAttribute("autoplay");
    v.removeAttribute("loop");
    v.setAttribute("controls", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("preload", v.hasAttribute("poster") ? "none" : "metadata");
  });
  return doc.body.innerHTML;
}

export function plainText(html: string | undefined) {
  if (!html) return "";
  return new DOMParser().parseFromString(html, "text/html").body.textContent?.replace(/\s+/g, " ").trim() ?? "";
}

/** Reading time at ~220 words a minute, never less than 1. */
export function readingMinutes(html: string | undefined) {
  const words = plainText(html).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function formatDate(value: string | undefined) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value; // older posts stored a ready-made label
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function slugify(text: string) {
  return text.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").slice(0, 80);
}

/** The 11-character video id in any YouTube URL, or null. */
export function youtubeId(url: string | undefined) {
  return url?.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/)?.[1] ?? null;
}

/** Turns any YouTube URL into an embeddable one, or returns null. */
export function youtubeEmbed(url: string | undefined) {
  const id = youtubeId(url);
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}

export function externalHref(url: string | undefined) {
  if (!url) return "";
  const u = url.trim();
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(u)) return u;
  return `https://${u}`;
}

export function isExternal(url: string) {
  return /^(https?:)?\/\//i.test(url) || /^(mailto|tel):/i.test(url);
}

export function downloadCsv(filename: string, rows: Record<string, unknown>[]) {
  const headers = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
  const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.join(","), ...rows.map((r) => headers.map((h) => cell(r[h])).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}
