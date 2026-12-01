import { staticFile } from "remotion";

/** StreamDesk palette, taken from the original 2018 mobile web mockups */
export const S = {
  navy: "#102257",
  navyDeep: "#0b1940",
  lav: "#929dc6",
  lavSoft: "#a7b0d3",
  lavLine: "#c2c9e6",
  tint: "#e9ecf8",
  bg: "#fafafd",
  white: "#ffffff",
  ink: "#24263f",
  head: "#3a3c63",
  mute: "#7d82a3",
  muteOnLav: "#545a86",
  line: "#e6e8f2",
  blue: "#2680eb",
  blueDark: "#1f6fd0",
  green: "#16a865",
  greenSoft: "#e3f5ec",
  btc: "#f7a21b",
  eth: "#3a72c8",
  stm: "#6b4fd6",
  gold: "#f7c81e",
  gem: "#4a86e8",
};

const f = (file: string) => `url(${staticFile(`sd/fonts/${file}`)}) format("woff2")`;
export const sdFontCss = `
@font-face{font-family:Montserrat;font-weight:300;src:${f("montserrat-latin-300-normal.woff2")}}
@font-face{font-family:Montserrat;font-weight:400;src:${f("montserrat-latin-400-normal.woff2")}}
@font-face{font-family:Montserrat;font-weight:500;src:${f("montserrat-latin-500-normal.woff2")}}
@font-face{font-family:Montserrat;font-weight:600;src:${f("montserrat-latin-600-normal.woff2")}}
@font-face{font-family:Roboto;font-weight:400;src:${f("roboto-latin-400-normal.woff2")}}
@font-face{font-family:Roboto;font-weight:500;src:${f("roboto-latin-500-normal.woff2")}}
@font-face{font-family:Roboto;font-weight:700;src:${f("roboto-latin-700-normal.woff2")}}
`;

export const MONT = "Montserrat, sans-serif";
export const ROB = "Roboto, sans-serif";
