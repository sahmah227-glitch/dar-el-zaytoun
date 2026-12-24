/** Restaurant colours become CSS variables (RGB channels) so Tailwind can use them with opacity */
const DEFAULTS = {
  bg: "12 11 10",
  surface: "20 19 18",
  panel: "10 9 8",
  text: "243 239 231",
  accent: "242 84 45",
  accentSoft: "240 154 114",
};

function channels(hex, fallback) {
  const match = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
  if (!match) return fallback;
  const value = parseInt(match[1], 16);
  return `${(value >> 16) & 255} ${(value >> 8) & 255} ${value & 255}`;
}

function darken(triplet, factor) {
  const [r, g, b] = triplet.split(" ").map(Number);
  const scale = (channel) => Math.max(0, Math.min(255, Math.round(channel * factor)));
  return `${scale(r)} ${scale(g)} ${scale(b)}`;
}

export function themeStyle(theme = {}) {
  const surface = channels(theme.surface, DEFAULTS.surface);
  return {
    "--c-bg": channels(theme.background, DEFAULTS.bg),
    "--c-surface": surface,
    "--c-panel": darken(surface, 0.62),
    "--c-text": channels(theme.text, DEFAULTS.text),
    "--c-accent": channels(theme.accent, DEFAULTS.accent),
    "--c-accent-soft": channels(theme.accentSoft, DEFAULTS.accentSoft),
  };
}
