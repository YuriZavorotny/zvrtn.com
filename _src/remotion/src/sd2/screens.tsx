import { INK_CARD } from "./brand";
import React from "react";
import { F, T } from "./theme";
import { MF } from "./theme";
import { AppBar, Av, Badge, BellBtn, Btn, Card, Chip, Coin, Ic, Mark, P, Pay, PayIco, Stars, Swap, TabBar, stepOn } from "./ui";

export const W = 375;
export const H = 812;
// the top 103px sit under the dark app bar: painting them dark keeps the clipped edge free of light seams
const Scr: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = `linear-gradient(180deg, #111218 0, #111218 102px, ${T.page} 102px)` }) => (
  <div style={{ position: "relative", width: W, height: H, background: bg, overflow: "hidden", fontFamily: F, color: T.ink }}>{children}</div>
);
const Lbl: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <div style={{ fontSize: 12, fontWeight: 600, color: T.mute, ...style }}>{children}</div>;

/* ---------------- Market ---------------- */
export type Offer = { name: string; av: string; deals: string; rate: string; price: string; lim: string; pay: string[]; online?: boolean };
export const OFFERS: Offer[] = [
  { name: "Alexander P.", av: "alex", deals: "1,284 deals", rate: "99.2%", price: "10,366.18", lim: "50 – 2,000", pay: ["PayPal", "Bank card"], online: true },
  { name: "Helen Dominik", av: "helen", deals: "862 deals", rate: "98.7%", price: "10,371.40", lim: "100 – 5,000", pay: ["PayPal"], online: true },
  { name: "Sam Smith", av: "sam", deals: "410 deals", rate: "97.9%", price: "10,388.05", lim: "20 – 800", pay: ["Bank card", "Skrill"] },
  { name: "Wendy Bekken", av: "wendy", deals: "233 deals", rate: "99.0%", price: "10,392.60", lim: "50 – 1,500", pay: ["PayPal"] },
];
export const CARD_Y = (i: number) => 255 + i * 152;
export const OfferCard: React.FC<{ o: Offer; hl?: number; press?: number }> = ({ o, hl = 0, press = 0 }) => (
  <Card p={16} style={{ height: 140, boxSizing: "border-box", position: "relative", boxShadow: hl ? `0 0 0 2px rgba(38,128,235,${hl}), 0 10px 28px rgba(38,128,235,${0.18 * hl})` : undefined }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <Av src={o.av} s={34} ok />
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 14 }}>{o.name}</div>
        <div style={{ fontSize: 11.5, color: T.mute, fontWeight: 600 }}>
          {o.deals} · {o.rate} completed
        </div>
      </div>
      {o.online && <Badge tone="green">Online</Badge>}
    </div>
    <div style={{ marginTop: 9 }}>
      <div style={{ fontFamily: MF, fontWeight: 500, fontSize: 21, lineHeight: "24px", letterSpacing: "-0.02em" }}>
        {o.price} <span style={{ fontSize: 12, color: T.mute, fontWeight: 700 }}>USD</span>
      </div>
      <div style={{ fontSize: 11.5, lineHeight: "15px", color: T.mute, fontWeight: 600 }}>Limit {o.lim} USD</div>
      <div style={{ display: "flex", gap: 5, marginTop: 6 }}>
        {o.pay.map((p) => (
          <Pay key={p} m={p} small />
        ))}
      </div>
    </div>
    <div style={{ position: "absolute", right: 16, bottom: 16 }}>
      <Btn h={38} w={84} fs={14} press={press}>
        Buy
      </Btn>
    </div>
  </Card>
);

/* ---------------- BTC/USD chart card (cover only); det 0..3 adds layers of detail ---------------- */
export const CANDLES = (() => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const out: { o: number; c: number; h: number; l: number; v: number }[] = [];
  let p = 9480;
  for (let i = 0; i < 30; i++) {
    const drift = 32 + (i > 18 ? 26 : 0);
    const o = p;
    const c = o + drift + (rnd() - 0.45) * 190;
    const h = Math.max(o, c) + rnd() * 70;
    const l = Math.min(o, c) - rnd() * 70;
    out.push({ o, c, h, l, v: 0.35 + rnd() * 0.65 });
    p = c;
  }
  const k = 10366.18 / out[out.length - 1].c;
  return out.map((x) => ({ o: x.o * k, c: x.c * k, h: x.h * k, l: x.l * k, v: x.v }));
})();
const lay = (det: number, i: number) => Math.max(0, Math.min(1, det - i));
export const ChartCard: React.FC<{ det?: number; w?: number; tip?: number }> = ({ det = 0, w = 339, tip }) => {
  const ch = 104;
  const lo = Math.min(...CANDLES.map((c) => c.l)) - 40;
  const hi = Math.max(...CANDLES.map((c) => c.h)) + 40;
  const y = (v: number) => ch - ((v - lo) / (hi - lo)) * ch;
  const cw = (w - 28) / CANDLES.length;
  const ma = CANDLES.map((_, i) => {
    const a = CANDLES.slice(Math.max(0, i - 6), i + 1);
    return a.reduce((s, c) => s + c.c, 0) / a.length;
  });
  const L1 = lay(det, 0);
  const L2 = lay(det, 1);
  const L3 = lay(det, 2);
  const TP = tip ?? L1;
  const last = CANDLES[CANDLES.length - 1];
  const hiI = CANDLES.reduce((b, c, i) => (c.h > CANDLES[b].h ? i : b), 0);
  const loI = CANDLES.reduce((b, c, i) => (c.l < CANDLES[b].l ? i : b), 0);
  return (
    <div style={{ background: "#fff", borderRadius: 20, padding: "12px 14px 10px", boxShadow: "0 1px 2px rgba(22,20,46,.04), 0 6px 18px rgba(22,20,46,.05)", width: w, boxSizing: "border-box", position: "relative" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Coin k="btc" s={22} />
        <div style={{ fontWeight: 700, fontSize: 13.5 }}>BTC / USD</div>
        <div style={{ flex: 1 }} />
        <div style={{ display: "flex", gap: 3, opacity: L3, scale: `${0.8 + 0.2 * L3}` }}>
          {["1H", "1D", "1W"].map((x, i) => (
            <div key={x} style={{ padding: "2px 6px", borderRadius: 6, fontSize: 9.5, fontWeight: 700, background: i === 1 ? T.ink : "transparent", color: i === 1 ? "#fff" : T.mute }}>{x}</div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 4 }}>
        <div style={{ fontFamily: MF, fontWeight: 500, fontSize: 20, letterSpacing: "-0.02em" }}>10,366.18</div>
        <div style={{ opacity: L1, scale: `${0.7 + 0.3 * L1}`, transformOrigin: "0 50%" }}>
          <Badge tone="green">+2.41%</Badge>
        </div>
        <div style={{ fontSize: 10, color: T.mute, fontWeight: 700, opacity: L2 }}>24h vol 1,284 BTC</div>
      </div>
      <div style={{ position: "relative", height: ch + 18, marginTop: 6 }}>
        <svg width={w - 28} height={ch + 18} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {[0.25, 0.5, 0.75].map((g) => (
            <line key={g} x1="0" x2={w - 28} y1={ch * g} y2={ch * g} stroke={T.line} strokeWidth="0.7" strokeDasharray="2 3" />
          ))}
          {CANDLES.map((c, i) => (
            <rect key={`v${i}`} x={i * cw + cw * 0.2} y={ch + 18 - c.v * 14 * L3} width={cw * 0.6} height={c.v * 14 * L3} fill={c.c >= c.o ? "#bfead4" : "#f8c9c4"} rx="0.6" />
          ))}
          {CANDLES.map((c, i) => {
            const up = c.c >= c.o;
            const col = up ? T.green : T.red;
            return (
              <g key={i}>
                <line x1={i * cw + cw / 2} x2={i * cw + cw / 2} y1={y(c.h)} y2={y(c.l)} stroke={col} strokeWidth="0.9" />
                <rect x={i * cw + cw * 0.18} y={y(Math.max(c.o, c.c))} width={cw * 0.64} height={Math.max(0.8, Math.abs(y(c.o) - y(c.c)))} fill={col} rx="0.6" />
              </g>
            );
          })}
          <path d={ma.map((v, i) => `${i ? "L" : "M"}${(i * cw + cw / 2).toFixed(1)} ${y(v).toFixed(1)}`).join(" ")} stroke="#2f6bff" strokeWidth="1.6" fill="none" opacity={L2} strokeDasharray={`${400 * L2} 400`} />
          <line x1="0" x2={w - 28} y1={y(last.c)} y2={y(last.c)} stroke={T.green} strokeWidth="0.8" strokeDasharray="3 2" opacity={L1} />
          <line x1={(CANDLES.length - 4) * cw + cw / 2} x2={(CANDLES.length - 4) * cw + cw / 2} y1="0" y2={ch} stroke={T.ink} strokeWidth="0.6" strokeDasharray="2 2" opacity={TP * 0.5} />
          <circle cx={(CANDLES.length - 4) * cw + cw / 2} cy={y(CANDLES[CANDLES.length - 4].c)} r={3} fill={T.ink} stroke="#fff" strokeWidth="1.2" opacity={TP} />
        </svg>
        <div style={{ position: "absolute", right: -6, top: y(last.c) - 9, padding: "2px 5px", borderRadius: 5, background: T.green, color: "#fff", fontSize: 8.5, fontWeight: 700, opacity: L1, scale: `${0.6 + 0.4 * L1}` }}>10,366</div>
        <div style={{ position: "absolute", left: hiI * cw - 14, top: y(CANDLES[hiI].h) - 14, fontSize: 8, fontWeight: 700, color: T.mute, opacity: L3 }}>H 10,412</div>
        <div style={{ position: "absolute", left: loI * cw - 4, top: y(CANDLES[loI].l) + 2, fontSize: 8, fontWeight: 700, color: T.mute, opacity: L3 }}>L 9,402</div>
        <div style={{ position: "absolute", left: (CANDLES.length - 4) * cw - 64, top: 4, padding: "4px 7px", borderRadius: 7, background: T.ink, color: "#fff", fontSize: 8.5, fontWeight: 700, lineHeight: "12px", opacity: TP, translate: `0 ${4 * (1 - TP)}px`, boxShadow: "0 4px 10px rgba(17,18,24,.18)" }}>
          O 10,201 · C 10,288
          <br />
          27 Jan, 14:00
        </div>
        <div style={{ position: "absolute", left: 0, top: 0, display: "flex", gap: 6, fontSize: 8.5, fontWeight: 700, opacity: L2 }}>
          <span style={{ color: "#2f6bff" }}>MA 7</span>
          <span style={{ color: T.green }}>Last</span>
        </div>
      </div>
    </div>
  );
};
export const CHART_DY = 222;
export const Market: React.FC<{ hl?: number; press?: number; scroll?: number; chart?: number; tip?: number }> = ({ hl = 0, press = 0, scroll = 0, chart, tip }) => (
  <Scr>
        <AppBar logo right={<BellBtn />} />
    <div style={{ translate: `0 ${-scroll}px` }}>
      {chart !== undefined && (
        <div style={{ margin: "8px 18px 0", height: 214 }}>
          <ChartCard det={chart} tip={tip} />
        </div>
      )}
      <div style={{ margin: "8px 18px 0", height: 44, borderRadius: 14, background: "#eceef4", padding: 4, display: "flex", boxSizing: "border-box" }}>
        <div style={{ flex: 1, borderRadius: 11, background: "#fff", boxShadow: "0 2px 6px rgba(22,20,46,.08)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14, color: T.violet }}>Buy</div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14, color: T.mute }}>Sell</div>
      </div>
      <div style={{ display: "flex", gap: 7, margin: "12px 18px 0" }}>
        <Chip on>
          <Coin k="btc" s={18} /> BTC
        </Chip>
        <Chip>
          <Coin k="eth" s={18} /> ETH
        </Chip>
        <Chip>
          <Coin k="usdt" s={18} /> USDT
        </Chip>
        <Chip>
          <Coin k="stm" s={18} /> STM
        </Chip>
      </div>
      <div style={{ display: "flex", gap: 7, margin: "10px 18px 0", alignItems: "center" }}>
        <Chip>
          <PayIco m="PayPal" s={18} /> PayPal <Ic d={P.chevD} s={13} w={2.4} />
        </Chip>
        <Chip>
          240 USD <Ic d={P.chevD} s={13} w={2.4} />
        </Chip>
        <Chip>
          <Ic d={P.filter} s={14} w={2.2} /> Verified
        </Chip>
      </div>
      <div style={{ position: "absolute", top: CARD_Y(0) - 103 + (chart !== undefined ? CHART_DY : 0), left: 18, right: 18 }}>
        {OFFERS.map((o, i) => (
          <div key={o.name} style={{ marginBottom: 12 }}>
            <OfferCard o={o} hl={i === 0 ? hl : 0} press={i === 0 ? press : 0} />
          </div>
        ))}
      </div>
    </div>
    <TabBar on={0} />
  </Scr>
);

/* ---------------- Order ---------------- */
export const Order: React.FC<{ press?: number; typed?: number }> = ({ press = 0, typed = 1 }) => {
  const usd = (240 * typed).toFixed(2);
  const btc = ((240 * typed) / 10366.18).toFixed(8);
  return (
    <Scr>
            <AppBar back title="Buy BTC" />
      <div style={{ padding: "16px 18px 0", display: "flex", flexDirection: "column", gap: 12 }}>
        <Card p={14}>
          <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
            <Av src="alex" s={40} ok />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>Alexander P.</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
                <Stars n={5} /> <span style={{ fontSize: 11.5, color: T.mute, fontWeight: 600 }}>1,284 deals</span>
              </div>
            </div>
            <Badge tone="green">Online</Badge>
          </div>
        </Card>
        <Card p={0}>
          <div style={{ padding: "14px 16px" }}>
            <Lbl>You pay</Lbl>
            <div style={{ display: "flex", alignItems: "center", marginTop: 6 }}>
              <div style={{ flex: 1, fontFamily: MF, fontWeight: 500, fontSize: 28, letterSpacing: "-0.02em" }}>{usd}</div>
              <Chip>
                <Coin k="usd" s={18} /> USD
              </Chip>
            </div>
          </div>
          <div style={{ height: 1, background: T.line, position: "relative" }}>
            <div style={{ position: "absolute", left: "50%", top: -15, translate: "-50% 0", width: 30, height: 30, borderRadius: 10, background: T.violetSoft, display: "flex", alignItems: "center", justifyContent: "center", border: "3px solid #fff" }}>
              <Ic d={P.chevD} s={15} c={T.violet} w={2.6} />
            </div>
          </div>
          <div style={{ padding: "16px 16px 14px" }}>
            <Lbl>You receive</Lbl>
            <div style={{ display: "flex", alignItems: "center", marginTop: 6 }}>
              <div style={{ flex: 1, fontFamily: MF, fontWeight: 500, fontSize: 28, letterSpacing: "-0.02em" }}>{btc}</div>
              <Chip>
                <Coin k="btc" s={18} /> BTC
              </Chip>
            </div>
            <div style={{ fontSize: 11.5, color: T.mute, fontWeight: 600, marginTop: 6 }}>1 BTC = 10,366.18 USD · price locked for 15 min</div>
          </div>
        </Card>
        <Card p={14}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 11, background: "#e8eefb", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontStyle: "italic", color: "#1e3f8f" }}>P</div>
            <div style={{ flex: 1 }}>
              <Lbl>Payment method</Lbl>
              <div style={{ fontWeight: 700, fontSize: 14.5 }}>PayPal</div>
            </div>
            <Ic d={P.chevR} s={18} c={T.faint} />
          </div>
        </Card>
        <div style={{ borderRadius: 20, padding: 14, background: "linear-gradient(135deg, #e7f0fd 0%, #e6f8ee 100%)", display: "flex", gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 11, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Ic d={P.shield} s={20} c={T.violet} w={2} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 13.5 }}>Protected by a smart contract</div>
            <div style={{ fontSize: 12, lineHeight: "17px", color: T.ink2, fontWeight: 500, marginTop: 3 }}>The seller’s BTC is locked until your payment arrives. If you don’t pay in 15 min, it goes back to the seller.</div>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 18, right: 18, top: 728 }}>
        <Btn press={press}>Create order</Btn>
      </div>
    </Scr>
  );
};

/* ---------------- Deal ---------------- */
const STEPS = ["Escrow", "Payment", "Release", "Done"];
const STAGE_TXT = [
  { t: "Locking the seller’s BTC", s: "The smart contract is taking 0.02315213 BTC from Alexander.", tone: "violet" as const, b: "Escrow" },
  { t: "Pay Alexander via PayPal", s: "BTC is locked in the smart contract. Send the payment and tap “I’ve paid”.", tone: "amber" as const, b: "Awaiting payment" },
  { t: "Waiting for the seller", s: "Alexander is checking the payment. The smart contract releases BTC as soon as he confirms.", tone: "violet" as const, b: "Paid" },
  { t: "BTC is on its way", s: "The smart contract released 0.02315213 BTC to your address.", tone: "green" as const, b: "Completed" },
];
export const Deal: React.FC<{ prog: number; press?: number; timer?: string }> = ({ prog, press = 0, timer = "14:32" }) => {
  const acc = (tone: string) => ({ violet: T.violet, amber: T.amber, green: T.green } as Record<string, string>)[tone];
  const payRow = stepOn(prog, 1) * (1 - stepOn(prog, 2));
  return (
    <Scr>
      <AppBar back title="Order #48213" right={<Swap prog={prog} style={{ justifyItems: "end" }} items={STAGE_TXT.map((x) => <Badge key={x.b} tone={x.tone}>{x.b}</Badge>)} />} />
      <div style={{ padding: "16px 18px 0", display: "flex", flexDirection: "column", gap: 12 }}>
        <Card p={16}>
          <div style={{ position: "relative", height: 26, margin: "4px 8px 0" }}>
            <div style={{ position: "absolute", left: 10, right: 10, top: 11, height: 4, borderRadius: 2, background: T.line }} />
            <div style={{ position: "absolute", left: 10, top: 11, height: 4, borderRadius: 2, background: `linear-gradient(90deg, ${T.violet}, ${T.green})`, width: `calc((100% - 20px) * ${Math.min(1, prog / 3)})` }} />
            {STEPS.map((x, i) => {
              const on = stepOn(prog, i);
                            return (
                <div key={x} style={{ position: "absolute", left: `calc(10px + (100% - 20px) * ${i / 3})`, top: 0, translate: "-50% 0", width: 26, height: 26, borderRadius: "50%", background: "#fff", boxShadow: `inset 0 0 0 2px ${T.line}, 0 3px 8px rgba(38,128,235,${0.35 * on})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ width: 6, height: 6, borderRadius: 3, background: T.faint, opacity: 1 - on }} />
                  <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: i === 3 ? T.green : T.violet, opacity: on, scale: `${0.5 + 0.5 * on}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Ic d={P.check} s={13} c="#fff" w={3.2} />
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, fontSize: 11, fontWeight: 700 }}>
            {STEPS.map((x, i) => (
              <span key={x} style={{ color: stepOn(prog, i) > 0.5 ? T.ink : T.faint, width: 60, textAlign: i === 0 ? "left" : i === 3 ? "right" : "center" }}>{x}</span>
            ))}
          </div>
        </Card>
        <Card p={16} style={{ minHeight: 120, boxSizing: "border-box" }}>
          <Swap
            prog={prog}
            items={STAGE_TXT.map((s, k) => (
              <div key={k} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <div style={{ width: 42, height: 42, borderRadius: 13, background: `${acc(s.tone)}1f`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Ic d={k === 0 ? P.lock : k === 1 ? P.card : k === 2 ? P.clock : P.check} s={21} c={acc(s.tone)} w={2.2} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 16.5 }}>{s.t}</div>
                  <div style={{ fontSize: 12.5, lineHeight: "18px", color: T.ink2, fontWeight: 500, marginTop: 4 }}>{s.s}</div>
                </div>
              </div>
            ))}
          />
          {payRow > 0 && (
            <div style={{ height: 50 * payRow, opacity: payRow, overflow: "hidden" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, padding: "8px 10px", borderRadius: 12, background: T.amberSoft, color: "#a85c00", fontWeight: 700, fontSize: 12.5 }}>
                <Ic d={P.clock} s={15} c="#a85c00" w={2.2} /> Pay within {timer}
              </div>
            </div>
          )}
        </Card>
        <Card p={0}>
          {[
            ["Send to", "PayPal · a.petrov@mail.com"],
            ["Amount", "240.00 USD"],
            ["Comment", "Order 48213"],
            ["You receive", "0.02315213 BTC"],
          ].map(([k, v], i) => (
            <div key={k} style={{ display: "flex", alignItems: "center", padding: "13px 16px", borderTop: i ? `1px solid ${T.line}` : "none" }}>
              <div style={{ flex: 1 }}>
                <Lbl>{k}</Lbl>
                <div style={{ fontWeight: 700, fontSize: 14, marginTop: 2 }}>{v}</div>
              </div>
              {i < 3 && <Ic d={P.copy} s={17} c={T.violet} w={2} />}
            </div>
          ))}
        </Card>
      </div>
      <div style={{ position: "absolute", left: 18, right: 18, top: 728 }}>
        <Swap
          prog={prog}
          items={[
            <Btn key="0" kind="soft">Locking BTC…</Btn>,
            <Btn key="1" kind="green" press={press}>I’ve paid</Btn>,
            <Btn key="2" kind="soft">Waiting for confirmation…</Btn>,
            <Btn key="3" press={press}>Done</Btn>,
          ]}
        />
      </div>
    </Scr>
  );
};

/* ---------------- Done ---------------- */
export const Done: React.FC<{ pop?: number; press?: number }> = ({ pop = 1, press = 0 }) => (
  <Scr bg="linear-gradient(180deg, #111218 0, #111218 102px, #e9fbf2 102px, #f5f4ff 46%)">
        <AppBar title="Done" right={<Ic d={P.x} s={22} c="#fff" w={2.2} />} />
    <div style={{ textAlign: "center", padding: "26px 18px 0" }}>
      <div style={{ position: "relative", width: 116, height: 116, margin: "0 auto", scale: `${0.4 + 0.6 * pop}`, opacity: Math.min(1, pop * 2) }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: T.green, boxShadow: "0 18px 40px rgba(18,183,106,.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Ic d={P.check} s={56} c="#fff" w={2.8} />
        </div>
        <div style={{ position: "absolute", right: -8, bottom: -4 }}>
          <Coin k="btc" s={44} />
        </div>
      </div>
      <div style={{ fontWeight: 600, fontSize: 14, color: T.mute, marginTop: 24 }}>You received</div>
      <div style={{ fontFamily: MF, fontWeight: 500, fontSize: 32, letterSpacing: "-0.03em", marginTop: 4 }}>0.02315213 BTC</div>
      <div style={{ fontWeight: 600, fontSize: 13, color: T.mute, marginTop: 4 }}>for 240.00 USD via PayPal</div>
    </div>
    <div style={{ padding: "26px 18px 0" }}>
      <Card p={0}>
        {[
          ["Smart contract", "Released", true],
          ["To address", "1Cu2A…jAvZyAA", false],
          ["Network", "Bitcoin", false],
        ].map(([k, v, g], i) => (
          <div key={k as string} style={{ display: "flex", alignItems: "center", padding: "13px 16px", borderTop: i ? `1px solid ${T.line}` : "none" }}>
            <Lbl style={{ flex: 1 }}>{k}</Lbl>
            {g ? <Badge tone="green">{v}</Badge> : <div style={{ fontWeight: 700, fontSize: 13.5 }}>{v}</div>}
          </div>
        ))}
      </Card>
      <Card p={14} style={{ marginTop: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
          <Av src="alex" s={36} />
          <div style={{ flex: 1, fontWeight: 700, fontSize: 13.5 }}>Rate Alexander</div>
          <Stars n={5} s={18} />
        </div>
      </Card>
    </div>
    <div style={{ position: "absolute", left: 18, right: 18, top: 728 }}>
      <Btn press={press}>Back to market</Btn>
    </div>
  </Scr>
);

/* ---------------- Referral ---------------- */
type R = { n: string; av: string; sub: number; usd: string; stm: string };
export const L1: R[] = [
  { n: "Helen Dominik", av: "helen", sub: 6, usd: "$660.66", stm: "6.6 STM" },
  { n: "Wendy Bekken", av: "wendy", sub: 2, usd: "$220.22", stm: "2.2 STM" },
  { n: "Sara Bailey", av: "sara", sub: 1, usd: "$110.11", stm: "1.1 STM" },
];
export const L2: R[] = [
  { n: "Sam Smith", av: "sam", sub: 2, usd: "$220.22", stm: "2.2 STM" },
  { n: "James Reed", av: "james", sub: 1, usd: "$110.11", stm: "1.1 STM" },
  { n: "Simon Gavedale", av: "simon", sub: 1, usd: "$110.11", stm: "1.1 STM" },
  { n: "Jeremy Cavish", av: "jeremy", sub: 0, usd: "$50.05", stm: "0.5 STM" },
];
export const INVITED: { n: string; av: string; since: string; usd: string; stm: string }[] = [
  { n: "Helen Dominik", av: "helen", since: "Joined in October", usd: "$660.66", stm: "6.6 STM" },
  { n: "Wendy Bekken", av: "wendy", since: "Joined in November", usd: "$220.22", stm: "2.2 STM" },
  { n: "Sara Bailey", av: "sara", since: "Joined in November", usd: "$110.11", stm: "1.1 STM" },
];
export const InviteLink: React.FC<{ copied?: number; big?: boolean }> = ({ copied = 0, big }) => (
  <Card p={big ? 20 : 14} style={{ display: "flex", alignItems: "center", gap: 12 }}>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: big ? 13 : 11, color: T.mute, fontWeight: 600 }}>Your invite link</div>
      <div style={{ fontWeight: 700, fontSize: big ? 17 : 13.5, marginTop: 2 }}>streamdesk/invite/MICHAEL24</div>
    </div>
    <div style={{ position: "relative", height: big ? 40 : 34, width: big ? 110 : 92, borderRadius: 10, background: copied > 0.5 ? T.greenSoft : T.violetSoft, color: copied > 0.5 ? T.green : T.violet, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontWeight: 700, fontSize: big ? 14 : 12.5, scale: `${1 - 0.05 * Math.sin(Math.min(1, copied * 2) * Math.PI)}` }}>
      <Ic d={copied > 0.5 ? P.check : P.copy} s={big ? 17 : 15} c={copied > 0.5 ? T.green : T.violet} w={2.4} />
      {copied > 0.5 ? "Copied" : "Copy"}
    </div>
  </Card>
);
/** Referral program: what I earned, when it is paid out, who I invited. No network trees. */
export const Referral: React.FC<{ draw?: number; count?: number; copied?: number; level?: number }> = ({ count = 1, copied = 0 }) => {
  return (
    <Scr>
      <AppBar title="Referral program" right={<BellBtn n={0} />} />
      <div style={{ padding: "16px 18px 0" }}>
        <div style={{ borderRadius: 24, padding: 18, height: 200, boxSizing: "border-box", background: INK_CARD, color: "#fff", position: "relative", overflow: "hidden", boxShadow: "0 14px 30px rgba(38,128,235,.3)" }}>
          <div style={{ position: "absolute", right: -34, top: -38, opacity: 0.22 }}>
            <Mark s={170} c="#cfe0ff" />
          </div>
          <div style={{ fontWeight: 500, fontSize: 13, opacity: 0.8 }}>Earned in December</div>
          <div style={{ fontFamily: MF, fontWeight: 500, fontSize: 38, letterSpacing: "-0.02em", marginTop: 4 }}>${(990.99 * count).toFixed(2)}</div>
          <div style={{ fontWeight: 500, fontSize: 14, opacity: 0.85 }}>{(9.9 * count).toFixed(1)} STM</div>
          <div style={{ position: "absolute", left: 18, right: 18, bottom: 16, display: "flex", gap: 26, fontSize: 12.5 }}>
            <div>
              <div style={{ opacity: 0.8, fontWeight: 500 }}>From deals</div>
              <div style={{ fontWeight: 700, marginTop: 1 }}>$0.99 · 0.9 STM</div>
            </div>
            <div>
              <div style={{ opacity: 0.8, fontWeight: 500 }}>From tariffs</div>
              <div style={{ fontWeight: 700, marginTop: 1 }}>$990.00 · 9.0 STM</div>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          {[
            ["3", "Friends invited"],
            ["1 Jan", "Next payout"],
            ["56.23", "STM earned"],
          ].map(([v, l]) => (
            <Card key={l} p={12} style={{ flex: 1 }}>
              <div style={{ fontFamily: MF, fontWeight: 500, fontSize: 18 }}>{v}</div>
              <div style={{ fontSize: 11, color: T.mute, fontWeight: 600 }}>{l}</div>
            </Card>
          ))}
        </div>
        <div style={{ marginTop: 12 }}>
          <InviteLink copied={copied} />
        </div>
        <Card p={0} style={{ marginTop: 12 }}>
          {INVITED.map((r, i) => (
            <div key={r.n} style={{ display: "flex", alignItems: "center", gap: 11, padding: "11px 14px", borderTop: i ? `1px solid ${T.line}` : "none" }}>
              <Av src={r.av} s={36} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>{r.n}</div>
                <div style={{ fontSize: 11, color: T.mute, fontWeight: 600 }}>{r.since}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>{r.usd}</div>
                <div style={{ fontSize: 11, color: T.violet, fontWeight: 700 }}>{r.stm}</div>
              </div>
            </div>
          ))}
        </Card>
      </div>
      <TabBar on={2} />
    </Scr>
  );
};

/* ---------------- Payment details ---------------- */
export const Payments: React.FC<{ verified?: boolean | number; press?: number }> = ({ verified = true, press = 0 }) => {
  const v = typeof verified === "number" ? verified : verified ? 1 : 0;
  const sw = 0.72 + 0.28 * v;
  return (
    <Scr>
      <AppBar back title="Payment details" />
      <div style={{ padding: "16px 18px 0", display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ position: "relative", borderRadius: 20, overflow: "hidden", scale: `${1 - 0.03 * press}` }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,#fff4e0,#fffaf0)" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,#e6f8ee,#f1fbf6)", opacity: v }} />
          <div style={{ position: "relative", padding: 14 }}>
            <Swap
              prog={sw}
              items={[0, 1].map((k) => (
                <div key={k} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <div style={{ width: 40, height: 40, borderRadius: 12, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Ic d={k ? P.check : P.idcard} s={21} c={k ? T.green : T.amber} w={k ? 2.6 : 1.9} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{k ? "Identity verified" : "Verify your identity"}</div>
                    <div style={{ fontSize: 12, color: T.ink2, fontWeight: 500 }}>{k ? "Bank cards and higher limits are on" : "Needed for bank cards and limits over $1,000"}</div>
                  </div>
                  {!k && <Ic d={P.chevR} s={18} c={T.amber} w={2.2} />}
                </div>
              ))}
            />
          </div>
        </div>
        <div style={{ fontWeight: 700, fontSize: 15, margin: "6px 2px 0" }}>Crypto addresses</div>
        <Card p={0}>
          {[
            ["btc", "Bitcoin", "1Cu2AAoSv8LPY…jAvZyAA"],
            ["eth", "Ethereum", "0x8f3C…a21E"],
            ["stm", "Streamity", "STM · rewards"],
          ].map(([k, n, a], i) => (
            <div key={n} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderTop: i ? `1px solid ${T.line}` : "none" }}>
              <Coin k={k as "btc"} s={34} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{n}</div>
                <div style={{ fontSize: 11.5, color: T.mute, fontWeight: 600 }}>{a}</div>
              </div>
              <Ic d={P.chevR} s={17} c={T.faint} />
            </div>
          ))}
        </Card>
        <div style={{ fontWeight: 700, fontSize: 15, margin: "6px 2px 0" }}>Payment methods</div>
        <Card p={0}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px" }}>
            <PayIco m="PayPal" s={34} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>PayPal</div>
              <div style={{ fontSize: 11.5, color: T.mute, fontWeight: 600 }}>y.parker@mail.com</div>
            </div>
            <Ic d={P.chevR} s={17} c={T.faint} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderTop: `1px solid ${T.line}` }}>
            <PayIco m="Bank card" s={34} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>Bank card</div>
              <Swap
                prog={sw}
                items={[
                  <div key="a" style={{ fontSize: 11.5, color: T.amber, fontWeight: 600 }}>Verify identity to add</div>,
                  <div key="b" style={{ fontSize: 11.5, color: T.mute, fontWeight: 600 }}>Visa •••• 4417</div>,
                ]}
              />
            </div>
            <Ic d={v > 0.5 ? P.chevR : P.lock} s={17} c={T.faint} />
          </div>
        </Card>
        <Btn kind="soft" h={48}>
          <Ic d={P.plus} s={18} c={T.violet} w={2.4} /> Add a method
        </Btn>
      </div>
      <TabBar on={3} />
    </Scr>
  );
};

/* ---------------- Notification card (floats over the phone) ---------------- */
export type Note = { icon: string; c: string; bg: string; t: string; s: string; when: string; av?: string };
export const NOTES: Note[] = [
  { icon: P.lock, c: T.violet, bg: T.violetSoft, t: "BTC locked in the smart contract", s: "Order #48213 · pay Alexander within 15 min", when: "now" },
  { icon: P.card, c: "#c26b00", bg: T.amberSoft, t: "New reply to your order", s: "Helen Dominik is ready to sell 0.05 BTC", when: "2m", av: "helen" },
  { icon: P.check, c: T.green, bg: T.greenSoft, t: "Deal completed", s: "You received 0.02315213 BTC", when: "5m" },
  { icon: P.users, c: T.violet, bg: T.violetSoft, t: "Referral reward", s: "+1.1 STM from Sara Bailey’s deals", when: "1h" },
  { icon: P.x, c: T.red, bg: T.redSoft, t: "Order cancelled", s: "The buyer didn’t pay in time, 3.00 ETH returned", when: "3h" },
];
export const NoteCard: React.FC<{ n: Note; w?: number }> = ({ n, w = 340 }) => (
  <div style={{ width: w, boxSizing: "border-box", borderRadius: 22, padding: "13px 14px", background: "rgba(255,255,255,.96)", boxShadow: "0 16px 40px rgba(22,20,46,.18)", display: "flex", gap: 12, alignItems: "center", fontFamily: F }}>
    {n.av ? (
      <Av src={n.av} s={40} />
    ) : (
      <div style={{ width: 40, height: 40, borderRadius: 13, background: n.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Ic d={n.icon} s={20} c={n.c} w={2.2} />
      </div>
    )}
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <div style={{ fontWeight: 700, fontSize: 14, color: T.ink, flex: 1 }}>{n.t}</div>
        <div style={{ fontSize: 11, color: T.faint, fontWeight: 700 }}>{n.when}</div>
      </div>
      <div style={{ fontSize: 12.5, color: T.ink2, fontWeight: 500, marginTop: 2 }}>{n.s}</div>
    </div>
  </div>
);
