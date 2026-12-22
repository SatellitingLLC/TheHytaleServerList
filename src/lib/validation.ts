const CONTROL_CHAR_RE = /[\u0000-\u001F\u007F]/;

export function isHttpUrl(value: string) {
  if (!value || CONTROL_CHAR_RE.test(value) || value.includes("\\")) return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function isSafeImageRef(value: string) {
  if (!value || CONTROL_CHAR_RE.test(value) || value.includes("\\")) return false;
  if (value.startsWith("/")) return !value.startsWith("//");
  return isHttpUrl(value);
}

export function escapeLikePattern(value: string) {
  return value.replace(/[\\%_]/g, "\\$&");
}
