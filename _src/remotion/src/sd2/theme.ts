import { staticFile } from "remotion";

/** StreamDesk, redrawn for the portfolio: light lilac fintech, one violet accent */
export const T = {
  page: "#f5f4ff",
  surface: "#ffffff",
  ink: "#16142e",
  ink2: "#3b3858",
  mute: "#76728f",
  faint: "#a9a6c0",
  line: "#ecebf5",
  violet: "#6b4eff",
  violetDeep: "#4a2fe0",
  violetSoft: "#efebff",
  green: "#12b76a",
  greenSoft: "#e5f8ee",
  red: "#f04438",
  redSoft: "#fdecea",
  amber: "#f79009",
  amberSoft: "#fff4e0",
  btc: "#f7931a",
  eth: "#627eea",
  usdt: "#26a17b",
};

const f = (file: string) => `url(${staticFile(`sd/fonts/${file}`)}) format("woff2")`;
export const fontCss2 = [400, 500, 600, 700, 800]
  .map((w) => `@font-face{font-family:Manrope;font-weight:${w};src:${f(`manrope-latin-${w}-normal.woff2`)}}`)
  .join("\n");
export const F = "Manrope, sans-serif";
