import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const out = process.argv[2];
const jobs = process.argv.slice(3).map((x) => x.split(":"));
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browserExecutable = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome";
for (const [id, fr] of jobs) {
  const composition = await selectComposition({ serveUrl, id, browserExecutable });
  await renderStill({ composition, serveUrl, output: `${out}/${id}_${fr}.png`, frame: Number(fr), browserExecutable, scale: 0.5 });
  console.log("ok", id, fr);
}
