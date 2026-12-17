// Модель данных для трёх роликов. Числа выдуманы, но получены из одной модели магазина,
// поэтому дашборд, отчёт и витрина графиков показывают одну и ту же ситуацию. Описание: ../DATA.md

// детерминированный ГПСЧ
const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const dowOf = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = вс
export const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// ---------- Магазин ----------
// Одна точка, рекреационный и медицинский каннабис, открыто 8:00–22:00. Вечер в отчёте — 17:00–22:00.
export const HOURS = Array.from({length: 14}, (_, i) => 8 + i); // 8..21
const HOUR_W = [0.26, 0.4, 0.55, 0.66, 0.78, 0.86, 0.88, 0.93, 1.06, 1.22, 1.34, 1.24, 0.98, 0.6];
const HOUR_SUM = HOUR_W.reduce((a, b) => a + b, 0);
const DOW_W = [1.02, 0.78, 0.82, 0.9, 0.98, 1.3, 1.38]; // вс..сб
// чек по дням недели: во вторник скидки дня, в выходные берут больше
const DOW_TICKET = [1.01, 0.96, 0.91, 0.97, 0.99, 1.05, 1.08];
const YEAR = {2026: {tickets: 302, ticket: 46.2, items: 1.86}, 2025: {tickets: 274, ticket: 44.1, items: 1.8}} as const;
// особые дни ноября: множитель чеков, множитель вечера, закрытие раньше, скидочный день
type Sp = {k: number; eve?: number; closeAt?: number; deal?: boolean};
const SPECIAL: Record<number, Record<number, Sp>> = {
  2026: {1: {k: 1.08}, 15: {k: 1.08}, 25: {k: 1.72, eve: 1.15, deal: true}, 26: {k: 0.62, closeAt: 18}, 27: {k: 1.46, deal: true}, 28: {k: 1.12}},
  2025: {1: {k: 1.08}, 15: {k: 1.08}, 26: {k: 1.6, eve: 1.12, deal: true}, 27: {k: 0.6, closeAt: 18}, 28: {k: 1.4, deal: true}, 29: {k: 1.1}},
};
export type DayRec = {d: number; dow: number; tickets: number[]; gross: number[]; qty: number[]; ch: [number, number, number]; cat: number[]};
export const CATS = ['Flower', 'Vapes', 'Edibles', 'Pre-rolls', 'Concentrates', 'Other'];
const CAT_SH = [0.37, 0.22, 0.16, 0.14, 0.08, 0.03];
const month = (y: 2026 | 2025, seed: number): DayRec[] => {
  const q = rng(seed); const Y = YEAR[y];
  return Array.from({length: 30}, (_, i) => {
    const d = i + 1, dow = dowOf(y, 11, d), sp = SPECIAL[y][d] || {k: 1};
    const dayK = Y.tickets * (1 + 0.05 * i / 29) * DOW_W[dow] * sp.k * (0.94 + q() * 0.12);
    const tk = HOURS.map((h, j) => (sp.closeAt && h >= sp.closeAt ? 0 : dayK * HOUR_W[j] / HOUR_SUM * (h >= 17 ? (sp.eve || 1) : 1) * (0.9 + q() * 0.2)));
    const ticket = Y.ticket * DOW_TICKET[dow] * (sp.deal ? 0.9 : 1) * (0.98 + q() * 0.04);
    const items = Y.items * (sp.deal ? 1.22 : 1) * (0.97 + q() * 0.06);
    const gross = tk.map((t, j) => t * ticket * (HOURS[j] >= 17 ? 1.04 : 1));
    const qty = tk.map((t) => t * items);
    const pick = 0.2 + (sp.deal ? 0.07 : 0) + q() * 0.02, del = 0.075 + q() * 0.01;
    const tot = gross.reduce((a, b) => a + b, 0);
    return {d, dow, tickets: tk, gross, qty, ch: [tot * (1 - pick - del), tot * pick, tot * del], cat: CAT_SH.map((s) => tot * s * (0.95 + q() * 0.1))};
  });
};
export const NOV26 = month(2026, 11), NOV25 = month(2025, 23);
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const evening = (r: DayRec, k: 'gross' | 'qty') => sum(r[k].filter((_, j) => HOURS[j] >= 17));
// отчёт «Gross, last month, evening»
export const GROSS = NOV26.map((r) => Math.round(evening(r, 'gross')));
export const GROSS_PREV = NOV25.map((r) => Math.round(evening(r, 'gross')));
export const QTY = NOV26.map((r) => Math.round(evening(r, 'qty')));
export const QTY_PREV = NOV25.map((r) => Math.round(evening(r, 'qty')));
export const WEEKEND_NOV26 = new Set(NOV26.filter((r) => r.dow === 0 || r.dow === 6).map((r) => r.d));
export const DOW_NOV26 = NOV26.map((r) => WD[r.dow]);
// события на оси отчёта: рассылки из дашборда и заметки
export const EVENTS: [number, string][] = [[3, 'mail'], [24, 'mail'], [25, 'note'], [27, '2']];

// витрина: месяц целиком
export const DAY_GROSS = NOV26.map((r) => sum(r.gross)), DAY_GROSS_PREV = NOV25.map((r) => sum(r.gross));
export const CHANNEL_NAMES = ['In-store', 'Pickup', 'Delivery'];
export const DAY_CH = NOV26.map((r) => r.ch);
export const CAT_TOTAL = CATS.map((_, i) => sum(NOV26.map((r) => r.cat[i])));
export const AVG_TICKET_WD = [1, 2, 3, 4, 5, 6, 0].map((w) => {
  const ds = NOV26.filter((r) => r.dow === w && !SPECIAL[2026][r.d]?.deal && !SPECIAL[2026][r.d]?.closeAt);
  return sum(ds.map((r) => sum(r.gross))) / sum(ds.map((r) => sum(r.tickets)));
});
export const REC_SHARE = 0.81;
// загруженность: средние чеки в час по дням недели (пн..вс) × часы, без особых дней
export const BUSY = [1, 2, 3, 4, 5, 6, 0].map((w) => HOURS.map((_, j) => {
  const ds = NOV26.filter((r) => r.dow === w && !SPECIAL[2026][r.d]);
  return sum(ds.map((r) => r.tickets[j])) / ds.length;
}));

// ---------- Дашборд кампаний: неделя 23–29 ноября 2026 (пн–вс) ----------
export type Ch = 'email' | 'sms' | 'mms' | 'push';
export const CHANNELS: Ch[] = ['email', 'sms', 'mms', 'push'];
export const CH_COLOR: Record<Ch, string> = {email: '#4db3e0', sms: '#ffbf00', mms: '#1d7874', push: '#5bba6f'};
const RATES: Record<Ch, {del: number; bounce: number; open: number; uopen: number; click: number; uclick: number; opt: number; spam: number}> = {
  email: {del: .972, bounce: .021, open: .41, uopen: .29, click: .046, uclick: .031, opt: .0024, spam: .0006},
  sms:   {del: .956, bounce: .031, open: 0, uopen: 0, click: .072, uclick: .061, opt: .0118, spam: .0009},
  mms:   {del: .921, bounce: .046, open: 0, uopen: 0, click: .088, uclick: .074, opt: .0091, spam: .0007},
  push:  {del: .874, bounce: 0, open: .118, uopen: .094, click: .051, uclick: .043, opt: 0, spam: 0},
};
// списки: email 38,4K, SMS 21,6K, MMS 4,3K, push 11,8K установок; каждый день ещё идут автоматические цепочки.
// 24 — анонс Green Wednesday (email, push); 25 — Green Wednesday (SMS, MMS); 27 — Black Friday (email, SMS, push); 28 — Small Business Saturday (MMS, push)
const SENT: Record<Ch, number[]> = {
  email: [2140, 40380, 1870, 1450, 40160, 1790, 1620],
  sms:   [610, 580, 22240, 420, 22050, 560, 510],
  mms:   [0, 0, 4300, 0, 0, 4280, 0],
  push:  [1380, 11100, 1290, 900, 13050, 11210, 1200],
};
export const DAYS = [23, 24, 25, 26, 27, 28, 29];
export const DASH_DOW = DAYS.map((d) => WD[dowOf(2026, 11, d)]);
export type Day = {sent: number; del: number; bounce: number; open: number; uopen: number; click: number; uclick: number; opt: number; spam: number};
const r = rng(7);
export const DAY: Record<Ch, Day[]> = {} as Record<Ch, Day[]>;
for (const c of CHANNELS) {
  DAY[c] = SENT[c].map((sent) => {
    const j = () => 0.92 + r() * 0.16; const R = RATES[c];
    const del = Math.round(sent * Math.min(0.995, R.del * (0.99 + r() * 0.02)));
    return {sent, del, bounce: Math.round(sent * R.bounce * j()), open: Math.round(del * R.open * j()), uopen: Math.round(del * R.uopen * j()),
      click: Math.round(del * R.click * j()), uclick: Math.round(del * R.uclick * j()), opt: Math.round(del * R.opt * j()), spam: Math.round(del * R.spam * j())};
  });
}
const KEYS: (keyof Day)[] = ['sent', 'del', 'bounce', 'open', 'uopen', 'click', 'uclick', 'opt', 'spam'];
const zero = (): Day => ({sent: 0, del: 0, bounce: 0, open: 0, uopen: 0, click: 0, uclick: 0, opt: 0, spam: 0});
export type View = ReturnType<typeof view>;
export const view = (chs: Ch[]) => {
  const days = DAYS.map((_, i) => { const o = zero(); for (const c of chs) for (const k of KEYS) o[k] += DAY[c][i][k]; return o; });
  const tot = days.reduce((a, d) => { for (const k of KEYS) a[k] += d[k]; return a; }, zero());
  const part = (k: keyof Day) => CHANNELS.map((c) => chs.includes(c) ? DAY[c].reduce((a, d) => a + d[k], 0) : 0);
  const openBase = chs.filter((c) => c === 'email' || c === 'push').reduce((a, c) => a + DAY[c].reduce((x, d) => x + d.del, 0), 0) || 1;
  return {
    days, tot,
    rate: {del: tot.del / tot.sent, bounce: tot.bounce / tot.sent, opt: tot.opt / tot.del, spam: tot.spam / tot.del,
      open: tot.open / openBase, uopen: tot.uopen / openBase, ctr: tot.uclick / tot.del, click: tot.click / tot.del},
    part: {del: part('del'), bounce: part('bounce'), opt: part('opt'), spam: part('spam'), click: part('click'), sent: part('sent')},
  };
};
export const ANY = view(CHANNELS);
export const EMAIL = view(['email']);
// клики по ссылкам — доли от всех кликов недели; [путь, клики, уникальные, клики только из email]
const LINK_SH: [string, number][] = [['/deals/green-wednesday', .29], ['/deals/black-friday', .26], ['/collections/flower', .12], ['/collections/edibles', .08], ['/pages/rewards', .04]];
export const LINKS: [string, number, number, number][] = LINK_SH.map(([p, s]) => [p, Math.round(ANY.tot.click * s), Math.round(ANY.tot.click * s * 0.74), Math.round(EMAIL.tot.click * s)]);
export const CONTACTS: [string, number, number][] = [['Darlene Robertson', 9, 4], ['Arlene McCoy', 7, 6], ['Cameron Williamson', 7, 0], ['Ralph Edwards', 6, 3], ['Theresa Webb', 5, 1]];
export const ENGAGED = ANY.tot.uopen;

// воронка интернет-магазина за ту же неделю: заказы = самовывоз + доставка из модели магазина
const WEEK = NOV26.filter((x) => x.d >= 23 && x.d <= 29);
const onlineShare = sum(WEEK.map((x) => x.ch[1] + x.ch[2])) / sum(WEEK.map((x) => sum(x.gross)));
const orders = Math.round(sum(WEEK.map((x) => sum(x.tickets))) * onlineShare);
export const FUNNEL: [string, number][] = (() => {
  const visits = Math.round(orders / 0.052), views = Math.round(visits * 0.63), cart = Math.round(views * 0.3), checkout = Math.round(cart * 0.58);
  return [['Website visits', visits], ['Product page views', views], ['Added to cart', cart], ['Checkout started', checkout], ['Orders', orders]];
})();

export const niceMax = (v: number) => {
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p;
  return 10 * p;
};
export const step4 = (v: number) => { const p = Math.pow(10, Math.floor(Math.log10(v / 4))); for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p * 4 >= v) return m * p * 4; return 40 * p; };
export const kfmt = (v: number) => v >= 1000 ? `${(v / 1000).toLocaleString('en-US', {maximumFractionDigits: 1})}K` : `${Math.round(v)}`;
