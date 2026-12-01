import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { S, sdFontCss } from "./theme";
import { LogoMark } from "./ui";
import { ConfirmOrder, CryptoSent, DealStatus, Notifications, Payments, Referral } from "./screens";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const SD_FPS = 30;

/** Screen width in CSS px; the phone is the screen itself, rounded, no bezel */
const SW = 375;

/** Tap feedback: a soft ring that grows and fades. q goes 0..1 over the tap */
const Tap: React.FC<{ x: number; y: number; q: number }> = ({ x, y, q }) => {
  if (q < 0 || q > 1) return null;
  const r = 10 + q * 26;
  return (
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r,
        width: 2 * r,
        height: 2 * r,
        borderRadius: "50%",
        background: `rgba(16,34,87,${0.22 * (1 - q)})`,
        border: `2px solid rgba(255,255,255,${0.7 * (1 - q)})`,
        zIndex: 50,
      }}
    />
  );
};

export const Phone: React.FC<{ w: number; h: number; scroll?: number; children: React.ReactNode; taps?: { x: number; y: number; q: number }[]; shadow?: boolean }> = ({ w, h, scroll = 0, children, taps = [], shadow = true }) => {
  const k = w / SW;
  return (
    <div style={{ width: w, height: h, borderRadius: 34 * k, overflow: "hidden", position: "relative", background: "#fff", boxShadow: shadow ? "0 40px 100px rgba(3,8,30,.55), 0 0 0 1px rgba(255,255,255,.08)" : "none" }}>
      <div style={{ width: SW, transformOrigin: "0 0", scale: `${k}`, position: "absolute", left: 0, top: 0 }}>
        <div style={{ height: h / k, overflow: "hidden", position: "relative" }}>
          <div style={{ translate: `0 ${-scroll}px`, minHeight: h / k }}>{children}</div>
          {taps.map((t, i) => (
            <Tap key={i} x={t.x} y={t.y - scroll} q={t.q} />
          ))}
        </div>
      </div>
    </div>
  );
};

/** Brand backdrop: deep navy with the dotted logo sphere, slowly turning; periodic, so loops are seamless */
const Backdrop: React.FC<{ period: number; cx: number; cy: number; size: number }> = ({ period, cx, cy, size }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = ((f / fps) / period) * Math.PI * 2 * (1 / 3);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, #1a3178 0%, ${S.navy} 45%, ${S.navyDeep} 100%)` }}>
      <div style={{ position: "absolute", left: cx - size / 2, top: cy - size / 2, opacity: 0.16 }}>
        <LogoMark size={size} spin={a} color="#6f95ff" />
      </div>
    </AbsoluteFill>
  );
};

/* ---------- timelines (seconds). Every clip ends on its first frame, so loops are seamless ---------- */
const DEAL = { tapCreate: 1.3, status: 1.7, s1: 3.0, s2: 4.5, s3: 6.0, scrollA: 6.5, scrollB: 7.6, sent: 8.4, tapHome: 10.6, back: 11.0, end: 11.6 };
const tq = (t: number, at: number) => (t - at) / 0.45;

/** Deal flow on a phone: what the phone shows at time t */
const DealScreen: React.FC<{ t: number }> = ({ t }) => {
  if (t < DEAL.status || t >= DEAL.back) return <ConfirmOrder press={t > DEAL.tapCreate - 0.05 && t < DEAL.status ? 1 : 0} />;
  if (t < DEAL.sent) {
    const stage = t < DEAL.s1 ? 0 : t < DEAL.s2 ? 1 : t < DEAL.s3 ? 2 : 3;
    return <DealStatus stage={stage} />;
  }
  const pop = interpolate(t, [DEAL.sent, DEAL.sent + 0.5], [0, 1], { ...clamp, easing: Easing.bezier(0.34, 1.56, 0.64, 1) });
  return <CryptoSent pop={pop} press={t > DEAL.tapHome - 0.05 && t < DEAL.back ? 1 : 0} />;
};
const dealScroll = (t: number) => (t >= DEAL.status && t < DEAL.sent ? interpolate(t, [DEAL.scrollA, DEAL.scrollB], [0, 300], { ...clamp, easing: inOut }) : 0);
const dealTaps = (t: number) => [
  { x: 188, y: 374, q: tq(t, DEAL.tapCreate) },
  { x: 188, y: 331, q: tq(t, DEAL.tapHome) },
];

const REF = { tapHelen: 1.8, open: 2.2, sA: 3.2, sB: 4.6, sC: 6.0, sD: 7.0, tapBack: 7.6, close: 8.0, end: 9.6 };
const RefScreen: React.FC<{ t: number }> = ({ t }) => {
  const open = t >= REF.open && t < REF.close;
  const hl = !open ? interpolate(t, [REF.tapHelen - 0.1, REF.tapHelen + 0.1, REF.open], [0, 1, 1], clamp) * (t < REF.open ? 1 : 0) : 0;
  return <Referral level2={open} hl={hl} pressBack={t > REF.tapBack - 0.05 && t < REF.close ? 1 : 0} />;
};
const refScroll = (t: number) => (t >= REF.open && t < REF.close ? interpolate(t, [REF.sA, REF.sB], [0, 360], { ...clamp, easing: inOut }) - interpolate(t, [REF.sC, REF.sD], [0, 360], { ...clamp, easing: inOut }) : 0);
const refTaps = (t: number) => [
  { x: 120, y: 464, q: tq(t, REF.tapHelen) },
  { x: 69, y: 305, q: tq(t, REF.tapBack) },
];

const ACC = { fresh: 0.9, tapPay: 3.0, pay: 3.35, tapVerify: 5.0, verified: 5.4, tapNotif: 7.8, notif: 8.15, end: 9.4 };
const AccScreen: React.FC<{ t: number }> = ({ t }) => {
  if (t >= ACC.pay && t < ACC.notif) return <Payments filled verified={t >= ACC.verified} hlVerify={t > ACC.tapVerify - 0.1 && t < ACC.verified ? 1 : 0} />;
  const fresh = t < ACC.pay ? interpolate(t, [ACC.fresh, ACC.fresh + 0.5], [0, 1], clamp) : 0;
  return <Notifications fresh={fresh} />;
};
const accTaps = (t: number) => [
  { x: 307, y: 126, q: tq(t, ACC.tapPay) },
  { x: 120, y: 591, q: tq(t, ACC.tapVerify) },
  { x: 194, y: 126, q: tq(t, ACC.tapNotif) },
];

/* ---------- chapter clips: one phone on the brand backdrop, 2000×1196 like the other case videos ---------- */
const PW = 500;
const PH = 1084;
const Chapter: React.FC<{ period: number; children: (t: number) => { screen: React.ReactNode; scroll: number; taps: { x: number; y: number; q: number }[] } }> = ({ period, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const r = children(t);
  return (
    <AbsoluteFill>
      <style>{sdFontCss}</style>
      <Backdrop period={period} cx={1000} cy={598} size={1500} />
      <div style={{ position: "absolute", left: 1000 - PW / 2, top: 56 }}>
        <Phone w={PW} h={PH} scroll={r.scroll} taps={r.taps}>
          {r.screen}
        </Phone>
      </div>
    </AbsoluteFill>
  );
};
export const SdDeal: React.FC = () => <Chapter period={DEAL.end}>{(t) => ({ screen: <DealScreen t={t} />, scroll: dealScroll(t), taps: dealTaps(t) })}</Chapter>;
export const SdReferral: React.FC = () => <Chapter period={REF.end}>{(t) => ({ screen: <RefScreen t={t} />, scroll: refScroll(t), taps: refTaps(t) })}</Chapter>;
export const SdAccount: React.FC = () => <Chapter period={ACC.end}>{(t) => ({ screen: <AccScreen t={t} />, scroll: 0, taps: accTaps(t) })}</Chapter>;
export const DURS = { deal: DEAL.end, ref: REF.end, acc: ACC.end };

/* ---------- cover for the home page and the case header: three phones, the middle one runs the deal ---------- */
export const SdCover: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const P = DEAL.end;
  const side = (ph: number) => 220 + 220 * (0.5 - 0.5 * Math.cos(((t / P) * 2 + ph) * Math.PI * 2 / 2));
  const cw = 330;
  const ch = 716;
  const sw = 290;
  const sh = 630;
  return (
    <AbsoluteFill>
      <style>{sdFontCss}</style>
      <Backdrop period={P} cx={720} cy={470} size={1250} />
      <div style={{ position: "absolute", left: 720 - cw / 2 - sw - 70, top: 170, opacity: 0.92 }}>
        <Phone w={sw} h={sh} scroll={side(0)}>
          <Referral level2={false} />
        </Phone>
      </div>
      <div style={{ position: "absolute", left: 720 + cw / 2 + 70, top: 170, opacity: 0.92 }}>
        <Phone w={sw} h={sh} scroll={0}>
          <Notifications fresh={interpolate((t % P) / P, [0.1, 0.16, 0.9, 0.98], [0, 1, 1, 0], clamp)} />
        </Phone>
      </div>
      <div style={{ position: "absolute", left: 720 - cw / 2, top: 92 }}>
        <Phone w={cw} h={ch} scroll={dealScroll(t)} taps={dealTaps(t)}>
          <DealScreen t={t} />
        </Phone>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- stills for checking layouts ---------- */
export const SdStill: React.FC<{ which: string }> = ({ which }) => {
  const m: Record<string, React.ReactNode> = {
    confirm: <ConfirmOrder />,
    status0: <DealStatus stage={0} />,
    status3: <DealStatus stage={3} />,
    sent: <CryptoSent />,
    ref1: <Referral level2={false} />,
    ref2: <Referral level2 />,
    pay0: <Payments filled={false} />,
    pay1: <Payments filled />,
    notif: <Notifications />,
  };
  return (
    <AbsoluteFill style={{ background: "#ccc" }}>
      <style>{sdFontCss}</style>
      <div style={{ width: SW, transformOrigin: "0 0", scale: "2" }}>{m[which]}</div>
    </AbsoluteFill>
  );
};
