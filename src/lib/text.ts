/**
 * Normalises user-entered text before validation and storage. Text is always
 * rendered as plain React text (never HTML); this removes invisible control
 * and bidi-override characters that could be used to spoof content.
 */
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g;

export function cleanLine(value: string): string {
  return value.normalize("NFC").replace(CONTROL_CHARS, "").replace(/\s+/g, " ").trim();
}

export function cleanMultiline(value: string): string {
  return value
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(CONTROL_CHARS, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Length in user-perceived characters (code points), matching Postgres char_length. */
export function charLength(value: string): number {
  return [...value].length;
}
