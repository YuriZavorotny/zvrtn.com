import React from "react";
import { Img, staticFile } from "remotion";
import { MONT, ROB, S } from "./theme";

/** Dotted-sphere logo mark: rings of dots, bigger and brighter towards the middle */
export const LogoMark: React.FC<{ size?: number; spin?: number; color?: string }> = ({ size = 36, spin = 0, color = "#5b8def" }) => {
  const dots: React.ReactNode[] = [];
  const rings = [
    { r: 0, n: 1, d: 2.2 },
    { r: 4.2, n: 7, d: 2.0 },
    { r: 8.2, n: 13, d: 1.8 },
    { r: 12.2, n: 19, d: 1.5 },
    { r: 16, n: 25, d: 1.1 },
  ];
  rings.forEach((ring, ri) =>
    Array.from({ length: ring.n }).forEach((_, i) => {
      const a = (i / ring.n) * Math.PI * 2 + spin * (ri % 2 ? 1 : -1) + ri * 0.4;
      const x = 18 + ring.r * Math.cos(a);
      const y = 18 + ring.r * Math.sin(a);
      const op = ri === 0 ? 1 : 1 - ri * 0.13;
      dots.push(<circle key={`${ri}-${i}`} cx={x} cy={y} r={ring.d / 2 + 0.2} fill={ri < 2 ? "#ffffff" : color} opacity={op} />);
    }),
  );
  return (
    <svg width={size} height={size} viewBox="0 0 36 36">
      {dots}
    </svg>
  );
};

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
