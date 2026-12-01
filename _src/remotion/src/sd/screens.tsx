import React from "react";
import { MONT, ROB, S } from "./theme";
import { Avatar, Btn, Coin, Footer, Header, I, Icon, Rule, Title } from "./ui";

const ADDR = "1Cu2AAoSv8LPYZAzAAA6X3FCbz7jAvZyAA";
const ADDR_S = "1Cu2A…jAvZyAA";

const Step: React.FC<{ icon: React.ReactNode; text: string; dim?: boolean; onLav?: boolean }> = ({ icon, text, dim, onLav }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 16 }}>
    <div style={{ width: 46, height: 46, borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 2px 8px rgba(16,34,87,.08)" }}>{icon}</div>
    <div style={{ fontFamily: ROB, fontSize: 14.5, lineHeight: "20px", color: onLav ? "#2f335e" : dim ? S.mute : S.ink }}>{text}</div>
  </div>
);

/* ---------------- 1. Confirm order (buyer) ---------------- */
export const ConfirmOrder: React.FC<{ press?: number; filled?: number }> = ({ press = 0, filled = 1 }) => (
  <div style={{ background: S.lav, minHeight: "100%" }}>
    <Header />
    <Title onLav>Confirm order</Title>
    <div style={{ padding: "20px 12px 8px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 50, height: 50, borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 3px 10px rgba(16,34,87,.12)" }}>
          <svg width="26" height="26" viewBox="0 0 24 24">
            <path d={I.shield} fill={S.green} />
            <path d="M8 12.2l2.8 2.8 5.2-5.4" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div style={{ fontFamily: MONT, fontSize: 17, lineHeight: "24px", color: "#2f325a", fontWeight: 500 }}>The deal is protected by a smart contract</div>
      </div>
      <div style={{ fontFamily: ROB, fontSize: 14, lineHeight: "21px", color: S.muteOnLav, margin: "16px 0 18px" }}>
        The seller's crypto stays locked in the smart contract until your payment arrives. If you don't pay in time, it goes back to the seller.
      </div>
      <div style={{ background: "#fff", borderRadius: 4, height: 46, border: "1px solid #d8dcef", display: "flex", alignItems: "center", padding: "0 13px", fontFamily: ROB, fontSize: 15, color: filled ? S.ink : "#a0a5c0", marginBottom: 12 }}>
        {filled ? "PayPal · y.parker@mail.com" : "Your PayPal account"}
      </div>
      <Btn on={!!filled} press={press}>Create order</Btn>
      <div style={{ height: 24 }} />
      <Rule onLav>DEAL DETAILS</Rule>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <Coin kind="usd" size={56} />
        <div>
          <div style={{ fontFamily: MONT, fontSize: 24, color: "#2f325a" }}>240.00 USD</div>
          <div style={{ fontFamily: ROB, fontSize: 13, color: S.muteOnLav }}>You pay via PayPal</div>
        </div>
      </div>
      <div style={{ paddingLeft: 21, height: 22, display: "flex", alignItems: "center" }}>
        <Icon d={I.chevD} size={16} color="#eef0ff" w={2.4} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <Coin kind="btc" size={56} />
        <div>
          <div style={{ fontFamily: MONT, fontSize: 24, color: "#2f325a" }}>0.02315213 BTC</div>
          <div style={{ fontFamily: ROB, fontSize: 13, color: S.muteOnLav }}>To {ADDR_S} · 1 BTC = $10,366.18</div>
        </div>
      </div>
      <div style={{ height: 26 }} />
      <Rule onLav>WHAT HAPPENS NEXT</Rule>
      <Step onLav icon={<Icon d={I.contract} size={22} color={S.navy} />} text="The seller locks the crypto in the smart contract" />
      <Step onLav icon={<Icon d={I.card} size={22} color={S.navy} />} text="You pay the seller through PayPal" />
      <Step onLav icon={<Icon d={I.check} size={22} color={S.navy} w={2.2} />} text="The smart contract releases the crypto to your address" />
    </div>
    <div style={{ height: 18 }} />
    <Footer />
  </div>
);

/* ---------------- 2. Deal status ---------------- */
const STAGES = [
  { t: "Waiting for the seller to lock crypto in the smart contract", time: "12:20" },
  { t: "Crypto locked in the smart contract. Pay the seller", time: "12:22" },
  { t: "Payment received. Releasing crypto", time: "12:31" },
  { t: "Crypto sent to your address", time: "12:32" },
];
export const DealStatus: React.FC<{ stage: number }> = ({ stage }) => {
  const s = Math.max(0, Math.min(3, Math.floor(stage)));
  const paid = s >= 2;
  return (
    <div style={{ background: S.bg, minHeight: "100%" }}>
      <Header />
      <Title>Deal status</Title>
      <div style={{ padding: "18px 12px 4px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Coin kind="usd" size={50} />
          <div style={{ fontFamily: ROB, fontSize: 23, color: S.ink }}>240.00 USD</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 0, margin: "6px 0" }}>
          <div style={{ width: 50, display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
            <div style={{ width: 6, height: 6, borderRadius: 3, background: S.tint }} />
            <div style={{ width: 34, height: 34, borderRadius: "50%", background: s === 3 ? S.greenSoft : S.tint, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon d={s === 3 ? I.check : I.hourglass} size={17} color={s === 3 ? S.green : S.navy} w={2} />
            </div>
            <div style={{ width: 6, height: 6, borderRadius: 3, background: S.tint }} />
          </div>
          <div style={{ fontFamily: ROB, fontSize: 14.5, lineHeight: "19px", color: S.ink, marginLeft: 18, maxWidth: 250 }}>{STAGES[s].t}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Coin kind="btc" size={50} />
          <div>
            <div style={{ fontFamily: ROB, fontSize: 23, color: S.ink }}>0.02315213 BTC</div>
            <div style={{ fontFamily: ROB, fontSize: 12.5, color: S.mute }}>1 BTC = $10,366.18</div>
          </div>
        </div>
        <div style={{ height: 24 }} />
        <div style={{ fontFamily: ROB, fontWeight: 700, fontSize: 13.5, color: S.ink }}>Payment method</div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "7px 0 18px" }}>
          <div style={{ width: 20, height: 20, borderRadius: 4, background: "#1e3f8f", color: "#fff", fontFamily: ROB, fontWeight: 700, fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center", fontStyle: "italic" }}>P</div>
          <div style={{ fontFamily: ROB, fontSize: 14.5, color: S.ink }}>PayPal</div>
          <div style={{ padding: "3px 9px", borderRadius: 11, background: paid ? S.greenSoft : "#eef0f6", color: paid ? S.green : S.mute, fontFamily: ROB, fontWeight: 700, fontSize: 10.5, letterSpacing: ".08em" }}>{paid ? "PAID" : "AWAITING PAYMENT"}</div>
        </div>
        <div style={{ fontFamily: ROB, fontWeight: 700, fontSize: 13.5, color: S.ink }}>Credited to</div>
        <div style={{ fontFamily: ROB, fontSize: 13.5, color: S.ink, margin: "6px 0 18px" }}>{ADDR}</div>
        <div style={{ height: 1, background: S.line, margin: "4px 0 16px" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Avatar src="alex" size={38} tier="verified" />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: ROB, fontSize: 10, color: S.mute, letterSpacing: ".06em" }}>SELLER</div>
            <div style={{ fontFamily: ROB, fontSize: 14, color: S.ink }}>
              Alexander P. <span style={{ color: "#f4a640", letterSpacing: 1 }}>★★★★</span>
              <span style={{ color: "#d8dae6" }}>★</span>
            </div>
          </div>
          <div style={{ width: 92 }}>
            <div style={{ fontFamily: ROB, fontSize: 10, color: S.mute, letterSpacing: ".06em" }}>DEALS</div>
            <div style={{ fontFamily: ROB, fontSize: 14, color: S.ink }}>14 / 14</div>
          </div>
        </div>
        <div style={{ height: 1, background: S.line, margin: "16px 0 20px" }} />
        <div style={{ fontFamily: MONT, fontSize: 21, color: S.head, marginBottom: 14 }}>Status history</div>
        {STAGES.slice(0, s + 1)
          .map((x, i) => ({ ...x, i }))
          .reverse()
          .map((x) => (
            <div key={x.i} style={{ marginBottom: 14 }}>
              <div style={{ fontFamily: ROB, fontSize: 12, color: S.mute }}>10 Feb 2018, {x.time}</div>
              <div style={{ fontFamily: ROB, fontSize: 13.5, color: S.ink, marginTop: 2 }}>{x.t}</div>
            </div>
          ))}
        <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "10px 0 6px", fontFamily: ROB, fontSize: 13, color: S.blue }}>
          <Icon d={I.help} size={16} color={S.blue} /> How do I contact the seller?
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "4px 0 22px", fontFamily: ROB, fontSize: 13, color: S.blue }}>
          <Icon d={I.help} size={16} color={S.blue} /> How do I cancel the deal?
        </div>
      </div>
      <Footer />
    </div>
  );
};

/* ---------------- 3. Crypto sent ---------------- */
export const CryptoSent: React.FC<{ pop?: number; press?: number }> = ({ pop = 1, press = 0 }) => (
  <div style={{ background: S.lav, minHeight: "100%" }}>
    <Header badge={3} />
    <Title onLav>Done</Title>
    <div style={{ padding: "28px 12px 10px", textAlign: "center" }}>
      <div style={{ width: 76, height: 76, borderRadius: "50%", background: "#fff", margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center", scale: `${0.6 + 0.4 * pop}`, boxShadow: "0 6px 20px rgba(16,34,87,.16)" }}>
        <Icon d={I.check} size={40} color={S.green} w={2.6} />
      </div>
      <div style={{ fontFamily: MONT, fontSize: 21, color: "#2f325a", marginTop: 22 }}>Crypto sent</div>
      <div style={{ fontFamily: ROB, fontSize: 14, lineHeight: "21px", color: S.muteOnLav, margin: "10px 24px 26px" }}>
        0.02315213 BTC will reach your address shortly. If anything goes wrong, we'll let you know.
      </div>
      <Btn press={press}>Back to home</Btn>
    </div>
    <div style={{ padding: "26px 12px 18px" }}>
      <Rule onLav>WHAT'S NEXT</Rule>
      <Step onLav icon={<Icon d={I.bell} size={21} color={S.navy} />} text="The seller gets a notification that the deal is closed" />
      <Step onLav icon={<Icon d={I.contract} size={21} color={S.navy} />} text="The smart contract record stays in your deal history" />
      <Step onLav icon={<Icon d={I.check} size={21} color={S.navy} w={2.2} />} text="Rate the seller to help other buyers" />
    </div>
    <Footer />
  </div>
);

/* ---------------- 4. Referral program ---------------- */
type Ref = { n: string; src: string; tier: "gem" | "gold"; when: string; usd: string; stm: string; sub?: number };
const REF1: Ref[] = [
  { n: "Helen Dominik", src: "helen", tier: "gem", when: "Yesterday, 15:22", usd: "$660.66", stm: "6.6 STM", sub: 6 },
  { n: "Wendy Bekken", src: "wendy", tier: "gold", when: "Yesterday, 15:21", usd: "$220.22", stm: "2.2 STM", sub: 2 },
  { n: "Sara Bailey", src: "sara", tier: "gold", when: "Yesterday, 15:20", usd: "$110.11", stm: "1.1 STM", sub: 1 },
];
const REF2: Ref[] = [
  { n: "Sam Smith", src: "sam", tier: "gold", when: "Yesterday, 10:12", usd: "$220.22", stm: "2.2 STM", sub: 2 },
  { n: "James Reed", src: "james", tier: "gold", when: "2 days ago, 10:11", usd: "$110.11", stm: "1.1 STM", sub: 1 },
  { n: "Simon Gavedale", src: "simon", tier: "gold", when: "23 Dec 2018, 10:10", usd: "$110.11", stm: "1.1 STM", sub: 1 },
  { n: "Jeremy Cavish", src: "jeremy", tier: "gold", when: "22 Dec 2018, 10:09", usd: "$50.05", stm: "0.5 STM" },
];
const Stack: React.FC<{ n: number; pics: string[] }> = ({ n, pics }) => (
  <div style={{ display: "flex", alignItems: "center" }}>
    <div style={{ width: 26, height: 26, borderRadius: "50%", background: S.tint, fontFamily: ROB, fontWeight: 700, fontSize: 12.5, color: S.navy, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3, border: "2px solid #fff" }}>{n}</div>
    {pics.slice(0, Math.min(3, n)).map((p, i) => (
      <div key={p} style={{ marginLeft: -9, zIndex: 2 - i }}>
        <Avatar src={p} size={24} />
      </div>
    ))}
  </div>
);
const RefRow: React.FC<{ r: Ref; hl?: number }> = ({ r, hl = 0 }) => (
  <div style={{ display: "flex", alignItems: "center", padding: "14px 12px", borderBottom: `1px solid ${S.line}`, background: `rgba(16,34,87,${0.05 * hl})` }}>
    <Avatar src={r.src} size={46} tier={r.tier} />
    <div style={{ marginLeft: 14, flex: 1 }}>
      <div style={{ fontFamily: ROB, fontWeight: 500, fontSize: 14.5, color: S.ink }}>{r.n}</div>
      <div style={{ fontFamily: ROB, fontSize: 12.5, color: S.mute, marginTop: 2 }}>{r.when}</div>
    </div>
    <div style={{ width: 82 }}>{r.sub ? <Stack n={r.sub} pics={["sam", "james", "simon"]} /> : null}</div>
    <div style={{ textAlign: "right", width: 70 }}>
      <div style={{ fontFamily: ROB, fontSize: 15, color: S.ink }}>{r.usd}</div>
      <div style={{ fontFamily: ROB, fontSize: 13.5, color: S.mute }}>{r.stm}</div>
    </div>
  </div>
);
const Stat: React.FC<{ c: string; label: string; v: string; icon: string }> = ({ c, label, v, icon }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
    <div style={{ width: 22, height: 22, borderRadius: "50%", background: c, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Icon d={icon} size={13} color="#fff" w={2.2} />
    </div>
    <div style={{ fontFamily: ROB, fontSize: 12, color: "#3f4572", flex: 1 }}>{label}</div>
    <div style={{ fontFamily: ROB, fontWeight: 700, fontSize: 12, color: "#3f4572" }}>{v}</div>
  </div>
);
export const Referral: React.FC<{ level2: boolean; hl?: number; pressBack?: number }> = ({ level2, hl = 0, pressBack = 0 }) => (
  <div style={{ background: "#fff", minHeight: "100%" }}>
    <Header />
    <div style={{ background: S.lav }}>
      <Title onLav>Referral program</Title>
      <div style={{ padding: "18px 12px 10px", textAlign: "center" }}>
        <div style={{ fontFamily: ROB, fontSize: 12.5, color: "#e9ecff" }}>{level2 ? "Earned from referrals" : "Earned this month"}</div>
        <div style={{ fontFamily: MONT, fontSize: 30, color: "#2f325a", marginTop: 4 }}>$990.99</div>
        <div style={{ fontFamily: ROB, fontSize: 16, color: S.muteOnLav }}>9.9 STM</div>
      </div>
      {!level2 && (
        <div style={{ display: "flex", padding: "8px 12px 6px" }}>
          <div style={{ flex: 1, textAlign: "center", borderRight: "1px solid #c8cfeb", paddingRight: 10 }}>
            <div style={{ fontFamily: ROB, fontSize: 12, color: "#e9ecff" }}>From deals</div>
            <div style={{ fontFamily: ROB, fontSize: 14, color: "#3f4572", margin: "3px 0 12px" }}>
              <b>$0.99</b>&nbsp;&nbsp;0.9 STM
            </div>
            <div style={{ fontFamily: ROB, fontSize: 12, color: "#e9ecff" }}>From tariffs</div>
            <div style={{ fontFamily: ROB, fontSize: 14, color: "#3f4572", marginTop: 3 }}>
              <b>$990.00</b>&nbsp;&nbsp;9.0 STM
            </div>
          </div>
          <div style={{ flex: 1.25, paddingLeft: 12 }}>
            <Stat c="#3fd6a6" label="Total earned" v="56.23 STM" icon="M4 16l5-5 4 4 7-7M15 8h5v5" />
            <Stat c="#3f4572" label="Network members" v="42" icon="M12 5v6M6 18l6-7 6 7" />
            <Stat c="#6ea5ff" label="Invited by you" v="3" icon="M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM6 19c1-4 11-4 12 0" />
          </div>
        </div>
      )}
      {!level2 && (
        <div style={{ fontFamily: ROB, fontSize: 11.5, lineHeight: "17px", color: "#4a5080", textAlign: "center", padding: "8px 26px 4px" }}>
          The full network tree, analytics and reports are in the <span style={{ color: "#1d5fcf" }}>desktop version</span>.
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "center", padding: "6px 0 10px" }}>
        <Icon d={level2 ? I.chevU : I.chevD} size={20} color="#f2f4ff" w={2.4} />
      </div>
    </div>
    {!level2 ? (
      <>
        {REF1.map((r, i) => (
          <RefRow key={r.n} r={r} hl={i === 0 ? hl : 0} />
        ))}
      </>
    ) : (
      <>
        <div style={{ display: "flex", alignItems: "center", padding: "22px 12px 22px", borderBottom: `1px solid ${S.line}` }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ position: "relative", height: 46, width: 108, scale: `${1 - pressBack * 0.04}` }}>
              <div style={{ position: "absolute", left: 10, right: 0, top: 0, bottom: 0, background: S.blue, borderRadius: 4 }} />
              <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, borderTop: "23px solid transparent", borderBottom: "23px solid transparent", borderRight: `11px solid ${S.blue}` }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ROB, fontWeight: 500, fontSize: 17, color: "#fff", paddingLeft: 8 }}>Back</div>
            </div>
            <div style={{ fontFamily: ROB, fontSize: 12, color: S.mute, marginTop: 8 }}>Level 2</div>
          </div>
          <div style={{ flex: 1, textAlign: "right", marginRight: 14 }}>
            <div style={{ fontFamily: ROB, fontWeight: 500, fontSize: 15, color: S.ink }}>Helen Dominik</div>
            <div style={{ fontFamily: ROB, fontSize: 12.5, color: S.mute, marginTop: 2 }}>Yesterday, 15:22</div>
            <div style={{ fontFamily: ROB, fontWeight: 700, fontSize: 15, color: S.ink, marginTop: 12 }}>$660.66</div>
          </div>
          <Avatar src="helen" size={64} tier="gem" />
        </div>
        {REF2.map((r) => (
          <RefRow key={r.n} r={r} />
        ))}
      </>
    )}
    <div style={{ textAlign: "center", padding: "30px 12px 26px", background: "#fff" }}>
      <div style={{ width: 46, height: 46, borderRadius: "50%", background: S.tint, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon d={I.calendar} size={22} color={S.navy} />
      </div>
      <div style={{ fontFamily: MONT, fontSize: 16.5, color: S.head, marginTop: 14, lineHeight: "23px" }}>Token payouts once a month</div>
      <div style={{ fontFamily: ROB, fontSize: 13, color: S.mute, margin: "8px 40px 18px", lineHeight: "19px" }}>Rewards are paid at the start of each month.</div>
      <Btn ghost h={42}>Payout history</Btn>
    </div>
    <Footer />
  </div>
);

/* ---------------- 5. Payment details ---------------- */
const PayRow: React.FC<{ icon: React.ReactNode; name: string; sub: string; link?: boolean; dim?: boolean; hl?: number }> = ({ icon, name, sub, link, dim, hl = 0 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 12px", borderBottom: `1px solid ${S.line}`, background: `rgba(16,34,87,${0.05 * hl})`, opacity: dim ? 0.5 : 1 }}>
    {icon}
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontFamily: ROB, fontSize: 14, color: S.ink }}>{name}</div>
      <div style={{ fontFamily: ROB, fontSize: 11.5, color: link ? S.blue : S.mute, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{sub}</div>
    </div>
    <Icon d={I.chevR} size={16} color="#c3c7da" />
  </div>
);
const Empty: React.FC<{ icon: string; text: string }> = ({ icon, text }) => (
  <div style={{ textAlign: "center", padding: "26px 12px 18px" }}>
    <div style={{ width: 52, height: 52, borderRadius: "50%", background: S.tint, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Icon d={icon} size={24} color={S.navy} />
    </div>
    <div style={{ fontFamily: ROB, fontSize: 14.5, color: S.ink, marginTop: 14, lineHeight: "20px" }}>{text}</div>
  </div>
);
export const Payments: React.FC<{ filled: boolean; verified?: boolean; pressAdd?: number; hlVerify?: number }> = ({ filled, verified, pressAdd = 0, hlVerify = 0 }) => (
  <div style={{ background: "#fff", minHeight: "100%" }}>
    <Header />
    <div style={{ background: S.lav }}>
      <div style={{ padding: "18px 12px 10px", fontFamily: MONT, fontSize: 25, color: "#2f325a" }}>My account</div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 22, padding: "4px 12px 0", fontFamily: ROB, fontWeight: 700, fontSize: 10.5, letterSpacing: ".06em" }}>
        <div style={{ color: "#dfe3f8", paddingBottom: 10 }}>DEALS</div>
        <div style={{ color: "#dfe3f8", paddingBottom: 10 }}>NOTIFICATIONS</div>
        <div style={{ color: "#fff", paddingBottom: 8, borderBottom: "2px solid #fff" }}>PAYMENT DETAILS</div>
      </div>
    </div>
    <div style={{ padding: "20px 12px 8px", fontFamily: MONT, fontSize: 18, color: S.head }}>Crypto addresses</div>
    {filled ? (
      <>
        <PayRow icon={<Coin kind="btc" size={34} />} name="Main address" sub="1Cu2AAoSv8LPYZAzAAA6X3FCbz7jAvZyAA" />
        <PayRow icon={<Coin kind="eth" size={34} />} name="Ethereum" sub="Add an address" link />
        <PayRow icon={<Coin kind="stm" size={34} />} name="Streamity" sub="STM" />
      </>
    ) : (
      <Empty icon={I.wallet} text="Add addresses to get paid out faster" />
    )}
    <div style={{ padding: "16px 12px" }}>
      <Btn press={pressAdd}>Add</Btn>
    </div>
    <div style={{ height: 10, background: S.bg, borderTop: `1px solid ${S.line}`, borderBottom: `1px solid ${S.line}` }} />
    <div style={{ padding: "20px 12px 8px", fontFamily: MONT, fontSize: 18, color: S.head }}>Payment methods</div>
    {filled ? (
      <>
        <PayRow
          icon={<div style={{ width: 34, height: 34, borderRadius: "50%", background: "#e6ebf7", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ROB, fontWeight: 700, fontStyle: "italic", color: "#1e3f8f" }}>P</div>}
          name="PayPal"
          sub="y.parker@mail.com"
        />
        <PayRow
          icon={<div style={{ width: 34, height: 34, borderRadius: "50%", background: verified ? "#fff4d6" : "#f2f3f7", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon d={I.card} size={18} color={verified ? "#c08a00" : "#a8acc2"} /></div>}
          name="Bank card"
          sub={verified ? "•••• 4417" : "Verify your identity to add a card"}
          link={!verified}
          hl={hlVerify}
        />
      </>
    ) : (
      <Empty icon={I.card} text="Add payment methods so you don't enter details every time" />
    )}
    <div style={{ padding: "16px 12px 26px" }}>
      <Btn>Add</Btn>
    </div>
    <Footer />
  </div>
);

/* ---------------- 6. Notifications ---------------- */
const N = [
  { i: I.check, c: S.green, bg: S.greenSoft, t: "Deal completed", s: "Sold 3.00 ETH", w: "Just now" },
  { i: I.x, c: "#e2485c", bg: "#fde8eb", t: "Deal cancelled", s: "Sold 3.00 ETH", w: "11:34" },
  { i: I.ban, c: "#e2485c", bg: "#fde8eb", t: "Deal annulled", s: "Sold 3.00 ETH, the time ran out", w: "05:23" },
  { i: I.contract, c: "#fff", bg: S.eth, t: "Crypto in the smart contract", s: "The seller locked 3.00 ETH", w: "Yesterday" },
  { i: "", c: "", bg: "", t: "New reply to your order", s: "Waiting for payment of 0.0237 BTC", w: "Friday", av: "sam", link: true },
  { i: I.hourglass, c: S.navy, bg: S.tint, t: "New order status", s: "0.0234 BTC. Waiting for crypto in the smart contract", w: "02.02.2019" },
];
export const Notifications: React.FC<{ fresh?: number }> = ({ fresh = 1 }) => (
  <div style={{ background: "#fff", minHeight: "100%" }}>
    <Header badge={fresh > 0.5 ? 3 : 2} />
    <div style={{ background: S.lav }}>
      <div style={{ padding: "18px 12px 10px", fontFamily: MONT, fontSize: 25, color: "#2f325a" }}>My account</div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 22, padding: "4px 12px 0", fontFamily: ROB, fontWeight: 700, fontSize: 10.5, letterSpacing: ".06em" }}>
        <div style={{ color: "#dfe3f8", paddingBottom: 10 }}>DEALS</div>
        <div style={{ color: "#fff", paddingBottom: 8, borderBottom: "2px solid #fff" }}>NOTIFICATIONS</div>
        <div style={{ color: "#dfe3f8", paddingBottom: 10 }}>PAYMENT DETAILS</div>
      </div>
    </div>
    <div style={{ padding: "20px 12px 8px", fontFamily: MONT, fontSize: 18, color: S.head }}>Notifications</div>
    {N.map((n, k) => (
      <div key={k} style={{ display: "flex", gap: 14, padding: "12px 12px", borderBottom: `1px solid ${S.line}`, opacity: k === 0 ? fresh : 1, background: k === 0 ? `rgba(38,128,235,${0.06 * fresh})` : "transparent" }}>
        {n.av ? (
          <Avatar src={n.av} size={32} />
        ) : (
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: n.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Icon d={n.i} size={16} color={n.c} w={2.2} />
          </div>
        )}
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: ROB, fontSize: 14, color: n.link ? S.blue : S.ink }}>{n.t}</div>
          <div style={{ fontFamily: ROB, fontSize: 11.5, color: S.mute, marginTop: 2 }}>{n.s}</div>
        </div>
        <div style={{ fontFamily: ROB, fontSize: 11, color: "#a8acc2" }}>{n.w}</div>
      </div>
    ))}
    <div style={{ height: 30 }} />
    <Footer />
  </div>
);
