/* Songbook – app. Mounts into a shadow root on each [data-cdm-app="songbook"] host. Needs songbook-core.js. */
(function(){
"use strict";
function startApp(root,SONGS_IN,cfg){
const {LEVELS,KEYNAMES,CATS,beatUnit,barLen,parseSong,finger}=window.CDMSongbookCore;
const SONGS=SONGS_IN.filter(s=>{try{finger(parseSong(s));return true;}catch(e){return false;}});
if(!SONGS.length){root.querySelector("main").insertAdjacentHTML("beforeend","<p class=\"hint\">No songs yet. Add some on the Songbook admin screen.</p>");return;}
const $=id=>root.getElementById(id);
const INK='#140d0b',CUR='#c8202a',OKC='#1f6b35',MUTED='#5b4a3e';
let song=null,P=null,cursor=0,layout=null;
const opt={tab:false,names:false,click:true,count:true};

/* ---------- library: Level + Style filters, Song dropdown grouped by level, A–Z ---------- */
let fLevel=+cfg.level||0,fCat=cfg.style&&CATS[cfg.style]?cfg.style:'';
const sortKey=s=>s.t.replace(/^(the|a|an)\s+/i,'').toLowerCase();
const visibleSongs=()=>SONGS.filter(s=>(!fLevel||s.lvl===fLevel)&&(!fCat||s.cat===fCat)).sort((a,b)=>a.lvl-b.lvl||sortKey(a).localeCompare(sortKey(b)));
function fillSelect(sel,items,val){sel.innerHTML=items.map(([v,t])=>`<option value="${v}"${String(v)===String(val)?' selected':''}>${t}</option>`).join('');}
function buildFilters(){
  const cnt=f=>SONGS.filter(f).length;
  fillSelect($('selLevel'),[[0,`All levels (${cnt(s=>!fCat||s.cat===fCat)})`]].concat([1,2,3].map(l=>[l,`${LEVELS[l]} (${cnt(s=>s.lvl===l&&(!fCat||s.cat===fCat))})`])),fLevel);
  fillSelect($('selCat'),[['',`All styles (${cnt(s=>!fLevel||s.lvl===fLevel)})`]].concat(Object.keys(CATS).map(c=>[c,`${CATS[c]} (${cnt(s=>s.cat===c&&(!fLevel||s.lvl===fLevel))})`])),fCat);
}
function buildSongs(){
  const list=visibleSongs(),sel=$('selSong');let h='';
  [1,2,3].forEach(l=>{const g=list.filter(s=>s.lvl===l);if(!g.length)return;
    h+=`<optgroup label="${LEVELS[l]}">`+g.map(s=>`<option value="${s.id}">${s.t} — ${s.c.replace(/\s*\(.*\)/,'')}</option>`).join('')+'</optgroup>';});
  sel.innerHTML=h||'<option value="">No songs match</option>';
  if(song&&list.some(s=>s.id===song.id))sel.value=song.id;
  else if(list.length){selectSong(list[0].id);sel.value=list[0].id;}
  $('count').textContent=`${list.length} of ${SONGS.length} songs`;
  const i=list.findIndex(s=>song&&s.id===song.id);
  $('prevSong').disabled=i<=0;$('nextSong').disabled=i<0||i>=list.length-1;
}
$('selLevel').onchange=e=>{fLevel=+e.target.value;buildFilters();buildSongs();};
$('selCat').onchange=e=>{fCat=e.target.value;buildFilters();buildSongs();};
$('selSong').onchange=e=>{if(e.target.value){selectSong(e.target.value);buildSongs();}};
function stepSong(d){const list=visibleSongs(),i=list.findIndex(s=>s.id===song.id),n=list[i+d];if(n){selectSong(n.id);buildSongs();}}
$('prevSong').onclick=()=>stepSong(-1);$('nextSong').onclick=()=>stepSong(1);

function selectSong(id){
  stopPlay();
  song=SONGS.find(s=>s.id===id);P=parseSong(song);finger(P);
  $('songTitle').textContent=song.t;
  const unit=beatUnit(song.ts),unitName=unit===1.5?'dotted quarter':unit===.5?'eighth':unit===2?'half':'quarter';
  const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  $('songMeta').innerHTML=`<b class="lv lv${song.lvl}">${LEVELS[song.lvl]}</b> · `+[song.c,song.y,CATS[song.cat],KEYNAMES[String(song.key)],song.ts[0]+'/'+song.ts[1]].filter(Boolean).map(esc).join(' · ');
  $('songNote').textContent=song.about;
  $('unitHint').textContent=`Counts ${unitName} notes.`;
  setBpm(song.bpm);buildBeats();
  cursor=nextPlayable(0);resetResults();lastSys=-1;
  render();
  setStatus([`${playableCount()} notes`,`${P.barLens.length} bars`,P.nv>1?'two voices':''].filter(Boolean).join(' · '));
  updateTarget();
  if(!cfg.preview){try{localStorage.setItem('cd-songbook-song',id);}catch(e){}}
}
const nextPlayable=k=>{while(k<P.cols.length&&!P.cols[k].attack.length)k++;return k;};
const playableCount=()=>P.cols.reduce((a,c)=>a+c.attack.length,0);

/* ---------- staff drawing ---------- */
function noteName(n){return n.letter+(n.acc===1?'♯':n.acc===-1?'♭':'');}
const hiS=e=>e.ps[e.ps.length-1].step,loS=e=>e.ps[0].step;
function render(){
  const svg=$('score'),box=$('staffbox');
  // offsetWidth, not getBoundingClientRect: the sheet is drawn slightly rotated, and a rotated
  // box's bounding rect grows with its height, which made some songs flip between two layouts.
  const W=Math.max(320,Math.floor(box.offsetWidth||900)-8);
  const cols=P.cols,ev=P.events,ts=song.ts,key=song.key,nk=Math.abs(key),TWO=P.nv>1;
  const kz=W<520?.72:W<760?.86:1;
  /* stem directions and beam groups (per voice, per beat) */
  ev.forEach(e=>{e._beam=null;e.shift=0;if(e.rest)return;
    if(TWO)e.up=e.voice===0;else{const h=hiS(e)-34,l=34-loS(e);e.up=!(h>=l);}});
  const g8=ts[1]===8?1.5:1;
  P.barLens.forEach((len,bi)=>{const pk=bi===0?Math.max(0,barLen(ts)-len):0;
    for(let v=0;v<P.nv;v++){let cg=[],gk=null;const groups=[];
      ev.filter(e=>e.bar===bi&&e.voice===v).forEach(e=>{const gi=Math.floor((e.start-P.barStarts[bi]+pk)/g8+1e-6),bm=!e.rest&&(e.code==='e'||e.code==='s');
        if(bm&&gi===gk)cg.push(e);else{if(cg.length>1)groups.push(cg);cg=bm?[e]:[];gk=bm?gi:null;}});
      if(cg.length>1)groups.push(cg);
      groups.forEach(gr=>{const up=TWO?v===0:gr.reduce((a,e)=>a+(hiS(e)+loS(e))/2,0)/gr.length<34;gr.forEach(e=>{e._beam=gr;e.up=up;});});}
  });
  /* noteheads a step apart sit either side of the stem; accidentals stack leftwards */
  cols.forEach(c=>{
    let right=0,left=0;
    c.ev.forEach(e=>{if(e.rest)return;e.ps.forEach(p=>p.dx=0);
      if(e.up){for(let i=1;i<e.ps.length;i++)if(e.ps[i].step-e.ps[i-1].step===1&&!e.ps[i-1].dx){e.ps[i].dx=12;right=12;}}
      else{for(let i=e.ps.length-2;i>=0;i--)if(e.ps[i+1].step-e.ps[i].step===1&&!e.ps[i+1].dx){e.ps[i].dx=-12;left=12;}}});
    const a=c.ev.find(e=>e.voice===0&&!e.rest),b=c.ev.find(e=>e.voice===1&&!e.rest);
    if(a&&b&&hiS(b)>=loS(a)-1){b.shift=a.ps.some(p=>p.dx>0)?26:14;right=Math.max(right,b.shift+(b.ps.some(p=>p.dx>0)?12:0));}
    const accs=[].concat(...c.ev.map(e=>e.ps.filter(p=>p.showAcc!=null))).sort((x,y)=>y.step-x.step),slots=[];
    accs.forEach(p=>{let k=0;while(slots[k]&&slots[k].some(st=>Math.abs(st-p.step)<6))k++;(slots[k]=slots[k]||[]).push(p.step);p.accCol=k;});
    c.left=left;c.accW=slots.length?10+(slots.length-1)*9:0;c.right=right;
    c.w=(16+30*Math.pow(Math.max(.25,c.end-c.t),.6))*kz+c.accW+left+right;
  });
  const barW=P.barLens.map((l,bi)=>cols.filter(c=>c.bar===bi).reduce((a,c)=>a+c.w,0)+18);
  const LM=10,RM=12;
  const head=first=>LM+44+nk*10+(first?30:0)+6;
  const lines=[];let curL=[],wsum=0;
  barW.forEach((bw,i)=>{const avail=W-RM-head(lines.length===0);if(curL.length&&wsum+bw>avail){lines.push(curL);curL=[];wsum=0;}curL.push(i);wsum+=bw;});
  if(curL.length)lines.push(curL);
  const TAB=opt.tab,NM=opt.names,TS=11;
  const allP=[].concat(...ev.map(e=>e.ps)),hiStep=Math.max(38,...allP.map(p=>p.step)),loStep=Math.min(30,...allP.map(p=>p.step));
  const above=Math.max(50,(hiStep-38)*5+46),below=Math.max(44,(30-loStep)*5+(TWO?44:30));
  const nLines=NM?Math.max(1,...cols.map(c=>c.attack.length)):0;
  const gapTab=Math.max(64,above);
  const sysH=(TAB?24+5*TS+gapTab:above)+40+below+(NM?13*nLines+8:0);
  svg.setAttribute('viewBox',`0 0 ${W} ${sysH*lines.length+6}`);
  let h='';
  layout={sysH};const geo=[],barX=[];
  const ln_=(x1,x2,y1,y2,w,c)=>`<line x1="${x1}" x2="${x2}" y1="${y1}" y2="${y2}" stroke="${c||INK}" stroke-width="${w}"/>`;
  lines.forEach((ln,li)=>{
    const sy=li*sysH,tabTop=sy+24,top=TAB?tabTop+5*TS+gapTab:sy+above,bot=top+40,Y=st=>top+(38-st)*5;
    const x0=head(li===0),avail=W-RM-x0,nat=ln.reduce((a,i)=>a+barW[i],0),loose=li===lines.length-1&&avail/nat>1.35;
    const scale=loose?1.15:avail/nat,xEnd=loose?x0+nat*scale:W-RM;
    for(let st=30;st<=38;st+=2)h+=ln_(LM,xEnd,Y(st),Y(st),1.1);
    h+=ln_(LM,LM,top,bot,1.5);
    h+=`<text class="clef" x="${LM+4}" y="${bot+6}" font-size="66" fill="${INK}">𝄞</text>`;
    const SH=[38,35,39,36,33,37,34],FL=[34,37,33,36,32,35,31];
    for(let i=0;i<nk;i++){const st=key>0?SH[i]:FL[i];h+=`<text class="acc" x="${LM+44+i*10}" y="${Y(st)+(key>0?5:4)}" font-size="17" text-anchor="middle" fill="${INK}">${key>0?'♯':'♭'}</text>`;}
    if(li===0){const tx=LM+44+nk*10+12;h+=`<text class="tsig" x="${tx}" y="${top+19}" font-size="24" text-anchor="middle" fill="${INK}">${ts[0]}</text><text class="tsig" x="${tx}" y="${top+39}" font-size="24" text-anchor="middle" fill="${INK}">${ts[1]}</text>`;}
    h+=`<text class="mnum" x="${LM}" y="${top-14}" fill="${MUTED}">${ln[0]+1}</text>`;
    if(TAB){
      for(let s=0;s<6;s++)h+=ln_(LM,xEnd,tabTop+s*TS,tabTop+s*TS,1,MUTED);
      h+=ln_(LM,LM,tabTop,tabTop+5*TS,1.5);
      ['T','A','B'].forEach((c,i)=>h+=`<text class="tabl" x="${LM+16}" y="${tabTop+15+i*14}" font-size="14" text-anchor="middle" fill="${INK}">${c}</text>`);
    }
    let bx=x0;
    ln.forEach(bi=>{
      const bw=barW[bi]*scale,xr=bx+bw,isLast=bi===P.barLens.length-1;
      const bl=(y1,y2)=>isLast?ln_(xr-6,xr-6,y1,y2,1.1)+ln_(xr-1.5,xr-1.5,y1,y2,4):ln_(xr,xr,y1,y2,1.1);
      h+=bl(top,bot);if(TAB)h+=bl(tabTop,tabTop+5*TS);
      barX[bi]=[bx,xr];
      let x=bx+8*scale;
      cols.filter(c=>c.bar===bi).forEach(c=>{const slot=c.w*scale;
        geo[c.i]={x:x+11+c.accW+c.left,top,bot,tabTop,li,slot:[x,x+slot],Y};x+=slot;});
      bx=xr;
    });
  });
  const tieDy=(e,p)=>TWO?(e.voice===0?-7:7):e.ps.length>1?(e.ps.indexOf(p)>=e.ps.length/2?-7:7):(p.step<34?7:-7);
  cols.forEach(c=>{
    const g=geo[c.i];if(!g)return;const Y=g.Y,yTop=TAB?g.tabTop:g.top;
    let s=`<g class="n" id="n${c.i}" data-k="${c.i}"><rect class="hit" x="${g.slot[0]}" y="${yTop-16}" width="${g.slot[1]-g.slot[0]}" height="${g.bot-yTop+below+(NM?13*nLines+8:0)}"/>`;
    c.ev.forEach(e=>{
      if(e.rest){
        const off=TWO?(e.voice===0?-10:15):0,bxr=barX[e.bar],x=e.solo&&bxr?(bxr[0]+bxr[1])/2:g.x;
        s+=restGlyph(e,x,g.top+off);return;}
      const hx=g.x+e.shift,lo=loS(e),hi=hiS(e),xs=e.ps.map(p=>hx+p.dx),xa=Math.min(...xs)-10,xb=Math.max(...xs)+10;
      for(let l=28;l>=lo;l-=2)s+=`<line x1="${xa}" x2="${xb}" y1="${Y(l)}" y2="${Y(l)}" stroke="currentColor" stroke-width="1.2"/>`;
      for(let l=40;l<=hi;l+=2)s+=`<line x1="${xa}" x2="${xb}" y1="${Y(l)}" y2="${Y(l)}" stroke="currentColor" stroke-width="1.2"/>`;
      const hollow=e.dur>=2,anyR=e.ps.some(p=>p.dx>0);
      e.ps.forEach(p=>{
        const y=Y(p.step),px=hx+p.dx;
        if(p.showAcc!=null)s+=`<text class="acc" x="${hx-15-c.left-p.accCol*9}" y="${y+5}" font-size="17" text-anchor="middle" fill="currentColor">${p.showAcc===1?'♯':p.showAcc===-1?'♭':'♮'}</text>`;
        s+=`<ellipse cx="${px}" cy="${y}" rx="6.3" ry="4.5" transform="rotate(-20 ${px} ${y})" fill="${hollow?'none':'currentColor'}" stroke="currentColor" stroke-width="${hollow?1.8:1}"/>`;
        if(e.dot)s+=`<circle cx="${hx+11+(anyR?12:0)}" cy="${p.step%2===0?y+(TWO&&e.voice===1?4:-4):y}" r="1.8" fill="currentColor"/>`;
        if(e.tie&&p.next){const ne=e.nextE,ng=ne&&geo[ne.col],dy=tieDy(e,p),x2=ng&&ng.li===g.li?ng.x+ne.shift+(p.next.dx||0)-6:px+28;
          s+=`<path d="M${px+5} ${y+dy} Q${(px+5+x2)/2} ${y+dy*2.6} ${x2} ${y+dy}" fill="none" stroke="currentColor" stroke-width="1.6"/>`;}
      });
      if(e.code!=='w'&&!e._beam){
        const up=e.up,sx=up?hx+5.6:hx-5.6,y1=up?Y(lo):Y(hi),ye=up?Y(hi)-33:Y(lo)+33;
        s+=`<line x1="${sx}" x2="${sx}" y1="${y1}" y2="${ye}" stroke="currentColor" stroke-width="1.3"/>`;
        const fl=e.code==='e'?1:e.code==='s'?2:0;
        for(let f=0;f<fl;f++){const fy=ye+(up?f*7:-f*7);s+=up?`<path d="M${sx} ${fy} q2 8 9 12 q3 4 0 12 q1 -6 -9 -12z" fill="currentColor"/>`:`<path d="M${sx} ${fy} q2 -8 9 -12 q3 -4 0 -12 q1 6 -9 12z" fill="currentColor"/>`;}
      }
    });
    if(TAB)c.attack.forEach(p=>{s+=`<text class="fret" x="${g.x}" y="${g.tabTop+p.s*TS+4.5}" text-anchor="middle" fill="currentColor">${p.f}</text>`;});
    if(NM)c.attack.slice().sort((a,b)=>b.wm-a.wm).forEach((p,k)=>{s+=`<text class="nm" x="${g.x}" y="${g.bot+below+6+k*13}" text-anchor="middle" fill="currentColor">${noteName(p)}</text>`;});
    h+=s+'</g>';
  });
  const drawn=new Set();
  ev.forEach(e=>{if(e._beam&&!drawn.has(e._beam)){drawn.add(e._beam);h+=beamGroup(e._beam,geo);}});
  /* triplets: a 3 over (or under) the group, with a bracket when the notes aren't beamed together */
  (P.tups||[]).forEach(gr=>{
    const gs=gr.map(e=>geo[e.col]);if(gs.some(g=>!g)||gs[0].li!==gs[gs.length-1].li)return;
    const Y=gs[0].Y,top=gs[0].top,bot=gs[0].bot,nt=gr.filter(e=>!e.rest);
    const up=nt.length?nt[0].up:(TWO?gr[0].voice===0:true);
    const x1=gs[0].x+gr[0].shift-7,x2=gs[gs.length-1].x+gr[gr.length-1].shift+7,xm=(x1+x2)/2;
    let y=up?Math.min(top-8,...nt.map(e=>Y(hiS(e))-(e.code==='w'?12:40))):Math.max(bot+12,...nt.map(e=>Y(loS(e))+(e.code==='w'?14:44)));
    const beamed=nt.length===gr.length&&gr[0]._beam&&gr.every(e=>e._beam===gr[0]._beam);
    if(!beamed){const hk=up?5:-5;h+=`<path d="M${x1} ${y+hk} L${x1} ${y} L${xm-7} ${y} M${xm+7} ${y} L${x2} ${y} L${x2} ${y+hk}" fill="none" stroke="${INK}" stroke-width="1.1"/>`;}
    h+=`<text class="tup" x="${xm}" y="${y+4}" text-anchor="middle" fill="${INK}">3</text>`;
  });
  svg.innerHTML=h;layout.geo=geo;applyMarks();
}
function beamGroup(gr,geo){
  const up=gr[0].up,dir=up?-1:1;
  const pts=gr.map(e=>{const g=geo[e.col],Y=g.Y;return {e,g,x:g.x+e.shift+(up?5.6:-5.6),yb:up?Y(hiS(e)):Y(loS(e)),yf:up?Y(loS(e)):Y(hiS(e))};});
  const a=pts[0],z=pts[pts.length-1];
  if(a.g.li!==z.g.li)return '';
  const slope=Math.max(-.12,Math.min(.12,(z.yb-a.yb)/Math.max(1,z.x-a.x)));
  const off=up?Math.min(...pts.map(p=>p.yb-28-slope*(p.x-a.x))):Math.max(...pts.map(p=>p.yb+28-slope*(p.x-a.x)));
  const by=x=>off+slope*(x-a.x),bar=(x1,x2,d)=>`<path d="M${x1} ${by(x1)+d} L${x2} ${by(x2)+d} L${x2} ${by(x2)+d-dir*4.6} L${x1} ${by(x1)+d-dir*4.6}Z" fill="${INK}"/>`;
  let s='';
  pts.forEach(p=>{s+=`<line class="stem" data-k="${p.e.col}" x1="${p.x}" x2="${p.x}" y1="${p.yf}" y2="${by(p.x)}" stroke="${INK}" stroke-width="1.3"/>`;});
  s+=bar(a.x,z.x,0);
  for(let k=0;k<pts.length;k++){const p=pts[k];if(p.e.code!=='s')continue;const q=pts[k+1],o=pts[k-1];
    if(q&&q.e.code==='s')s+=bar(p.x,q.x,-dir*8);
    else if(!(o&&o.e.code==='s'))s+=q?bar(p.x,p.x+9,-dir*8):bar(p.x-9,p.x,-dir*8);}
  return s;
}
function restGlyph(n,x,top){
  const m=top+20;
  switch(n.code){
    case 'w':return `<rect x="${x-7}" y="${top+10}" width="14" height="5" fill="currentColor"/>`;
    case 'h':return `<rect x="${x-7}" y="${top+15}" width="14" height="5" fill="currentColor"/>`;
    case 'q':return `<path d="M${x-3} ${m-14} L${x+4} ${m-5} L${x-2} ${m+2} L${x+4} ${m+9} Q${x-4} ${m+5} ${x-1} ${m+15}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>`;
    case 'e':return `<circle cx="${x-3}" cy="${m-6}" r="2.8" fill="currentColor"/><path d="M${x-3} ${m-4} Q${x+2} ${m-3} ${x+5} ${m-8} L${x} ${m+9}" fill="none" stroke="currentColor" stroke-width="1.7"/>`;
    default:return `<circle cx="${x-2}" cy="${m-9}" r="2.6" fill="currentColor"/><circle cx="${x-4}" cy="${m-1}" r="2.6" fill="currentColor"/><path d="M${x-2} ${m-7} Q${x+3} ${m-6} ${x+6} ${m-11} L${x} ${m+12} M${x-4} ${m+1} Q${x+1} ${m+2} ${x+4} ${m-3}" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
  }
}

/* ---------- marks ---------- */
let results=new Set();
const resetResults=()=>{results=new Set();};
function applyMarks(){
  root.querySelectorAll('#score .n').forEach(g=>{const k=+g.dataset.k;g.classList.toggle('cur',k===cursor);g.classList.toggle('ok',results.has(k)&&k!==cursor);});
  root.querySelectorAll('#score .stem').forEach(l=>{const k=+l.dataset.k;l.setAttribute('stroke',k===cursor?CUR:results.has(k)?OKC:INK);});
}
let lastSys=-1;
function setCursor(k,follow){
  cursor=k;applyMarks();updateTarget();
  if(follow&&layout&&layout.geo[k]&&layout.geo[k].li!==lastSys){
    lastSys=layout.geo[k].li;const el=$('n'+k);
    if(el){const r=el.getBoundingClientRect();if(r.top<60||r.bottom>window.innerHeight-40)window.scrollTo({top:r.top+window.scrollY-window.innerHeight*.3,behavior:'smooth'});}
  }
}
const ORD=['1st','2nd','3rd','4th','5th','6th'];
const where=p=>`${ORD[p.s]} string, ${p.f?'fret '+p.f:'open'}`;
function updateTarget(){
  const c=P&&P.cols[cursor];
  if(!c||!c.attack.length){$('target').textContent='';setFb('');return;}
  const ps=c.attack.slice().sort((a,b)=>b.wm-a.wm);
  if(ps.length===1){$('target').textContent=`Bar ${c.bar+1}: ${noteName(ps[0])}, ${where(ps[0])}`;setFb('');}
  else{$('target').textContent=`Bar ${c.bar+1}: ${ps.map(noteName).join(' · ')}`;setFb(ps.map(p=>`${noteName(p)} ${where(p)}`).join(' · '));}
}
/* ---------- audio ---------- */
let ac=null,master=null;
function ctx(){if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac;}
const ksCache={};
function pluckBuf(m){
  if(ksCache[m])return ksCache[m];
  const sr=ac.sampleRate,f=440*Math.pow(2,(m-69)/12),len=Math.floor(sr*2.2),out=new Float32Array(len);
  const N=Math.max(2,Math.round(sr/f)),ring=new Float32Array(N);
  for(let i=0;i<N;i++)ring[i]=(Math.random()*2-1)*.5;
  for(let p=0;p<2;p++)for(let i=1;i<N;i++)ring[i]=(ring[i]+ring[i-1])*.5;
  const decay=m<52?.9965:m<64?.996:.9945;let idx=0;
  for(let i=0;i<len;i++){const nx=(idx+1)%N,v=ring[idx];out[i]=v;ring[idx]=(v+ring[nx])*.5*decay;idx=nx;}
  const b=ac.createBuffer(1,len,sr);b.getChannelData(0).set(out);return ksCache[m]=b;
}
function out(){if(!master){master=ac.createGain();master.gain.value=.9;const c=ac.createDynamicsCompressor();master.connect(c);c.connect(ac.destination);}return master;}
function pluck(m,t,dur,vol){
  const V=vol||.8;
  const src=ac.createBufferSource();src.buffer=pluckBuf(m);const g=ac.createGain();
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(V,t+.004);
  const end=t+Math.min(dur+.06,2.1);g.gain.setValueAtTime(V,Math.max(t+.01,end-.08));g.gain.exponentialRampToValueAtTime(.0001,end);
  src.connect(g);g.connect(out());src.start(t);src.stop(end+.02);
}
function strum(c,t){const ps=c.attack.slice().sort((a,b)=>a.sm-b.sm),v=.8/Math.sqrt(ps.length),gap=ps.length>2?.012:0;
  ps.forEach((p,i)=>pluck(p.sm,t+i*gap,(p.len||1)*spq(),v));}
function click(t,accent){
  const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=accent?1600:1000;o.connect(g);g.connect(out());
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(accent?.5:.3,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.05);o.start(t);o.stop(t+.06);
}

/* ---------- tempo ---------- */
let bpm=80;
function setBpm(v){const old=bpm;bpm=Math.max(30,Math.min(200,Math.round(+v)||80));$('bpm').value=bpm;$('bpmv').textContent=bpm;
  if(play.on&&old!==bpm){const now=ac.currentTime,pos=posAt(now);play.anchorT=now;play.anchorP=pos;}}
$('bpm').oninput=e=>setBpm(e.target.value);
function buildBeats(){const n=Math.round(barLen(song.ts)/beatUnit(song.ts)),b=$('beats');b.innerHTML='';for(let i=0;i<n;i++){const e=document.createElement('i');if(!i)e.className='one';b.appendChild(e);}}
function lightBeat(i){root.querySelectorAll('#beats i').forEach((e,k)=>e.classList.toggle('on',k===i));}

/* ---------- playback ---------- */
const play={on:false,anchorT:0,anchorP:0,nextN:0,nextC:0,clicks:[],endP:0,timer:null,raf:0,startP:0};
const spq=()=>60/bpm/beatUnit(song.ts);
const posAt=t=>play.anchorP+(t-play.anchorT)/spq();
const timeAt=p=>play.anchorT+(p-play.anchorP)*spq();
function buildClicks(){
  const u=beatUnit(song.ts),L=barLen(song.ts),cl=[];
  P.barLens.forEach((len,bi)=>{const st=P.barStarts[bi],shift=bi===0&&len<L-1e-6?L-len:0;
    for(let x=0;x<L-1e-6;x+=u){const p=st+x-shift;if(p<st-1e-6)continue;if(p>=st+len-1e-6)break;cl.push({p,acc:Math.abs(x)<1e-6,i:Math.round(x/u)});}});
  return cl;
}
function startPlay(){
  ctx();
  if(cursor>=P.cols.length)cursor=nextPlayable(0);
  const startP=P.cols[cursor].t,L=barLen(song.ts),u=beatUnit(song.ts),lead=.12+(opt.count?L*spq():0);
  Object.assign(play,{on:true,anchorT:ac.currentTime+lead,anchorP:startP,startP,nextN:cursor,clicks:buildClicks(),endP:P.total});
  play.nextC=play.clicks.findIndex(c=>c.p>=startP-1e-6);if(play.nextC<0)play.nextC=play.clicks.length;
  if(opt.count){const n=Math.round(L/u);for(let i=0;i<n;i++){const t=ac.currentTime+.12+i*u*spq();click(t,i===0);setTimeout(()=>{if(play.on)lightBeat(i);},(t-ac.currentTime)*1000);}}
  $('playBtn').textContent='Stop';
  setStatus(opt.count?'Count-in':'Playing');lastSys=-1;
  play.timer=setInterval(schedule,25);schedule();play.raf=requestAnimationFrame(frame);
}
function schedule(){
  if(!play.on)return;const horizon=ac.currentTime+.15,cols=P.cols;
  while(play.nextN<cols.length&&timeAt(cols[play.nextN].t)<horizon){
    const c=cols[play.nextN];if(c.attack.length)strum(c,Math.max(ac.currentTime,timeAt(c.t)));play.nextN++;
  }
  while(play.nextC<play.clicks.length&&timeAt(play.clicks[play.nextC].p)<horizon){
    const c=play.clicks[play.nextC],t=Math.max(ac.currentTime,timeAt(c.p));
    if(opt.click)click(t,c.acc);setTimeout(()=>{if(play.on)lightBeat(c.i);},(t-ac.currentTime)*1000);play.nextC++;
  }
}
function frame(){
  if(!play.on)return;const p=posAt(ac.currentTime);
  if(p>=play.startP-1e-6){
    if(p>=play.endP+.05){stopPlay(true);return;}
    let k=cursor;const cols=P.cols;
    while(k+1<cols.length&&cols[k+1].t<=p+1e-6)k++;while(k>0&&cols[k].t>p+1e-6)k--;
    if(k!==cursor){results.add(cursor);setCursor(k,true);}
    if($('status').textContent==='Count-in')setStatus('Playing');
  }
  play.raf=requestAnimationFrame(frame);
}
function stopPlay(finished){
  if(!play.on)return;play.on=false;clearInterval(play.timer);cancelAnimationFrame(play.raf);
  if(master){const old=master;old.gain.setTargetAtTime(0,ac.currentTime,.03);setTimeout(()=>old.disconnect(),300);master=null;}
  lightBeat(-1);$('playBtn').textContent='Play';resetResults();
  if(finished){setCursor(nextPlayable(0));setStatus('Finished. Press Play to hear it again.');}else{applyMarks();setStatus('Stopped');}
}
$('playBtn').onclick=()=>{if(play.on)stopPlay();else startPlay();};
$('rewBtn').onclick=()=>{const was=play.on;stopPlay();resetResults();setCursor(nextPlayable(0));lastSys=-1;
  window.scrollTo({top:$('staffbox').getBoundingClientRect().top+window.scrollY-90,behavior:'smooth'});setStatus('Ready');if(was)startPlay();};
$('score').addEventListener('click',e=>{
  const g=e.target.closest('.n');if(!g)return;
  const k=nextPlayable(+g.dataset.k);if(k>=P.cols.length)return;
  const was=play.on;stopPlay();setCursor(k);
  if(was)startPlay();else{ctx();strum(P.cols[k],ac.currentTime+.01);}
});

/* ---------- settings toggles ---------- */
function bindToggle(id,key,re){const b=$(id);b.setAttribute('aria-pressed',opt[key]);b.onclick=()=>{opt[key]=!opt[key];b.setAttribute('aria-pressed',opt[key]);if(re)render();};}
bindToggle('optTab','tab',true);bindToggle('optNames','names',true);bindToggle('optClick','click');bindToggle('optCount','count');
function setStatus(t){$('status').textContent=t;}
function setFb(t){$('fb').textContent=t||'';}
$('hearBtn').onclick=()=>{const c=P.cols[cursor];if(!c||!c.attack.length)return;ctx();strum(c,ac.currentTime+.01);};

/* ---------- start ---------- */
let lastW=0,rw=0;
const ro=new ResizeObserver(()=>{const w=$('staffbox').offsetWidth;if(w&&w!==lastW){lastW=w;clearTimeout(rw);rw=setTimeout(()=>{if(P)render();},120);}});
ro.observe($('staffbox'));
let startId=null;if(cfg.song&&SONGS.some(x=>x.id===cfg.song))startId=cfg.song;
if(!startId&&!cfg.preview){try{const s=localStorage.getItem('cd-songbook-song');if(s&&SONGS.some(x=>x.id===s))startId=s;}catch(e){}}
if(!startId||!SONGS.some(x=>x.id===startId&&(!fLevel||x.lvl===fLevel)&&(!fCat||x.cat===fCat))){const v=SONGS.filter(x=>(!fLevel||x.lvl===fLevel)&&(!fCat||x.cat===fCat));startId=(v[0]||SONGS[0]).id;}
selectSong(startId);buildFilters();buildSongs();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(P)render();});
}


function mount(host,songs){
  if(!host||host.shadowRoot)return;
  const tpl=host.querySelector('template');if(!tpl)return;
  let rows=songs;
  if(!rows){const d=host.querySelector('script.cdm-sb-data');try{rows=JSON.parse(d?d.textContent:'[]');}catch(e){rows=[];}}
  const SONGS=rows.map(r=>r.t?r:window.CDMSongbookCore.fromRow(r));
  const root=host.attachShadow({mode:'open'});root.appendChild(tpl.content.cloneNode(true));
  startApp(root,SONGS,{level:host.dataset.level,style:host.dataset.style,song:host.dataset.song,preview:host.dataset.preview==='1'});
}
window.CDMSongbook={mount};
document.querySelectorAll('[data-cdm-app="songbook"]').forEach(h=>mount(h));
})();
