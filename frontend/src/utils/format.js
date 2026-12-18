/** "Ada Lovelace" -> "AL", "acme" -> "A" */
export function initials(text = '') {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  const letters = words.length === 1 ? words[0][0] : words[0][0] + words[words.length - 1][0];
  return letters.toUpperCase();
}

/**
 * Picks a stable colour for a name, so the same company always gets the same avatar colour.
 * Returns an index into the avatar palette defined in CSS (.avatar-0 … .avatar-5).
 */
export function colorIndex(text = '', paletteSize = 6) {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % paletteSize;
}
