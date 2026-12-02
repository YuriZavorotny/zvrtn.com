import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { F, T, fontCss2 } from "./theme";
import { MF } from "./theme";
import { Av, Badge, Coin, Ic, P, Wordmark } from "./ui";
import { CANDLES } from "./screens";

/** Desktop web app cover: chart close-up, slow pull-back, then a deal made inside the interface. Loops on its first frame. */
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const smooth = Easing.bezier(0.45, 0, 0.2, 1);
const soft = Easing.bezier(0.33, 0, 0.15, 1);
const r = (t: number, a: number, b: number, e = smooth) => interpolate(t, [a, b], [0, 1], { ...cl, easing: e });
const BLUE = "#2f6bff";

export const DT = { hold: 1.2, pullA: 1.2, pullB: 5.2, rows: 4.6, hover: 6.4, pick: 7.2, type0: 7.4, type1: 8.4, create: 9.6, esc: 10.0, escB: 11.0, pay: 11.4, payB: 12.4, rel: 12.8, relB: 13.6, toast1: 10.9, toast2: 13.7, reset: 15.6, resetB: 16.4, pushA: 16.6, end: 18.6 };

/* ---------- chart ---------- */
const Chart: React.FC<{ w: number; h: number; det: number; draw: number; tick: number }> = ({ w, h, det, draw, tick }) => {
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

/* ---------- pieces ---------- */
const Side: React.FC<{ active?: number }> = ({ active = 0 }) => (
  <div style={{ width: 232, background: `linear-gradient(180deg, ${T.navy} 0%, #0c1a45 100%)`, padding: "22px 16px", display: "flex", flexDirection: "column", gap: 4, boxSizing: "border-box" }}>
    <div style={{ margin: "0 4px 30px" }}>
      <Wordmark s={13} />
    </div>
    {[
      [P.market, "Exchange"],
      [P.deals, "My deals"],
      [P.users, "Referrals"],
      [P.card, "Payment details"],
      [P.bell, "Notifications"],
    ].map(([d, l], ii) => ({ d, l, on: ii === active })).map(({ d, l, on }) => (
      <div key={l as string} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 12px", borderRadius: 10, background: on ? "rgba(255,255,255,.1)" : "transparent", color: on ? "#fff" : T.lav, fontWeight: 500, fontSize: 15 }}>
        <Ic d={d as string} s={20} c={on ? "#fff" : T.lav} w={2} /> {l as string}
      </div>
    ))}
    <div style={{ flex: 1 }} />
    <div style={{ borderRadius: 16, padding: 14, background: "linear-gradient(140deg,#2f5fd0,#1d3a8a)", color: "#fff" }}>
      <div style={{ fontSize: 12, fontWeight: 600, opacity: 0.8 }}>Your tariff</div>
      <div style={{ fontSize: 18, fontWeight: 700 }}>Premium</div>
      <div style={{ fontSize: 12, fontWeight: 600, opacity: 0.85, marginTop: 6 }}>Over-limit fee 0%</div>
    </div>
  </div>
);
const OFF = [
  { n: "Alexander P.", av: "alex", rate: "10,366.18", lim: "50 – 2,000", pay: "PayPal, Bank card", deals: "1,284", pct: "99.2%" },
  { n: "Helen Dominik", av: "helen", rate: "10,371.40", lim: "100 – 5,000", pay: "PayPal", deals: "862", pct: "98.7%" },
  { n: "Sam Smith", av: "sam", rate: "10,388.05", lim: "20 – 800", pay: "Bank card, Skrill", deals: "410", pct: "97.9%" },
  { n: "Wendy Bekken", av: "wendy", rate: "10,392.60", lim: "50 – 1,500", pay: "PayPal", deals: "233", pct: "99.0%" },
  { n: "Sara Bailey", av: "sara", rate: "10,398.10", lim: "200 – 3,000", pay: "Bank card", deals: "198", pct: "98.4%" },
  { n: "James Reed", av: "james", rate: "10,404.75", lim: "30 – 600", pay: "PayPal, Skrill", deals: "121", pct: "97.5%" },
];
const Box: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: "#fff", borderRadius: 22, boxShadow: "0 1px 2px rgba(22,20,46,.04), 0 10px 30px rgba(22,20,46,.06)", ...style }}>{children}</div>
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
    <path d="M4 2.5v17l4.6-4.3 3 6.3 2.7-1.3-3-6.2h6.2z" fill="#16142e" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
  </svg>
);

/** The desktop app (1920×1200 layout) at desktop-timeline time t. enter 0..1 builds the layout piece by piece (used when the phone unfolds). */
export const DeskApp: React.FC<{ t: number; enter?: number; det?: number; cursor?: number; main?: React.ReactNode; active?: number; title?: string; crumb?: string; overlay?: React.ReactNode }> = ({ t, enter = 1, det = 3, cursor, main, active = 0, title = "Buy bitcoin", crumb = "StreamDesk / Exchange", overlay }) => {
  const D = DT;
  const draw = 1;
  const eIn = (a: number, b: number) => Easing.bezier(0.22, 1, 0.36, 1)(Math.max(0, Math.min(1, (enter - a) / (b - a))));
  const tick = Math.sin(t * 1.3) * 6 + Math.sin(t * 3.1) * 3;
  // order panel state
  const typed = r(t, D.type0, D.type1) * (1 - r(t, D.reset, D.resetB));
  const usd = (240 * typed).toFixed(2);
  const btc = ((240 * typed) / 10366.18).toFixed(8);
  const deal = r(t, D.create + 0.15, D.create + 0.75) * (1 - r(t, D.reset, D.resetB));
  const prog = r(t, D.esc, D.escB) + r(t, D.pay, D.payB) + r(t, D.rel, D.relB) + r(t, D.relB + 0.2, D.relB + 0.9);
  const st = Math.min(3, Math.floor(prog + 0.001));
  const hover = r(t, D.hover - 0.2, D.hover + 0.2) * (1 - r(t, D.reset, D.resetB));
  const rowsIn = (i: number) => r(t, D.rows + i * 0.12, D.rows + 0.5 + i * 0.12);
  // cursor path (seconds → points), eased between keyframes
  const K: [number, number, number][] = [
    [0, 1500, 1010],
    [5.4, 1500, 1010],
    [D.hover, 933, 652],
    [D.pick + 0.15, 933, 652],
    [D.create - 0.15, 1616, 715],
    [D.create + 0.4, 1616, 715],
    [D.rel - 0.15, 1616, 1085],
    [D.relB + 0.3, 1616, 1085],
    [D.reset + 0.6, 1500, 1010],
    [D.end, 1500, 1010],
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
  const eSide = eIn(0.1, 0.55);
  const eHead = eIn(0.25, 0.7);
  const eMain = eIn(0.3, 0.85);
  const ePanel = eIn(0.45, 1);
  return (
        <div style={{ position: "relative", width: 1920, height: 1200, background: T.page, display: "flex", fontFamily: F, color: T.ink, overflow: "hidden" }}>
          <div style={{ translate: `${-240 * (1 - eSide)}px 0`, display: "flex" }}>
            <Side active={active} />
          </div>
          <div style={{ flex: 1, padding: "0 34px", boxSizing: "border-box" }}>
            <div style={{ height: 98, display: "flex", alignItems: "center", gap: 16, opacity: eHead, translate: `0 ${-20 * (1 - eHead)}px` }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: T.mute }}>{crumb}</div>
                <div style={{ fontSize: 26, fontWeight: 700 }}>{title}</div>
              </div>
              <div style={{ width: 260, height: 42, borderRadius: 13, background: "#fff", boxShadow: `inset 0 0 0 1.2px ${T.line}`, display: "flex", alignItems: "center", gap: 8, padding: "0 14px", color: T.faint, fontWeight: 600, fontSize: 14 }}>
                <Ic d={P.search} s={17} c={T.faint} /> Search offers
              </div>
              <div style={{ position: "relative", width: 42, height: 42, borderRadius: 13, background: "#fff", boxShadow: `inset 0 0 0 1.2px ${T.line}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Ic d={P.bell} s={20} />
                <div style={{ position: "absolute", top: 7, right: 8, width: 9, height: 9, borderRadius: 5, background: T.red, border: "2px solid #fff" }} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, fontSize: 15 }}>
                <Av src="simon" s={40} /> Michael
              </div>
            </div>
            {main ?? (<div style={{ display: "flex", gap: 22 }}>
              <div style={{ width: 1060, display: "flex", flexDirection: "column", gap: 20, opacity: eMain, scale: `${0.94 + 0.06 * eMain}`, transformOrigin: "50% 0" }}>
                <Box style={{ padding: "20px 24px 18px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <Coin k="btc" s={34} />
                    <div style={{ fontFamily: MF, fontWeight: 500, fontSize: 19 }}>BTC / USD</div>
                    <div style={{ fontFamily: MF, fontWeight: 500, fontSize: 24, marginLeft: 14, letterSpacing: "-0.02em" }}>{(10366.18 + tick).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                    <div style={{ opacity: Math.min(1, det), scale: `${0.8 + 0.2 * Math.min(1, det)}` }}>
                      <Badge tone="green">+2.41% · 24h</Badge>
                    </div>
                    <div style={{ flex: 1 }} />
                    <div style={{ display: "flex", gap: 4, opacity: Math.max(0, Math.min(1, det - 2)) }}>
                      {["1H", "4H", "1D", "1W"].map((x, i) => (
                        <div key={x} style={{ padding: "6px 11px", borderRadius: 9, fontSize: 13, fontWeight: 700, background: i === 2 ? T.ink : "transparent", color: i === 2 ? "#fff" : T.mute }}>{x}</div>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 28, marginTop: 10, fontSize: 13, fontWeight: 700, color: T.mute, opacity: Math.max(0, Math.min(1, det - 1.4)) }}>
                    <span>24h high <b style={{ color: T.ink }}>10,412.30</b></span>
                    <span>24h low <b style={{ color: T.ink }}>9,402.15</b></span>
                    <span>24h volume <b style={{ color: T.ink }}>1,284 BTC</b></span>
                    <span>Offers <b style={{ color: T.ink }}>142</b></span>
                  </div>
                  <div style={{ marginTop: 16 }}>
                    <Chart w={1012} h={290} det={det} draw={draw} tick={tick} />
                  </div>
                </Box>
                <Box style={{ padding: "8px 0" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "2.1fr 1.2fr 1.2fr 1.4fr .9fr", padding: "10px 24px", fontSize: 12.5, fontWeight: 700, color: T.mute }}>
                    <span>Seller</span>
                    <span>Price, USD</span>
                    <span>Limit, USD</span>
                    <span>Payment</span>
                    <span style={{ textAlign: "right" }}>Deals</span>
                  </div>
                  {OFF.map((o, i) => {
                    const v = rowsIn(i);
                    const hl = i === 0 ? hover : 0;
                    return (
                      <div key={o.n} style={{ display: "grid", gridTemplateColumns: "2.1fr 1.2fr 1.2fr 1.4fr .9fr", alignItems: "center", padding: "11px 24px", borderTop: `1px solid ${T.line}`, opacity: v, translate: `0 ${(1 - v) * 14}px`, background: `rgba(38,128,235,${0.06 * hl})`, boxShadow: hl ? `inset 3px 0 0 rgba(38,128,235,${hl})` : "none" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, fontSize: 15 }}>
                          <Av src={o.av} s={32} ok /> {o.n}
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>{o.rate}</div>
                        <div style={{ fontWeight: 600, fontSize: 14, color: T.ink2 }}>{o.lim}</div>
                        <div style={{ fontWeight: 600, fontSize: 14, color: T.ink2 }}>{o.pay}</div>
                        <div style={{ textAlign: "right", fontWeight: 700, fontSize: 14 }}>
                          {o.deals} <span style={{ color: T.green }}>{o.pct}</span>
                        </div>
                      </div>
                    );
                  })}
                </Box>
              </div>
              <div style={{ flex: 1, position: "relative", opacity: ePanel, translate: `${80 * (1 - ePanel)}px 0` }}>
                <Box style={{ padding: 26, height: 1040, boxSizing: "border-box", position: "relative", overflow: "hidden" }}>
                  <div style={{ opacity: 1 - deal, translate: `${-30 * deal}px 0`, position: "absolute", inset: 26 }}>
                    <div style={{ display: "flex", height: 44, borderRadius: 14, background: "#ebe9f6", padding: 4, boxSizing: "border-box" }}>
                      <div style={{ flex: 1, borderRadius: 11, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 15, color: T.green, boxShadow: "0 2px 6px rgba(22,20,46,.08)" }}>Buy</div>
                      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 15, color: T.mute }}>Sell</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "18px 0 14px", opacity: r(t, D.pick, D.pick + 0.4) * (1 - r(t, D.reset, D.resetB)) }}>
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
                    <div style={{ display: "flex", gap: 18, margin: "6px 2px 14px", fontSize: 14, fontWeight: 700 }}>
                      {["Limited", "Market"].map((x, i) => (
                        <div key={x} style={{ display: "flex", alignItems: "center", gap: 8, color: i === 0 ? T.ink : T.mute }}>
                          <div style={{ width: 18, height: 18, borderRadius: 9, boxShadow: `inset 0 0 0 ${i === 0 ? 6 : 2}px ${i === 0 ? T.violet : T.line}` }} /> {x}
                        </div>
                      ))}
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: T.mute, margin: "0 2px 6px" }}>Payment system</div>
                    <div style={{ display: "flex", gap: 8 }}>
                      {["PayPal", "Bank card"].map((x, i) => (
                        <div key={x} style={{ padding: "8px 14px", borderRadius: 12, fontWeight: 700, fontSize: 14, background: i === 0 ? T.ink : "#fff", color: i === 0 ? "#fff" : T.ink2, boxShadow: i === 0 ? "none" : `inset 0 0 0 1.2px ${T.line}` }}>{x}</div>
                      ))}
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: T.mute, margin: "14px 2px 6px" }}>Your BTC address</div>
                    <div style={{ borderRadius: 12, padding: "11px 14px", background: T.page, boxShadow: `inset 0 0 0 1.5px ${T.line}`, fontSize: 14, fontWeight: 700 }}>1Cu2AAoSv8LPYZAzAAA6X3FCbz7jAvZyAA</div>
                    <div style={{ display: "flex", gap: 10, alignItems: "center", margin: "16px 2px", padding: 12, borderRadius: 14, background: "linear-gradient(135deg,#e7f0fd,#e6f8ee)" }}>
                      <Ic d={P.shield} s={22} c={T.violet} w={2} />
                      <div style={{ fontSize: 13, fontWeight: 600, color: T.ink2, lineHeight: "18px" }}>The seller’s BTC is locked in a smart contract until your payment arrives</div>
                    </div>
                    <div style={{ height: 52, borderRadius: 18, background: "linear-gradient(180deg,#3d8ff0,#6b4eff)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 16, boxShadow: "0 8px 20px rgba(38,128,235,.3)", opacity: 0.45 + 0.55 * typed }}>Create order</div>
                  </div>
                  <div style={{ opacity: deal, translate: `${30 * (1 - deal)}px 0`, position: "absolute", inset: 26 }}>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: T.mute }}>Order #48213</div>
                        <div style={{ fontSize: 21, fontWeight: 700 }}>{["Locking seller’s BTC", "Pay Alexander via PayPal", "Waiting for the seller", "BTC is on its way"][st]}</div>
                      </div>
                      <Badge tone={st === 3 ? "green" : st === 1 ? "amber" : "violet"}>{["Escrow", "Awaiting payment", "Paid", "Completed"][st]}</Badge>
                    </div>
                    <div style={{ position: "relative", height: 30, margin: "22px 10px 0" }}>
                      <div style={{ position: "absolute", left: 0, right: 0, top: 13, height: 5, borderRadius: 3, background: T.line }} />
                      <div style={{ position: "absolute", left: 0, top: 13, height: 5, borderRadius: 3, width: `${(Math.min(3, prog) / 3) * 100}%`, background: `linear-gradient(90deg, ${T.violet}, ${T.green})` }} />
                      {STEPS.map((x, i) => {
                        const on = Math.max(0, Math.min(1, (prog - i) * 4 + 1));
                        return (
                          <div key={x} style={{ position: "absolute", left: `${(i / 3) * 100}%`, top: 0, translate: "-50% 0", width: 30, height: 30, borderRadius: 15, background: `rgba(${i === 3 ? "18,183,106" : "107,78,255"},${on})`, boxShadow: `inset 0 0 0 2px ${on > 0.5 ? "transparent" : T.line}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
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
                    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 52, borderRadius: 18, background: st === 1 ? "linear-gradient(180deg,#23c47c,#12b76a)" : st === 3 ? "linear-gradient(180deg,#3d8ff0,#6b4eff)" : T.violetSoft, color: st === 1 || st === 3 ? "#fff" : T.violet, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 16 }}>
                      {["Locking BTC…", "I’ve paid", "Waiting for confirmation…", "Open receipt"][st]}
                    </div>
                  </div>
                </Box>
              </div>
            </div>)}
          </div>
          {[
            { at: D.toast1, out: D.toast2 - 0.2, icon: P.lock, c: T.violet, bg: T.violetSoft, tt: "BTC locked in the smart contract", ss: "Order #48213 · pay within 15 min" },
            { at: D.toast2, out: D.reset, icon: P.check, c: T.green, bg: T.greenSoft, tt: "Deal completed", ss: "0.02315213 BTC sent to your address" },
          ].map((n, i) => {
            const v = toast(n.at, n.out);
            if (v <= 0) return null;
            return (
              <div key={i} style={{ position: "absolute", left: 560, top: 20, width: 420, opacity: v, translate: `0 ${(1 - v) * -20}px`, display: "flex", gap: 12, alignItems: "center", padding: "14px 16px", borderRadius: 18, background: "#fff", boxShadow: "0 18px 40px rgba(22,20,46,.16)", zIndex: 20 }}>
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
          <div style={{ opacity: cursorOn }}>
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
