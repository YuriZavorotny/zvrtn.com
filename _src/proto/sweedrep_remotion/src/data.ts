// Модель данных для роликов. Числа выдуманы, но связаны между собой, как в настоящем продукте:
// каждая цифра на дашборде выводится из одних и тех же дневных записей по каналам.

// детерминированный ГПСЧ
const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

// ---------- Дашборд кампаний: неделя 19–25 декабря, четыре канала ----------
export type Ch = 'email' | 'sms' | 'mms' | 'push';
export const CHANNELS: Ch[] = ['email', 'sms', 'mms', 'push'];
// цвет канала: тот же порядок, что в макете (синий, жёлтый, бирюзовый, зелёный)
export const CH_COLOR: Record<Ch, string> = {email: '#4db3e0', sms: '#ffbf00', mms: '#1d7874', push: '#5bba6f'};
// типовые ставки каналов (доли от отправленных / доставленных)
const RATES: Record<Ch, {del: number; bounce: number; open: number; uopen: number; click: number; uclick: number; opt: number; spam: number}> = {
  email: {del: .972, bounce: .021, open: .41, uopen: .29, click: .046, uclick: .031, opt: .0024, spam: .0006},
  sms:   {del: .956, bounce: .031, open: 0, uopen: 0, click: .072, uclick: .061, opt: .0118, spam: .0009},
  mms:   {del: .921, bounce: .046, open: 0, uopen: 0, click: .088, uclick: .074, opt: .0091, spam: .0007},
  push:  {del: .874, bounce: .0, open: .118, uopen: .094, click: .051, uclick: .043, opt: .0, spam: .0},
};
// отправлено по дням (тыс.): 19-го праздничная email-рассылка, 20-го SMS-акция, дальше автоматические цепочки
const SENT_K: Record<Ch, number[]> = {
  email: [212.4, 58.3, 41.2, 38.9, 64.1, 27.5, 24.2],
  sms:   [14.2, 96.5, 12.4, 11.3, 21.9, 6.2, 5.4],
  mms:   [6.3, 4.1, 3.2, 2.9, 18.7, 1.6, 1.4],
  push:  [27.6, 22.9, 19.3, 18.8, 24.1, 15.2, 13.7],
};
export const DAYS = [19, 20, 21, 22, 23, 24, 25];
export type Day = {sent: number; del: number; bounce: number; open: number; uopen: number; click: number; uclick: number; opt: number; spam: number};
const r = rng(7);
export const DAY: Record<Ch, Day[]> = {} as Record<Ch, Day[]>;
for (const c of CHANNELS) {
  DAY[c] = SENT_K[c].map((k) => {
    const j = () => 0.9 + r() * 0.2; // дневной разброс ставок
    const R = RATES[c];
    const sent = Math.round(k * 1000);
    const del = Math.round(sent * Math.min(0.995, R.del * (0.99 + r() * 0.02)));
    return {sent, del, bounce: Math.round(sent * R.bounce * j()),
      open: Math.round(del * R.open * j()), uopen: Math.round(del * R.uopen * j()),
      click: Math.round(del * R.click * j()), uclick: Math.round(del * R.uclick * j()),
      opt: Math.round(del * R.opt * j()), spam: Math.round(del * R.spam * j())};
  });
}
const sumDays = (chs: Ch[], i: number): Day => {
  const o: Day = {sent: 0, del: 0, bounce: 0, open: 0, uopen: 0, click: 0, uclick: 0, opt: 0, spam: 0};
  for (const c of chs) for (const k of Object.keys(o) as (keyof Day)[]) o[k] += DAY[c][i][k];
  return o;
};
export type View = ReturnType<typeof view>;
export const view = (chs: Ch[]) => {
  const days = DAYS.map((_, i) => sumDays(chs, i));
  const tot = days.reduce((a, d) => { for (const k of Object.keys(a) as (keyof Day)[]) a[k] += d[k]; return a; },
    {sent: 0, del: 0, bounce: 0, open: 0, uopen: 0, click: 0, uclick: 0, opt: 0, spam: 0} as Day);
  // вклад каждого канала в показатель (для сегментов плиток и столбцов)
  const part = (k: keyof Day) => CHANNELS.map((c) => chs.includes(c) ? DAY[c].reduce((a, d) => a + d[k], 0) : 0);
  // открытия есть только у email и push
  const openBase = chs.filter((c) => c === 'email' || c === 'push').reduce((a, c) => a + DAY[c].reduce((x, d) => x + d.del, 0), 0) || 1;
  return {
    days, tot,
    rate: {
      del: tot.del / tot.sent, bounce: tot.bounce / tot.sent, opt: tot.opt / tot.del, spam: tot.spam / tot.del,
      open: tot.open / openBase, uopen: tot.uopen / openBase, ctr: tot.uclick / tot.del, click: tot.click / tot.del,
    },
    part: {del: part('del'), bounce: part('bounce'), opt: part('opt'), spam: part('spam'), click: part('click'), sent: part('sent')},
  };
};
export const ANY = view(CHANNELS);
export const EMAIL = view(['email']);

// ссылки и контакты недели
export const LINKS: [string, number, number][] = [
  ['/collections/holiday-gift-guide', 4218, 3106], ['/deals/12-days-of-deals', 2964, 2311], ['/collections/edibles', 1187, 902],
  ['/products/pre-roll-variety-pack', 846, 690], ['/pages/rewards', 512, 448],
];
export const CONTACTS: [string, number, number][] = [
  ['Darlene Robertson', 14, 3], ['Arlene McCoy', 11, 7], ['Cameron Williamson', 11, 0], ['Ralph Edwards', 9, 5], ['Theresa Webb', 8, 1],
];

// ---------- Отчёт: выручка вечером (17–22 ч) за прошлый месяц, ноябрь 2026, и ноябрь 2025 ----------
// 1 ноября 2026 — воскресенье; 1 ноября 2025 — суббота
const DOW = [1.06, 0.78, 0.8, 0.9, 1.0, 1.42, 1.5]; // вс..сб
const special = (y: number, d: number) => {
  if (y === 2026 && d === 25) return 1.85; // Green Wednesday, перед Днём благодарения
  if (y === 2026 && d === 27) return 1.55; // Black Friday
  if (y === 2026 && d === 26) return 0.55; // День благодарения, магазин закрыт раньше
  if (y === 2025 && d === 26) return 1.7;
  if (y === 2025 && d === 28) return 1.45;
  if (y === 2025 && d === 27) return 0.55;
  if (d === 1 || d === 15) return 1.12; // зарплата
  return 1;
};
const month = (y: number, base: number, trend: number, seed: number, startDow: number) => {
  const q = rng(seed);
  return Array.from({length: 30}, (_, i) => {
    const d = i + 1, dow = (startDow + i) % 7;
    const v = base * (1 + trend * i / 29) * DOW[dow] * special(y, d) * (0.92 + q() * 0.16);
    return Math.round(v);
  });
};
export const GROSS = month(2026, 488, 0.06, 11, 0);
export const GROSS_PREV = month(2025, 431, 0.04, 23, 6);
// средняя цена товара ~$31 вечером
const qty = (g: number[], seed: number) => { const q = rng(seed); return g.map((v) => Math.max(1, Math.round(v / (29 + q() * 5)))); };
export const QTY = qty(GROSS, 5);
export const QTY_PREV = qty(GROSS_PREV, 9);
export const WEEKEND_NOV26 = new Set(Array.from({length: 30}, (_, i) => i + 1).filter((d) => [0, 6].includes((d - 1) % 7)));
// события на оси: рассылки и заметки
export const EVENTS: [number, 'mail' | 'note' | string][] = [[2, 'mail'], [23, 'mail'], [25, 'note'], [27, '2']];

// «красивый» верх шкалы и деления
export const niceMax = (v: number) => {
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p;
  return 10 * p;
};
