import React from "react";
import { Img, staticFile } from "remotion";
import { MONT, ROB, S } from "./theme";

/** Dotted-sphere logo mark: rings of dots, bigger and brighter towards the middle */
/** StreamDesk logo, dot for dot from the original artwork (viewBox 0..100) */
const LOGO_DOTS: [number, number, number, number][] = [[42.67,2.31,1.61,1],[54.17,2.15,1.53,1],[66.76,4.63,1.44,1],[31.43,5.57,1.68,1],[77.48,9.53,1.37,1],[21.52,11.63,1.75,1],[53.81,14.24,2.46,0],[42.19,14.89,2.54,0],[65.16,16.66,2.38,0],[31.12,19.67,2.62,0],[13.57,19.99,1.84,1],[75.14,21.75,2.3,0],[49.11,25.93,3.16,1],[60.15,27.88,3.09,1],[22.9,27.91,2.69,0],[37.86,29.48,3.25,1],[83.38,28.74,2.23,0],[8.49,29.75,1.92,1],[69.43,33.38,3.01,1],[31.5,38.14,3.32,1],[49.65,38.07,3.56,0],[18.58,37.62,2.77,0],[89.58,37.73,2.15,0],[60.68,41.5,3.48,0],[6.08,40.77,1.99,1],[76.27,41.77,2.93,1],[42.13,46.16,3.65,0],[18.16,48.13,2.86,0],[31.05,49.58,3.41,1],[93.23,47.85,2.06,0],[68.2,50.44,3.41,0],[79.68,51.9,2.86,1],[6.72,52.15,2.07,1],[56.51,53.88,3.64,1],[38.27,58.52,3.48,1],[21.64,58.22,2.92,0],[93.92,59.23,1.99,0],[49.1,61.93,3.55,1],[67.67,61.83,3.34,0],[79.26,62.41,2.77,1],[10.15,62.34,2.15,1],[28.7,66.62,3.02,0],[61.1,70.52,3.24,0],[91.39,70.31,1.91,0],[38.25,72.14,3.1,0],[16.28,71.32,2.23,1],[75.11,72.1,2.71,1],[49.57,74.08,3.16,0],[24.23,78.33,2.3,1],[67.02,80.41,2.62,1],[86.08,80.09,1.83,0],[34.02,83.32,2.38,1],[56.35,85.15,2.55,1],[44.99,85.83,2.47,1],[77.89,88.41,1.75,0],[20.36,90.48,1.36,0],[67.81,94.41,1.66,0],[31.51,95.37,1.44,0],[44.32,97.85,1.5,0],[56.19,97.64,1.6,0]];
export const LogoMark: React.FC<{ size?: number; spin?: number; color?: string }> = ({ size = 36, spin = 0, color = "#6b9bf0" }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ rotate: `${(spin * 180) / Math.PI}deg`, flexShrink: 0 }}>
    {LOGO_DOTS.map(([x, y, r, w], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill={w ? "#ffffff" : color} />
    ))}
  </svg>
);

const Ico: React.FC<{ d: string; size?: number; color?: string; w?: number }> = ({ d, size = 24, color = "#fff", w = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
export const I = {
  wallet: "M4 7.5h14.5a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18V7.5zm0 0 11-3.5v3.5M20 11.5h-3.5a1.5 1.5 0 0 0 0 3H20",
  bell: "M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0",
  menu: "M4 6h16M4 12h16M4 18h16",
  check: "M5 12.5l4.5 4.5L19 7.5",
  chevD: "M6 9l6 6 6-6",
  chevU: "M6 15l6-6 6 6",
  chevR: "M9 6l6 6-6 6",
  hourglass: "M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9",
  shield: "M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z",
  card: "M3.5 6.5h17v11h-17zM3.5 10h17",
  calendar: "M5 5.5h14v14H5zM5 9.5h14M9 3.5v4M15 3.5v4M8.5 13h2M13.5 13h2M8.5 16h2",
  x: "M6 6l12 12M18 6 6 18",
  ban: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM6 6l12 12",
  contract: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12 4 7.5",
  plus: "M12 5v14M5 12h14",
  help: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 16.8v.2",
  arrowR: "M5 12h14M13 6l6 6-6 6",
};
export const Icon = Ico;

export const Header: React.FC<{ badge?: number }> = ({ badge = 2 }) => (
  <div style={{ height: 60, background: S.navy, display: "flex", alignItems: "center", padding: "0 14px 0 10px", gap: 10, flexShrink: 0 }}>
    <LogoMark size={38} />
    <div style={{ fontFamily: MONT, fontWeight: 400, fontSize: 17, letterSpacing: "0.34em", color: "#e8ecff", flex: 1 }}>STREAMDESK</div>
    <div style={{ display: "flex", gap: 22, alignItems: "center" }}>
      <Ico d={I.wallet} size={23} />
      <div style={{ position: "relative" }}>
        <Ico d={I.bell} size={23} />
        {badge > 0 && (
          <div style={{ position: "absolute", top: -6, right: -7, width: 16, height: 16, borderRadius: 8, background: S.blue, color: "#fff", fontFamily: ROB, fontSize: 10.5, display: "flex", alignItems: "center", justifyContent: "center" }}>{badge}</div>
        )}
      </div>
      <Ico d={I.menu} size={24} />
    </div>
  </div>
);

export const Title: React.FC<{ children: React.ReactNode; onLav?: boolean }> = ({ children, onLav }) => (
  <div style={{ padding: "18px 12px 16px", fontFamily: MONT, fontWeight: 400, fontSize: 25, color: onLav ? "#2f325a" : S.head, borderBottom: `2px solid ${onLav ? S.lavLine : S.line}`, letterSpacing: "0.005em" }}>{children}</div>
);

export const Avatar: React.FC<{ src: string; size?: number; tier?: "gem" | "gold" | "verified" }> = ({ src, size = 46, tier }) => (
  <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
    <div style={{ width: size, height: size, borderRadius: "50%", overflow: "hidden", background: S.tint }}>
      <Img src={staticFile(`sd/${src}.jpg`)} style={{ width: size * 1.06, height: size * 1.06, marginLeft: -size * 0.04, marginTop: size * 0.0, objectFit: "cover" }} />
    </div>
    {tier && (
      <div style={{ position: "absolute", top: -3, right: -5, width: size * 0.42, height: size * 0.42, borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {tier === "gold" && <div style={{ width: "62%", height: "62%", borderRadius: "50%", background: S.gold, boxShadow: "inset 0 -1.5px 0 rgba(0,0,0,.12)" }} />}
        {tier === "gem" && (
          <svg width="70%" height="70%" viewBox="0 0 24 24">
            <path d="M4 9l4-5h8l4 5-8 11z" fill={S.gem} />
            <path d="M4 9h16M8 4l4 5 4-5M12 9v11" stroke="#9cc0ff" strokeWidth="1" fill="none" />
          </svg>
        )}
        {tier === "verified" && (
          <div style={{ width: "86%", height: "86%", borderRadius: "50%", background: S.blue, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Ico d={I.check} size={size * 0.26} w={3} />
          </div>
        )}
      </div>
    )}
  </div>
);

export const Btn: React.FC<{ children: React.ReactNode; on?: boolean; press?: number; ghost?: boolean; h?: number }> = ({ children, on = true, press = 0, ghost, h = 46 }) => (
  <div
    style={{
      height: h,
      borderRadius: 4,
      background: ghost ? "#fff" : on ? (press > 0 ? S.blueDark : S.blue) : "#e3e5ee",
      border: ghost ? `1px solid ${S.line}` : "none",
      color: ghost ? S.ink : "#fff",
      fontFamily: ROB,
      fontWeight: 500,
      fontSize: 16,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: on && !ghost ? "0 3px 10px rgba(38,128,235,.28)" : "none",
      scale: `${1 - press * 0.03}`,
    }}
  >
    {children}
  </div>
);

export const Coin: React.FC<{ kind: "usd" | "btc" | "eth" | "stm"; size?: number }> = ({ kind, size = 48 }) => {
  const bg = { usd: S.tint, btc: S.btc, eth: S.eth, stm: S.stm }[kind];
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      {kind === "usd" && <span style={{ fontFamily: ROB, fontSize: size * 0.48, color: S.ink, fontWeight: 400 }}>$</span>}
      {kind === "btc" && <span style={{ fontFamily: ROB, fontSize: size * 0.48, color: "#fff", fontWeight: 500 }}>₿</span>}
      {kind === "eth" && (
        <svg width={size * 0.42} height={size * 0.6} viewBox="0 0 16 26">
          <path d="M8 1 1 13l7 4 7-4zM1 15l7 10 7-10-7 4z" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      )}
      {kind === "stm" && <LogoMark size={size * 0.8} color="#c8bbff" />}
    </div>
  );
};

export const Footer: React.FC = () => (
  <div style={{ background: "#fff", padding: "22px 12px 26px", borderTop: `1px solid ${S.line}`, fontFamily: ROB }}>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", rowGap: 18 }}>
      {[
        ["Services", ["Buy crypto", "Sell crypto", "Crypto converter", "STM token reserve"]],
        ["Company", ["About", "Press", "Terms of service", "Support"]],
        ["Information", ["Fees", "Tariffs", "Getting started", "Identity check"]],
      ].map(([h, items]) => (
        <div key={h as string}>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: S.ink, letterSpacing: ".06em", marginBottom: 8 }}>{(h as string).toUpperCase()}</div>
          {(items as string[]).map((t) => (
            <div key={t} style={{ fontSize: 10.5, color: S.mute, lineHeight: "17px" }}>{t}</div>
          ))}
        </div>
      ))}
    </div>
    <div style={{ fontSize: 9.5, color: S.mute, textAlign: "center", marginTop: 20 }}>Streamity PTE. LTD © 2018</div>
  </div>
);

/** Section label with a rule, like ПОДРОБНОСТИ СДЕЛКИ in the original */
export const Rule: React.FC<{ children: React.ReactNode; onLav?: boolean }> = ({ children, onLav }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "4px 0 14px" }}>
    <div style={{ fontFamily: ROB, fontWeight: 700, fontSize: 11.5, letterSpacing: ".05em", color: onLav ? "#f4f5ff" : S.mute, whiteSpace: "nowrap" }}>{children}</div>
    <div style={{ flex: 1, height: 1.5, background: onLav ? "#dfe3f7" : S.line }} />
  </div>
);
