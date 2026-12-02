import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

/** Dark surfaces of the app (app bar, sidebar, cards): near-black instead of the old navy */
export const INK_BAR = "linear-gradient(180deg, #111218 0%, #1b1d25 100%)";
export const INK_CARD = "radial-gradient(90% 120% at 0% 0%, rgba(255,255,255,.2) 0%, rgba(255,255,255,0) 55%), linear-gradient(150deg, #4a9af5 0%, #2680eb 48%, #1a5fc2 100%)";

/** The StreamDesk dotted sphere, turned into a slowly rotating 3D dot globe */
const PTS = (() => {
  const n = 340;
  const out: [number, number, number][] = [];
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const a = g * i;
    out.push([Math.cos(a) * r, y, Math.sin(a) * r]);
  }
  return out;
})();
export const Orb: React.FC<{ size: number; t: number; opacity?: number; speed?: number }> = ({ size, t, opacity = 1, speed = 0.12 }) => {
  const a = t * speed;
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const tx = -0.38;
  const cx = Math.cos(tx);
  const sx = Math.sin(tx);
  const R = size / 2 - 6;
  const dots = PTS.map(([x, y, z]) => {
    const x1 = x * ca + z * sa;
    const z1 = -x * sa + z * ca;
    const y2 = y * cx - z1 * sx;
    const z2 = y * sx + z1 * cx;
    return { x: size / 2 + x1 * R, y: size / 2 + y2 * R, z: z2 };
  }).sort((p, q) => p.z - q.z);
  return (
    <svg width={size} height={size} style={{ opacity, overflow: "visible" }}>
      {dots.map((d, i) => {
        const front = (d.z + 1) / 2;
        const col = front > 0.62 ? "#ffffff" : "#5b8def";
        return <circle key={i} cx={d.x} cy={d.y} r={(1.1 + 3.2 * front) * (size / 900)} fill={col} opacity={0.12 + 0.88 * front * front} />;
      })}
    </svg>
  );
};

/** Static film grain: breaks up banding in dark gradients once the video is compressed */
const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.4 -0.2"/></filter><rect width="240" height="240" filter="url(#n)"/></svg>')}")`;

/** Premium black backdrop: almost flat black, a barely-there lift at the top, the rotating sphere off to the side */
export const Backdrop: React.FC<{ orb?: { x: number; y: number; s: number } }> = ({ orb }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = f / fps;
  const o = orb ?? { x: width * 0.84, y: height * 0.2, s: height * 1.05 };
  return (
    <>
      <AbsoluteFill style={{ background: "#050506" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 35% 10%, rgba(255,255,255,.045) 0%, rgba(255,255,255,0) 70%)" }} />
      <div style={{ position: "absolute", left: o.x - o.s / 2, top: o.y - o.s / 2, maskImage: "radial-gradient(circle at 50% 50%, #000 35%, transparent 72%)" }}>
        <Orb size={o.s} t={t} opacity={0.26} />
      </div>
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundSize: "240px 240px", opacity: 0.05, mixBlendMode: "screen" }} />
    </>
  );
};
