import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { F, MF, T, fontCss2 } from "./theme";
import { Av, Coin, Mark } from "./ui";
import { H, L1, L2, NOTES, NoteCard, Referral, W } from "./screens";
import { DeskApp } from "./desktop";
import { FLOW, flowScreen, flowTaps } from "./scenes";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.65, 0, 0.25, 1);
const out = Easing.bezier(0.22, 1, 0.36, 1);
const r = (t: number, a: number, b: number, e = ease) => interpolate(t, [a, b], [0, 1], { ...cl, easing: e });
const lerp = (a: number, b: number, e: number) => a + (b - a) * e;
const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
};

export const Dark: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 75% at 50% 42%, #18264f 0%, #0d1430 52%, #070a16 100%)" }} />
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.08) 1.3px, transparent 1.4px)", backgroundSize: "34px 34px", maskImage: "radial-gradient(ellipse 60% 60% at 50% 50%, #000 30%, transparent 80%)" }} />
  </>
);

/**
 * A phone that unfolds into a desktop window and back. p: 0 = phone, 1 = desktop.
 * The frame grows, the phone UI fades out while the desktop layout assembles itself (DeskApp `enter`).
 */
export const Unfold: React.FC<{ p: number; k: number; dw: number; cx: number; cy: number; phone: React.ReactNode; desk: (enter: number) => React.ReactNode; taps?: { x: number; y: number; q: number }[] }> = ({ p, k, dw, cx, cy, phone, desk, taps = [] }) => {
  const e = ease(Math.max(0, Math.min(1, p)));
  const pw = (W + 22) * k;
  const ph = (H + 22) * k;
  const dh = (dw * 1200) / 1920;
  const b = lerp(11 * k, 9, e);
  const w = lerp(pw, dw + 18, e);
  const h = lerp(ph, dh + 18, e);
  const rad = lerp(54 * k, 20, e);
  const irad = lerp(42 * k, 12, e);
  const sw = w - 2 * b;
  const sh = h - 2 * b;
  const phoneO = 1 - Math.max(0, Math.min(1, (e - 0.1) / 0.35));
  const deskO = Math.max(0, Math.min(1, (e - 0.18) / 0.3));
  const enter = Math.max(0, Math.min(1, (e - 0.2) / 0.8));
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: rad, background: "linear-gradient(145deg,#2a2c3c 0%,#0e0f18 45%,#1b1d2a 100%)", boxShadow: "0 60px 120px rgba(0,0,0,.45), 0 0 0 1.5px rgba(255,255,255,.12)" }} />
      <div style={{ position: "absolute", left: b, top: b, width: sw, height: sh, borderRadius: irad, overflow: "hidden", background: T.page }}>
        {deskO > 0 && (
          <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1200, transformOrigin: "0 0", scale: `${sw / 1920}`, opacity: deskO }}>{desk(enter)}</div>
        )}
        {phoneO > 0 && (
          <div style={{ position: "absolute", left: sw / 2 - (W * k * (1 + 0.25 * e)) / 2, top: 0, width: W, height: H, transformOrigin: "0 0", scale: `${k * (1 + 0.25 * e)}`, opacity: phoneO }}>
            {phone}
            <svg width="210" height="31" viewBox="0 0 210 31" style={{ position: "absolute", left: "50%", top: 0, translate: "-50% 0", opacity: 1 - Math.min(1, e / 0.15) }}>
              <path d="M0 0 H210 C203 0 201 3 201 8 C201 21 193 30 180 30 H30 C17 30 9 21 9 8 C9 3 7 0 0 0 Z" fill="#0b0a10" />
            </svg>
            {taps.map((tp, i) =>
              tp.q >= 0 && tp.q <= 1 ? (
                <div key={i} style={{ position: "absolute", left: tp.x - (14 + tp.q * 26), top: tp.y - (14 + tp.q * 26), width: 2 * (14 + tp.q * 26), height: 2 * (14 + tp.q * 26), borderRadius: "50%", background: `rgba(38,128,235,${0.22 * (1 - tp.q)})`, border: `2px solid rgba(38,128,235,${0.45 * (1 - tp.q)})` }} />
              ) : null,
            )}
          </div>
        )}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,.12) 0%, rgba(255,255,255,0) 35%)", pointerEvents: "none" }} />
      </div>
    </div>
  );
};

/* ================= cover: chart close-up → phone → desktop → back ================= */
export const CU = { pullA: 1.0, pullB: 4.8, unfA: 5.8, unfB: 7.8, foldA: 18.6, foldB: 20.2, pushA: 20.4, end: 22.2 };
const DESK_SHIFT = 7.8 - 5.6; // desktop timeline time = t - DESK_SHIFT
export const CoverUnfold: React.FC = () => {
  const t = useT();
  const k = 0.82;
  const S0 = 4.5;
  const pull = r(t, CU.pullA, CU.pullB, Easing.bezier(0.6, 0, 0.25, 1));
  const push = r(t, CU.pushA, CU.end, Easing.bezier(0.55, 0, 0.3, 1));
  const s = S0 + (1 - S0) * pull + (S0 - 1) * push;
  const m = (s - 1) / (S0 - 1);
  const det = Math.min(interpolate(t, [1.3, 2.3, 3.1, 4.0], [0, 1, 2, 3], cl), 3 - 3 * push);
  const p = r(t, CU.unfA, CU.unfB) * (1 - r(t, CU.foldA, CU.foldB));
  const u = Math.min(16.0, Math.max(5.6, t - DESK_SHIFT));
  const cx = 720;
  const cy = 450;
  // chart centre inside the phone: screen x 187, y ≈ 56 + 47 + 8 + 107
  const TX = cx - ((W + 22) * k) / 2 + (11 + 187) * k;
  const TY = cy - ((H + 22) * k) / 2 + (11 + 218) * k;
  return (
    <AbsoluteFill style={{ fontFamily: F, overflow: "hidden" }}>
      <style>{fontCss2}</style>
      <AbsoluteFill style={{ scale: `${1 + 0.2 * m}` }}>
        <Dark />
      </AbsoluteFill>
      <AbsoluteFill style={{ transformOrigin: `${TX}px ${TY}px`, transform: `translate(${(720 - TX) * m}px, ${(450 - TY) * m}px) scale(${s}) rotate(${-4 * m}deg)` }}>
        <Unfold
          p={p}
          k={k}
          dw={1280}
          cx={cx}
          cy={cy}
          phone={flowScreen(0, det)}
          desk={(enter) => <DeskApp t={u} enter={enter} cursor={p > 0.98 ? undefined : 0} />}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ================= deal chapter: mobile flow → unfold into the desktop deal ================= */
export const DU = { unfA: 7.7, unfB: 9.5, deskA: 9.5, foldA: 14.2, foldB: 15.9, end: 16.6 };
export const DealUnfold: React.FC = () => {
  const t = useT();
  const p = r(t, DU.unfA, DU.unfB) * (1 - r(t, DU.foldA, DU.foldB));
  const u = t < DU.deskA ? 11.5 : Math.min(15.3, 11.5 + (t - DU.deskA));
  const mt = t < DU.foldA ? Math.min(t, FLOW.tapPaid + 0.2) : 0;
  return (
    <AbsoluteFill style={{ fontFamily: F }}>
      <style>{fontCss2}</style>
      <Dark />
      <Unfold p={p} k={1.22} dw={1740} cx={1000} cy={598} phone={flowScreen(mt)} taps={t < DU.unfA ? flowTaps(t) : []} desk={(enter) => <DeskApp t={u} enter={enter} cursor={t > DU.deskA - 0.2 && t < DU.foldA ? 1 : 0} />} />
    </AbsoluteFill>
  );
};

/* ================= referral chapter: phone → desktop page with the full network tree ================= */
const RefMain: React.FC<{ t: number; enter: number }> = ({ t, enter }) => {
  const lv = r(t, 1.2, 2.0);
  const flowT = (t % 2.4) / 2.4;
  const you = { x: 470, y: 130 };
  const l1 = [
    { x: 200, y: 400, av: "helen", n: "Helen Dominik", usd: "$660.66" },
    { x: 470, y: 400, av: "wendy", n: "Wendy Bekken", usd: "$220.22" },
    { x: 740, y: 400, av: "sara", n: "Sara Bailey", usd: "$110.11" },
  ];
  const l2 = L2.map((x, i) => ({ ...x, x: 60 + i * 140, y: 700 }));
  const e2 = Math.max(0, Math.min(1, (enter - 0.4) / 0.6));
  return (
    <div style={{ display: "flex", gap: 22 }}>
      <div style={{ width: 560, display: "flex", flexDirection: "column", gap: 20, opacity: e2, translate: `${-40 * (1 - e2)}px 0` }}>
        <div style={{ borderRadius: 24, padding: 28, color: "#fff", background: `linear-gradient(140deg, #2a4a9e 0%, ${T.navy} 100%)`, boxShadow: "0 16px 40px rgba(16,34,87,.3)" }}>
          <div style={{ fontSize: 15, opacity: 0.75 }}>Earned in December</div>
          <div style={{ fontFamily: MF, fontWeight: 500, fontSize: 46 }}>$990.99</div>
          <div style={{ fontSize: 18, opacity: 0.85 }}>9.9 STM</div>
          <div style={{ display: "flex", gap: 30, marginTop: 22, fontSize: 15 }}>
            <div>
              <div style={{ opacity: 0.7 }}>From deals</div>
              <b>$0.99 · 0.9 STM</b>
            </div>
            <div>
              <div style={{ opacity: 0.7 }}>From tariffs</div>
              <b>$990.00 · 9.0 STM</b>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {[
            ["42", "Network members"],
            ["3", "Invited by you"],
            ["56.23", "STM total"],
          ].map(([v, l]) => (
            <div key={l} style={{ flex: 1, background: "#fff", borderRadius: 18, padding: 18, boxShadow: "0 8px 24px rgba(22,20,46,.06)" }}>
              <div style={{ fontFamily: MF, fontWeight: 500, fontSize: 28 }}>{v}</div>
              <div style={{ fontSize: 14, color: T.mute }}>{l}</div>
            </div>
          ))}
        </div>
        <div style={{ background: "#fff", borderRadius: 22, boxShadow: "0 8px 24px rgba(22,20,46,.06)", padding: "6px 0" }}>
          {L1.map((x, i) => (
            <div key={x.n} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 22px", borderTop: i ? `1px solid ${T.line}` : "none" }}>
              <Av src={x.av} s={42} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{x.n}</div>
                <div style={{ fontSize: 13, color: T.mute }}>{x.sub} invited</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{x.usd}</div>
                <div style={{ fontSize: 13, color: T.violet, fontWeight: 700 }}>{x.stm}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ flex: 1, height: 1000, background: "#fff", borderRadius: 24, boxShadow: "0 8px 24px rgba(22,20,46,.06)", position: "relative", overflow: "hidden", opacity: e2, translate: `${60 * (1 - e2)}px 0` }}>
        <div style={{ position: "absolute", left: 30, top: 26, fontFamily: MF, fontWeight: 500, fontSize: 24 }}>Your network</div>
        <div style={{ position: "absolute", right: 30, top: 26, display: "flex", gap: 8 }}>
          {["Level 1 · 3", "Level 2 · 39"].map((x, i) => (
            <div key={x} style={{ padding: "8px 14px", borderRadius: 12, fontSize: 14, fontWeight: 700, background: (i === 0 ? lv < 0.5 : lv >= 0.5) ? T.ink : T.page, color: (i === 0 ? lv < 0.5 : lv >= 0.5) ? "#fff" : T.mute }}>{x}</div>
          ))}
        </div>
        <svg width="1000" height="1000" style={{ position: "absolute", left: 30, top: 60 }}>
          {l1.map((n, i) => (
            <path key={i} d={`M${you.x} ${you.y + 60} C ${you.x} ${you.y + 170}, ${n.x} ${n.y - 170}, ${n.x} ${n.y - 56}`} stroke="#b7c6ea" strokeWidth="3" fill="none" />
          ))}
          {l2.map((n, i) => (
            <path key={i} d={`M${l1[0].x} ${l1[0].y + 70} C ${l1[0].x} ${l1[0].y + 170}, ${n.x} ${n.y - 150}, ${n.x} ${n.y - 44}`} stroke="#d3dcf2" strokeWidth="3" fill="none" opacity={lv} />
          ))}
        </svg>
        <div style={{ position: "absolute", left: 30, top: 60, width: 1000, height: 1000 }}>
          {l1.map((n, i) => {
            const q = (flowT + i * 0.33) % 1;
            return (
              <div key={i} style={{ position: "absolute", left: n.x + (you.x - n.x) * q - 15, top: n.y - 56 + (you.y + 60 - (n.y - 56)) * q - 15, opacity: Math.sin(q * Math.PI) }}>
                <Coin k="stm" s={30} />
              </div>
            );
          })}
          <div style={{ position: "absolute", left: you.x - 60, top: you.y - 60 }}>
            <Av src="simon" s={120} ring={T.violet} />
          </div>
          <div style={{ position: "absolute", left: you.x + 80, top: you.y - 34, fontFamily: MF, fontWeight: 500, fontSize: 26 }}>
            You
            <div style={{ fontFamily: F, fontSize: 16, color: T.violet, fontWeight: 700 }}>+9.9 STM this month</div>
          </div>
          {l1.map((n) => (
            <div key={n.av} style={{ position: "absolute", left: n.x - 50, top: n.y - 50, width: 100, textAlign: "center" }}>
              <Av src={n.av} s={100} ring={n.av === "helen" ? `rgba(38,128,235,${0.25 + 0.75 * lv})` : undefined} />
              <div style={{ position: "absolute", left: -60, right: -60, top: 110, fontWeight: 700, fontSize: 16 }}>{n.n}</div>
              <div style={{ position: "absolute", left: -60, right: -60, top: 132, fontSize: 14, color: T.mute }}>{n.usd}</div>
            </div>
          ))}
          {l2.map((n, i) => {
            const o = Math.max(0, Math.min(1, (lv - i * 0.12) / 0.5));
            return (
              <div key={n.av} style={{ position: "absolute", left: n.x - 40, top: n.y - 40, width: 80, textAlign: "center", opacity: o, scale: `${0.7 + 0.3 * o}` }}>
                <Av src={n.av} s={80} />
                <div style={{ position: "absolute", left: -50, right: -50, top: 88, fontWeight: 700, fontSize: 14 }}>{n.n.split(" ")[0]}</div>
                <div style={{ position: "absolute", left: -50, right: -50, top: 106, fontSize: 13, color: T.mute }}>{n.usd}</div>
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 30, bottom: 26, fontSize: 15, color: T.mute, opacity: lv }}>Level 2 · people invited by Helen Dominik</div>
      </div>
    </div>
  );
};
export const RU = { lvA: 1.4, lvB: 3.2, unfA: 4.4, unfB: 6.2, foldA: 11.8, foldB: 13.5, end: 14.1 };
export const RefUnfold: React.FC = () => {
  const t = useT();
  const p = r(t, RU.unfA, RU.unfB) * (1 - r(t, RU.foldA, RU.foldB));
  const lvl = r(t, RU.lvA, RU.lvA + 0.4) * (1 - r(t, RU.lvB, RU.lvB + 0.4));
  const dt = Math.max(0, t - RU.unfB);
  return (
    <AbsoluteFill style={{ fontFamily: F }}>
      <style>{fontCss2}</style>
      <Dark />
      <Unfold
        p={p}
        k={1.22}
        dw={1740}
        cx={1000}
        cy={598}
        phone={<Referral level={lvl} />}
        desk={(enter) => <DeskApp t={5.6} enter={enter} cursor={0} active={2} crumb="StreamDesk / Referrals" title="Referral program" main={<RefMain t={dt} enter={enter} />} />}
      />
    </AbsoluteFill>
  );
};

/* ================= notifications chapter: lock screen → desktop with the notification centre ================= */
export const NU = { gap: 1.0, start: 0.4, unfA: 5.0, unfB: 6.8, foldA: 11.4, foldB: 13.0, clear: 13.2, end: 14.0 };
const Lock: React.FC<{ t: number; clear: number }> = ({ t, clear }) => (
  <div style={{ width: W, height: H, background: "linear-gradient(170deg, #16285e 0%, #0f1a40 60%, #0a1230 100%)", position: "relative", fontFamily: F }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", color: "#fff" }}>
      <div style={{ fontWeight: 500, fontSize: 15, opacity: 0.8 }}>Saturday, 10 February</div>
      <div style={{ fontFamily: MF, fontWeight: 300, fontSize: 76, lineHeight: "84px" }}>9:41</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 196, display: "flex", justifyContent: "center", opacity: 0.6 }}>
      <Mark s={44} />
    </div>
    {NOTES.slice(0, 4).map((n, i) => {
      const at = NU.start + i * NU.gap;
      const vin = r(t, at, at + 0.55, out);
      const newer = NOTES.slice(0, 4).filter((_, j) => j > i && t > NU.start + j * NU.gap).length;
      if (vin <= 0) return null;
      return (
        <div key={i} style={{ position: "absolute", left: 14, top: 270 + newer * 84 - (1 - vin) * 60, opacity: vin * (1 - clear), scale: `${1 - newer * 0.02}` }}>
          <NoteCard n={n} w={W - 28} />
        </div>
      );
    })}
  </div>
);
export const NotesUnfold: React.FC = () => {
  const t = useT();
  const p = r(t, NU.unfA, NU.unfB) * (1 - r(t, NU.foldA, NU.foldB));
  const clear = r(t, NU.clear, NU.end - 0.1);
  const dt = Math.max(0, t - NU.unfB + 0.6);
  const panel = (enter: number) => {
    const e = Math.max(0, Math.min(1, (enter - 0.5) / 0.5));
    return (
      <div style={{ position: "absolute", right: 34, top: 92, width: 520, borderRadius: 24, background: "#fff", boxShadow: "0 30px 70px rgba(16,34,87,.22)", padding: "18px 16px", opacity: e, translate: `0 ${-20 * (1 - e)}px`, zIndex: 25 }}>
        <div style={{ display: "flex", alignItems: "center", margin: "0 6px 12px" }}>
          <div style={{ fontFamily: MF, fontWeight: 500, fontSize: 22, flex: 1 }}>Notifications</div>
          <div style={{ fontSize: 14, color: T.violet, fontWeight: 700 }}>Mark all as read</div>
        </div>
        {NOTES.map((n, i) => {
          const v = Math.max(0, Math.min(1, (dt - i * 0.18) / 0.5));
          return (
            <div key={i} style={{ marginBottom: 10, opacity: v, translate: `${20 * (1 - v)}px 0` }}>
              <NoteCard n={n} w={488} />
            </div>
          );
        })}
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ fontFamily: F }}>
      <style>{fontCss2}</style>
      <Dark />
      <Unfold p={p} k={1.22} dw={1740} cx={1000} cy={598} phone={<Lock t={t} clear={clear} />} desk={(enter) => <DeskApp t={5.6} enter={enter} cursor={0} overlay={panel(enter)} />} />
    </AbsoluteFill>
  );
};
