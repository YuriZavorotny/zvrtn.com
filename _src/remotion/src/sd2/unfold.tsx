import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { F, MF, T, fontCss2 } from "./theme";
import { Av, Coin, Mark, PayIco, StatusBar } from "./ui";
import { H, INVITED, InviteLink, NOTES, NoteCard, Payments, Referral, W } from "./screens";
import { DeskApp, DW, DH } from "./desktop";
import { Backdrop, INK_CARD } from "./brand";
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

export const Dark: React.FC = () => <Backdrop />;

/**
 * A phone that unfolds into a desktop window and back. p: 0 = phone, 1 = desktop.
 * The frame grows, the phone UI fades out while the desktop layout assembles itself (DeskApp `enter`).
 */
export const Unfold: React.FC<{ p: number; k: number; dw: number; cx: number; cy: number; phone: React.ReactNode; desk: (enter: number) => React.ReactNode; taps?: { x: number; y: number; q: number }[] }> = ({ p, k, dw, cx, cy, phone, desk, taps = [] }) => {
  const e = ease(Math.max(0, Math.min(1, p)));
  const dh = (dw * DH) / DW;
  // the desktop window grows out of the phone's footprint; its content always covers the frame
  const w = lerp(W * k, dw, e);
  const h = lerp(H * k, dh, e);
  const rad = lerp(40 * k, 18, e);
  const ds = Math.max(w / DW, h / DH);
  const deskO = Math.max(0, Math.min(1, e / 0.28));
  // the phone stays a phone and dissolves on top
  const phoneO = 1 - Math.max(0, Math.min(1, (e - 0.04) / 0.24));
  const pk = k * (1 + 0.08 * e);
  const shadow = "0 70px 140px rgba(0,0,0,.75), 0 20px 50px rgba(0,0,0,.5)";
  return (
    <>
      {deskO > 0 && (
        <div style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, opacity: deskO }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: rad, boxShadow: shadow }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: rad, overflow: "hidden", isolation: "isolate" }}>
            <div style={{ position: "absolute", left: (w - DW * ds) / 2, top: 0, width: DW, height: DH, transformOrigin: "0 0", scale: `${ds}` }}>{desk(1)}</div>
          </div>
        </div>
      )}
      {phoneO > 0 && (
        <div style={{ position: "absolute", left: cx - (W * pk) / 2, top: cy - (H * pk) / 2, width: W * pk, height: H * pk, opacity: phoneO }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 40 * pk, boxShadow: shadow }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: 40 * pk, overflow: "hidden", isolation: "isolate" }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", scale: `${pk}` }}>
              {phone}
              {taps.map((tp, i) =>
                tp.q >= 0 && tp.q <= 1 ? (
                  <div key={i} style={{ position: "absolute", left: tp.x - (14 + tp.q * 26), top: tp.y - (14 + tp.q * 26), width: 2 * (14 + tp.q * 26), height: 2 * (14 + tp.q * 26), borderRadius: "50%", background: `rgba(38,128,235,${0.22 * (1 - tp.q)})`, border: `2px solid rgba(38,128,235,${0.45 * (1 - tp.q)})` }} />
                ) : null,
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

/* ================= cover: chart close-up → phone → desktop → back ================= */
export const CU = { pullA: 1.0, pullB: 4.8, unfA: 5.8, unfB: 7.8, foldA: 18.4, foldB: 20.8, pushA: 20.5, end: 23.6 };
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
  const u = Math.min(16.8, Math.max(5.6, t - DESK_SHIFT));
  const tip = r(t, 2.5, 3.1, out) * (1 - r(t, 4.4, 5.0));
  const cx = 720;
  const cy = 450;
  // chart centre inside the phone: screen x 187, y ≈ 56 + 47 + 8 + 107
  const TX = cx - (W * k) / 2 + 187 * k;
  const TY = cy - (H * k) / 2 + 218 * k;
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
          phone={flowScreen(0, det, tip)}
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

/* ================= referral chapter: phone → desktop page with earnings and payout history ================= */
const PAYOUTS = [
  { m: "Dec", v: 9.9, st: "Next payout · 1 Jan" },
  { m: "Nov", v: 12.4, st: "Paid" },
  { m: "Oct", v: 10.8, st: "Paid" },
  { m: "Sep", v: 9.6, st: "Paid" },
  { m: "Aug", v: 7.3, st: "Paid" },
  { m: "Jul", v: 6.2, st: "Paid" },
];
const RefMain: React.FC<{ t: number }> = ({ t }) => {
  const grow = r(t, 0.2, 1.6, out);
  const rows = (i: number) => r(t, 0.6 + i * 0.12, 1.1 + i * 0.12, out);
  const bars = [...PAYOUTS].reverse();
  const box = { background: "#fff", borderRadius: 20, boxShadow: "0 8px 24px rgba(17,18,24,.06)" } as const;
  return (
    <div style={{ display: "flex", gap: 24 }}>
      <div style={{ width: 480, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ borderRadius: 22, padding: 28, color: "#fff", background: INK_CARD, boxShadow: "0 16px 40px rgba(38,128,235,.28)", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", right: -40, top: -46, opacity: 0.22 }}>
            <Mark s={220} c="#cfe0ff" />
          </div>
          <div style={{ fontSize: 15, opacity: 0.8 }}>Earned in December</div>
          <div style={{ fontFamily: MF, fontWeight: 500, fontSize: 46 }}>$990.99</div>
          <div style={{ fontSize: 18, opacity: 0.85 }}>9.9 STM</div>
          <div style={{ display: "flex", gap: 30, marginTop: 22, fontSize: 15 }}>
            <div>
              <div style={{ opacity: 0.75 }}>From deals</div>
              <b>$0.99 · 0.9 STM</b>
            </div>
            <div>
              <div style={{ opacity: 0.75 }}>From tariffs</div>
              <b>$990.00 · 9.0 STM</b>
            </div>
          </div>
        </div>
        <InviteLink big copied={r(t, 2.2, 2.3) * (1 - r(t, 4.2, 4.3))} />
        <div style={{ ...box, padding: "6px 0" }}>
          <div style={{ padding: "14px 22px 6px", fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: T.faint }}>Friends you invited</div>
          {INVITED.map((x, i) => (
            <div key={x.n} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 22px", borderTop: i ? `1px solid ${T.line}` : "none" }}>
              <Av src={x.av} s={40} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{x.n}</div>
                <div style={{ fontSize: 13, color: T.mute }}>{x.since}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{x.usd}</div>
                <div style={{ fontSize: 13, color: T.violet, fontWeight: 700 }}>{x.stm}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ flex: 1, ...box, padding: "26px 30px", height: 700, boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
          <div style={{ fontFamily: MF, fontWeight: 500, fontSize: 24, flex: 1 }}>Payouts in STM</div>
          <div style={{ fontSize: 14, color: T.mute, fontWeight: 600 }}>Paid once a month · 56.23 STM earned in total</div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 26, height: 220, marginTop: 30, padding: "0 6px", borderBottom: `1px solid ${T.line}` }}>
          {bars.map((b, i) => {
            const last = i === bars.length - 1;
            const g = Math.max(0, Math.min(1, grow * 1.6 - i * 0.12));
            return (
              <div key={b.m} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: last ? T.violet : T.ink2, opacity: g }}>{b.v.toFixed(1)}</div>
                <div style={{ width: "100%", height: b.v * 14 * g, borderRadius: "10px 10px 0 0", background: last ? "repeating-linear-gradient(135deg, #cfe2fb 0 8px, #e7f0fd 8px 16px)" : "linear-gradient(180deg,#3a8df2,#2680eb)", boxShadow: last ? `inset 0 0 0 1.5px ${T.violet}` : "none" }} />
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 26, padding: "10px 6px 0" }}>
          {bars.map((b) => (
            <div key={b.m} style={{ flex: 1, textAlign: "center", fontSize: 13, fontWeight: 700, color: T.mute }}>{b.m}</div>
          ))}
        </div>
        <div style={{ marginTop: 26 }}>
          {PAYOUTS.slice(0, 5).map((x, i) => (
            <div key={x.m} style={{ display: "flex", alignItems: "center", padding: "13px 0", borderTop: `1px solid ${T.line}`, opacity: rows(i), translate: `0 ${10 * (1 - rows(i))}px` }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: T.violetSoft, display: "flex", alignItems: "center", justifyContent: "center", marginRight: 14 }}>
                <Coin k="stm" s={24} />
              </div>
              <div style={{ flex: 1, fontWeight: 700, fontSize: 16 }}>{x.m} 2018</div>
              <div style={{ width: 120, fontWeight: 700, fontSize: 16 }}>{x.v.toFixed(1)} STM</div>
              <div style={{ width: 210, textAlign: "right" }}>
                <span style={{ padding: "5px 10px", borderRadius: 8, fontSize: 13, fontWeight: 700, background: i === 0 ? T.violetSoft : T.greenSoft, color: i === 0 ? T.violet : T.green }}>{x.st}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
export const RU = { unfA: 4.4, unfB: 6.2, foldA: 11.8, foldB: 13.5, end: 14.1 };
export const RefUnfold: React.FC = () => {
  const t = useT();
  const p = r(t, RU.unfA, RU.unfB) * (1 - r(t, RU.foldA, RU.foldB));
  const draw = r(t, 0.3, 1.8, out);
  const copied = r(t, 2.4, 2.5) * (1 - r(t, 3.9, 4.0));
  const dt = Math.max(0, t - RU.unfA - 0.6);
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
        phone={<Referral draw={draw} count={draw} copied={copied} />}
        taps={[{ x: 300, y: 430, q: (t - 2.35) / 0.5 }]}
        desk={() => <DeskApp t={5.6} cursor={0} active={2} title="Referral program" tabs={["Overview", "Payouts"]} main={<RefMain t={dt} />} />}
      />
    </AbsoluteFill>
  );
};

/* ================= notifications chapter: lock screen → desktop with the notification centre ================= */
export const NU = { gap: 1.0, start: 0.4, unfA: 5.0, unfB: 6.8, foldA: 11.4, foldB: 13.0, clear: 13.2, end: 14.0 };
const Lock: React.FC<{ t: number; clear: number }> = ({ t, clear }) => (
  <div style={{ width: W, height: H, background: "linear-gradient(180deg, #17181d 0%, #0b0c0f 100%)", position: "relative", fontFamily: F }}>
    <StatusBar dark time="" />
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
  const dt = Math.max(0, t - NU.unfA - 0.2);
  const panel = (enter: number) => {
    const e = Math.max(0, Math.min(1, (enter - 0.5) / 0.5));
    return (
      <div style={{ position: "absolute", right: 160, top: 92, width: 480, borderRadius: 24, background: "#fff", boxShadow: "0 30px 70px rgba(10,12,20,.25)", padding: "18px 16px", opacity: e, translate: `0 ${-20 * (1 - e)}px`, zIndex: 25 }}>
        <div style={{ display: "flex", alignItems: "center", margin: "0 6px 12px" }}>
          <div style={{ fontFamily: MF, fontWeight: 500, fontSize: 22, flex: 1 }}>Notifications</div>
          <div style={{ fontSize: 14, color: T.violet, fontWeight: 700 }}>Mark all as read</div>
        </div>
        {NOTES.map((n, i) => {
          const v = Math.max(0, Math.min(1, (dt - i * 0.18) / 0.5));
          return (
            <div key={i} style={{ marginBottom: 10, opacity: v, translate: `${20 * (1 - v)}px 0` }}>
              <NoteCard n={n} w={448} />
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

/* ================= payment details chapter: verify on the phone → desktop page ================= */
const PayMain: React.FC<{ t: number }> = ({ t }) => {
  const box = { background: "#fff", borderRadius: 20, boxShadow: "0 8px 24px rgba(17,18,24,.06)" } as const;
  const hl = r(t, 1.2, 1.8, out) * (1 - r(t, 3.2, 3.8));
  const row = (ic: React.ReactNode, n: string, a: string, i: number, right: React.ReactNode, h = 0) => (
    <div key={n} style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 26px", borderTop: i ? `1px solid ${T.line}` : "none", background: `rgba(38,128,235,${0.06 * h})` }}>
      {ic}
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 17 }}>{n}</div>
        <div style={{ fontSize: 14, color: T.mute, fontWeight: 600, marginTop: 2 }}>{a}</div>
      </div>
      {right}
    </div>
  );
  const head = (x: string) => <div style={{ padding: "20px 26px 4px", fontFamily: MF, fontWeight: 500, fontSize: 22 }}>{x}</div>;
  const copy = <div style={{ fontSize: 13, fontWeight: 700, color: T.violet, letterSpacing: "0.06em" }}>COPY</div>;
  const edit = <div style={{ fontSize: 13, fontWeight: 700, color: T.violet, letterSpacing: "0.06em" }}>EDIT</div>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <div style={{ borderRadius: 20, padding: "20px 26px", background: "linear-gradient(135deg,#e6f8ee,#f1fbf6)", display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 52, height: 52, borderRadius: 16, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="26" height="26" viewBox="0 0 24 24">
            <path d="M5 12.5l4.5 4.5L19 7.5" stroke={T.green} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 19 }}>Identity verified</div>
          <div style={{ fontSize: 15, color: T.ink2, fontWeight: 500, marginTop: 2 }}>Bank cards and higher limits are on</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 22, alignItems: "flex-start" }}>
        <div style={{ flex: 1.15, ...box, paddingBottom: 6 }}>
          {head("Crypto addresses")}
          {row(<Coin k="btc" s={44} />, "Bitcoin", "1Cu2AAoSv8LPYZAzAAA6X3FCbz7jAvZyAA", 0, copy)}
          {row(<Coin k="eth" s={44} />, "Ethereum", "0x8f3C9b1E4d27A0c55e1F02b6D9aA41c8E7d0a21E", 1, copy)}
          {row(<Coin k="stm" s={44} />, "Streamity", "STM · referral rewards are paid here", 2, copy)}
        </div>
        <div style={{ flex: 1, ...box, paddingBottom: 18 }}>
          {head("Payment methods")}
          {row(<PayIco m="PayPal" s={44} />, "PayPal", "y.parker@mail.com", 0, edit)}
          {row(<PayIco m="Bank card" s={44} />, "Bank card", "Visa •••• 4417 · added after the identity check", 1, edit, hl)}
          <div style={{ margin: "12px 26px 0", height: 50, borderRadius: 12, background: T.violetSoft, color: T.violet, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontWeight: 700, fontSize: 15 }}>+ Add a method</div>
        </div>
      </div>
      <div style={{ ...box, display: "flex", alignItems: "stretch" }}>
        {[
          ["Before the identity check", "Deals up to $1,000", "Bank cards are locked", T.amber],
          ["After the identity check", "Deals over $1,000", "Bank cards are on", T.green],
        ].map(([h, a, b, c], i) => (
          <div key={h} style={{ flex: 1, padding: "22px 26px", borderLeft: i ? `1px solid ${T.line}` : "none", display: "flex", gap: 16, alignItems: "center" }}>
            <div style={{ width: 10, height: 10, borderRadius: 5, background: c }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: T.faint }}>{h}</div>
              <div style={{ fontWeight: 700, fontSize: 17, marginTop: 4 }}>
                {a} <span style={{ color: T.mute, fontWeight: 600 }}>· {b}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
export const PU = { tap: 1.5, verA: 1.9, verB: 2.5, unfA: 4.6, unfB: 6.4, foldA: 10.8, foldB: 12.5, end: 13.1 };
export const PayUnfold: React.FC = () => {
  const t = useT();
  const p = r(t, PU.unfA, PU.unfB) * (1 - r(t, PU.foldA, PU.foldB));
  const v = r(t, PU.verA, PU.verB) * (1 - r(t, 8.0, 8.1));
  const press = r(t, PU.tap - 0.1, PU.tap) * (1 - r(t, PU.tap + 0.05, PU.tap + 0.25));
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
        phone={<Payments verified={v} press={press} />}
        taps={[{ x: 190, y: 156, q: (t - PU.tap) / 0.5 }]}
        desk={() => <DeskApp t={5.6} cursor={0} active={-1} title="Payment details" tabs={["Payment details", "Security"]} main={<PayMain t={Math.max(0, t - PU.unfA)} />} />}
      />
    </AbsoluteFill>
  );
};
