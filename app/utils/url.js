// Return parsed URL only for cross-origin http(s) links. Null otherwise.
export function externalUrl(href, base) {
  if (!href) return null;

  try {
    const url = new URL(href, base);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.origin === new URL(base).origin ? null : url;
  } catch {
    return null;
  }
}
