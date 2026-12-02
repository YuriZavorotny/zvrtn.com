import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { F, T, fontCss2 } from "./theme";
import { MF } from "./theme";
import { Av, Badge, Coin, Ic, P, PayIco, Swap } from "./ui";
import { LogoMark } from "../sd/ui";
import { INK_BAR } from "./brand";
import { CANDLES } from "./screens";

/** Desktop web app cover: chart close-up, slow pull-back, then a deal made inside the interface. Loops on its first frame. */
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const smooth = Easing.bezier(0.45, 0, 0.2, 1);
const soft = Easing.bezier(0.33, 0, 0.15, 1);
const r = (t: number, a: number, b: number, e = smooth) => interpolate(t, [a, b], [0, 1], { ...cl, easing: e });
const BLUE = "#2f6bff";

export const DT = { hold: 1.2, pullA: 1.2, pullB: 5.2, rows: 4.6, hover: 6.4, pick: 7.2, type0: 7.4, type1: 8.4, create: 9.6, esc: 10.0, escB: 11.0, pay: 11.4, payB: 12.4, rel: 12.8, relB: 13.6, toast1: 10.9, toast2: 13.7, reset: 15.6, resetB: 16.4, pushA: 16.6, end: 18.6 };

/* ---------- chart ---------- */
export const Chart: React.FC<{ w: number; h: number; det: number; draw: number; tick: number }> = ({ w, h, det, draw, tick }) => {
  const data = CANDLES.map((c, i) => (i === CANDLES.length - 1 ? { ...c, c: c.c + tick, h: Math.max(c.h, c.c + tick) } : c));
  const lo = Math.min(...data.map((c) => c.l)) - 60;
  const hi = Math.max(...data.map((c) => c.h)) + 60;
  const y = (v: number) => h - ((v - lo) / (hi - lo)) * h;
  const cw = w / data.length;
  const ma = data.map((_, i) => {
    const a = data.slice(Math.max(0, i - 6), i + 1);
    return a.reduce((s, c) => s + c.c, 0) / a.length;
  });
  const n = data.length * draw;
  const L = (i: number) => Math.max(0, Math.min(1, det - i));
  const last = data[data.length - 1];
  const vx = (data.length - 5) * cw + cw / 2;
  const maPath = ma.map((v, i) => `${i ? "L" : "M"}${(i * cw + cw / 2).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  return (
    <div style={{ position: "relative", width: w, height: h + 54 }}>
      <svg width={w} height={h + 54} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="maFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={BLUE} stopOpacity="0.16" />
            <stop offset="1" stopColor={BLUE} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.2, 0.4, 0.6, 0.8].map((g) => (
          <line key={g} x1="0" x2={w} y1={h * g} y2={h * g} stroke={T.line} strokeWidth="1" strokeDasharray="3 5" />
        ))}
        {data.map((c, i) => (
          <rect key={`v${i}`} x={i * cw + cw * 0.22} y={h + 54 - c.v * 40 * L(2)} width={cw * 0.56} height={c.v * 40 * L(2)} rx="1.5" fill={c.c >= c.o ? "#c7ecd9" : "#f9d0cb"} />
        ))}
        <path d={`${maPath} L${w - cw / 2} ${h} L${cw / 2} ${h} Z`} fill="url(#maFill)" opacity={L(1)} />
        {data.map((c, i) => {
          const k = Math.max(0, Math.min(1, n - i));
          if (k <= 0) return null;
          const col = c.c >= c.o ? T.green : T.red;
          const mid = (c.o + c.c) / 2;
          return (
            <g key={i} opacity={k}>
              <line x1={i * cw + cw / 2} x2={i * cw + cw / 2} y1={y(mid + (c.h - mid) * k)} y2={y(mid - (mid - c.l) * k)} stroke={col} strokeWidth="1.6" />
              <rect x={i * cw + cw * 0.2} y={y(Math.max(c.o, c.c))} width={cw * 0.6} height={Math.max(1.5, Math.abs(y(c.o) - y(c.c)))} rx="1.5" fill={col} />
            </g>
          );
        })}
        <path d={maPath} stroke={BLUE} strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray={`${2600 * L(1)} 2600`} />
        <line x1="0" x2={w} y1={y(last.c)} y2={y(last.c)} stroke={T.green} strokeWidth="1.2" strokeDasharray="5 4" opacity={L(0)} />
        <line x1={vx} x2={vx} y1="0" y2={h} stroke={T.ink} strokeWidth="1" strokeDasharray="3 3" opacity={L(0) * 0.5} />
        <circle cx={vx} cy={y(data[data.length - 5].c)} r={6 * L(0)} fill={T.ink} stroke="#fff" strokeWidth="2.5" />
      </svg>
      <div style={{ position: "absolute", right: -10, top: y(last.c) - 14, padding: "4px 9px", borderRadius: 8, background: T.green, color: "#fff", fontSize: 13, fontWeight: 700, opacity: L(0), scale: `${0.7 + 0.3 * L(0)}` }}>{(10366.18 + 0).toLocaleString("en-US", { maximumFractionDigits: 0 })}</div>
      <div style={{ position: "absolute", left: vx - 196, top: 10, padding: "9px 12px", borderRadius: 12, background: T.ink, color: "#fff", fontSize: 13, fontWeight: 700, lineHeight: "19px", opacity: L(0), scale: `${0.8 + 0.2 * L(0)}`, transformOrigin: "100% 0" }}>
          O 10,201.40 · H 10,312.08
        <br />L 10,166.92 · C 10,288.55
        <br />
        <span style={{ opacity: 0.6 }}>27 Jan 2018, 14:00</span>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, display: "flex", gap: 14, fontSize: 13, fontWeight: 700, opacity: L(1) }}>
        <span style={{ color: BLUE }}>MA 7 · 10,214.6</span>
        <span style={{ color: T.green }}>Last 10,366.18</span>
      </div>
      <div style={{ position: "absolute", left: 0, top: h + 4, fontSize: 12, fontWeight: 700, color: T.mute, opacity: L(2) }}>Vol 1,284 BTC</div>
    </div>
  );
};

/* ---------- pieces: layout follows the original StreamDesk web app ---------- */
const HELP = "M12 21a9 9 0 1 0-9-9c0 1.6.4 3 1.1 4.3L3 21l4.7-1.1A9 9 0 0 0 12 21zM9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4v.3M12 16.5v.01";
const WALLET = "M3 7.5A2.5 2.5 0 0 1 5.5 5H18v3M3 7.5V18a2 2 0 0 0 2 2h15V8H5.5A2.5 2.5 0 0 1 3 7.5zM16.5 14h.01";
export const DW = 1600;
export const DH = 1000;
const SW = 92;
const X0 = 156;
const CW = DW - X0 - 64;
const COLW = (CW - 28) / 2;
const Y = { search: 180, market: 276, orders: 388, mine: 818 };
const ROWH = 58;
const ROW0 = Y.orders + 64 + 38 + ROWH / 2;
const DRW = 480;
const Side: React.FC<{ active?: number; t: number }> = ({ active = 0, t }) => (
  <div style={{ width: SW, height: DH, background: INK_BAR, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 24, boxSizing: "border-box", position: "relative" }}>
    <LogoMark size={48} spin={t * 0.2} />
    <div style={{ height: 30 }} />
    {[
      [P.market, "Exchange"],
      [P.deals, "My deals"],
      [P.users, "Referrals"],
      [HELP, "Help"],
    ].map(([d, l], i) => {
      const on = i === active;
      return (
        <div key={l} style={{ width: SW, height: 84, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, position: "relative", color: on ? "#fff" : T.lav, fontWeight: 700, fontSize: 10.5, letterSpacing: "0.08em", textTransform: "uppercase" }}>
          {on && <div style={{ position: "absolute", left: 0, top: 18, bottom: 18, width: 3, borderRadius: 2, background: T.violet }} />}
          <Ic d={d} s={26} c={on ? "#fff" : T.lav} w={1.8} />
          {l}
        </div>
      );
    })}
    <div style={{ flex: 1 }} />
    <div style={{ width: 42, height: 42, borderRadius: 21, boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.25)", color: "#fff", fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 28 }}>En</div>
  </div>
);
const SELL = [
  { n: "Alexander P.", av: "alex", btc: "0.0232", rate: "10,366.18", usd: "240.00", pay: "PayPal" },
  { n: "Helen Dominik", av: "helen", btc: "0.0500", rate: "10,371.40", usd: "518.57", pay: "Bank card" },
  { n: "Sam Smith", av: "sam", btc: "0.0120", rate: "10,388.05", usd: "124.66", pay: "Skrill" },
  { n: "Wendy Bekken", av: "wendy", btc: "0.0800", rate: "10,392.60", usd: "831.41", pay: "PayPal" },
  { n: "Sara Bailey", av: "sara", btc: "0.0350", rate: "10,398.10", usd: "363.93", pay: "Bank card" },
];
const BUYO = [
  { n: "Peter Peterson", av: "james", btc: "0.0150", rate: "10,352.40", usd: "155.29", pay: "PayPal" },
  { n: "Daniel Moss", av: "simon", btc: "0.0160", rate: "10,348.75", usd: "165.58", pay: "Bank card" },
  { n: "Kate Turner", av: "helen", btc: "0.0180", rate: "10,340.10", usd: "186.12", pay: "PayPal" },
  { n: "Victor Hale", av: "jeremy", btc: "0.0710", rate: "10,336.00", usd: "733.86", pay: "Skrill" },
  { n: "Nina Ross", av: "wendy", btc: "0.0420", rate: "10,331.25", usd: "433.91", pay: "PayPal" },
];
const Box: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: "#fff", borderRadius: 18, boxShadow: "0 1px 2px rgba(17,18,24,.04), 0 10px 30px rgba(17,18,24,.06)", ...style }}>{children}</div>
);
const Cap: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: T.faint, ...style }}>{children}</div>
);
const Field: React.FC<{ l: string; v: string; coin: "usd" | "btc"; unit: string; focus?: number }> = ({ l, v, coin, unit, focus = 0 }) => (
  <div style={{ borderRadius: 14, padding: "10px 14px", background: T.page, boxShadow: `inset 0 0 0 ${1.5 + focus}px ${focus ? `rgba(38,128,235,${0.5 + 0.5 * focus})` : T.line}` }}>
    <div style={{ fontSize: 12, fontWeight: 700, color: T.mute }}>{l}</div>
    <div style={{ display: "flex", alignItems: "center", marginTop: 2 }}>
      <div style={{ flex: 1, fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>{v}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 700, fontSize: 14 }}>
        <Coin k={coin} s={20} /> {unit}
      </div>
    </div>
  </div>
);
const STEPS = ["Escrow", "Payment", "Release", "Done"];
const Cursor: React.FC<{ x: number; y: number; down: number }> = ({ x, y, down }) => (
  <svg width="30" height="30" viewBox="0 0 24 24" style={{ position: "absolute", left: x - 4, top: y - 2, scale: `${1 - 0.12 * down}`, filter: "drop-shadow(0 3px 5px rgba(0,0,0,.25))", zIndex: 30 }}>
    <path d="M4 2.5v17l4.6-4.3 3 6.3 2.7-1.3-3-6.2h6.2z" fill="#111218" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
  </svg>
);
const Orders: React.FC<{ title: string; who: string; act: string; rows: typeof SELL; hl?: number; rowsIn: (i: number) => number }> = ({ title, who, act, rows, hl = 0, rowsIn }) => (
  <Box style={{ width: COLW, height: 64 + 38 + ROWH * rows.length + 8, boxSizing: "border-box", padding: "0 26px" }}>
    <div style={{ height: 64, display: "flex", alignItems: "center", gap: 14 }}>
      <div style={{ fontFamily: MF, fontWeight: 500, fontSize: 26, flex: 1 }}>{title}</div>
      <div style={{ width: 30, height: 30, borderRadius: 15, boxShadow: `inset 0 0 0 1.5px ${T.line}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Ic d={P.plus} s={16} c={T.violet} w={2.4} />
      </div>
      <Ic d="M12 4v15M6 13l6 6 6-6" s={22} c={T.violet} w={2.2} />
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1.25fr 1fr .5fr", height: 38, alignItems: "center", borderBottom: `1px solid ${T.line}` }}>
      <Cap>{who}</Cap>
      <Cap>Deal amount</Cap>
      <Cap>Price</Cap>
      <Cap style={{ textAlign: "right" }}>Actions</Cap>
    </div>
    {rows.map((o, i) => {
      const v = rowsIn(i);
      const h = i === 0 ? hl : 0;
      return (
        <div key={o.n} style={{ display: "grid", gridTemplateColumns: "1.5fr 1.25fr 1fr .5fr", height: ROWH, alignItems: "center", borderBottom: i < rows.length - 1 ? `1px solid ${T.line}` : "none", opacity: v, translate: `0 ${(1 - v) * 12}px`, margin: "0 -26px", padding: "0 26px", background: `rgba(38,128,235,${0.07 * h})`, boxShadow: h ? `inset 3px 0 0 rgba(38,128,235,${h})` : "none" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, fontSize: 15 }}>
            <Av src={o.av} s={30} /> {o.n}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>
              {o.btc} <span style={{ color: T.mute, fontWeight: 500 }}>BTC</span>
            </div>
            <div style={{ fontSize: 12, fontWeight: 600, color: T.violet }}>1 BTC = {o.rate} USD</div>
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{o.usd} USD</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: T.mute, display: "flex", alignItems: "center", gap: 5, marginTop: 2 }}>
              <PayIco m={o.pay} s={15} /> {o.pay}
            </div>
          </div>
          <div style={{ textAlign: "right", fontWeight: 700, fontSize: 15, color: T.violet }}>{act}</div>
        </div>
      );
    })}
  </Box>
);

const Spark: React.FC<{ t: number }> = ({ t }) => {
  const pts = CANDLES.slice(-18).map((c) => c.c);
  const lo = Math.min(...pts);
  const hi = Math.max(...pts);
  const w = 120;
  const h = 34;
  const d = pts.map((v, i) => `${i ? "L" : "M"}${((i / (pts.length - 1)) * w).toFixed(1)} ${(h - ((v - lo) / (hi - lo)) * h + Math.sin(t * 2 + i) * 0.6).toFixed(1)}`).join(" ");
  return (
    <svg width={w} height={h} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="spk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f6bff" stopOpacity=".18" />
          <stop offset="1" stopColor="#2f6bff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L${w} ${h} L0 ${h} Z`} fill="url(#spk)" />
      <path d={d} stroke="#2f6bff" strokeWidth="2.2" fill="none" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
};

/** The desktop app (1920×1200 layout) at desktop-timeline time t. enter 0..1 builds the layout piece by piece (used when the phone unfolds). */
export const DeskApp: React.FC<{ t: number; enter?: number; det?: number; cursor?: number; main?: React.ReactNode; active?: number; title?: string; crumb?: string; tabs?: string[]; overlay?: React.ReactNode }> = ({ t, enter = 1, det = 3, cursor, main, active = 0, title = "Cryptocurrency exchange", crumb = "StreamDesk", tabs = ["Buy / Sell", "Create order"], overlay }) => {
  const D = DT;
  const eIn = (a: number, b: number) => Easing.bezier(0.22, 1, 0.36, 1)(Math.max(0, Math.min(1, (enter - a) / (b - a))));
  const tick = Math.sin(t * 1.3) * 6 + Math.sin(t * 3.1) * 3;
  const typed = r(t, D.type0, D.type1) * (1 - r(t, D.reset, D.resetB));
  const usd = (240 * typed).toFixed(2);
  const btc = ((240 * typed) / 10366.18).toFixed(8);
  const deal = r(t, D.create + 0.15, D.create + 0.75) * (1 - r(t, D.reset, D.resetB));
  const prog = r(t, D.esc, D.escB) + r(t, D.pay, D.payB) + r(t, D.rel, D.relB) + r(t, D.relB + 0.2, D.relB + 0.9);
  const st = Math.min(3, Math.floor(prog + 0.001));
  const hover = r(t, D.hover - 0.2, D.hover + 0.2) * (1 - r(t, D.pick + 0.3, D.pick + 0.8));
  const drawer = r(t, D.pick + 0.05, D.pick + 0.6, Easing.bezier(0.22, 1, 0.36, 1)) * (1 - r(t, D.reset, D.resetB));
  const mine = r(t, D.relB + 1.0, D.relB + 1.6, Easing.bezier(0.22, 1, 0.36, 1));
  const rowsIn = (i: number) => r(t, D.rows + i * 0.12, D.rows + 0.5 + i * 0.12);
  const ACT = { x: X0 + COLW + 28 + COLW - 44, y: ROW0 };
  const PANEL = { x: DW - DRW / 2, create: DH - 28 - 26, paid: DH - 28 - 26 };
  const REST: [number, number] = [1080, 900];
  const K: [number, number, number][] = [
    [0, ...REST],
    [5.4, ...REST],
    [D.hover, ACT.x, ACT.y],
    [D.pick + 0.15, ACT.x, ACT.y],
    [D.create - 0.15, PANEL.x, PANEL.create],
    [D.create + 0.4, PANEL.x, PANEL.create],
    [D.rel - 0.15, PANEL.x, PANEL.paid],
    [D.relB + 0.3, PANEL.x, PANEL.paid],
    [D.reset + 0.6, ...REST],
    [D.end, ...REST],
  ];
  let cx = K[0][1];
  let cy = K[0][2];
  for (let i = 0; i < K.length - 1; i++) {
    if (t >= K[i][0] && t <= K[i + 1][0]) {
      const p = smooth((t - K[i][0]) / Math.max(0.001, K[i + 1][0] - K[i][0]));
      cx = K[i][1] + (K[i + 1][1] - K[i][1]) * p;
      cy = K[i][2] + (K[i + 1][2] - K[i][2]) * p;
    } else if (t > K[K.length - 1][0]) {
      cx = K[K.length - 1][1];
      cy = K[K.length - 1][2];
    }
  }
  const clk = (at: number) => r(t, at - 0.1, at) * (1 - r(t, at + 0.05, at + 0.2));
  const down = Math.max(clk(D.pick), clk(D.create), clk(D.rel - 0.05));
  const toast = (at: number, out: number) => r(t, at, at + 0.5, Easing.bezier(0.22, 1, 0.36, 1)) * (1 - r(t, out, out + 0.5));
  const cursorOn = cursor ?? r(t, 5.2, 5.6) * (1 - r(t, D.pushA - 0.4, D.pushA));
  const eSide = eIn(0.05, 0.5);
  const eHead = eIn(0.2, 0.6);
  const eA = eIn(0.3, 0.7);
  const eB = eIn(0.4, 0.82);
  const eC = eIn(0.52, 0.95);
  const up = (e: number) => ({ opacity: e, translate: `0 ${40 * (1 - e)}px` });
  const price = (10366.18 + tick).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (
    <div style={{ position: "relative", width: DW, height: DH, background: `linear-gradient(90deg, #111218 0, #111218 ${SW}px, ${T.page} ${SW}px)`, fontFamily: F, color: T.ink, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, translate: `${-SW * (1 - eSide)}px 0`, zIndex: 3 }}>
        <Side active={active} t={t} />
      </div>
      <div style={{ position: "absolute", left: SW, right: 0, top: 0, height: 150, background: "#fff", borderBottom: `1px solid ${T.line}`, opacity: eHead }}>
        <div style={{ position: "absolute", left: X0 - SW, right: DW - X0 - CW, top: 0, height: 100, display: "flex", alignItems: "center", gap: 24, translate: `0 ${-16 * (1 - eHead)}px` }}>
          <div style={{ flex: 1, fontFamily: MF, fontSize: 30, letterSpacing: "-0.01em" }}>
            <span style={{ fontWeight: 300, color: T.mute }}>{crumb} / </span>
            <span style={{ fontWeight: 500 }}>{title}</span>
          </div>
          <Ic d={WALLET} s={26} c={T.ink} w={1.8} />
          <div style={{ position: "relative" }}>
            <Ic d={P.bell} s={26} c={T.ink} w={1.8} />
            <div style={{ position: "absolute", top: -7, right: -9, width: 19, height: 19, borderRadius: 10, background: T.violet, color: "#fff", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid #fff" }}>2</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontWeight: 700, fontSize: 16, marginLeft: 12 }}>
            <Av src="simon" s={44} /> Michael <Ic d={P.chevD} s={18} c={T.mute} w={2.2} />
          </div>
        </div>
        <div style={{ position: "absolute", left: X0 - SW, top: 100, height: 50, display: "flex", gap: 40 }}>
          {tabs.map((x, i) => (
            <div key={x} style={{ height: 50, display: "flex", alignItems: "center", fontWeight: 700, fontSize: 13, letterSpacing: "0.08em", textTransform: "uppercase", color: i === 0 ? T.violet : T.faint, boxShadow: i === 0 ? `inset 0 -3px 0 ${T.violet}` : "none" }}>{x}</div>
          ))}
        </div>
      </div>
      {main ? (
        <div style={{ position: "absolute", left: X0, top: Y.search, width: CW }}>{main}</div>
      ) : (
        <>
          <div style={{ position: "absolute", left: X0, top: Y.search, width: CW, ...up(eA) }}>
            <Box style={{ height: 72, display: "flex", overflow: "hidden" }}>
              {[
                ["Min. amount", ""],
                ["Max. amount", ""],
                ["Country", "Show all"],
                ["Payment system", "Show all"],
              ].map(([l, v], i) => (
                <div key={l} style={{ flex: 1, padding: "0 22px", display: "flex", alignItems: "center", borderRight: `1px solid ${T.line}` }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: v ? 12.5 : 16, fontWeight: 600, color: T.faint }}>{l}</div>
                    {v && <div style={{ fontSize: 16, fontWeight: 600, color: T.ink2, marginTop: 2 }}>{v}</div>}
                  </div>
                  {v && <Ic d={P.chevD} s={18} c={T.ink2} w={2.2} />}
                </div>
              ))}
              <div style={{ width: 200, background: "linear-gradient(180deg,#3a8df2,#2680eb)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14, letterSpacing: "0.1em" }}>SEARCH</div>
            </Box>
          </div>
          <div style={{ position: "absolute", left: X0, top: Y.market, width: CW, ...up(eB) }}>
            <Box style={{ height: 88, padding: "0 24px", display: "flex", alignItems: "center", gap: 34 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 8px", borderRadius: 26, background: T.page }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 12px 4px 4px", fontWeight: 700, fontSize: 15 }}>
                    <Coin k="btc" s={30} /> BTC <Ic d={P.chevD} s={14} c={T.mute} w={2.4} />
                  </div>
                  <div style={{ width: 38, height: 38, borderRadius: 19, background: "#fff", boxShadow: "0 4px 12px rgba(17,18,24,.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Ic d="M7 7h11l-3-3M17 17H6l3 3" s={20} c={T.ink} w={2} />
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 4px 4px 12px", fontWeight: 700, fontSize: 15 }}>
                    USD <Ic d={P.chevD} s={14} c={T.mute} w={2.4} /> <Coin k="usd" s={30} />
                  </div>
                </div>
                <div>
                  <Cap>Last price</Cap>
                  <div style={{ fontWeight: 700, fontSize: 18, marginTop: 3 }}>{price} USD</div>
                </div>
                <Spark t={t} />
                {[
                  ["In 24 hours", "+241.06", "+2.41%", T.green],
                  ["In a week", "−128.40", "−1.22%", T.red],
                  ["24h volume", "1,284 BTC", "", T.ink],
                ].map(([l, v, pc, c]) => (
                  <div key={l}>
                    <Cap>{l}</Cap>
                    <div style={{ fontWeight: 700, fontSize: 18, marginTop: 3 }}>
                      {v} {pc && <span style={{ color: c, fontSize: 15 }}>{pc}</span>}
                    </div>
                  </div>
                ))}
                <div style={{ flex: 1 }} />
                <div style={{ padding: "10px 16px", borderRadius: 10, boxShadow: `inset 0 0 0 1.5px ${T.line}`, fontWeight: 700, fontSize: 13, letterSpacing: "0.08em", display: "flex", gap: 8, alignItems: "center" }}>
                  MORE <Ic d={P.chevD} s={14} c={T.ink} w={2.4} />
                </div>
            </Box>
          </div>
          <div style={{ position: "absolute", left: X0, top: Y.orders, width: CW, display: "flex", gap: 28, ...up(eC) }}>
            <Orders title="Buy orders" who="Buyer" act="Sell" rows={BUYO} rowsIn={rowsIn} />
            <Orders title="Sell orders" who="Seller" act="Buy" rows={SELL} hl={hover} rowsIn={rowsIn} />
          </div>
          <div style={{ position: "absolute", left: X0, top: Y.mine, width: CW, ...up(eC) }}>
            <Box style={{ height: 84, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontSize: 17, fontWeight: 600, color: T.mute, opacity: 1 - mine }}>
                <Ic d={P.deals} s={26} c={T.faint} w={1.8} /> You have not placed any orders yet
              </div>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 18, padding: "0 26px", opacity: mine, translate: `0 ${20 * (1 - mine)}px` }}>
                <Cap style={{ width: 110 }}>My orders</Cap>
                <Av src="alex" s={40} ok />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>Order #48213 · bought 0.02315213 BTC from Alexander P.</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: T.mute }}>240.00 USD via PayPal · released by the smart contract</div>
                </div>
                <Badge tone="green">Completed</Badge>
              </div>
            </Box>
          </div>
          {drawer > 0 && <div style={{ position: "absolute", inset: 0, background: `rgba(10,11,16,${0.3 * drawer})`, zIndex: 12 }} />}
          <div style={{ position: "absolute", top: 0, right: 0, width: DRW, height: DH, background: "#fff", boxShadow: "-30px 0 80px rgba(10,11,16,.22)", translate: `${(DRW + 80) * (1 - drawer)}px 0`, zIndex: 14 }}>
            <div style={{ height: 76, display: "flex", alignItems: "center", padding: "0 28px", borderBottom: `1px solid ${T.line}` }}>
              <Swap prog={deal * 0.28 + 0.72} style={{ flex: 1 }} items={["Buy bitcoin", "Deal #48213"].map((x) => <div key={x} style={{ fontFamily: MF, fontWeight: 500, fontSize: 24 }}>{x}</div>)} />
              <Ic d={P.x} s={24} c={T.mute} w={2.2} />
            </div>
            <div style={{ position: "absolute", left: 28, right: 28, top: 98, bottom: 28 }}>
              <div style={{ opacity: 1 - deal, translate: `${-30 * deal}px 0`, position: "absolute", inset: 0 }}>
                <div style={{ display: "flex", height: 44, borderRadius: 14, background: "#eceef4", padding: 4, boxSizing: "border-box" }}>
                  <div style={{ flex: 1, borderRadius: 11, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 15, color: T.violet, boxShadow: "0 2px 6px rgba(17,18,24,.08)" }}>Buy</div>
                  <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 15, color: T.mute }}>Sell</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "18px 0 14px" }}>
                  <Av src="alex" s={34} ok />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>Alexander P.</div>
                    <div style={{ fontWeight: 600, fontSize: 12, color: T.mute }}>1,284 deals · 99.2% completed</div>
                  </div>
                  <Badge tone="green">Online</Badge>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <Field l="You give" v={usd} coin="usd" unit="USD" focus={r(t, D.type0 - 0.2, D.type0) * (1 - r(t, D.type1 + 0.2, D.type1 + 0.5))} />
                  <Field l="You get" v={btc} coin="btc" unit="BTC" />
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: T.mute, margin: "10px 2px" }}>1 BTC = 10,366.18 USD · price locked for 15 min</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: T.mute, margin: "14px 2px 6px" }}>Payment system</div>
                <div style={{ display: "flex", gap: 8 }}>
                  {["PayPal", "Bank card"].map((x, i) => (
                    <div key={x} style={{ height: 38, padding: "0 14px 0 8px", borderRadius: 12, display: "flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: 14, background: "#fff", color: T.ink, boxShadow: `inset 0 0 0 ${i === 0 ? 2 : 1.2}px ${i === 0 ? T.violet : T.line}` }}>
                      <PayIco m={x} s={22} /> {x}
                    </div>
                  ))}
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: T.mute, margin: "14px 2px 6px" }}>Your BTC address</div>
                <div style={{ borderRadius: 12, padding: "11px 14px", background: T.page, boxShadow: `inset 0 0 0 1.5px ${T.line}`, fontSize: 14, fontWeight: 700 }}>1Cu2AAoSv8LPYZAzAAA6X3FCbz7jAvZyAA</div>
                <div style={{ display: "flex", gap: 10, alignItems: "center", margin: "16px 2px", padding: 12, borderRadius: 14, background: "linear-gradient(135deg,#e7f0fd,#e6f8ee)" }}>
                  <Ic d={P.shield} s={22} c={T.violet} w={2} />
                  <div style={{ fontSize: 13, fontWeight: 600, color: T.ink2, lineHeight: "18px" }}>The seller’s BTC is locked in a smart contract until your payment arrives</div>
                </div>
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 52, borderRadius: 12, background: "linear-gradient(180deg,#3a8df2,#2680eb)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14, letterSpacing: "0.08em", boxShadow: "0 8px 20px rgba(38,128,235,.3)", opacity: 0.45 + 0.55 * typed }}>CREATE ORDER</div>
              </div>
              <div style={{ opacity: deal, translate: `${30 * (1 - deal)}px 0`, position: "absolute", inset: 0 }}>
                <div style={{ display: "flex", alignItems: "center" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: T.mute }}>Buying from Alexander P.</div>
                    <Swap prog={prog} items={["Locking seller’s BTC", "Pay Alexander via PayPal", "Waiting for the seller", "BTC is on its way"].map((x) => <div key={x} style={{ fontSize: 21, fontWeight: 700 }}>{x}</div>)} />
                  </div>
                  <Swap prog={prog} style={{ justifyItems: "end" }} items={(["violet", "amber", "violet", "green"] as const).map((tn, k) => <Badge key={k} tone={tn}>{["Escrow", "Awaiting payment", "Paid", "Completed"][k]}</Badge>)} />
                </div>
                <div style={{ position: "relative", height: 30, margin: "22px 10px 0" }}>
                  <div style={{ position: "absolute", left: 0, right: 0, top: 13, height: 5, borderRadius: 3, background: T.line }} />
                  <div style={{ position: "absolute", left: 0, top: 13, height: 5, borderRadius: 3, width: `${(Math.min(3, prog) / 3) * 100}%`, background: `linear-gradient(90deg, ${T.violet}, ${T.green})` }} />
                  {STEPS.map((x, i) => {
                    const on = Math.max(0, Math.min(1, (prog - i) * 4 + 1));
                    return (
                      <div key={x} style={{ position: "absolute", left: `${(i / 3) * 100}%`, top: 0, translate: "-50% 0", width: 30, height: 30, borderRadius: 15, background: `rgba(${i === 3 ? "18,183,106" : "38,128,235"},${on})`, boxShadow: `inset 0 0 0 2px ${on > 0.5 ? "transparent" : T.line}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <div style={{ opacity: on }}>
                          <Ic d={P.check} s={15} c="#fff" w={3.2} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", margin: "10px 0 0", fontSize: 12.5, fontWeight: 700, color: T.mute }}>
                  {STEPS.map((x) => (
                    <span key={x}>{x}</span>
                  ))}
                </div>
                <div style={{ marginTop: 22, borderRadius: 18, boxShadow: `inset 0 0 0 1.5px ${T.line}` }}>
                  {[
                    ["Send to", "PayPal · a.petrov@mail.com"],
                    ["Amount", "240.00 USD"],
                    ["Comment", "Order 48213"],
                    ["You get", "0.02315213 BTC"],
                    ["Smart contract", st >= 3 ? "Released" : st >= 1 ? "0.02315213 BTC locked" : "Locking…"],
                    ["Pay within", st === 1 ? (() => { const x = 899 - Math.floor(Math.max(0, t - D.pay) * 2); return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, "0")}`; })() : st > 1 ? "Paid" : "15:00"],
                  ].map(([k, v], i) => (
                    <div key={k} style={{ display: "flex", padding: "12px 16px", borderTop: i ? `1px solid ${T.line}` : "none", fontSize: 14 }}>
                      <span style={{ flex: 1, color: T.mute, fontWeight: 600 }}>{k}</span>
                      <span style={{ fontWeight: 700 }}>{v}</span>
                    </div>
                  ))}
                </div>
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>
                  <Swap
                    prog={prog}
                    items={["Locking BTC…", "I’ve paid", "Waiting for confirmation…", "Open receipt"].map((x, k) => (
                      <div key={x} style={{ height: 52, borderRadius: 12, background: k === 1 ? "linear-gradient(180deg,#23c47c,#12b76a)" : k === 3 ? "linear-gradient(180deg,#3a8df2,#2680eb)" : T.violetSoft, color: k === 1 || k === 3 ? "#fff" : T.violet, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14, letterSpacing: "0.08em", textTransform: "uppercase" }}>{x}</div>
                    ))}
                  />
                </div>
              </div>
            </div>
          </div>
        </>
      )}
      {[
        { at: D.toast1, out: D.toast2 - 0.2, icon: P.lock, c: T.violet, bg: T.violetSoft, tt: "BTC locked in the smart contract", ss: "Order #48213 · pay within 15 min" },
        { at: D.toast2, out: D.reset, icon: P.check, c: T.green, bg: T.greenSoft, tt: "Deal completed", ss: "0.02315213 BTC sent to your address" },
      ].map((n, i) => {
        const v = main ? 0 : toast(n.at, n.out);
        if (v <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", left: (DW - 440) / 2 + 40, top: 24, width: 440, opacity: v, translate: `0 ${(1 - v) * -20}px`, display: "flex", gap: 12, alignItems: "center", padding: "14px 16px", borderRadius: 18, background: "#fff", boxShadow: "0 18px 40px rgba(17,18,24,.18)", zIndex: 20 }}>
            <div style={{ width: 40, height: 40, borderRadius: 13, background: n.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Ic d={n.icon} s={20} c={n.c} w={2.2} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{n.tt}</div>
              <div style={{ fontWeight: 600, fontSize: 13, color: T.mute }}>{n.ss}</div>
            </div>
          </div>
        );
      })}
      {overlay}
      <div style={{ opacity: cursorOn, position: "absolute", inset: 0, zIndex: 30, pointerEvents: "none" }}>
        <Cursor x={cx} y={cy} down={down} />
      </div>
    </div>
  );
};

/** Camera wrapper for a standalone desktop cover (kept for reference) */
export const DeskCover: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const D = DT;
  const pull = r(t, D.pullA, D.pullB, soft);
  const push = r(t, D.pushA, D.end, Easing.bezier(0.5, 0, 0.3, 1));
  const S0 = 2.6;
  const s = S0 + (1 - S0) * pull + (S0 - 1) * push;
  const m = (s - 1) / (S0 - 1);
  const det = interpolate(t, [1.6, 2.6, 3.4, 4.3], [0, 1, 2, 3], cl) * (1 - push);
  const CX = (232 + 34 + 530) * 0.75;
  const CY = (98 + 260) * 0.75;
  return (
    <AbsoluteFill style={{ fontFamily: F, background: "#0d0b14", overflow: "hidden" }}>
      <style>{fontCss2}</style>
      <AbsoluteFill style={{ transformOrigin: `${CX}px ${CY}px`, transform: `translate(${(720 - CX) * m}px, ${(450 - CY) * m}px) scale(${s})` }}>
        <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", scale: "0.75" }}>
          <DeskApp t={t} det={det} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
