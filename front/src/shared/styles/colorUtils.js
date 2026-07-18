export function withAlpha(color, alpha) {
  if (!color) {
    return `rgba(0, 0, 0, ${alpha})`;
  }

  if (color.startsWith("rgba")) {
    return color.replace(
      /rgba\(([^,]+),([^,]+),([^,]+),[^)]+\)/,
      (_match, r, g, b) =>
        `rgba(${r.trim()}, ${g.trim()}, ${b.trim()}, ${alpha})`
    );
  }

  if (color.startsWith("rgb")) {
    return color.replace(
      /rgb\(([^,]+),([^,]+),([^\)]+)\)/,
      (_match, r, g, b) =>
        `rgba(${r.trim()}, ${g.trim()}, ${b.trim()}, ${alpha})`
    );
  }

  let hex = color.replace("#", "");
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((char) => `${char}${char}`)
      .join("");
  }

  if (hex.length === 8) {
    hex = hex.substring(0, 6);
  }

  const bigint = parseInt(hex, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default {
  withAlpha,
};
