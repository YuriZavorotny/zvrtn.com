import React from "react";
import { Img, staticFile } from "remotion";
import { INK_BAR } from "./brand";
import { F, MF, T } from "./theme";
import { LogoMark } from "../sd/ui";

export const P = {
  check: "M5 12.5l4.5 4.5L19 7.5",
  chevD: "M6 9l6 6 6-6",
  chevR: "M9 6l6 6-6 6",
  chevL: "M15 6l-6 6 6 6",
  shield: "M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z",
  lock: "M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9.5h-13z",
  clock: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5V12l3 2",
  copy: "M9 9h10.5v10.5H9zM15 9V4.5H4.5V15H9",
  bell: "M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0",
  market: "M4 19V5M4 19h16M8 15l3.5-4 3 2.5L20 7",
  deals: "M4 7h16M4 12h16M4 17h10",
  users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c.6-3.6 3-5.5 6-5.5s5.4 1.9 6 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.8c1.7.7 2.8 2.4 3 5.2",
  user: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 21c.8-4.3 3.7-6.5 7.5-6.5s6.7 2.2 7.5 6.5",
  filter: "M4 6h16M7 12h10M10 18h4",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4",
  card: "M3.5 6.5h17v11h-17zM3.5 10h17",
  plus: "M12 5v14M5 12h14",
  x: "M6 6l12 12M18 6 6 18",
  star: "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z",
  idcard: "M3.5 5.5h17v13h-17zM7 10a2 2 0 1 0 4 0 2 2 0 0 0-4 0M6 15.5c.6-1.5 1.8-2.3 3-2.3s2.4.8 3 2.3M14 9.5h4M14 13h4",
  arrowUR: "M7 17 17 7M9 7h8v8",
  arrowDL: "M17 7 7 17M15 17H7V9",
};

export const Ic: React.FC<{ d: string; s?: number; c?: string; w?: number; fill?: string }> = ({ d, s = 20, c = T.ink, w = 1.8, fill = "none" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d={d} />
  </svg>
);

/** Flat coin badge used inside the UI */
export const Coin: React.FC<{ k: "btc" | "eth" | "usdt" | "usd" | "stm"; s?: number }> = ({ k, s = 36 }) => {
  const bg = { btc: T.btc, eth: T.eth, usdt: T.usdt, usd: "#1f9d57", stm: T.violet }[k];
  const sym = { btc: "₿", eth: "Ξ", usdt: "₮", usd: "$", stm: "S" }[k];
  return (
    <div style={{ width: s, height: s, borderRadius: "50%", background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,.35), rgba(255,255,255,0) 55%), ${bg}`, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: F, fontWeight: 800, fontSize: s * 0.5, flexShrink: 0, boxShadow: "inset 0 -2px 0 rgba(0,0,0,.12)" }}>
      {sym}
    </div>
  );
};

export const Av: React.FC<{ src: string; s?: number; ok?: boolean; ring?: string }> = ({ src, s = 40, ok, ring }) => (
  <div style={{ position: "relative", width: s, height: s, flexShrink: 0 }}>
    <div style={{ width: s, height: s, borderRadius: "50%", overflow: "hidden", boxShadow: ring ? `0 0 0 2px #fff, 0 0 0 4px ${ring}` : "none" }}>
      <Img src={staticFile(`sd/${src}.jpg`)} style={{ width: s, height: s, objectFit: "cover" }} />
    </div>
    {ok && (
      <div style={{ position: "absolute", right: -2, bottom: -2, width: s * 0.4, height: s * 0.4, borderRadius: "50%", background: T.violet, border: "2px solid #fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Ic d={P.check} s={s * 0.24} c="#fff" w={3.4} />
      </div>
    )}
  </div>
);

export const Btn: React.FC<{ children: React.ReactNode; kind?: "primary" | "soft" | "ghost" | "green"; h?: number; press?: number; w?: number | string; fs?: number }> = ({ children, kind = "primary", h = 52, press = 0, w = "100%", fs = 16 }) => {
  const st = {
    primary: { bg: `linear-gradient(180deg, #3d8ff0 0%, ${T.violet} 100%)`, c: "#fff", sh: "0 8px 20px rgba(38,128,235,.32)" },
    green: { bg: `linear-gradient(180deg, #23c47c 0%, ${T.green} 100%)`, c: "#fff", sh: "0 8px 20px rgba(18,183,106,.3)" },
    soft: { bg: T.violetSoft, c: T.violet, sh: "none" },
    ghost: { bg: "#fff", c: T.ink, sh: `inset 0 0 0 1.5px ${T.line}` },
  }[kind];
  return (
    <div style={{ height: h, width: w, borderRadius: h / 4.3, background: st.bg, color: st.c, boxShadow: st.sh, fontFamily: F, fontWeight: 700, fontSize: fs, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, scale: `${1 - 0.04 * press}`, filter: `brightness(${1 - 0.08 * press})` }}>
      {children}
    </div>
  );
};

export const Chip: React.FC<{ children: React.ReactNode; on?: boolean; small?: boolean }> = ({ children, on, small }) => (
  <div style={{ height: small ? 24 : 32, padding: small ? "0 9px" : "0 13px", borderRadius: 16, background: on ? T.ink : "#fff", color: on ? "#fff" : T.ink2, boxShadow: on ? "none" : `inset 0 0 0 1.2px ${T.line}`, fontFamily: F, fontWeight: 700, fontSize: small ? 11 : 13, display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/** Payment method mark: a neutral monogram or card icon, not the brand logo */
export const PayIco: React.FC<{ m: string; s?: number }> = ({ m, s = 18 }) => {
  const k = m.toLowerCase();
  const [c, txt] = k.startsWith("paypal") ? ["#1d4fb8", "P"] : k.startsWith("skrill") ? ["#8a2b72", "S"] : [T.ink2, ""];
  return (
    <svg width={s} height={s} viewBox="0 0 20 20" style={{ flexShrink: 0, display: "block" }}>
      <circle cx="10" cy="10" r="10" fill="#eef0f6" />
      {txt ? (
        <text x="10" y="10" dy="0.36em" textAnchor="middle" fontFamily="Roboto, sans-serif" fontWeight="700" fontSize="10.5" fill={c}>{txt}</text>
      ) : (
        <g fill="none" stroke={c} strokeWidth="1.5" strokeLinejoin="round">
          <rect x="5" y="6.5" width="10" height="7" rx="1.6" />
          <path d="M5 9h10" />
        </g>
      )}
    </svg>
  );
};
export const Pay: React.FC<{ m: string; small?: boolean }> = ({ m, small }) => (
  <div style={{ height: small ? 24 : 32, padding: small ? "0 9px 0 4px" : "0 13px 0 6px", borderRadius: 16, background: "#fff", color: T.ink2, boxShadow: `inset 0 0 0 1.2px ${T.line}`, fontFamily: F, fontWeight: 700, fontSize: small ? 11 : 13, display: "flex", alignItems: "center", gap: small ? 5 : 7, whiteSpace: "nowrap" }}>
    <PayIco m={m} s={small ? 16 : 20} />
    {m}
  </div>
);

/** Cross-fades between states instead of swapping them on one frame. prog is continuous: floor(prog) is the state, the last quarter of each step blends into the next. */
const sm = (x: number) => {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
};
export const Swap: React.FC<{ prog: number; items: React.ReactNode[]; style?: React.CSSProperties }> = ({ prog, items, style }) => {
  const n = items.length;
  const i = Math.max(0, Math.min(n - 1, Math.floor(prog)));
  const a = i < n - 1 ? sm((prog - i - 0.72) / 0.28) : 0;
  return (
    <div style={{ display: "grid", ...style }}>
      <div style={{ gridArea: "1 / 1", opacity: 1 - a, translate: `0 ${-4 * a}px` }}>{items[i]}</div>
      {a > 0 && <div style={{ gridArea: "1 / 1", opacity: a, translate: `0 ${4 * (1 - a)}px` }}>{items[i + 1]}</div>}
    </div>
  );
};
export const stepOn = (prog: number, i: number) => sm((prog - i + 0.28) / 0.28);

export const Badge: React.FC<{ children: React.ReactNode; tone: "green" | "amber" | "violet" | "red" | "grey" }> = ({ children, tone }) => {
  const m = { green: [T.greenSoft, T.green], amber: [T.amberSoft, "#c26b00"], violet: [T.violetSoft, T.violet], red: [T.redSoft, T.red], grey: ["#f1f0f7", T.mute] }[tone];
  return <div style={{ padding: "4px 9px", borderRadius: 8, background: m[0], color: m[1], fontFamily: F, fontWeight: 700, fontSize: 11, whiteSpace: "nowrap" }}>{children}</div>;
};

export const Card: React.FC<{ children: React.ReactNode; p?: number; style?: React.CSSProperties }> = ({ children, p = 16, style }) => (
  <div style={{ background: "#fff", borderRadius: 20, padding: p, boxShadow: "0 1px 2px rgba(22,20,46,.04), 0 6px 18px rgba(22,20,46,.05)", ...style }}>{children}</div>
);

export const StatusBar: React.FC<{ dark?: boolean; time?: string }> = ({ dark, time = "9:41" }) => {
  const c = dark ? "#fff" : T.ink;
  return (
    <div style={{ height: 47, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 26px 0 30px", fontFamily: F, fontWeight: 700, fontSize: 15, color: c }}>
      <span style={{ opacity: time ? 1 : 0 }}>{time || "9:41"}</span>
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <svg width="18" height="11" viewBox="0 0 18 11">
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={i * 4.6} y={8 - i * 2.4} width="3.2" height={3 + i * 2.4} rx="1" fill={c} />
          ))}
        </svg>
        <svg width="16" height="11" viewBox="0 0 16 11">
          <path d="M8 10.5 5.6 8a3.4 3.4 0 0 1 4.8 0zM3.4 5.8a6.5 6.5 0 0 1 9.2 0M1.2 3.5a9.6 9.6 0 0 1 13.6 0" stroke={c} strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </svg>
        <div style={{ width: 25, height: 12, borderRadius: 4, border: `1.4px solid ${c}`, padding: 1.5, opacity: 0.95 }}>
          <div style={{ width: "78%", height: "100%", borderRadius: 2, background: c }} />
        </div>
      </div>
    </div>
  );
};

/** StreamDesk logo: the dotted sphere from the original mockups */
export const Mark: React.FC<{ s?: number; c?: string }> = ({ s = 26, c = "#5b8def" }) => <LogoMark size={s} color={c} />;
export const Wordmark: React.FC<{ s?: number }> = ({ s = 16 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: s * 0.6 }}>
    <Mark s={s * 2.1} />
    <div style={{ fontFamily: MF, fontWeight: 400, fontSize: s, letterSpacing: "0.32em", color: "#e8ecff", display: "flex", alignItems: "center" }}>
      STRE
      <svg width={s * 0.72} height={s * 0.72} viewBox="0 0 10 10" style={{ marginRight: s * 0.32 }}>
        <path d="M0.6 9.6 L5 0.5 L9.4 9.6" stroke="#e8ecff" strokeWidth="1.05" fill="none" strokeLinejoin="miter" />
      </svg>
      MDESK
    </div>
  </div>
);

/** Navy top of the original design: status bar + bar with the logo or a back button and title */
export const AppBar: React.FC<{ title?: string; back?: boolean; right?: React.ReactNode; logo?: boolean }> = ({ title, back, right, logo }) => (
  <div style={{ background: INK_BAR }}>
    <StatusBar dark />
    <div style={{ height: 56, display: "flex", alignItems: "center", padding: "0 16px", gap: 12 }}>
      {back && <Ic d={P.chevL} s={24} c="#fff" w={2.2} />}
      {logo ? <Wordmark s={15} /> : <div style={{ fontFamily: MF, fontWeight: 500, fontSize: 18, color: "#fff", flex: 1 }}>{title}</div>}
      {logo && <div style={{ flex: 1 }} />}
      {right}
    </div>
  </div>
);

export const BellBtn: React.FC<{ n?: number }> = ({ n = 2 }) => (
  <div style={{ position: "relative", width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <Ic d={P.bell} s={22} c="#fff" />
    {n > 0 && <div style={{ position: "absolute", top: 3, right: 2, minWidth: 16, height: 16, borderRadius: 8, background: T.violet, color: "#fff", fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F }}>{n}</div>}
  </div>
);

export const TabBar: React.FC<{ on: number }> = ({ on }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 84, background: "#fff", borderTop: `1px solid ${T.line}`, display: "flex", padding: "10px 10px 0" }}>
    {[
      [P.market, "Market"],
      [P.deals, "Deals"],
      [P.users, "Referrals"],
      [P.user, "Profile"],
    ].map(([d, l], i) => (
      <div key={l} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, color: i === on ? T.violet : T.faint, fontFamily: F, fontWeight: 700, fontSize: 11 }}>
        <Ic d={d} s={23} c={i === on ? T.violet : T.faint} w={2} />
        {l}
      </div>
    ))}
  </div>
);

export const Stars: React.FC<{ n?: number; s?: number }> = ({ n = 5, s = 11 }) => (
  <div style={{ display: "flex", gap: 1 }}>
    {Array.from({ length: 5 }).map((_, i) => (
      <Ic key={i} d={P.star} s={s} c={i < n ? "#ffb020" : "#dddbe8"} fill={i < n ? "#ffb020" : "#dddbe8"} w={1} />
    ))}
  </div>
);
