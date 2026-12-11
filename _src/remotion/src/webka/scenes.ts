// @ts-nocheck
import { $, E, L, A, ICON, NAMES, msg, stream, touch, tap, applyTouch, chatFeed } from "./helpers";

export function sStream(R){
// Group stream, viewer side: chat flows, viewer opens participants and joins on camera
const P=R[0];stream(P,'ava.jpg');
const box=P.querySelector('.msgs');
const tiles=$(`<div class="tiles"></div>`);P.appendChild(tiles);
const slot=$(`<div class="slot" style="left:16px;top:0;width:56px;height:56px">+</div>`);tiles.appendChild(slot);
const tf=[1,2,3,0].map((f,i)=>{const e=$(`<div class="tl" style="left:${80+i*62}px;top:0;width:56px;height:56px;background-image:url(${A}face${f}.jpg)"></div>`);tiles.appendChild(e);return e});
const pill=$(`<div class="pill">Personal broadcast</div>`);P.appendChild(pill);
const mine=$(`<div class="cam" style="background-image:url(${A}me.jpg)"></div>`);P.appendChild(mine);
const big=$(`<div class="cam" style="background-image:url(${A}face4.jpg)"></div>`);P.appendChild(big);
const T=touch(P);
const MT=[0.4,1.6,2.9,8.6,10.6];
return function render(t){
  chatFeed(box,t,MT,0,2,-1);
  // participants open at 4.0
  const o=E(t,4.05,4.5);
  tiles.style.opacity=o;tiles.style.transform=`translateY(${(1-o)*-20}px)`;
  pill.style.opacity=o;pill.style.transform=`translateY(${(1-o)*14}px)`;
  P.querySelector('.ctr .pp').style.transform=`scale(${t>3.95&&t<4.15?.92:1})`;
  // own camera: tap the slot at 6.0, tile drops out of the slot into place
  const j=E(t,6.1,6.75);
  const x0=16,y0=52,w0=56,h0=56, x1=16,y1=430,w1=112,h1=150;
  mine.style.left=(x0+(x1-x0)*j)+'px';mine.style.top=(y0+(y1-y0)*j)+'px';
  mine.style.width=(w0+(w1-w0)*j)+'px';mine.style.height=(h0+(h1-h0)*j)+'px';mine.style.opacity=t>6.1?1:0;
  // another viewer joins at 7.8 (from row tile 4 into a medium tile)
  const g=E(t,7.8,8.4);
  const bx0=80+3*62,by0=52,bx1=226,by1=150;
  big.style.left=(bx0+(bx1-bx0)*g)+'px';big.style.top=(by0+(by1-by0)*g)+'px';
  big.style.width=(56+(132-56)*g)+'px';big.style.height=(56+(176-56)*g)+'px';big.style.opacity=t>7.8?1:0;
  tf[3].style.opacity=t>7.8?0:1;
  // viewer moves own tile at 9.6..10.3
  if(t>9.6){const d=E(t,9.75,10.35);mine.style.left=(16+(130-16)*d)+'px';mine.style.top=(430+(150-430)*d)+'px';
    big.style.left=(226-(226-16)*d)+'px';big.style.top=(150+(430-150)*d)+'px';}
  applyTouch(T,[tap(T,t,4.0,187.5,724),tap(T,t,6.0,44,80),tap(T,t,9.6,72,505,[186,225])]);
}

}

export function sChat(R){
// Host side: a highlighted message, actions on the viewer, a personal reply
const P=R[0];stream(P,'av5.jpg');
const box=P.querySelector('.msgs');
const pinned=$(`<div class="msgs" style="bottom:auto"></div>`);
const SER=['Sergey Petrov','@Seregapet','Thanks for a great stream!',2];
const pin=$(`<div class="abs" style="left:10px;right:20px;bottom:22px">${msg(SER,true)}</div>`);P.appendChild(pin);
const dim=$(`<div class="abs" style="inset:0;background:rgba(0,0,0,.45)"></div>`);P.appendChild(dim);
const OPT=[['Send a personal message','<path d="M4 6h16v10H9l-5 4z"/>'],['Invite to a free personal broadcast','<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M17 8v6M14 11h6"/>'],['Profile','<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'],['Remove from chat','<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>'],['Block','<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>']];
const sh=$(`<div class="sheet"><div class="hdl"></div><div class="avs"><img src="${A}av2.jpg" style="width:64px;height:64px"></div>
<h4 style="margin-top:10px">Sergey Petrov</h4><p style="margin-top:2px">@Seregapet</p><div style="margin-top:14px">${OPT.map(o=>`<div class="opt"><svg viewBox="0 0 24 24">${o[1]}</svg>${o[0]}</div>`).join('')}</div></div>`);P.appendChild(sh);
// compose state
const comp=$(`<div class="abs" style="left:0;right:0;bottom:291px;padding:0 12px 12px"><div style="background:#fff;color:#1c1c1e;border-radius:16px;padding:10px 14px 12px">
<div style="display:flex;align-items:center;gap:8px;font:400 13px Inter;color:#8e8e93">To <span style="display:inline-flex;align-items:center;gap:6px;background:linear-gradient(90deg,#ef4b5b,#d1376f);color:#fff;border-radius:12px;padding:3px 10px 3px 3px;font:600 13px Inter"><img src="${A}av2.jpg" style="width:18px;height:18px;border-radius:50%">Sergey Petrov</span></div>
<div style="display:flex;align-items:flex-end;gap:10px;margin-top:8px"><div class="txt" style="flex:1;font:400 15px/20px Inter;min-height:20px"></div>
<svg width="22" height="22" viewBox="0 0 24 24" fill="#c7c7cc" class="snd"><path d="M3 20l18-8L3 4l2 8z"/></svg></div></div></div>`);P.appendChild(comp);
const ROWS=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'];
const kb=$(`<div class="kb">${ROWS.map((r,i)=>`<div class="kr">${i==2?'<div class="k w">⇧</div>':''}${[...r].map(c=>`<div class="k" data-c="${c}">${c}</div>`).join('')}${i==2?'<div class="k w">⌫</div>':''}</div>`).join('')}
<div class="kr"><div class="k w" style="width:86px;font-size:15px">123</div><div class="k sp" data-c=" " style="width:180px;font-size:15px">space</div><div class="k w" style="width:86px;font-size:15px;background:#3478f6;color:#fff">send</div></div></div>`);P.appendChild(kb);
const sent=$(`<div class="abs" style="left:10px;right:16px;top:150px"><div style="background:rgba(255,255,255,.94);color:#1c1c1e;border-radius:14px;padding:10px 12px;font:400 14px/19px Inter">
<div style="display:flex;gap:9px"><img src="${A}av5.jpg" style="width:26px;height:26px;border-radius:50%"><div><b style="font-weight:600">Alex Morozov</b> <span style="color:#8e8e93">· host</span><br>Thank you! See you in a personal broadcast</div></div>
<div style="margin:8px 0 0 35px;font:400 12px Inter;color:#8e8e93">Only Sergey Petrov sees this</div></div></div>`);P.appendChild(sent);
const T=touch(P);
const TXT='Thank you! See you in a personal broadcast';
const MT=[0.3,1.1];
return function render(t){
  const comp_on=t>4.6&&t<10.3;
  chatFeed(box,t,MT,0,1,-1);
  // pinned arrives at 1.8 and pushes the feed up
  const pk=E(t,1.8,2.2);pin.style.opacity=pk;pin.style.transform=`translateY(${(1-pk)*24}px)`;
  
  // sheet 2.8..4.4
  const so=E(t,2.8,3.15)*(1-E(t,4.4,4.7));
  sh.style.transform=`translateY(${(1-so)*110}%)`;dim.style.opacity=so*.9;
  // compose 4.6..10.3
  const co=E(t,4.6,4.95)*(1-E(t,10.3,10.6));
  kb.style.transform=`translateY(${(1-co)*100}%)`;
  comp.style.opacity=co;comp.style.transform=`translateY(${(1-co)*291}px)`;
  const typed=Math.floor(Math.max(0,Math.min(1,(t-5.3)/3.6))*TXT.length);
  comp.querySelector('.txt').textContent=TXT.slice(0,typed)+(t>5.0&&t<10.3&&Math.floor(t*2)%2==0?'|':'');
  comp.querySelector('.snd').setAttribute('fill',typed>0?'#ef4b5b':'#c7c7cc');
  kb.querySelectorAll('.k[data-c]').forEach(k=>k.classList.remove('on'));
  if(typed>0&&t<9.0){const c=TXT[typed-1].toUpperCase();const k=kb.querySelector(`.k[data-c="${c===' '?' ':c}"]`);if(k)k.classList.add('on')}
  // sent card at 10.2
  const sk=E(t,10.35,10.8);sent.style.opacity=sk;sent.style.transform=`translateY(${(1-sk)*16}px)`;
  P.querySelector('.ctr').style.opacity=1-co;box.style.opacity=(1-pk)*(1-co);pin.style.opacity=pk*(1-co);
  applyTouch(T,[tap(T,t,2.6,200,760),tap(T,t,4.3,150,442),tap(T,t,10.1,340,480)]);
}

}

export function sPersonal(R){
// Viewer (left) asks for a personal broadcast, host (right) accepts; both enter one-on-one
const V=R[0];stream(V,'avv.jpg');
const H=R[1];stream(H,'avh.jpg');
const vb=V.querySelector('.msgs'),hb=H.querySelector('.msgs');
const vpill=$(`<div class="pill">Personal broadcast</div>`);V.appendChild(vpill);
const vdim=$(`<div class="abs" style="inset:0;background:rgba(0,0,0,.4)"></div>`);V.appendChild(vdim);
const s1=$(`<div class="sheet"><div class="hdl"></div><div class="avs"><img src="${A}avv.jpg"><img src="${A}avh.jpg"></div><h4>Personal broadcast</h4>
<p>Talk to the host one on one.<br>All of their attention is on you.</p><div class="price">Price <b>100</b><span class="coin">C</span><b style="font-weight:500;font-size:15px;color:#1c1c1e">/ min</b></div>
<div class="bt green">Invite</div></div>`);V.appendChild(s1);
const s2=$(`<div class="sheet"><div class="hdl"></div><div class="avs"><img src="${A}avv.jpg"><img src="${A}avh.jpg"></div><h4>Invitation sent</h4>
<p>Waiting for the host to accept</p><div class="price">Price <b>100</b><span class="coin">C</span><b style="font-weight:500;font-size:15px;color:#1c1c1e">/ min</b></div>
<div class="bt grey">Cancel invitation</div></div>`);V.appendChild(s2);
const vban=$(`<div class="toast" style="bottom:36px"><div style="font:600 17px Inter">Personal broadcast started</div>
<div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-top:10px;font:500 15px Inter"><img src="${A}avh.jpg" style="width:28px;height:28px;border-radius:50%">Alex Morozov</div>
<div style="font:400 13px Inter;color:#8e8e93;margin-top:4px">accepted your invitation</div></div>`);V.appendChild(vban);
const vchip=$(`<div class="chip"><span class="dot"></span><span class="tm">00:00</span></div>`);V.appendChild(vchip);
const vbal=$(`<div class="chip" style="left:auto;right:56px"><span class="coin">C</span><span class="bl">1 400</span></div>`);V.appendChild(vbal);
const vme=$(`<div class="cam" style="left:16px;top:420px;width:104px;height:140px;background-image:url(${A}viewerself.jpg)"></div>`);V.appendChild(vme);
// host side
const hcard=$(`<div class="card" style="bottom:34px"><div style="font:400 15px Inter">Request for a personal broadcast</div>
<div style="display:flex;align-items:center;gap:10px;margin-top:12px"><img src="${A}avv.jpg" style="width:36px;height:36px;border-radius:50%"><div style="flex:1;font:500 15px/18px Inter">Maria Viktuk<br><span style="font-weight:400;color:#8e8e93">@Marivy</span></div>
<div class="bt green acc" style="margin:0;height:38px;width:96px;font-size:15px;border-radius:10px">Accept</div></div></div>`);H.appendChild(hcard);
const hchip=$(`<div class="chip"><span class="dot"></span><span class="tm">00:00</span></div>`);H.appendChild(hchip);
const hearn=$(`<div class="chip" style="left:auto;right:56px">+<span class="er">0</span><span class="coin">C</span></div>`);H.appendChild(hearn);
const hv=$(`<div class="cam" style="right:16px;top:100px;width:120px;height:160px;background-image:url(${A}hostself.jpg)"></div>`);H.appendChild(hv);
const hlive=$(`<div class="chip"><span class="dot"></span>LIVE<span style="opacity:.7;font-weight:500">312 viewers</span></div>`);H.appendChild(hlive);
H.querySelector('.ctr .pp').style.display='none';
const hend=$(`<div class="abs" style="left:50%;bottom:104px;margin-left:-60px;width:120px;height:44px;border-radius:22px;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;font:600 15px Inter">End</div>`);H.appendChild(hend);
const TV=touch(V),TH=touch(H);
const MV=[0.3,1.2],MH=[0.3,1.2];
const ST=8.2;
function clock(t){const s=Math.max(0,Math.floor((t-ST)*1));return '00:'+String(s).padStart(2,'0')}
return function render(t){
  const on=t>ST;
  chatFeed(vb,t,MV,0,2,-1);chatFeed(hb,t,MH,0,2,-1);
  // viewer: open participants 1.4, tap pill 2.6 -> sheet; Invite 4.2 -> sent
  const po=E(t,1.45,1.8)*(1-E(t,2.6,2.8));vpill.style.opacity=po;
  const a=E(t,2.7,3.05)*(1-E(t,4.3,4.4));s1.style.transform=`translateY(${(1-a)*110}%)`;
  const b=(t>4.3?1:0)*(1-E(t,ST,ST+.3));s2.style.transform=`translateY(${(1-b)*110}%)`;s2.style.opacity=t>4.3?1:0;
  vdim.style.opacity=Math.max(a,b);
  // host: request card 5.0, tap Accept 7.8
  const c=E(t,5.0,5.4)*(1-E(t,7.95,8.2));hcard.style.transform=`translateY(${(1-c)*140}%)`;
  hcard.querySelector('.acc').style.filter=t>7.7&&t<7.95?'brightness(.88)':'none';
  // session
  const k=E(t,ST,ST+.4);
  const ban=E(t,ST+.1,ST+.45)*(1-E(t,ST+2.6,ST+2.9));vban.style.opacity=ban;vban.style.transform=`translateY(${(1-ban)*30}px)`;
  [vchip,vbal,hchip,hearn].forEach(e=>e.style.opacity=k);hlive.style.opacity=1-k;
  vchip.querySelector('.tm').textContent=clock(t);hchip.querySelector('.tm').textContent=clock(t);
  vbal.querySelector('.bl').textContent=on?'1 300':'1 400';hearn.querySelector('.er').textContent=on?'100':'0';
  vme.style.opacity=E(t,ST+.2,ST+.6);hv.style.opacity=E(t,ST+.2,ST+.6);hv.style.transform=`scale(${.85+.15*E(t,ST+.2,ST+.6)})`;
  [V,H].forEach(p=>{p.querySelector('.ctr').style.opacity=1-k;p.querySelector('.msgs').style.opacity=1-k});hb.style.opacity=(1-k)*(1-c);
  [V,H].forEach(p=>p.querySelector('.x').style.opacity=1);
  applyTouch(TV,[tap(TV,t,1.35,187.5,724),tap(TV,t,2.55,187.5,628),tap(TV,t,4.2,187.5,760)]);
  applyTouch(TH,[tap(TH,t,7.8,306,758)]);
}

}

export function sCoins(R){
// Wallet: profile -> top-up -> packs -> custom amount -> pay -> balance updates
const P=R[0];
P.insertAdjacentHTML('beforeend',`<div class="sb"><span>9:41</span><i></i></div>`);
const SA=$(`<div class="abs" style="inset:0;background:#fff">
<div class="nav"><svg viewBox="0 0 24 24" fill="none" stroke="#1c1c1e" stroke-width="2"><path d="M15 5l-7 7 7 7"/></svg></div>
<div style="display:flex;align-items:center;gap:14px;padding:100px 16px 18px"><img src="${A}ava.jpg" style="width:64px;height:64px;border-radius:50%"><div><b style="font:700 20px Inter;display:block">Maria Nikitova</b><span style="font:400 14px Inter;color:#8e8e93">@marynika</span></div></div>
<div style="display:flex;justify-content:space-between;align-items:center;margin:0 16px;padding:16px 0 18px;border-top:1px solid #eee"><span style="color:#8e8e93;font:400 16px Inter">My wallet</span><b style="font:700 20px Inter"><span class="pb">1 400</span> <span class="coin" style="width:20px;height:20px">C</span></b></div>
<div class="bt green" style="margin:0 16px">Get coins</div>
<div style="margin-top:22px;font:400 16px Inter">${[['My page','<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'],['Settings','<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>'],['Scan QR code','<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2z"/>'],['Support','<path d="M4 13v-1a8 8 0 0116 0v1M4 13h3v6H4zM17 13h3v6h-3z"/>'],['About Webka','<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>']].map(([x,ic])=>`<div style="height:52px;display:flex;align-items:center;gap:16px;padding:0 20px"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1c1c1e" stroke-width="1.6">${ic}</svg>${x}</div>`).join('')}</div></div>`);
const SB=$(`<div class="abs" style="inset:0;background:#fff">
<div class="nav"><svg viewBox="0 0 24 24" fill="none" stroke="#1c1c1e" stroke-width="2"><path d="M15 5l-7 7 7 7"/></svg>My wallet</div>
<div class="bal" style="text-align:center;padding-top:118px"><b class="bv" style="font:700 40px Inter">1 400</b> <span class="coin" style="width:28px;height:28px;font-size:14px;vertical-align:5px">C</span><div style="font:400 14px Inter;color:#8e8e93;margin-top:4px">coins on balance</div></div>
<div class="body" style="position:absolute;left:0;right:0;top:250px">
<div style="font:700 20px Inter;margin:0 16px 14px">Top up</div>
<div class="tt" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin:0 16px 18px">
<div class="ti" data-i="0">Custom<br>amount</div><div class="ti" data-i="1">100<small>$1</small></div><div class="ti" data-i="2">500<small>$5</small></div></div>
<div class="fld" style="margin:0 16px 16px;border-bottom:1.5px solid #e5e5ea;padding-bottom:8px;overflow:hidden"><small style="font:400 13px Inter;color:#8e8e93;display:block;margin-bottom:4px">Top-up amount, coins</small><b class="fv" style="font:600 28px Inter"></b><span class="cur" style="display:inline-block;width:2px;height:26px;background:#ef4b5b;vertical-align:-4px;margin-left:2px"></span></div>
<div class="pay" style="margin:0 16px 18px;font:400 15px Inter">To pay: <b class="pv">$0</b></div>
<div class="bt green pb2" style="margin:0 16px"></div></div>
<div class="kb" style="padding:6px 6px 0;display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px 6px;height:250px;align-content:start">
${[['1',''],['2','ABC'],['3','DEF'],['4','GHI'],['5','JKL'],['6','MNO'],['7','PQRS'],['8','TUV'],['9','WXYZ'],['',''],['0',''],['⌫','']].map(([n,l])=>`<div class="kk" data-n="${n}" style="height:46px;border-radius:6px;background:${n&&n!='⌫'?'#fff':'transparent'};box-shadow:${n&&n!='⌫'?'0 1px 0 #898a8d':'none'};display:flex;flex-direction:column;align-items:center;justify-content:center;font:400 24px Inter;color:#000;line-height:1">${n}<small style="font:600 9px Inter;letter-spacing:2px">${l}</small></div>`).join('')}</div>
<div class="toast" style="top:58px;box-shadow:0 0 0 1px #ececec;display:flex;align-items:center;gap:10px;justify-content:center;font:600 15px Inter"><span class="coin">C</span>750 coins added</div>
</div>`);
P.appendChild(SA);P.appendChild(SB);
const st=document.createElement('style');st.textContent=`.ti{height:82px;border-radius:12px;box-shadow:0 0 0 1px #ececec;padding:12px;font:600 15px Inter;display:flex;flex-direction:column;justify-content:space-between}.ti small{font:400 13px Inter;color:#8e8e93}.ti.on{background:linear-gradient(135deg,#ef4a55,#c93b86);color:#fff;box-shadow:none}.ti.on small{color:rgba(255,255,255,.85)}.kk.on{background:#aeb3be!important}`;document.head.appendChild(st);
const T=touch(P);
const bal=(v)=>v.toLocaleString('en').replace(',',' ');
return function render(t){
  // push to wallet at 1.6
  const n=E(t,1.65,2.1);SA.style.transform=`translateX(${-n*30}%)`;SB.style.transform=`translateX(${(1-n)*100}%)`;
  let sel=-1;if(t>3.0)sel=1;if(t>4.3)sel=2;if(t>5.6)sel=0;
  SB.querySelectorAll('.ti').forEach(e=>e.classList.toggle('on',+e.dataset.i===sel));
  // custom field + keypad from 5.6
  const c=E(t,5.65,6.0)*(1-E(t,9.3,9.6));
  const fld=SB.querySelector('.fld');fld.style.height=(sel===0?72*E(t,5.65,5.95):0)+'px';fld.style.marginBottom=(sel===0?16:0)+'px';fld.style.borderBottomWidth=sel===0?'1.5px':'0';fld.style.paddingBottom=sel===0?'8px':'0';
  SB.querySelector('.kb').style.transform=`translateY(${(1-c)*100}%)`;
  const digits=[[6.6,'7'],[7.2,'75'],[7.8,'750']];let v='';for(const [tt,d] of digits)if(t>tt)v=d;
  SB.querySelector('.fv').textContent=v;SB.querySelector('.cur').style.opacity=(t<9.3&&Math.floor(t*2)%2==0)?1:0;
  SB.querySelectorAll('.kk').forEach(k=>k.classList.remove('on'));
  for(const [tt,d] of digits)if(t>tt-.05&&t<tt+.15){const k=SB.querySelector(`.kk[data-n="${d.slice(-1)}"]`);k&&k.classList.add('on')}
  const price=sel===1?1:sel===2?5:sel===0?(+v||0)/100:0;
  const ps=price===0?'$0':'$'+(Number.isInteger(price)?price:price.toFixed(2));
  SB.querySelector('.pv').textContent=ps;
  const pb=SB.querySelector('.pb2');
  pb.textContent=t>9.3&&t<9.9?'Paying…':'Pay '+ps;pb.style.opacity=sel<0?.45:1;
  // body moves up when keypad opens
  SB.querySelector('.body').style.top=(250-c*96)+'px';
  SB.querySelector('.bal').style.opacity=1-c;
  // balance count-up after payment 9.9
  const g=E(t,9.95,10.9);const nb=Math.round(1400+750*g);
  SB.querySelector('.bv').textContent=bal(nb);
  const tk=E(t,9.95,10.3)*(1-E(t,12.0,12.3));const to=SB.querySelector('.toast');to.style.opacity=tk;to.style.transform=`translateY(${(1-tk)*-20}px)`;
  if(t>10.9){SB.querySelectorAll('.ti').forEach(e=>e.classList.remove('on'));fld.style.height='0px';fld.style.marginBottom='0';fld.style.borderBottomWidth='0';fld.style.paddingBottom='0';SB.querySelector('.pv').textContent='$0';pb.textContent='Pay';pb.style.opacity=.45}
  applyTouch(T,[tap(T,t,1.5,187.5,268),tap(T,t,2.9,180,346),tap(T,t,4.2,300,346),tap(T,t,5.5,60,346),
    tap(T,t,6.55,64,697),tap(T,t,7.15,187,644),tap(T,t,7.75,187,750),tap(T,t,9.2,187.5,382)]);
}

}
