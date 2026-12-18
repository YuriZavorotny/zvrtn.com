import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Abs, T, I, C, W, H, FPS, Sidebar, Topbar, Cursor, hov, prog, lerp, out, ease} from './ui';

// Редактор User Workflows: A/B-тест письма и Sweed AI. Вектор в координатах вьюпорта 1440x861, без скриншотов и без зума.
// Ноды и иконки взяты из макета flow block (Figma): цвета и иконки типов нод оттуда.
export const WF_SEC = 21;
const AI = '#a682ff', AIT = 'rgba(166,130,255,.09)', AIB = 'rgba(166,130,255,.45)';
const I10 = 'rgba(18,19,15,.1)', I5 = 'rgba(18,19,15,.05)', I50 = 'rgba(18,19,15,.5)', I30 = 'rgba(18,19,15,.3)';
const GOOD = '#2f8f46', RED = '#ed254e';
const NC = {audience: '#5bba6f', delay: '#06aed5', action: '#c200fb', split: '#f67227'};

// таймлайн (сек)
const TL = {
  genClick: 2.6, taClick: 3.9, type: [4.1, 7.0], draftClick: 8.1, skel: [8.25, 9.6], cards: [9.6, 10.0, 10.4],
  addClick: 12.9, startClick: 15.6, loop: 20.2,
};
const PATH: [number, number, number][] = [
  [0, 1150, 800], [1.0, 1150, 800], [2.1, 1183, 528], [3.0, 1183, 528], [3.7, 1180, 316], [7.1, 1180, 316], [7.9, 934, 828],
  [10.8, 934, 828], [11.6, 934, 828], [12.7, 934, 828], [13.8, 934, 828], [15.3, 1038, 828], [16.4, 1038, 828], [17.4, 1100, 520], [19.6, 1100, 520], [20.9, 1150, 800], [21, 1150, 800],
];
export const WF_PATH = PATH;
const CLICKS = [TL.genClick, TL.taClick, TL.draftClick, TL.addClick, TL.startClick];

const Ico: React.FC<{n: 'audience' | 'delay' | 'action' | 'split'; x: number; y: number}> = ({n, x, y}) => (
  <Img src={staticFile(`wf-${n}.svg`)} style={{position: 'absolute', left: x, top: y, width: 12, height: 12}} />
);

// нода: x,y — левый верх; rows: строки; focus — полосы сверху и снизу
const Node: React.FC<{x: number; y: number; col: string; type: 'audience' | 'delay' | 'action' | 'split'; title: string; tag?: boolean; rows: React.ReactNode[]; focus?: boolean}> = ({x, y, col, type, title, tag, rows, focus}) => {
  const h = 24 + rows.length * 0;
  return (
    <>
      {focus ? <Abs x={x} y={y - 16} w={144} h={8} style={{background: col, borderRadius: 8}} /> : null}
      <Abs x={x} y={y} w={144} h={24} style={{background: col, borderRadius: '8px 8px 0 0'}} />
      <Ico n={type} x={x + 8} y={y + 6} />
      <T x={x + 136} y={y + 12} s={12} b={500} c="#fff" al="right" w={110}>{title}</T>
      {tag ? <><Abs x={x + 66 - (title.length > 6 ? 0 : 0)} y={y + 4} w={26} h={16} style={{background: 'rgba(255,255,255,.28)', borderRadius: 4}} /><T x={x + 79} y={y + 12.5} s={10} b={600} c="#fff" al="center" w={26}>A/B</T></> : null}
      {(() => {
        let yy = y + 24;
        return rows.map((r, i) => {
          const rh = i === 1 && tag ? 48 : 32;
          const last = i === rows.length - 1;
          const el = (
            <React.Fragment key={i}>
              <Abs x={x} y={yy} w={144} h={rh} style={{background: '#fff', borderStyle: 'solid', borderColor: col, borderWidth: last ? '0 1px 1px 1px' : '0 1px 1px 1px', borderRadius: last ? '0 0 8px 8px' : 0, boxSizing: 'border-box'}} />
              {r}
            </React.Fragment>
          );
          yy += rh;
          return el;
        });
      })()}
      {focus ? <Abs x={x} y={y + 24 + rows.reduce((a, _, i) => a + (i === 1 && tag ? 48 : 32), 0) + 8} w={144} h={8} style={{background: col, borderRadius: 8}} /> : null}
      <></>
    </>
  );
};
const Plus: React.FC<{x: number; y: number}> = ({x, y}) => (
  <>
    <Abs x={x - 12} y={y - 12} w={24} h={24} style={{background: I5, borderRadius: 8}} />
    <I.plus x={x} y={y} s={12} w={2.2} />
  </>
);

const Sel: React.FC<{x: number; y: number; w: number; v: string}> = ({x, y, w, v}) => (
  <>
    <Abs x={x} y={y} w={w} h={32} style={{border: `1px solid ${I10}`, borderRadius: 8, background: '#fff', boxSizing: 'border-box'}} />
    <T x={x + 12} y={y + 16} s={12}>{v}</T>
    <I.chev x={x + w - 16} y={y + 16} s={14} w={2.2} />
  </>
);
const Lbl: React.FC<{x: number; y: number; children: string; help?: boolean}> = ({x, y, children, help = true}) => (
  <>
    <T x={x} y={y} s={12} c={C.teal}>{children}</T>
    {help ? <><Abs x={x + children.length * 6.9 + 8} y={y - 8} w={16} h={16} style={{borderRadius: 8, background: I5}} /><T x={x + children.length * 6.9 + 16} y={y} s={10} b={700} c={I50} al="center" w={16}>?</T></> : null}
  </>
);
const Spark: React.FC<{x: number; y: number; c?: string; s?: number}> = ({x, y, c = AI, s = 16}) => (
  <svg width={s} height={s} viewBox="0 0 16 16" style={{position: 'absolute', left: x - s / 2, top: y - s / 2}}>
    <path d="M8 1l1.6 4.4L14 7l-4.4 1.6L8 13l-1.6-4.4L2 7l4.4-1.6z" fill={c} />
    <path d="M13 1.5l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5z" fill={c === '#fff' ? '#fff' : '#ffbf00'} />
  </svg>
);
const Check: React.FC<{x: number; y: number; on?: boolean}> = ({x, y, on = true}) => (
  <>
    <Abs x={x} y={y} w={16} h={16} style={{borderRadius: 4, background: on ? C.teal : '#fff', boxShadow: on ? undefined : `inset 0 0 0 1px ${I30}`}} />
    {on ? <I.check x={x + 8} y={y + 8} s={11} c="#fff" w={3} /> : null}
  </>
);
const Btn: React.FC<{x: number; y: number; w: number; label: string; kind: 'g' | 'p' | 'ai'; icon: (ix: number) => React.ReactNode}> = ({x, y, w, label, kind, icon}) => {
  const tw = label.length * 7.7, ix = x + w / 2 - tw / 2 - 16;
  return (
    <>
      <Abs x={x} y={y} w={w} h={40} style={{borderRadius: 8, background: kind === 'g' ? I5 : kind === 'p' ? C.teal : AI,
        boxShadow: kind === 'p' ? '0 4px 12px rgba(29,120,116,.25)' : kind === 'ai' ? '0 4px 12px rgba(166,130,255,.35)' : undefined}} />
      {icon(ix)}
      <T x={x + w / 2 + 12} y={y + 20} s={14} b={700} c={kind === 'g' ? C.ink : '#fff'} al="center" w={w}>{label}</T>
    </>
  );
};
const Badge: React.FC<{x: number; y: number; k: 'def' | 'ai' | 'win'; label: string; w: number}> = ({x, y, k, label, w}) => (
  <>
    <Abs x={x} y={y - 8} w={w} h={16} style={{borderRadius: 8, background: k === 'def' ? I5 : k === 'ai' ? AI : C.yel}} />
    <T x={x + w / 2} y={y} s={10} b={500} c={k === 'def' ? I50 : k === 'ai' ? '#fff' : C.ink} al="center" w={w}>{label}</T>
  </>
);
const Trash: React.FC<{x: number; y: number}> = ({x, y}) => (
  <>
    <Abs x={x} y={y} w={32} h={32} style={{borderRadius: 8, background: I5}} />
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#e5484d" strokeWidth={2} strokeLinecap="round" style={{position: 'absolute', left: x + 8, top: y + 8}}><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14" /></svg>
  </>
);

const PX = 961, PY = 197, PW = 438, PH = 592; // внутри рамки рабочей области (260..1400, 196..790) // правая панель
const wrap = (x: number, children: React.ReactNode) => (
  <div style={{position: 'absolute', left: PX, top: PY, width: PW, height: PH, overflow: 'hidden', borderRadius: '0 7px 7px 0'}}>
    <div style={{position: 'absolute', left: x, top: 0, width: PW, height: PH, background: '#fff', borderLeft: '1px solid #e8e8e7', boxSizing: 'border-box'}}>
      <div style={{position: 'absolute', left: -PX - 1, top: -PY}}>{children}</div>
    </div>
  </div>
);
const H2: React.FC<{title: string; spark?: boolean; close?: boolean}> = ({title, spark, close}) => (
  <>
    <T x={985} y={227} s={16} b={700}>{title}</T>
    {spark ? <Spark x={985 + title.length * 8.6 + 12} y={226} s={16} /> : null}
    {close ? <><Abs x={1345} y={211} w={32} h={32} style={{borderRadius: 8, background: I5}} /><I.x x={1361} y={227} s={16} w={2.2} /></> : <Trash x={1345} y={211} />}
    <Abs x={985} y={251} w={392} h={4} style={{borderRadius: 2, background: I5}} />
  </>
);
const TypeRow: React.FC = () => (
  <>
    <Lbl x={985} y={279}>Type</Lbl>
    <Sel x={985} y={292} w={190} v="Send Email" />
    <Check x={1195} y={300} />
    <T x={1219} y={308} s={12} c={C.teal}>Enable A/B testing</T>
    <Abs x={1345} y={300} w={16} h={16} style={{borderRadius: 8, background: I5}} /><T x={1353} y={308} s={10} b={700} c={I50} al="center" w={16}>?</T>
  </>
);

// панель A: действие с A/B; v — число вариантов (1 или 3), flash — подсветка новых строк
const PanelA: React.FC<{v: 1 | 3; flash: number; genH: number}> = ({v, flash, genH}) => {
  const oy = v === 3 ? 60 : 0;
  const row = (i: number, name: string, badge: 'def' | 'ai', sub: string, share: string) => {
    const y = 580 + oy + i * 48;
    return (
      <React.Fragment key={i}>
        {i > 0 && flash > 0 ? <Abs x={985} y={y} w={392} h={48} style={{background: `rgba(166,130,255,${0.1 * flash})`}} /> : null}
        <Abs x={985} y={y + 47} w={392} h={1} style={{background: '#e8e8e7'}} />
        <T x={997} y={y + 16} s={12}>{name}</T>
        <Badge x={997 + name.length * 6.9 + 8} y={y + 16} k={badge} label={badge === 'def' ? 'Default' : 'Sweed AI'} w={badge === 'def' ? 44 : 56} />
        <T x={997} y={y + 33} s={12} c={I50}>{sub}</T>
        <T x={1377} y={y + 24} s={12} al="right" w={60}>{share}</T>
      </React.Fragment>
    );
  };
  return (
    <>
      <H2 title="Action" />
      <TypeRow />
      <T x={985} y={352} s={14} b={700}>A/B settings</T>
      {v === 3 ? (
        <>
          <Abs x={985} y={372} w={392} h={52} style={{background: AIT, boxShadow: `inset 0 0 0 1px ${AIB}`, borderRadius: 8}} />
          <Spark x={1003} y={398} s={16} />
          <T x={1021} y={390} s={12}><b style={{fontWeight: 700}}>Sweed AI tuned this test:</b> 30% of the segment,</T>
          <T x={1021} y={408} s={12}>winner by orders in 5 hours. <span style={{fontWeight: 700, textDecoration: 'underline', textDecorationColor: I30, textUnderlineOffset: 3}}>Undo</span></T>
        </>
      ) : null}
      <Lbl x={985} y={382 + oy}>Test audience, %</Lbl><Sel x={985} y={394 + oy} w={188} v="30" />
      <Lbl x={1189} y={382 + oy}>Winning metric</Lbl><Sel x={1189} y={394 + oy} w={188} v="Order placed rate" />
      <Lbl x={985} y={448 + oy}>Test duration</Lbl>
      <Abs x={985} y={460 + oy} w={90} h={32} style={{border: `1px solid ${I10}`, borderRadius: 8, boxSizing: 'border-box'}} /><T x={997} y={476 + oy} s={12}>5</T>
      <Sel x={1083} y={460 + oy} w={90} v="Hours" />
      <Lbl x={1189} y={448 + oy}>After the test</Lbl><Sel x={1189} y={460 + oy} w={188} v="Send the winner" />
      <T x={985} y={528 + oy} s={14} b={700}>Variants</T>
      <Abs x={1075} y={512 + oy} w={196} h={32} style={{background: AI, borderRadius: 8, boxShadow: '0 4px 12px rgba(166,130,255,.35)', filter: `brightness(${1 - genH * 0.07})`}} />
      <Spark x={1093} y={528 + oy} c="#fff" s={16} /><T x={1111} y={528 + oy} s={12} b={700} c="#fff">Generate with Sweed AI</T>
      <Abs x={1279} y={512 + oy} w={98} h={32} style={{background: I5, borderRadius: 8}} /><T x={1328} y={528 + oy} s={12} b={700} al="center" w={98}>+ Add variant</T>
      <Abs x={985} y={548 + oy} w={392} h={32} style={{background: C.ink, borderRadius: '4px 4px 0 0'}} />
      <T x={997} y={564 + oy} s={12} c="#fff">Name</T><T x={1377} y={564 + oy} s={12} c="#fff" al="right" w={60}>Share</T>
      {row(0, 'Variant 1', 'def', "We miss you. Here's 20% off this weekend", v === 3 ? '10%' : '30%')}
      {v === 3 ? row(1, 'Variant 2', 'ai', 'Your Blue Dream is back in stock, 20% off till Sunday', '10%') : null}
      {v === 3 ? row(2, 'Variant 3', 'ai', 'Last call: 20% off flower ends Sunday at 9 PM', '10%') : null}
    </>
  );
};

const Draft: React.FC<{y: number; h: number; title: string; sub: string; ok?: boolean; bad?: string; dy: number}> = ({y, h, title, sub, ok, bad, dy}) => (
  <div style={{position: 'absolute', left: 0, top: dy}}>
    <Abs x={985} y={y} w={392} h={h} style={{border: `1px solid ${bad ? 'rgba(237,37,78,.35)' : '#e8e8e7'}`, borderRadius: 8, background: bad ? 'rgba(237,37,78,.03)' : '#fff', boxSizing: 'border-box'}} />
    <Check x={1001} y={y + 16} on={!bad} />
    <div style={{position: 'absolute', left: 1029, top: y + 14, width: 330, fontSize: 12, lineHeight: '17px', fontWeight: 700}}>{title}</div>
    <T x={1029} y={y + h - (bad ? 56 : 40)} s={12} c={I50}>{sub}</T>
    {ok ? <><Abs x={1029} y={y + h - 22} w={6} h={6} style={{borderRadius: 3, background: C.grn}} /><T x={1043} y={y + h - 19} s={12} c={GOOD}>Compliant</T></> : null}
    {bad ? <><div style={{position: 'absolute', left: 1029, top: y + h - 46, width: 330, fontSize: 12, lineHeight: '16px', fontWeight: 500, color: RED}}>{bad}</div></> : null}
  </div>
);

const PanelB: React.FC<{typed: string; typing: boolean; caret: number; focus: boolean; draftsT: number[]; skel: number; shim: number}> = ({typed, focus, caret, draftsT, skel, shim}) => (
  <>
    <H2 title="Generate variants" spark close />
    <T x={985} y={279} s={12} c={C.teal}>What should this email do?</T>
    <Abs x={985} y={292} w={392} h={56} style={{border: `1px solid ${focus ? AI : I10}`, borderRadius: 8, background: '#fff', boxSizing: 'border-box', boxShadow: focus ? `0 0 0 3px ${AIT}` : undefined}} />
    <div style={{position: 'absolute', left: 997, top: 301, width: 368, fontSize: 12, lineHeight: '18px', fontWeight: 500}}>{typed}
      {caret ? <span style={{display: 'inline-block', width: 2, height: 15, background: AI, marginLeft: 1, verticalAlign: -3}} /> : null}
    </div>
    <Lbl x={985} y={370}>Vary</Lbl>
    <Abs x={985} y={382} w={188} h={32} style={{border: '1px solid #e8e8e7', borderRadius: 4, background: C.gray, boxSizing: 'border-box', overflow: 'hidden'}} />
    <Abs x={1110} y={383} w={62} h={30} style={{background: C.yel}} />
    <T x={1016} y={398} s={12} al="center" w={62}>Subject</T><T x={1079} y={398} s={12} al="center" w={62}>Content</T><T x={1141} y={398} s={12} al="center" w={62}>Both</T>
    <Lbl x={1189} y={370}>Variants</Lbl><Sel x={1189} y={382} w={188} v="3" />
    {skel > 0 || draftsT[0] > 0 ? (
      <>
        <T x={985} y={438} s={14} b={700}>Drafts</T><T x={1377} y={438} s={12} c={I50} al="right" w={260}>Checked against California ad rules</T>
        {skel > 0 ? [0, 1, 2].map((i) => {
          const y = [456, 570, 668][i], h = [104, 88, 104][i];
          return (
            <Abs key={i} x={985} y={y} w={392} h={h} style={{border: '1.4px solid #e8e8e7', borderRadius: 8, overflow: 'hidden', background: '#fff', opacity: skel, boxSizing: 'border-box'}}>
              {[0.62, 0.86, 0.38].map((w, j) => <Abs key={j} x={36} y={16 + j * 24} w={(392 - 60) * w} h={11} style={{borderRadius: 6, background: 'rgba(166,130,255,.16)'}} />)}
              <Abs x={-160 + shim * 720} y={0} w={160} h={h} style={{background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.8), rgba(255,255,255,0))'}} />
            </Abs>
          );
        }) : null}
        {draftsT[0] > 0 ? <Draft dy={(1 - draftsT[0]) * 16} y={456} h={104} title="Your Blue Dream is back in stock, 20% off till Sunday" sub="Built from each customer's last purchase." ok /> : null}
        {draftsT[1] > 0 ? <Draft dy={(1 - draftsT[1]) * 16} y={570} h={88} title="Last call: 20% off flower ends Sunday at 9 PM" sub="Deadline in the subject, one button to the deal." ok /> : null}
        {draftsT[2] > 0 ? <Draft dy={(1 - draftsT[2]) * 16} y={668} h={104} title="Feel better this weekend with 20% off" sub="Lifestyle tone, bundle of three products." bad="Health claim in the subject, not allowed in California. Rewrite" /> : null}
      </>
    ) : null}
  </>
);

const PanelC: React.FC<{rise: number}> = ({rise}) => {
  const r = (i: number, n: string, b: 'def' | 'ai', sub: string, op: string, ord: string, w: number, win?: boolean) => {
    const y = 412 + i * 56;
    return (
      <React.Fragment key={i}>
        {win ? <Abs x={985} y={y} w={392} h={56} style={{background: 'rgba(255,191,0,.14)'}} /> : null}
        <Abs x={985} y={y + 55} w={392} h={1} style={{background: '#e8e8e7'}} />
        <T x={997} y={y + 18} s={12}>{n}</T>
        <Badge x={997 + n.length * 6.9 + 8} y={y + 18} k={b} label={b === 'def' ? 'Default' : 'Sweed AI'} w={b === 'def' ? 44 : 56} />
        {win ? <Badge x={997 + n.length * 6.9 + 8 + (b === 'def' ? 52 : 64)} y={y + 18} k="win" label="Winner" w={46} /> : null}
        <T x={997} y={y + 38} s={11} c={I50}>{sub}</T>
        <T x={1226} y={y + 28} s={12}>{op}</T>
        <T x={1294} y={y + 22} s={12} b={win ? 700 : 500}>{ord}</T>
        <Abs x={1294} y={y + 36} w={72} h={4} style={{borderRadius: 2, background: I5}} /><Abs x={1294} y={y + 36} w={72 * w / 60} h={4} style={{borderRadius: 2, background: win ? C.teal : '#8fb5b3'}} />
      </React.Fragment>
    );
  };
  return (
    <>
      <H2 title="Action" />
      <TypeRow />
      <T x={985} y={352} s={14} b={700}>Test results</T>
      <Abs x={1227} y={340} w={150} h={24} style={{background: C.grn, borderRadius: 12}} /><T x={1302} y={352} s={12} b={500} c="#fff" al="center" w={150}>Winner sent to 70%</T>
      <Abs x={985} y={380} w={392} h={32} style={{background: C.ink, borderRadius: '4px 4px 0 0'}} />
      <T x={997} y={396} s={12} c="#fff">Variant · 412 sent each</T><T x={1226} y={396} s={12} c="#fff">Opened</T><T x={1294} y={396} s={12} c="#fff">Order placed</T>
      {r(0, 'Variant 1', 'def', "We miss you. Here's 20% off…", '17.2%', '8.7%', 33)}
      {r(1, 'Variant 2', 'ai', 'Your Blue Dream is back in stock…', '22.6%', '14.1%', 54, true)}
      {r(2, 'Variant 3', 'ai', 'Last call: 20% off flower ends…', '24.0%', '10.4%', 40)}
      <div style={{position: 'absolute', left: 0, top: (1 - rise) * 14}}>
        <Abs x={985} y={598} w={392} h={158} style={{background: AIT, boxShadow: `inset 0 0 0 1px ${AIB}`, borderRadius: 8}} />
        <Spark x={1005} y={622} s={16} /><T x={1025} y={622} s={14} b={700}>Why Variant 2 won</T>
        <div style={{position: 'absolute', left: 1001, top: 638, width: 360, fontSize: 12, lineHeight: '18px', fontWeight: 500}}>Naming a product the customer already bought brought more orders than urgency. Variant 3 got the most opens but fewer orders: the subject pulled people in, the email didn't close.</div>
        <Abs x={1001} y={714} w={140} h={28} style={{background: '#fff', borderRadius: 8, boxShadow: `inset 0 0 0 1px ${I10}`}} /><T x={1071} y={728} s={12} b={700} al="center" w={140}>Test send time next</T>
        <Abs x={1149} y={714} w={168} h={28} style={{background: '#fff', borderRadius: 8, boxShadow: `inset 0 0 0 1px ${I10}`}} /><T x={1233} y={728} s={12} b={700} al="center" w={168}>Reuse in win-back flows</T>
      </div>
    </>
  );
};

export const Wf: React.FC<{tt?: number; path?: [number, number, number][]}> = ({tt, path}) => {
  const f = useCurrentFrame();
  const t = tt ?? f / FPS;
  const sl = (at: number, d = 0.55) => (1 - prog(t, at, at + d, out)) * PW;
  // какая панель сверху: A1 (0), B (genClick), A3 (addClick), C (startClick), снова A1 (loop)
  const stage = t >= TL.loop ? 4 : t >= TL.startClick + 0.15 ? 3 : t >= TL.addClick + 0.15 ? 2 : t >= TL.genClick + 0.1 ? 1 : 0;
  const typed1 = "Bring back customers who haven't ordered in 30 days. 20% off flower this weekend, pickup or delivery.";
  const nTyped = Math.round(prog(t, TL.type[0], TL.type[1], (k) => k) * typed1.length);
  const typing = t >= TL.type[0] && t < TL.type[1] + 0.2;
  const caret = t >= TL.taClick && (typing || Math.floor(t * 2) % 2 === 0) && t < TL.draftClick ? 1 : 0;
  const skel = prog(t, TL.skel[0], TL.skel[0] + 0.1, ease) * (1 - prog(t, TL.skel[1], TL.skel[1] + 0.1, ease));
  const dT = TL.cards.map((c) => prog(t, c, c + 0.5, out));
  const shim = ((t - TL.skel[0]) % 0.6) / 0.6;
  const flash = hov(t, TL.addClick + 0.5, TL.addClick + 2.2);
  const hGen = hov(t, 1.7, TL.genClick);
  const draftsShown = t >= TL.draftClick + 0.1; // кнопки снизу
  const draftsDone = t >= TL.cards[2] + 0.3;
  const phaseB = t >= TL.draftClick;

  // нода Action на канвасе
  const abRow = t < TL.draftClick ? ['A/B test', '1 variant'] : t < TL.addClick ? ['A/B test', t < TL.cards[0] ? 'Drafting…' : '3 drafts'] : t < TL.startClick ? ['A/B test', '3 variants'] : t < TL.loop ? ['Winner', 'Variant 2'] : ['A/B test', '1 variant'];
  const rowT = (s: string, y: number, c = C.ink) => <T x={0} y={y} s={12} c={c} style={{left: undefined}}>{s}</T>;

  // нижняя панель кнопок
  const bb = () => {
    if (stage === 1) {
      return draftsDone
        ? [<Btn key="a" x={626} y={808} w={200} label="Regenerate" kind="g" icon={(ix) => <I.refresh x={ix} y={828} s={16} w={2} />} />,
          <Btn key="b" x={834} y={808} w={200} label="Add 2 variants" kind="p" icon={(ix) => <I.check x={ix} y={828} s={14} c="#fff" w={2.6} />} />]
        : [<Btn key="a" x={626} y={808} w={200} label="Cancel" kind="g" icon={(ix) => <I.x x={ix} y={828} s={16} w={2.2} />} />,
          <Btn key="b" x={834} y={808} w={200} label="Generate drafts" kind="ai" icon={(ix) => <Spark x={ix} y={828} c="#fff" s={18} />} />];
    }
    if (stage === 3) {
      return [<Btn key="a" x={626} y={808} w={200} label="Duplicate test" kind="g" icon={(ix) => <I.refresh x={ix} y={828} s={16} w={2} />} />,
        <Btn key="b" x={834} y={808} w={200} label="Open report" kind="p" icon={(ix) => <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" style={{position: 'absolute', left: ix - 8, top: 820}}><path d="M4 12h16M14 6l6 6-6 6" /></svg>} />];
    }
    return [<Btn key="a" x={522} y={808} w={200} label="Cancel" kind="g" icon={(ix) => <I.x x={ix} y={828} s={16} w={2.2} />} />,
      <Btn key="b" x={730} y={808} w={200} label="Save" kind="p" icon={(ix) => <I.check x={ix} y={828} s={14} c="#fff" w={2.6} />} />,
      <Btn key="c" x={938} y={808} w={200} label="Start test" kind="p" icon={(ix) => <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" style={{position: 'absolute', left: ix - 8, top: 820}}><path d="M4 12h16M14 6l6 6-6 6" /></svg>} />];
  };

  const NY = 446;
  return (
    <AbsoluteFill style={{background: '#fff', overflow: 'hidden', fontFamily: 'M'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, scale: String(2000 / 1440), transformOrigin: '0 0'}}>
        <Sidebar mode="mkt" />
        <Topbar />
        <Abs x={260} y={72} w={40} h={40} style={{borderRadius: 8, background: I5}} /><svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" style={{position: 'absolute', left: 270, top: 82}}><path d="M20 12H4M10 6l-6 6 6 6" /></svg>
        <T x={316} y={78} s={12} c={C.grn}>Marketing<span style={{color: I30, margin: '0 5px'}}>/</span>User Workflows</T>
        <T x={316} y={100} s={24} b={700}>Weekend win-back</T>
        <Abs x={1312} y={72} w={40} h={40} style={{borderRadius: 8, background: I5}} /><I.search x={1332} y={92} s={20} w={2} />
        <Abs x={1360} y={72} w={40} h={40} style={{borderRadius: 8, background: I5}} /><I.filter x={1380} y={92} s={20} w={2} />
        <Abs x={260} y={128} w={242} h={32} style={{border: '1px solid #e8e8e7', borderRadius: 4, background: C.gray, boxSizing: 'border-box', overflow: 'hidden'}} />
        <Abs x={261} y={129} w={64} h={30} style={{background: C.yel, borderRadius: '3px 0 0 3px'}} />
        <T x={293} y={144} s={14} al="center" w={64}>Flow</T><T x={370} y={144} s={14} al="center" w={90}>Settings</T><T x={457} y={144} s={14} al="center" w={80}>Reports</T>
        <Abs x={260} y={176} w={1140} h={4} style={{borderRadius: 2, background: I5}} />

        {/* рабочая область */}
        <Abs x={260} y={196} w={1140} h={594} style={{border: '1px solid #e8e8e7', borderRadius: 8, boxSizing: 'border-box', overflow: 'hidden', background: '#fff'}}>
          <Abs x={0} y={0} w={701} h={592} style={{background: C.gray}} />
        </Abs>
        {/* канвас: клип по левой части */}
        <div style={{position: 'absolute', left: 261, top: 197, width: 700, height: 592, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: -261, top: -197}}>
            <Abs x={909} y={209} w={40} h={40} style={{borderRadius: 8, background: '#fff'}} />
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth={2} strokeLinecap="round" style={{position: 'absolute', left: 920, top: 220}}><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" /></svg>
            <Node x={275} y={NY} col={NC.audience} type="audience" title="Audience" rows={[<T key="r" x={283} y={NY + 40} s={12}>Lapsed 30+ days</T>]} />
            <Plus x={435} y={NY + 28} />
            <Node x={451} y={NY} col={NC.delay} type="delay" title="Delay" rows={[<T key="r" x={459} y={NY + 40} s={12}>Fri, 05:00 PM</T>]} />
            <Plus x={611} y={NY + 28} />
            <Node x={627} y={NY} col={NC.action} type="action" title="Action" tag focus
              rows={[<T key="r" x={635} y={NY + 40} s={12}>Send Email</T>,
                <React.Fragment key="q"><T x={635} y={NY + 64} s={12} c={abRow[0] === 'Winner' ? I50 : I50}>{abRow[0]}</T><T x={635} y={NY + 80} s={12}>{abRow[1]}</T></React.Fragment>]} />
            <Plus x={787} y={NY + 28} />
            <Node x={803} y={NY} col={NC.split} type="split" title="Conditional split" rows={[<T key="r" x={811} y={NY + 40} s={12}>Has purchase</T>]} />
          </div>
        </div>

        {/* правая панель: новая выезжает справа поверх предыдущей, без прозрачности */}
        {wrap(0, <PanelA v={1} flash={0} genH={hGen} />)}
        {stage >= 1 && wrap(sl(TL.genClick + 0.1), <PanelB typed={typed1.slice(0, nTyped)} typing={typing} caret={caret} focus={t >= TL.taClick} draftsT={dT} skel={skel} shim={shim} />)}
        {stage >= 2 && wrap(sl(TL.addClick + 0.15), <PanelA v={3} flash={flash} genH={0} />)}
        {stage >= 3 && wrap(sl(TL.startClick + 0.15), <PanelC rise={prog(t, TL.startClick + 0.7, TL.startClick + 1.3, out)} />)}
        {stage >= 4 && wrap(sl(TL.loop), <PanelA v={1} flash={0} genH={0} />)}

        {bb()}
        <Cursor t={t} path={path ?? PATH} clicks={CLICKS} />
      </div>
    </AbsoluteFill>
  );
};
