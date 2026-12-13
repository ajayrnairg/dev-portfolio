export function sanitizeUrl(rawUrl, { allowRelative = false } = {}) {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (allowRelative && trimmed.startsWith("/")) {
    if (trimmed.startsWith("//") || /[\s\u0000-\u001F]/.test(trimmed)) {
      return null;
    }
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

export function isValidHttpOrRelativeUrl(rawUrl, options = { allowRelative: true }) {
  return Boolean(sanitizeUrl(rawUrl, options));
}
