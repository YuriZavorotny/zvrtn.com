import React from 'react';
import {Img, staticFile, Easing, interpolate, delayRender, continueRender} from 'remotion';

// Общие части интерфейса Sweed в координатах вьюпорта 1440x861 (кадр снимается с масштабом 2000/1440).
export const FPS = 60;
export const W = 1440, H = 861.12;
export const C = {
  yel: '#ffbf00', grn: '#5bba6f', teal: '#1d7874', blue: '#4db3e0', ink: '#12130f', gray: '#f3f3f3',
  mute: '#a9a9a6', sub: '#5f605b', red: '#e8384f', line: '#e9e9e7', lgrn: '#b9e0c1',
};
export const ease = Easing.bezier(0.45, 0, 0.2, 1);
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
// 0..1 на отрезке [a,b] секунд
export const prog = (t: number, a: number, b: number, e = ease) => interpolate(t, [a, b], [0, 1], {...cl, easing: e});

// шрифт грузится до первого кадра, иначе часть кадров снимается запасным шрифтом
const fh = delayRender('fonts');
Promise.all([400, 500, 600, 700].map((w) => new FontFace('M', `url(${staticFile(`montserrat-latin-${w}-normal.woff2`)})`, {weight: String(w)}).load()
  .then((ff) => (document.fonts as any).add(ff)))).then(() => continueRender(fh));
export const FONT = '';

export const Abs: React.FC<{x: number; y: number; w?: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, style, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, ...style}}>{children}</div>
);
// текст с вертикальным центром в y
export const T: React.FC<{x: number; y: number; s?: number; w?: number; c?: string; b?: number; al?: 'left' | 'right' | 'center'; up?: boolean; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, s = 13, w, c = C.ink, b = 500, al = 'left', up, style, children}) => (
  <div style={{position: 'absolute', left: al === 'right' ? x - (w || 200) : al === 'center' ? x - (w || 200) / 2 : x,
    top: y - s * 0.62, width: al === 'left' ? w : (w || 200), fontSize: s, lineHeight: `${s * 1.24}px`, color: c, fontWeight: b, textAlign: al,
    whiteSpace: 'nowrap', textTransform: up ? 'uppercase' : undefined, letterSpacing: up ? '.03em' : undefined, ...style}}>{children}</div>
);

// --- иконки (24x24, обводка) ---
type IP = {x: number; y: number; s?: number; c?: string; w?: number};
const Ico: React.FC<IP & {children: React.ReactNode; fill?: boolean}> = ({x, y, s = 20, c = C.ink, w = 1.8, children, fill}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible'}}
    fill={fill ? c : 'none'} stroke={fill ? 'none' : c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);
export const I = {
  grid: (p: IP) => <Ico {...p}><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></Ico>,
  bars: (p: IP) => <Ico {...p}><path d="M5 20v-6M10 20V9M15 20v-8M20 20V4" /></Ico>,
  dollar: (p: IP) => <Ico {...p}><path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></Ico>,
  list: (p: IP) => <Ico {...p}><path d="M9 6h12M9 12h12M9 18h12M3.5 6h1M3.5 12h1M3.5 18h1" /></Ico>,
  user: (p: IP) => <Ico {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" /></Ico>,
  basket: (p: IP) => <Ico {...p}><path d="M3 9h18l-1.6 10.2A2 2 0 0 1 17.4 21H6.6a2 2 0 0 1-2-1.8z" /><path d="M8 9V6a4 4 0 0 1 8 0v3M3 13h18" /></Ico>,
  target: (p: IP) => <Ico {...p}><circle cx="12" cy="12" r="6.5" /><path d="M12 2v5M12 17v5M2 12h5M17 12h5" /></Ico>,
  home: (p: IP) => <Ico {...p}><path d="M3 11 12 3l9 8M5 9.5V21h14V9.5M10 21v-6h4v6" /></Ico>,
  sliders: (p: IP) => <Ico {...p}><path d="M3 6h18M3 12h18M3 18h18" /><circle cx="15" cy="6" r="1.8" fill="#14605f" /><circle cx="8" cy="12" r="1.8" fill="#14605f" /><circle cx="13" cy="18" r="1.8" fill="#14605f" /></Ico>,
  bookmark: (p: IP) => <Ico {...p}><path d="M6 3h12v18l-6-4.5L6 21z" /></Ico>,
  chev: (p: IP & {up?: boolean}) => <Ico {...p}><path d={p.up ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} /></Ico>,
  chevR: (p: IP) => <Ico {...p}><path d="M9 6l6 6-6 6" /></Ico>,
  chevL: (p: IP) => <Ico {...p}><path d="M15 6l-6 6 6 6" /></Ico>,
  search: (p: IP) => <Ico {...p}><circle cx="10.5" cy="10.5" r="7" /><path d="M20.5 20.5 15.5 15.5" /></Ico>,
  help: (p: IP) => <Ico {...p}><path d="M12 21.5a9.5 9.5 0 1 1 9.5-9.5c0 2.2-.8 4.3-2 5.9L21 21.5z" /><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.5v.4M12 16.8v.2" /></Ico>,
  chat: (p: IP) => <Ico {...p}><path d="M12 21a9 9 0 1 1 8-4.8L21.5 21 17 19.6A9 9 0 0 1 12 21z" /></Ico>,
  bell: (p: IP) => <Ico {...p}><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4" /></Ico>,
  cal: (p: IP) => <Ico {...p}><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4M8 14h1M12 14h1M16 14h1M8 17h1M12 17h1" /></Ico>,
  x: (p: IP) => <Ico {...p}><path d="M6 6l12 12M18 6 6 18" /></Ico>,
  swap: (p: IP) => <Ico {...p}><path d="M4 8h15l-4-4M20 16H5l4 4" /></Ico>,
  plus: (p: IP) => <Ico {...p}><path d="M12 5v14M5 12h14" /></Ico>,
  refresh: (p: IP) => <Ico {...p}><path d="M20 12a8 8 0 0 1-14.5 4.6M4 12a8 8 0 0 1 14.5-4.6M19 3v5h-5M5 21v-5h5" /></Ico>,
  mail: (p: IP) => <Ico {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6.5 8.5 7 8.5-7" /></Ico>,
  dl: (p: IP) => <Ico {...p}><path d="M12 3v12M7 10l5 5 5-5M4 15v5h16v-5" /></Ico>,
  line: (p: IP) => <Ico {...p}><path d="M3 17l5-6 4 3 4-6 5 4" /></Ico>,
  area: (p: IP) => <Ico {...p}><path d="M3 9l5-4 6 4 7-4M3 19l5-5 6 3 7-6M3 14h18" /></Ico>,
  colbars: (p: IP) => <Ico {...p}><path d="M6 20v-7M11 20V8M16 20v-9M21 20V5" /></Ico>,
  pie: (p: IP) => <Ico {...p}><path d="M12 3a9 9 0 1 0 9 9h-9z" /><path d="M15 3.4A9 9 0 0 1 20.6 9H15z" /></Ico>,
  dots: (p: IP) => <Ico {...p} fill><circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /></Ico>,
  filter: (p: IP) => <Ico {...p}><path d="M3 4h18l-7 8.5V19l-4 2v-8.5z" /></Ico>,
  save: (p: IP) => <Ico {...p}><path d="M4 4h13l3 3v13H4z" /><path d="M8 4v5h7V4M8 20v-6h8v6" /></Ico>,
  note: (p: IP) => <Ico {...p}><path d="M5 7h14M5 12h14M5 17h9" /></Ico>,
  check: (p: IP) => <Ico {...p}><path d="M4.5 12.5l5 5 10-11" /></Ico>,
  arrow: (p: IP & {down?: boolean}) => <Ico {...p}><path d={p.down ? 'M12 4v16M6 14l6 6 6-6' : 'M12 20V4M6 10l6-6 6 6'} /></Ico>,
};

// --- сайдбар ---
const TOP = [['DASHBOARD', I.grid], ['REPORTS', I.bars, 1], ['MONEY', I.dollar, 1], ['INVENTORY', I.list, 1], ['CUSTOMERS', I.user], ['E-COMMERCE', I.basket, 1, 5],
  ['MARKETING', I.target, 1], ['STORE SETUP', I.home, 1], ['SETTINGS', I.sliders, 1], ['ADMIN', I.bookmark, 1]] as const;
export const REPORT_SUB = ['Advanced', 'Saved Reports', 'Sales', 'Gross Margin', 'Average Ticket Value', 'Visitors', 'Best Selling Products', 'Sales Associate',
  'Inventory Valuation', 'Inventory Turnover', 'Cash Reconciliation', 'Busiest Times', 'Reorder', 'Tax', 'Demographics', 'Downloaded Reports'];

export const MKT_SUB = ['Events', 'Discounts', 'Segments', 'User Workflows'];
export const Sidebar: React.FC<{mode: 'dash' | 'rep' | 'mkt'}> = ({mode}) => {
  const SUB = mode === 'mkt' ? MKT_SUB : REPORT_SUB, SUBACT = mode === 'mkt' ? 3 : 0;
  const rows: React.ReactNode[] = [];
  let y = 91;
  TOP.forEach(([name, Icon, chev, badge], i) => {
    const active = mode === 'dash' && i === 0;
    const open = (mode === 'rep' && i === 1) || (mode === 'mkt' && i === 6);
    const fg = active ? C.ink : '#fff';
    if (active) rows.push(<Abs key={'a' + i} x={0} y={y - 20} w={220} h={40} style={{background: C.yel}} />);
    if (open) rows.push(<Abs key={'o' + i} x={0} y={y - 20} w={220} h={40} style={{background: 'rgba(0,0,0,.08)'}} />);
    rows.push(<React.Fragment key={i}>
      <Icon x={24} y={y} s={19} c={open ? C.yel : active ? C.ink : 'rgba(255,255,255,.72)'} />
      <T x={48} y={y} s={13} b={700} c={fg} style={{letterSpacing: '.02em'}}>{name}</T>
      {badge ? <><Abs x={164} y={y - 9} w={18} h={18} style={{borderRadius: 9, background: C.yel}} /><T x={173} y={y} s={12} b={600} al="center" w={18}>{badge}</T></> : null}
      {chev ? <I.chev x={196} y={y} s={18} c={fg} w={2.2} up={open} /> : null}
    </React.Fragment>);
    y += 40;
    if (open) {
      rows.push(<Abs key="sub" x={0} y={y - 20} w={220} h={SUB.length * 32 + 8} style={{background: 'rgba(0,0,0,.12)'}} />);
      y -= 4;
      SUB.forEach((n, j) => {
        if (j === SUBACT) rows.push(<Abs key={'sa'} x={0} y={y - 16} w={220} h={32} style={{background: C.yel}} />);
        rows.push(<T key={'s' + j} x={48} y={y} s={13} b={500} c={j === SUBACT ? C.ink : '#fff'}>{n}</T>);
        y += 32;
      });
      y += 12;
    }
  });
  return (
    <Abs x={0} y={0} w={220} h={H} style={{background: 'linear-gradient(180deg,#1b7372 0%,#16606a 45%,#0d4660 100%)', overflow: 'hidden'}}>
      <Img src={staticFile('logo.png')} style={{position: 'absolute', left: 0, top: 0, width: 165.6, height: 57.6}} />
      <Abs x={186} y={19} w={16} h={14} style={{borderTop: '2px solid #fff', borderBottom: '2px solid #fff'}}><div style={{marginTop: 4, height: 2, background: '#fff'}} /></Abs>
      {rows}
    </Abs>
  );
};

export const Topbar: React.FC = () => (
  <Abs x={220} y={0} w={1220} h={55} style={{background: C.gray}}>
    <Abs x={40} y={13} w={279} h={30} style={{background: '#fff', borderRadius: 6}} />
    <T x={52} y={28} s={14.5} b={500}>Sweed</T>
    <I.chev x={304} y={28} s={18} c="#8b8b88" />
    <Abs x={328} y={13} w={156} h={30} style={{border: '1px solid #e2e2e0', borderRadius: 6, boxSizing: 'border-box'}} />
    <T x={340} y={28} s={13} c="#8b8b88">Store time</T>
    <T x={418} y={28} s={13} b={500}>09:16 AM</T>
    <I.search x={803} y={28} s={20} />
    <I.help x={851} y={28} s={20} />
    <I.chat x={899} y={28} s={20} />
    <Abs x={903} y={15} w={8} h={8} style={{borderRadius: 4, background: C.yel}} />
    <I.bell x={946} y={28} s={20} />
    <Abs x={950} y={15} w={8} h={8} style={{borderRadius: 4, background: C.yel}} />
    <Abs x={1005} y={14} w={28} h={28} style={{borderRadius: 14, background: C.ink}} />
    <I.user x={1019} y={28} s={16} c="#fff" w={2} />
    <T x={1040} y={28} s={14.5} b={600}>Alex Morgan</T>
    <I.dots x={1160} y={28} s={18} c="#a0a09d" />
  </Abs>
);

// кнопка-иконка 40x40 с ховером (темнеет)
export const IconBtn: React.FC<{x: number; y: number; hov?: number; bg?: string; children: React.ReactNode}> = ({x, y, hov = 0, bg = C.gray, children}) => (
  <Abs x={x} y={y} w={40} h={40} style={{borderRadius: 8, background: bg, filter: `brightness(${1 - hov * 0.07})`}}>{children}</Abs>
);

// попап-список
export const Menu: React.FC<{x: number; y: number; w: number; items: string[]; checked?: number; hover?: number; top?: number}> = ({x, y, w, items, checked = -1, hover = -1}) => (
  <Abs x={x} y={y} w={w} h={items.length * 34 + 12} style={{background: '#fff', borderRadius: 8, boxShadow: '0 6px 24px rgba(18,19,15,.16), 0 0 0 1px rgba(18,19,15,.05)'}}>
    {items.map((it, i) => (
      <React.Fragment key={i}>
        {i === hover ? <Abs x={6} y={6 + i * 34} w={w - 12} h={34} style={{background: C.gray, borderRadius: 6}} /> : null}
        <T x={16} y={23 + i * 34} s={13} b={500}>{it}</T>
        {i === checked ? <I.check x={w - 22} y={23 + i * 34} s={16} c={C.grn} w={2.4} /> : null}
      </React.Fragment>
    ))}
  </Abs>
);

// курсор + круг клика; путь [сек, x, y]
export const Cursor: React.FC<{t: number; path: [number, number, number][]; clicks: number[]}> = ({t, path, clicks}) => {
  let x = path[0][1], y = path[0][2];
  for (let i = 0; i < path.length - 1; i++) {
    const [t0, x0, y0] = path[i], [t1, x1, y1] = path[i + 1];
    if (t >= t0 && t <= t1) { const k = t1 === t0 ? 1 : ease((t - t0) / (t1 - t0)); x = lerp(x0, x1, k); y = lerp(y0, y1, k); break; }
    if (t > t1) { x = x1; y = y1; }
  }
  const press = clicks.reduce((m, c) => Math.max(m, interpolate(t, [c - 0.06, c, c + 0.1], [0, 1, 0], cl)), 0);
  return (
    <>
      {clicks.map((c) => {
        const p = interpolate(t, [c, c + 0.32], [0, 1], cl);
        if (p <= 0 || p >= 1) return null;
        return <div key={c} style={{position: 'absolute', left: x - 22, top: y - 22, width: 44, height: 44, borderRadius: '50%',
          background: 'rgba(18,19,15,.18)', scale: String(0.3 + p * 1.1), opacity: 1 - out(p)}} />;
      })}
      <svg width="24" height="24" viewBox="0 0 24 24" style={{position: 'absolute', left: x - 4, top: y - 2, scale: String(1 - press * 0.12),
        filter: 'drop-shadow(0 1.5px 2px rgba(0,0,0,.25))'}}>
        <path d="M5 2.5l13.5 12.2-6.1.6 3.6 7.2-2.7 1.3-3.5-7.3-4.8 4.2z" fill="#12130f" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </>
  );
};

// камера: ключи [сек, scale, cx, cy]; кадр 1440x861, вид не выходит за края
export const camera = (t: number, keys: [number, number, number, number][]) => {
  let s = keys[0][1], cx = keys[0][2], cy = keys[0][3];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, s0, x0, y0] = keys[i], [t1, s1, x1, y1] = keys[i + 1];
    if (t >= t0 && t <= t1) { const k = t1 === t0 ? 1 : ease((t - t0) / (t1 - t0)); s = lerp(s0, s1, k); cx = lerp(x0, x1, k); cy = lerp(y0, y1, k); break; }
    if (t > t1) { s = s1; cx = x1; cy = y1; }
  }
  const hw = W / 2 / s, hh = H / 2 / s;
  cx = Math.min(Math.max(cx, hw), W - hw); cy = Math.min(Math.max(cy, hh), H - hh);
  return {transform: `translate(${W / 2 - cx * s}px, ${H / 2 - cy * s}px) scale(${s})`, transformOrigin: '0 0'};
};

// наведение: 1 в окне [a,b] с короткими переходами
export const hov = (t: number, a: number, b: number) => interpolate(t, [a, a + 0.12, b, b + 0.12], [0, 1, 1, 0], cl);
export const fmt = (v: number, d = 0) => v.toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d});
