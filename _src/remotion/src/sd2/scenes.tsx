import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { F, T, fontCss2 } from "./theme";
import { MF } from "./theme";
import { Av, Coin, Ic, Mark, P as Pth, PayIco } from "./ui";
import { CHART_DY, Deal, Done, H, Market, NOTES, NoteCard, OFFERS, OfferCard, Order, Payments, Referral, W } from "./screens";
import { Coins3D, CoinSpec } from "./three";
import { Backdrop } from "./brand";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const FPS2 = 60;
const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
};
const ramp = (t: number, a: number, b: number, e = inOut) => interpolate(t, [a, b], [0, 1], { ...cl, easing: e });
const pressAt = (t: number, at: number) => (t > at - 0.12 && t < at + 0.16 ? 1 : 0);

/* ---------------- device ---------------- */
export const Device: React.FC<{ k: number; children: React.ReactNode; taps?: { x: number; y: number; q: number }[]; glare?: number }> = ({ k, children, taps = [], glare = 0.5 }) => {
  const b = 0;
  return (
    <div style={{ width: (W + 2 * b) * k, height: (H + 2 * b) * k, position: "relative", transformStyle: "preserve-3d" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 40 * k, boxShadow: `0 ${60 * k}px ${120 * k}px rgba(0,0,0,.7), 0 ${16 * k}px ${40 * k}px rgba(0,0,0,.4)` }} />
      <div style={{ position: "absolute", left: b * k, top: b * k, width: W * k, height: H * k, borderRadius: 40 * k, overflow: "hidden", isolation: "isolate" }}>
        <div style={{ width: W, height: H, transformOrigin: "0 0", scale: `${k}`, position: "relative" }}>
          {children}
          {taps.map((p, i) =>
            p.q >= 0 && p.q <= 1 ? (
              <div key={i} style={{ position: "absolute", left: p.x - (14 + p.q * 26), top: p.y - (14 + p.q * 26), width: 2 * (14 + p.q * 26), height: 2 * (14 + p.q * 26), borderRadius: "50%", background: `rgba(38,128,235,${0.22 * (1 - p.q)})`, border: `2px solid rgba(38,128,235,${0.45 * (1 - p.q)})` }} />
            ) : null,
          )}
        </div>
        
      </div>
    </div>
  );
};

/** Two screens with a smooth push between them: p 0..1, dir 1 = forward (new comes from the right) */
const Push: React.FC<{ a: React.ReactNode; b: React.ReactNode; p: number; dir: number }> = ({ a, b, p, dir }) => {
  if (p <= 0) return <>{a}</>;
  if (p >= 1) return <>{b}</>;
  const e = springE(p);
  return (
    <div style={{ position: "relative", width: W, height: H, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, translate: `${-dir * 30 * e}% 0`, filter: `brightness(${1 - 0.1 * e})` }}>{a}</div>
      <div style={{ position: "absolute", inset: 0, translate: `${dir * 100 * (1 - e)}% 0`, boxShadow: "-20px 0 40px rgba(22,20,46,.12)" }}>{b}</div>
    </div>
  );
};

/* ---------------- the deal flow, shared by the cover and the deal chapter ---------------- */
export const FLOW = { hl: 0.9, tapBuy: 1.9, order: 2.05, type0: 2.6, type1: 3.4, tapCreate: 4.3, deal: 4.45, esc1: 5.6, tapPaid: 7.4, rel0: 7.6, rel1: 8.4, done0: 9.4, done1: 10.1, tapDone: 11.2, fin: 11.35, tapBack: 13.2, back: 13.35, end: 14.4 };
const TR = 0.7;
/** critically damped spring, no overshoot, normalised to land exactly on 1 */
const springE = (p: number) => (1 - (1 + 7 * p) * Math.exp(-7 * p)) / (1 - 8 * Math.exp(-7));
const BUY = { x: 301, y: 368 };
const CTA = { x: 187, y: 754 };
export const flowScreen = (t: number, chart?: number, tip?: number): React.ReactNode => {
  const F_ = FLOW;
  const market = (hl: number) => <Market hl={hl} press={pressAt(t, F_.tapBuy)} chart={chart} tip={tip} />;
  const order = <Order typed={ramp(t, F_.type0, F_.type1, ease)} press={pressAt(t, F_.tapCreate)} />;
  const prog = ramp(t, F_.deal + 0.4, F_.esc1) + (t > F_.tapPaid ? ramp(t, F_.rel0, F_.rel1) : 0) + ramp(t, F_.done0, F_.done1);
  const secs = Math.max(0, 899 - Math.floor(Math.max(0, t - F_.esc1) * 1));
  const deal = <Deal prog={prog} press={pressAt(t, t < F_.done0 ? F_.tapPaid : F_.tapDone)} timer={`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`} />;
  const done = <Done pop={ramp(t, F_.fin + 0.2, F_.fin + 0.8, Easing.bezier(0.34, 1.56, 0.64, 1))} press={pressAt(t, F_.tapBack)} />;
  const hl = ramp(t, F_.hl, F_.hl + 0.5) * (1 - ramp(t, F_.back + 0.4, F_.back + 0.9));
  if (t < F_.order) return market(hl);
  if (t < F_.order + TR) return <Push a={market(1)} b={order} p={(t - F_.order) / TR} dir={1} />;
  if (t < F_.deal) return order;
  if (t < F_.deal + TR) return <Push a={order} b={deal} p={(t - F_.deal) / TR} dir={1} />;
  if (t < F_.fin) return deal;
  if (t < F_.fin + TR) return <Push a={deal} b={done} p={(t - F_.fin) / TR} dir={1} />;
  if (t < F_.back) return done;
  if (t < F_.back + TR) return <Push a={done} b={market(hl)} p={(t - F_.back) / TR} dir={-1} />;
  return market(hl);
};
const tq = (t: number, at: number) => (t - at + 0.05) / 0.5;
export const flowTaps = (t: number, chart?: boolean) => [
  { x: BUY.x, y: BUY.y + (chart ? CHART_DY : 0), q: tq(t, FLOW.tapBuy) },
  { ...CTA, q: tq(t, FLOW.tapCreate) },
  { ...CTA, q: tq(t, FLOW.tapPaid) },
  { ...CTA, q: tq(t, FLOW.tapDone) },
  { ...CTA, q: tq(t, FLOW.tapBack) },
];

/* ---------------- backgrounds ---------------- */
/* ---------------- cover: 3D coins + three phones ---------------- */
const COVER_COINS: CoinSpec[] = [
  { sym: "₿", color: "#f7931a", edge: "#c86f00", x: -4.3, y: 1.6, z: 0.5, r: 0.85, spin: 0.7, tilt: 0.35, bob: 0.18, ph: 0 },
  { sym: "Ξ", color: "#4d66d6", edge: "#2f45a8", x: 4.4, y: 1.9, z: 0, r: 0.7, spin: 0.8, tilt: -0.3, bob: 0.2, ph: 1.7 },
  { sym: "₮", color: "#26a17b", edge: "#16795a", x: 4.0, y: -2.0, z: 1, r: 0.6, spin: 0.6, tilt: 0.4, bob: 0.16, ph: 3.1 },
  { sym: "S", color: "#6b4eff", edge: "#4529d8", x: -4.0, y: -2.2, z: 1.2, r: 0.55, spin: 0.9, tilt: -0.35, bob: 0.2, ph: 4.4 },
];
const Dark: React.FC = () => <Backdrop />;
export const COVER = { intro: 5.6, out: 1.7 };
export const COVER_END = COVER.intro + FLOW.end + COVER.out;
const cine = Easing.bezier(0.7, 0, 0.18, 1);
export const Cover2: React.FC = () => {
  const t = useT();
  const ft = Math.max(0, t - COVER.intro);
  const tail = ramp(t, COVER_END - COVER.out, COVER_END, cine);
  const a = (ft / FLOW.end) * Math.PI * 2;
  const k = 0.82;
  const sk = 0.66;
  const S0 = 4.5;
  // camera: close-up on the chart, a first pull-back while details appear, then the full reveal; the tail pushes back in for a seamless loop
  let s = interpolate(t, [0, 1.0, 3.4, 4.1, 5.6], [S0, 4.3, 2.4, 2.2, 1], { ...cl, easing: Easing.bezier(0.65, 0, 0.3, 1) });
  s = s + (S0 - 1) * tail;
  const m = (s - 1) / (S0 - 1);
  const rz = -5 * m;
  const det = interpolate(t, [1.2, 2.2, 2.9, 3.7], [0, 1, 2, 3], cl) * (1 - tail);
  const reveal = 1 - Math.min(1, Math.max(0, (s - 1.15) / 1.2));
  const TX = 720;
  const TY = 334;
  return (
    <AbsoluteFill style={{ fontFamily: F, overflow: "hidden" }}>
      <style>{fontCss2}</style>
      <AbsoluteFill style={{ scale: `${1 + 0.25 * m}` }}>
        <Dark />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: reveal }}>
        <Coins3D coins={COVER_COINS} period={COVER_END} />
      </AbsoluteFill>
      <AbsoluteFill style={{ transformOrigin: `${TX}px ${TY}px`, transform: `translate(${(720 - TX) * m}px, ${(450 - TY) * m}px) scale(${s}) rotate(${rz}deg)` }}>
        <AbsoluteFill style={{ perspective: 2200, perspectiveOrigin: "50% 45%" }}>
          <div style={{ position: "absolute", left: 720, top: 470, transformStyle: "preserve-3d", rotate: `y ${Math.sin(a) * 4 * reveal}deg` }}>
            <div style={{ position: "absolute", left: -((W + 22) * sk) / 2 - 330, top: -((H + 22) * sk) / 2 + 40, transform: "translateZ(-260px) rotateY(24deg)", transformStyle: "preserve-3d", opacity: reveal }}>
              <Device k={sk}>
                <Referral />
              </Device>
            </div>
            <div style={{ position: "absolute", left: -((W + 22) * sk) / 2 + 330, top: -((H + 22) * sk) / 2 + 40, transform: "translateZ(-260px) rotateY(-24deg)", transformStyle: "preserve-3d", opacity: reveal }}>
              <Device k={sk}>
                <Payments />
              </Device>
            </div>
            <div style={{ position: "absolute", left: -((W + 22) * k) / 2, top: -((H + 22) * k) / 2 + 20, transform: `rotateX(${(2 + Math.sin(a * 2)) * reveal}deg)` }}>
              <Device k={k} taps={flowTaps(ft, true)} glare={0.8}>
                {flowScreen(t < COVER.intro ? 0 : ft, det)}
              </Device>
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------- chapter: the deal, phone + stage callouts ---------------- */
const CALL = [
  { from: FLOW.hl, to: FLOW.order + 0.3, icon: Pth.search, c: T.violet, t: "Pick an offer", s: "Price, limits, payment methods and the seller’s track record on one card" },
  { from: FLOW.order + 0.3, to: FLOW.deal + 0.3, icon: Pth.shield, c: T.violet, t: "See the protection up front", s: "Before the order, the buyer knows the seller’s BTC will be locked in a smart contract" },
  { from: FLOW.deal + 0.3, to: FLOW.tapPaid, icon: Pth.lock, c: T.amber, t: "BTC locked, pay the seller", s: "One clear next step and a timer, nothing else competes for attention" },
  { from: FLOW.tapPaid, to: FLOW.fin + 0.3, icon: Pth.clock, c: T.violet, t: "Waiting is visible", s: "The progress bar shows where the deal is, so nobody writes to support" },
  { from: FLOW.fin + 0.3, to: FLOW.back + 0.2, icon: Pth.check, c: T.green, t: "Done, with a receipt", s: "Amount, address and the released smart contract, plus a seller rating" },
];
export const DealChapter: React.FC = () => {
  const t = useT();
  const a = (t / FLOW.end) * Math.PI * 2;
  const k = 1.24;
  return (
    <AbsoluteFill style={{ fontFamily: F }}>
      <style>{fontCss2}</style>
      <Dark />
      <AbsoluteFill style={{ perspective: 2600 }}>
        <div style={{ position: "absolute", left: 470, top: 598 - ((H + 22) * k) / 2, transform: `rotateY(${10 + Math.sin(a) * 3}deg) rotateX(${2}deg)`, transformOrigin: "50% 50%" }}>
          <Device k={k} taps={flowTaps(t)} glare={0.8}>
            {flowScreen(t)}
          </Device>
        </div>
      </AbsoluteFill>
      {CALL.map((c, i) => {
        const vin = ramp(t, c.from, c.from + 0.5, ease);
        const vout = ramp(t, c.to - 0.15, c.to + 0.35, ease);
        const v = vin * (1 - vout);
        if (v <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 1090, top: 430, width: 620, opacity: v, translate: `${(1 - vin) * 40 - vout * 0}px ${-vout * 40}px` }}>
            <div style={{ display: "flex", gap: 22, alignItems: "flex-start", background: "#fff", borderRadius: 34, padding: "30px 34px", boxShadow: "0 24px 60px rgba(60,40,160,.14)" }}>
              <div style={{ width: 72, height: 72, borderRadius: 22, background: `${c.c}1c`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Ic d={c.icon} s={36} c={c.c} w={2.2} />
              </div>
              <div>
                <div style={{ fontFamily: MF, fontWeight: 500, fontSize: 38, color: T.ink, letterSpacing: "-0.02em" }}>{c.t}</div>
                <div style={{ fontWeight: 500, fontSize: 25, lineHeight: "36px", color: T.ink2, marginTop: 8 }}>{c.s}</div>
              </div>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 1090, top: 330, display: "flex", gap: 12 }}>
        {CALL.map((c, i) => {
          const on = t >= c.from && t < c.to;
          return <div key={i} style={{ width: on ? 54 : 14, height: 14, borderRadius: 7, background: on ? T.violet : "#c3cde8" }} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- chapter: escrow diagram ---------------- */
const ESC = { lockA: 0.8, lockB: 2.4, payA: 3.2, payB: 4.8, relA: 5.6, relB: 7.2, out: 8.8, end: 9.6 };
const FlipCoin: React.FC<{ k: "btc" | "usd"; s: number; t: number }> = ({ k, s, t }) => (
  <div style={{ width: s, height: s, transform: `rotateY(${(t * 360) % 360}deg)`, transformStyle: "preserve-3d" }}>
    <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden" }}>
      <Coin k={k} s={s} />
    </div>
    <div style={{ position: "absolute", inset: 0, transform: "rotateY(180deg)", backfaceVisibility: "hidden" }}>
      <Coin k={k} s={s} />
    </div>
  </div>
);
const Party: React.FC<{ av: string; role: string; name: string; note?: React.ReactNode; x: number }> = ({ av, role, name, note, x }) => (
  <div style={{ position: "absolute", left: x - 190, top: 400, width: 380, background: "#fff", borderRadius: 40, padding: "36px 30px 30px", textAlign: "center", boxShadow: "0 30px 70px rgba(60,40,160,.13)" }}>
    <div style={{ display: "flex", justifyContent: "center" }}>
      <Av src={av} s={110} ok />
    </div>
    <div style={{ fontWeight: 700, fontSize: 24, color: T.mute, marginTop: 20 }}>{role}</div>
    <div style={{ fontFamily: MF, fontWeight: 500, fontSize: 36, color: T.ink, marginTop: 2 }}>{name}</div>
    <div style={{ height: 52, marginTop: 16, display: "flex", justifyContent: "center", alignItems: "center" }}>{note}</div>
  </div>
);
const Pill: React.FC<{ c: string; bg: string; children: React.ReactNode; o: number }> = ({ c, bg, children, o }) => (
  <div style={{ opacity: o, scale: `${0.8 + 0.2 * o}`, padding: "10px 20px", borderRadius: 16, background: bg, color: c, fontFamily: MF, fontWeight: 500, fontSize: 24, display: "flex", alignItems: "center", gap: 10 }}>{children}</div>
);
export const Escrow: React.FC = () => {
  const t = useT();
  const fade = 1 - ramp(t, ESC.out, ESC.end - 0.1);
  const lockP = ramp(t, ESC.lockA, ESC.lockB);
  const payP = ramp(t, ESC.payA, ESC.payB);
  const relP = ramp(t, ESC.relA, ESC.relB);
  const locked = t > ESC.lockB - 0.2 && t < ESC.relA + 0.2;
  const stage = t < ESC.payA ? 0 : t < ESC.relA ? 1 : 2;
  const sx = 360;
  const cx = 1000;
  const bx = 1640;
  const arc = (p: number, x0: number, x1: number, y0: number, h: number) => ({ x: x0 + (x1 - x0) * p, y: y0 - Math.sin(Math.PI * p) * h });
  const c1 = arc(lockP, sx, cx, 560, 220);
  const c2 = arc(relP, cx, bx, 560, 220);
  const pay = arc(payP, bx, sx, 900, -170);
  return (
    <AbsoluteFill style={{ fontFamily: F, perspective: 1400 }}>
      <style>{fontCss2}</style>
      <Dark />
      <svg width="2000" height="1196" style={{ position: "absolute", inset: 0 }}>
        <path d={`M${sx} 560 Q ${(sx + cx) / 2} 120 ${cx} 560`} stroke="#3a4a6e" strokeWidth="4" strokeDasharray="4 14" strokeLinecap="round" fill="none" />
        <path d={`M${cx} 560 Q ${(cx + bx) / 2} 120 ${bx} 560`} stroke="#3a4a6e" strokeWidth="4" strokeDasharray="4 14" strokeLinecap="round" fill="none" />
        <path d={`M${bx} 900 Q ${cx} 1240 ${sx} 900`} stroke="#2c7a58" strokeWidth="4" strokeDasharray="4 14" strokeLinecap="round" fill="none" />
      </svg>
      <Party x={sx} av="alex" role="Seller" name="Alexander" note={<Pill c={T.green} bg={T.greenSoft} o={ramp(t, ESC.payB - 0.1, ESC.payB + 0.3)}><Ic d={Pth.check} s={24} c={T.green} w={3} /> 240 USD received</Pill>} />
      <Party x={bx} av="wendy" role="Buyer" name="Wendy" note={<Pill c={T.violet} bg={T.violetSoft} o={ramp(t, ESC.relB - 0.1, ESC.relB + 0.3)}>+0.02315213 BTC</Pill>} />
      <div style={{ position: "absolute", left: cx - 200, top: 330, width: 400, textAlign: "center" }}>
        <div style={{ position: "relative", width: 260, height: 290, margin: "0 auto" }}>
          <svg width="260" height="290" viewBox="0 0 260 290" style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 30px 60px rgba(47,107,255,.28))" }}>
            <defs>
              <linearGradient id="hx" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#2b2e39" />
                <stop offset="1" stopColor="#0b0c10" />
              </linearGradient>
            </defs>
            <path d="M130 8 L246 75 L246 215 L130 282 L14 215 L14 75 Z" fill="url(#hx)" stroke="rgba(91,141,239,.55)" strokeWidth="2" />
            <path d="M130 8 L246 75 L130 142 L14 75 Z" fill="rgba(255,255,255,.16)" />
            <path d="M130 142 L130 282" stroke="rgba(255,255,255,.18)" strokeWidth="2" />
          </svg>
          <div style={{ position: "absolute", left: 80, top: 105, width: 100, height: 100, borderRadius: 30, background: "rgba(255,255,255,.95)", display: "flex", alignItems: "center", justifyContent: "center", scale: `${locked ? 1.08 : 1}` }}>
            <Ic d={locked ? Pth.lock : "M7 11V8a5 5 0 0 1 9.6-1.9M5.5 11h13v9.5h-13z"} s={52} c={locked ? T.violet : T.faint} w={2.4} />
          </div>
        </div>
        <div style={{ fontFamily: MF, fontWeight: 500, fontSize: 36, color: "#fff", marginTop: 26 }}>Smart contract</div>
        <div style={{ fontWeight: 600, fontSize: 24, color: "#8b8f9e", marginTop: 4 }}>Ethereum · NEO</div>
        <div style={{ height: 60, display: "flex", justifyContent: "center", alignItems: "center", marginTop: 10 }}>
          <Pill c={T.violet} bg={T.violetSoft} o={locked ? 1 : 0}>
            <Ic d={Pth.lock} s={22} c={T.violet} w={2.6} /> 0.02315213 BTC locked
          </Pill>
        </div>
      </div>
      {lockP > 0 && lockP < 1 && (
        <div style={{ position: "absolute", left: c1.x - 50, top: c1.y - 50, transformStyle: "preserve-3d" }}>
          <FlipCoin k="btc" s={100} t={lockP * 1.5} />
        </div>
      )}
      {relP > 0 && relP < 1 && (
        <div style={{ position: "absolute", left: c2.x - 50, top: c2.y - 50, transformStyle: "preserve-3d" }}>
          <FlipCoin k="btc" s={100} t={relP * 1.5} />
        </div>
      )}
      {payP > 0 && payP < 1 && (
        <div style={{ position: "absolute", left: pay.x - 90, top: pay.y - 40, width: 180, height: 80, borderRadius: 22, background: "linear-gradient(135deg,#23c47c,#12a35f)", color: "#fff", fontFamily: MF, fontWeight: 500, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 18px 40px rgba(18,183,106,.35)", rotate: `${(payP - 0.5) * -14}deg` }}>
          $240
        </div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 88, display: "flex", justifyContent: "center", gap: 18 }}>
        {["1  Seller’s BTC goes into the smart contract", "2  Buyer pays the seller directly", "3  Contract releases BTC to the buyer"].map((s, i) => (
          <div key={i} style={{ padding: "16px 26px", borderRadius: 20, fontFamily: MF, fontWeight: 500, fontSize: 25, background: stage === i ? T.violet : "rgba(255,255,255,.07)", color: stage === i ? "#fff" : "#8b8f9e", whiteSpace: "pre" }}>{s}</div>
        ))}
      </div>
      <AbsoluteFill style={{ background: "#050506", opacity: (1 - fade) * 0.85 }} />
    </AbsoluteFill>
  );
};
export const ESC_END = ESC.end;

/* ---------------- chapter: referral program ---------------- */
const REF = { draw0: 0.4, draw1: 2.2, l2: 4.6, l1: 8.6, end: 10 };
const Node: React.FC<{ x: number; y: number; av: string; s: number; label?: string; o?: number; ring?: string }> = ({ x, y, av, s, label, o = 1, ring }) => (
  <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, opacity: o, scale: `${0.6 + 0.4 * o}`, textAlign: "center", width: s }}>
    <Av src={av} s={s} ring={ring} />
    {label && <div style={{ position: "absolute", left: -60, right: -60, top: s + 10, fontFamily: MF, fontWeight: 500, fontSize: 22, color: "#fff" }}>{label}</div>}
  </div>
);
export const ReferralChapter: React.FC = () => {
  const t = useT();
  const draw = ramp(t, REF.draw0, REF.draw1, ease);
  const lv = ramp(t, REF.l2, REF.l2 + 0.6) * (1 - ramp(t, REF.l1, REF.l1 + 0.6));
  const k = 1.18;
  const you = { x: 1420, y: 250 };
  const l1 = [
    { x: 1150, y: 560, av: "helen", n: "Helen" },
    { x: 1420, y: 560, av: "wendy", n: "Wendy" },
    { x: 1690, y: 560, av: "sara", n: "Sara" },
  ];
  const l2 = [
    { x: 940, y: 900, av: "sam" },
    { x: 1080, y: 900, av: "james" },
    { x: 1220, y: 900, av: "simon" },
    { x: 1360, y: 900, av: "jeremy" },
  ];
  const flowT = (t % 2.5) / 2.5;
  return (
    <AbsoluteFill style={{ fontFamily: F }}>
      <style>{fontCss2}</style>
      <Dark />
      <div style={{ position: "absolute", left: 200, top: 598 - ((H + 22) * k) / 2, perspective: 2400 }}>
        <div style={{ transform: "rotateY(12deg)" }}>
          <Device k={k} glare={0.8}>
            <Referral draw={draw} count={draw} level={lv} />
          </Device>
        </div>
      </div>
      <svg width="2000" height="1196" style={{ position: "absolute", inset: 0 }}>
        {l1.map((n, i) => (
          <path key={i} d={`M${you.x} ${you.y + 70} C ${you.x} ${you.y + 200}, ${n.x} ${n.y - 200}, ${n.x} ${n.y - 60}`} stroke="#6a58c9" strokeWidth="4" fill="none" />
        ))}
        {l2.map((n, i) => (
          <path key={i} d={`M${l1[0].x} ${l1[0].y + 60} C ${l1[0].x} ${l1[0].y + 180}, ${n.x} ${n.y - 160}, ${n.x} ${n.y - 44}`} stroke="#4e4296" strokeWidth="3.5" fill="none" opacity={lv} />
        ))}
      </svg>
      {l1.map((n, i) => {
        const p = (flowT + i * 0.3) % 1;
        return (
          <div key={i} style={{ position: "absolute", left: n.x + (you.x - n.x) * p - 18, top: n.y - 60 + (you.y + 70 - (n.y - 60)) * p - 18, opacity: Math.sin(p * Math.PI) }}>
            <Coin k="stm" s={36} />
          </div>
        );
      })}
      <Node x={you.x} y={you.y} av="alex" s={130} ring={T.violet} />
      <div style={{ position: "absolute", left: you.x + 90, top: you.y - 50, fontFamily: MF, fontWeight: 500, fontSize: 36, color: "#fff" }}>
        You
        <div style={{ fontWeight: 700, fontSize: 24, color: "#8fb6ff" }}>+{(9.9 * draw).toFixed(1)} STM this month</div>
      </div>
      {l1.map((n) => (
        <Node key={n.av} x={n.x} y={n.y} av={n.av} s={110} label={n.n} ring={n.av === "helen" ? `rgba(38,128,235,${0.3 + 0.7 * lv})` : undefined} />
      ))}
      {l2.map((n, i) => (
        <Node key={n.av} x={n.x} y={n.y} av={n.av} s={84} o={ramp(lv, i * 0.12, i * 0.12 + 0.5, ease)} />
      ))}
      <div style={{ position: "absolute", left: 940 - 60, top: 990, opacity: lv, fontFamily: MF, fontWeight: 500, fontSize: 24, color: "#8b8f9e" }}>Level 2 · Helen’s referrals</div>
      <div style={{ position: "absolute", left: 1080, top: 680, display: "flex", gap: 14, opacity: 1 - lv * 0.4 }}>
        <div style={{ padding: "10px 18px", borderRadius: 14, background: "#fff", fontFamily: MF, fontWeight: 500, fontSize: 22, color: T.ink }}>Level 1 · 3 people</div>
      </div>
    </AbsoluteFill>
  );
};
export const REF_END = REF.end;

/* ---------------- chapter: notifications ---------------- */
const NT = { gap: 1.25, start: 0.4, out: 7.6, end: 8.6 };
export const NotesChapter: React.FC = () => {
  const t = useT();
  const k = 1.2;
  const out = ramp(t, NT.out, NT.end - 0.15);
  return (
    <AbsoluteFill style={{ fontFamily: F }}>
      <style>{fontCss2}</style>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 90% at 50% 30%, #1d3a8a 0%, #132a66 45%, #0d0a1c 100%)" }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.14) 1.4px, transparent 1.5px)", backgroundSize: "34px 34px", maskImage: "radial-gradient(ellipse 60% 60% at 50% 50%, #000 30%, transparent 80%)" }} />
      <div style={{ position: "absolute", left: 1000 - ((W + 22) * k) / 2, top: 120, perspective: 2400 }}>
        <div style={{ transform: `rotateX(14deg)`, transformOrigin: "50% 0%" }}>
          <Device k={k} glare={1}>
            <div style={{ width: W, height: H, background: "linear-gradient(170deg, #16285e 0%, #0f1a40 60%, #0a1230 100%)", position: "relative", fontFamily: F }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", color: "#fff" }}>
                <div style={{ fontWeight: 600, fontSize: 15, opacity: 0.8 }}>Tuesday, 10 February</div>
                <div style={{ fontFamily: MF, fontWeight: 500, fontSize: 76, letterSpacing: "-0.03em", lineHeight: "84px" }}>9:41</div>
              </div>
              <div style={{ position: "absolute", left: 0, right: 0, top: 200, display: "flex", justifyContent: "center", opacity: 0.5 }}>
                <Mark s={40} c="#9fb4e8" />
              </div>
              {NOTES.map((n, i) => {
                const at = NT.start + i * NT.gap;
                const vin = ramp(t, at, at + 0.55, ease);
                const newer = NOTES.filter((_, j) => j > i && t > NT.start + j * NT.gap).length;
                const shift = interpolate(newer, [0, 1, 2, 3, 4], [0, 1, 2, 3, 4]);
                const y = 268 + shift * 84;
                if (vin <= 0) return null;
                return (
                  <div key={i} style={{ position: "absolute", left: 14, top: y - (1 - vin) * 60, opacity: vin * (1 - out) * (shift > 3.2 ? 0 : 1), scale: `${1 - Math.min(shift, 3) * 0.02}` }}>
                    <NoteCard n={n} w={W - 28} />
                  </div>
                );
              })}
            </div>
          </Device>
        </div>
      </div>
      {NOTES.slice(0, 3).map((n, i) => {
        const at = NT.start + i * NT.gap;
        const v = ramp(t, at + 0.2, at + 0.8, ease) * (1 - out);
        const pos = [
          { x: 150, y: 260, r: -6 },
          { x: 1390, y: 420, r: 5 },
          { x: 170, y: 720, r: 4 },
        ][i];
        return (
          <div key={i} style={{ position: "absolute", left: pos.x, top: pos.y + (1 - v) * 40, opacity: v * 0.95, rotate: `${pos.r}deg`, scale: "1.32", transformOrigin: "0 0" }}>
            <NoteCard n={n} w={340} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
export const NT_END = NT.end;

/* ---------------- stills ---------------- */
export const MarketStill: React.FC = () => {
  const k = 1.22;
  // the offer card, enlarged: origin and scale, so callouts can point at its parts
  const CX = 1040;
  const CY = 300;
  const CS = 1.9;
  const at = (x: number, y: number) => ({ x: CX + x * CS, y: CY + y * CS });
  const LT = 160;
  const LB = CY + 140 * CS + 88;
  const calls = [
    { t: "Seller’s track record", p: at(160, 31), ly: LT, up: true, lx: CX + 20, tr: "0 0" },
    { t: "Live status", p: at(300, 21), ly: LT, up: true, lx: at(339, 0).x, tr: "-100% 0" },
    { t: "Price and limits in USD", p: at(-2, 80), ly: LB, up: false, lx: CX - 60, tr: "-60px 0", elbow: CX - 60 },
    { t: "One tap to buy", p: at(281, 123), ly: LB, up: false, lx: at(281, 0).x, tr: "-50% 0" },
  ] as { t: string; p: { x: number; y: number }; ly: number; up: boolean; lx: number; tr: string; elbow?: number }[];
  return (
    <AbsoluteFill style={{ fontFamily: F }}>
      <style>{fontCss2}</style>
      <Dark />
      <div style={{ position: "absolute", left: 250, top: 598 - (H * k) / 2 }}>
        <Device k={k}>
          <Market hl={1} />
        </Device>
      </div>
      <div style={{ position: "absolute", left: CX, top: CY, transformOrigin: "0 0", scale: `${CS}` }}>
        <div style={{ width: 339, filter: "drop-shadow(0 30px 40px rgba(0,0,0,.35))" }}>
          <OfferCard o={OFFERS[0]} hl={1} />
        </div>
      </div>
      <svg width="2000" height="1196" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {calls.map((c) => {
          const y0 = c.up ? c.ly + 52 : c.ly;
          return (
            <g key={c.t}>
              <path d={c.elbow !== undefined ? `M${c.elbow} ${y0} L${c.elbow} ${c.p.y} L${c.p.x} ${c.p.y}` : `M${c.p.x} ${y0} L${c.p.x} ${c.p.y}`} stroke="#6b9bf0" strokeWidth="2" strokeDasharray="1 5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <circle cx={c.p.x} cy={c.p.y} r="7" fill="#2680eb" stroke="#fff" strokeWidth="3" />
            </g>
          );
        })}
      </svg>
      {calls.map((c) => (
        <div key={c.t} style={{ position: "absolute", left: c.lx, top: c.ly, translate: c.tr, height: 52, padding: "0 24px", borderRadius: 26, background: "rgba(255,255,255,.06)", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.16)", color: "#e8ecf6", fontFamily: MF, fontWeight: 500, fontSize: 23, display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
          {c.t}
        </div>
      ))}
      <div style={{ position: "absolute", left: CX, top: LB + 120, display: "flex", gap: 12, transformOrigin: "0 0", scale: "1.6" }}>
        {["PayPal", "Bank card", "Skrill"].map((p) => (
          <div key={p} style={{ height: 36, padding: "0 14px 0 7px", borderRadius: 18, background: "#fff", color: T.ink, fontWeight: 700, fontSize: 13, display: "flex", alignItems: "center", gap: 8, boxShadow: "0 6px 16px rgba(0,0,0,.25)" }}>
            <PayIco m={p} s={22} /> {p}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: CX, top: LB + 210, width: 700, fontWeight: 500, fontSize: 25, lineHeight: "37px", color: "#b9bccb" }}>Filters by coin, payment method and amount keep only the offers that fit the deal.</div>
    </AbsoluteFill>
  );
};
export const PaymentsStill: React.FC = () => {
  const k = 1.12;
  return (
    <AbsoluteFill style={{ fontFamily: F }}>
      <style>{fontCss2}</style>
      <Dark />
      <div style={{ position: "absolute", left: 1000 - (W + 22) * k - 60, top: 598 - ((H + 22) * k) / 2, perspective: 2400 }}>
        <div style={{ transform: "rotateY(12deg)" }}>
          <Device k={k} glare={0.8}>
            <Payments verified={false} />
          </Device>
        </div>
      </div>
      <div style={{ position: "absolute", left: 1060, top: 598 - ((H + 22) * k) / 2, perspective: 2400 }}>
        <div style={{ transform: "rotateY(-12deg)" }}>
          <Device k={k} glare={0.8}>
            <Payments verified />
          </Device>
        </div>
      </div>
      <div style={{ position: "absolute", left: 1000 - 32, top: 560, width: 64, height: 64, borderRadius: 22, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 14px 30px rgba(60,40,160,.16)" }}>
        <Ic d={Pth.chevR} s={34} c={T.violet} w={2.6} />
      </div>
    </AbsoluteFill>
  );
};
