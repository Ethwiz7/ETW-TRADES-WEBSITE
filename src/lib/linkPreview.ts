/**
 * Reads the title, summary and image of a page on another site, so an
 * external article can be added to the blog by pasting its link. Browsers
 * can't read other sites directly, so this asks Microlink (a free link
 * preview service) for the details. If it can't, the admin fills them in.
 */
export type LinkDetails = { title?: string; excerpt?: string; image?: string; source?: string; publishedAt?: string };

export async function fetchLinkDetails(url: string): Promise<LinkDetails> {
  const response = await fetch(`https://api.microlink.io/?url=${encodeURIComponent(url)}`);
  if (!response.ok) throw new Error("Couldn't read that page. Fill in the details by hand.");
  const json = (await response.json()) as { status?: string; data?: { title?: string; description?: string; image?: { url?: string }; publisher?: string; date?: string } };
  if (json.status !== "success" || !json.data) throw new Error("Couldn't read that page. Fill in the details by hand.");
  const d = json.data;
  return {
    title: d.title?.trim(),
    excerpt: d.description?.trim(),
    image: d.image?.url,
    source: d.publisher?.trim() || hostOf(url),
    publishedAt: d.date ? d.date.slice(0, 10) : undefined,
  };
}

export function hostOf(url: string | undefined) {
  if (!url) return "";
  try {
    return new URL(/^https?:/i.test(url) ? url : `https://${url}`).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}
