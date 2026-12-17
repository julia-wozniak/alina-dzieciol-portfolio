/** The video id of a YouTube watch, short or embed link; null for channels and every other address. */
export function youTubeId(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const h = u.hostname.replace(/^www\./, "");
    let id: string | null | undefined = null;
    if (h === "youtu.be") id = u.pathname.slice(1);
    else if (h.endsWith("youtube.com") || h.endsWith("youtube-nocookie.com")) {
      if (u.pathname.startsWith("/@") || u.pathname.startsWith("/channel")) return null;
      id = u.searchParams.get("v") ?? u.pathname.split("/").filter(Boolean).pop();
    }
    return id && /^[\w-]{6,20}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

/** Converts a public YouTube / Vimeo / SoundCloud / Spotify / Bandcamp URL into an embeddable iframe src. */
export function toEmbed(url: string | null | undefined): { src: string; kind: "video" | "audio" } | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const h = u.hostname.replace(/^www\./, "");
    if (h === "youtu.be" || h.endsWith("youtube.com")) {
      const id = youTubeId(url);
      return id ? { src: `https://www.youtube-nocookie.com/embed/${id}`, kind: "video" } : null;
    }
    if (h.endsWith("vimeo.com")) {
      const id = u.pathname.split("/").filter(Boolean).pop();
      return { src: `https://player.vimeo.com/video/${id}`, kind: "video" };
    }
    if (h.endsWith("soundcloud.com"))
      return { src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%23653d4a&visual=false&show_user=true`, kind: "audio" };
    if (h === "open.spotify.com") return { src: `https://open.spotify.com/embed${u.pathname}`, kind: "audio" };
    if (h.endsWith("bandcamp.com") && u.pathname.includes("EmbeddedPlayer")) return { src: url, kind: "audio" };
    return null;
  } catch {
    return null;
  }
}
