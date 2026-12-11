// @ts-nocheck
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Video, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { CSS } from "./helpers";
import * as S from "./scenes";

const FONT = `
@font-face{font-family:Inter;font-weight:400;src:url(${staticFile("fonts/Inter-Regular.otf")})}
@font-face{font-family:Inter;font-weight:500;src:url(${staticFile("fonts/Inter-Medium.otf")})}
@font-face{font-family:Inter;font-weight:600;src:url(${staticFile("fonts/Inter-SemiBold.otf")})}
@font-face{font-family:Inter;font-weight:700;src:url(${staticFile("fonts/Inter-Bold.otf")})}
@font-face{font-family:InterDM;font-weight:500;src:url(${staticFile("fonts/InterDisplay-Medium.otf")})}
.ph{position:absolute;overflow:hidden;color:#fff;font-family:Inter;-webkit-font-smoothing:antialiased}
.ph *{box-sizing:border-box}`;

type Phone = { x: number; y: number; s: number; video?: string; video2?: string; swapAt?: number; white?: boolean; label?: string };
type Cap = [number, string];
export type ClipDef = { scene: string; dur: number; phones: Phone[]; caps: Cap[]; foot: string };

const BG = "#1b1a19";
const ease = Easing.bezier(0.22, 1, 0.36, 1);

/** One caption at a time: the new line rises in, the old one rises out. No list, no numbers. */
const Captions: React.FC<{ caps: Cap[]; t: number; x: number; w: number }> = ({ caps, t, x, w }) => (
  <>
    {caps.map(([at, text], i) => {
      const next = caps[i + 1]?.[0] ?? 1e9;
      const inK = interpolate(t, [at, at + 0.55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
      const outK = interpolate(t, [next - 0.05, next + 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
      if (inK <= 0 || outK >= 1) return null;
      return (
        <div key={i} style={{ position: "absolute", left: x, top: 598, width: w, transform: `translateY(calc(-50% + ${(1 - inK) * 28 - outK * 22}px))`, opacity: inK * (1 - outK),
          font: "500 58px/1.12 InterDM", letterSpacing: "-0.012em", color: "#f1efeb", textWrap: "balance" }}>{text}</div>
      );
    })}
  </>
);

export const WebkaClip: React.FC<{ def: ClipDef }> = ({ def }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const roots = useRef<HTMLDivElement[]>([]);
  const render = useRef<(t: number) => void>();
  // the scene builds its own DOM inside each phone; rebuild it if React ever replaced the phone element
  useLayoutEffect(() => {
    const r0 = roots.current[0];
    if (!render.current || !r0 || !r0.querySelector("[data-wk]")) {
      roots.current.forEach((r) => { if (r) r.innerHTML = ""; });
      render.current = S[def.scene](roots.current);
      roots.current.forEach((r) => { const m = document.createElement("i"); m.dataset.wk = "1"; m.style.display = "none"; r.appendChild(m); });
    }
    render.current(t);
  });
  const capX = 140, capW = def.phones.length > 1 ? 600 : 760;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <style>{FONT + CSS}</style>
      <div style={{ position: "absolute", left: capX, top: 96, display: "flex", alignItems: "center", gap: 18 }}>
        <img src={staticFile("webka/logo.png")} style={{ width: 58, height: 58 }} />
        <span style={{ font: "600 40px Inter", letterSpacing: "-0.02em", color: "#f1efeb" }}>webka</span>
      </div>
      <div style={{ position: "absolute", left: capX, bottom: 92, font: "400 24px/1.4 Inter", color: "#8d8a85", width: 640 }}>{def.foot}</div>
      <Captions caps={def.caps} t={t} x={capX} w={capW} />
      {def.phones.map((p, i) => (
        <React.Fragment key={i}>
          {p.label && <div style={{ position: "absolute", left: p.x, top: p.y - 44, width: 375 * p.s, textAlign: "center", font: "500 22px Inter", letterSpacing: "0.08em", textTransform: "uppercase", color: "#8d8a85" }}>{p.label}</div>}
          <div className={"ph" + (p.white ? " w" : "")}
            style={{ left: p.x, top: p.y, width: 375, height: 812, borderRadius: 46, transform: `scale(${p.s})`, transformOrigin: "0 0", background: p.white ? "#fff" : "#111" }}>
            {p.video && <div style={{ position: "absolute", inset: 0, zIndex: 0 }}><Video src={staticFile("webka/" + p.video)} muted style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /></div>}
            {p.video2 && <div style={{ position: "absolute", inset: 0, zIndex: 0, opacity: t >= (p.swapAt ?? 0) ? 1 : 0 }}><Video src={staticFile("webka/" + p.video2)} muted style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /></div>}
            <div ref={(el) => { if (el) roots.current[i] = el; }} style={{ position: "absolute", inset: 0, zIndex: 1 }} />
          </div>
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};

const one = (video?: string, white?: boolean): Phone[] => [{ x: 1290, y: 68, s: 1.3054, video, white }];
export const WEBKA: Record<string, ClipDef> = {
  WebkaStream: { scene: "sStream", dur: 12, foot: "Group broadcast, viewer’s phone. iOS and Android, 2019", phones: one("hostA.mp4"), caps: [
    [0, "A free group broadcast. The chat runs over the video."],
    [3.85, "The people button opens the participants and the personal broadcast offer."],
    [5.85, "A viewer takes the free spot and turns on the camera."],
    [7.7, "Another viewer joins. Tiles can be moved, so the host stays in view."]] },
  WebkaChat: { scene: "sChat", dur: 13, foot: "Chat, host’s phone. iOS and Android, 2019", phones: one("hostB.mp4"), caps: [
    [0, "The host sees the chat over their own stream."],
    [1.7, "A highlighted message stands out."],
    [2.55, "One tap on the viewer opens everything the host can do."],
    [4.3, "A personal reply, typed without leaving the broadcast."],
    [10.05, "Only that viewer sees it."]] },
  WebkaPersonal: { scene: "sPersonal", dur: 15, foot: "Personal broadcast, both sides. iOS and Android, 2019", phones: [
    { x: 960, y: 118, s: 1.17, video: "hostC.mp4", label: "Viewer" },
    { x: 1460, y: 118, s: 1.17, video: "hostC.mp4", video2: "viewer.mp4", swapAt: 8.3, label: "Host" }], caps: [
    [0, "A viewer wants the host’s full attention."],
    [2.5, "The price per minute is clear before anything is paid."],
    [4.1, "The invite goes out. The viewer can still cancel."],
    [5.0, "The host gets the request over their own stream."],
    [7.7, "Accepted in one tap. Each side sees the other; coins move from the viewer to the host."]] },
  WebkaCoins: { scene: "sCoins", dur: 13, foot: "Wallet, viewer’s phone. iOS and Android, 2019", phones: one(undefined, true), caps: [
    [0, "The balance lives on the profile."],
    [1.45, "Get coins opens the top-up."],
    [2.8, "Packs show the price in dollars."],
    [5.4, "Or any amount: the dollar total updates as you type."],
    [9.1, "Paid, and the balance updates right away."]] },
};
