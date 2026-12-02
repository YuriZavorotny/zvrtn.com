import { staticFile } from "remotion";

/** StreamDesk, redrawn for the portfolio: light lilac fintech, one violet accent */
export const T = {
  page: "#f3f4fa",
  surface: "#ffffff",
  ink: "#1d2348",
  ink2: "#3d4370",
  mute: "#7d82a3",
  faint: "#aab0cc",
  line: "#e6e8f2",
  violet: "#2680eb",
  violetDeep: "#1a5fc2",
  violetSoft: "#e7f0fd",
  navy: "#102257",
  navy2: "#1a2f6e",
  lav: "#929dc6",
  lavSoft: "#e9ecf8",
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
export const fontCss2 =
  [300, 400, 500, 600].map((w) => `@font-face{font-family:Montserrat;font-weight:${w};src:${f(`montserrat-latin-${w}-normal.woff2`)}}`).join("\n") +
  "\n" +
  [400, 500, 700].map((w) => `@font-face{font-family:Roboto;font-weight:${w};src:${f(`roboto-latin-${w}-normal.woff2`)}}`).join("\n");
/** body: Roboto, as in the original mockups; headings and amounts: Montserrat */
export const F = "Roboto, sans-serif";
export const MF = "Montserrat, sans-serif";
