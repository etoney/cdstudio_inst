/* CD Apps realistic fretboard (from the CD Apps design system) */
window.castleFretboard=function(o){
 o=o||{};var N=o.frets||15,notes=o.notes||[],SP=32,NUT=60,END=944,H=212;
 var SY=[0,1,2,3,4,5].map(function(j){return 32+j*SP});
 var LL=870/(1-Math.pow(2,-N/12));
 function fx(k){return NUT+LL*(1-Math.pow(2,-k/12))}
 function mx(k){return k?(fx(k-1)+fx(k))/2:NUT/2-2}
 var f='<svg viewBox="0 0 960 250" role="img" aria-label="Guitar fretboard">';
 f+='<defs><linearGradient id="fbw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2216"/><stop offset=".5" stop-color="#4b2f20"/><stop offset="1" stop-color="#321d13"/></linearGradient><linearGradient id="fbh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2521"/><stop offset="1" stop-color="#1a1613"/></linearGradient><linearGradient id="fbe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".14" stop-color="#000" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient><linearGradient id="fbf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d8086"/><stop offset=".45" stop-color="#f4f5f7"/><stop offset="1" stop-color="#9a9da3"/></linearGradient><linearGradient id="fbn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9cfb6"/><stop offset=".5" stop-color="#fbf5e4"/><stop offset="1" stop-color="#cbbf9f"/></linearGradient><radialGradient id="fbp" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#c9bd9c"/></radialGradient><filter id="fbg1" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.5" numOctaves="3" seed="11"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.5 0 0 0 -.45"/></filter><filter id="fbg2" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.01 0.8" numOctaves="2" seed="4"/><feColorMatrix type="matrix" values="0 0 0 0 .62  0 0 0 0 .4  0 0 0 0 .26  1.3 0 0 0 -.62"/></filter><clipPath id="fbc"><rect x="0" y="6" width="'+END+'" height="'+H+'" rx="8"/></clipPath></defs>';
 f+='<g clip-path="url(#fbc)"><rect x="0" y="6" width="'+NUT+'" height="'+H+'" fill="url(#fbh)"/><rect x="'+NUT+'" y="6" width="'+(END-NUT)+'" height="'+H+'" fill="url(#fbw)"/><rect x="'+NUT+'" y="6" width="'+(END-NUT)+'" height="'+H+'" filter="url(#fbg1)" opacity=".7"/><rect x="'+NUT+'" y="6" width="'+(END-NUT)+'" height="'+H+'" filter="url(#fbg2)" opacity=".35"/><rect x="0" y="6" width="'+END+'" height="'+H+'" fill="url(#fbe)"/></g>';
 [[3,2.5],[5,2.5],[7,2.5],[9,2.5],[15,2.5],[12,1.5],[12,3.5]].forEach(function(p){if(p[0]>N)return;var cx=mx(p[0]),cy=SY[0]+p[1]*SP;f+='<circle cx="'+cx+'" cy="'+(cy+1.2)+'" r="9.5" fill="rgba(0,0,0,.5)"/><circle cx="'+cx+'" cy="'+cy+'" r="8.5" fill="url(#fbp)"/>'});
 for(var k=1;k<=N;k++){var x=fx(k);f+='<rect x="'+(x+1.2)+'" y="6" width="2.4" height="'+H+'" fill="rgba(0,0,0,.38)"/><rect x="'+(x-1.8)+'" y="6" width="3.6" height="'+H+'" fill="url(#fbf)"/>'}
 f+='<rect x="'+(NUT-9)+'" y="6" width="10" height="'+H+'" fill="url(#fbn)"/><rect x="'+(NUT+1)+'" y="6" width="2.5" height="'+H+'" fill="rgba(0,0,0,.4)"/>';
 var SW=[1.1,1.5,2,2.7,3.3,4];
 SY.forEach(function(y,j){var w=SW[j],a=4,b=END-6;
  f+='<line x1="'+a+'" x2="'+b+'" y1="'+(y+2.2)+'" y2="'+(y+2.2)+'" stroke="rgba(0,0,0,.4)" stroke-width="'+w+'"/>';
  f+=j>=3?'<line x1="'+a+'" x2="'+b+'" y1="'+y+'" y2="'+y+'" stroke="#b58a45" stroke-width="'+w+'"/><line x1="'+a+'" x2="'+b+'" y1="'+y+'" y2="'+y+'" stroke="#6f4f20" stroke-width="'+w+'" stroke-dasharray="1.1 1.3" opacity=".7"/><line x1="'+a+'" x2="'+b+'" y1="'+(y-w*.25)+'" y2="'+(y-w*.25)+'" stroke="#f0d493" stroke-width="'+(w*.3)+'" opacity=".7"/>':'<line x1="'+a+'" x2="'+b+'" y1="'+y+'" y2="'+y+'" stroke="#c5c9ce" stroke-width="'+w+'"/><line x1="'+a+'" x2="'+b+'" y1="'+(y-w*.25)+'" y2="'+(y-w*.25)+'" stroke="#fff" stroke-width="'+(w*.35)+'" opacity=".8"/>'});
 for(k=0;k<=N;k++)f+='<text x="'+mx(k)+'" y="240" font-size="13" font-weight="600" text-anchor="middle" fill="var(--muted)" font-family="var(--font-body)">'+k+'</text>';
 notes.forEach(function(n){var x=mx(n.f),y=SY[n.s],lab=n.label==null?"":String(n.label);
  f+='<g opacity="'+(n.dim?.2:1)+'"><circle cx="'+x+'" cy="'+(y+2)+'" r="13" fill="rgba(0,0,0,.45)"/><circle cx="'+x+'" cy="'+y+'" r="13" fill="var('+(n.root?'--accent':'--note')+')"'+(n.root?'':' stroke="#000" stroke-width="1"')+'/><text x="'+x+'" y="'+(y+4)+'" font-size="'+(lab.length>2?10:12)+'" font-weight="700" text-anchor="middle" fill="#fff" font-family="var(--font-body)">'+lab+'</text></g>'});
 return f+'</svg>'};


const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const NAMES=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const LET7=['C','D','E','F','G','A','B'];
const ALPHA=['A','B','C','D','E','F','G'];
const pc=m=>((m%12)+12)%12;
const isBlack=m=>[1,3,6,8,10].includes(pc(m));
const oct=m=>Math.floor(m/12)-1;
const nm=(m,o=true)=>NAMES[pc(m)]+(o?oct(m):'');
const hz=m=>440*Math.pow(2,(m-69)/12);
const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- progress ---------- */
const KEY=window.CD_COURSE.key;
let S=JSON.parse(JSON.stringify(window.CD_COURSE.defaults));
try{const raw=localStorage.getItem(KEY);if(raw)S=Object.assign(S,JSON.parse(raw))}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}renderProgress()}
function partsDone(){return{learn:S.lessons.every(Boolean),play:S.play,test:S.test,apply:S.apply,next:S.next}}
function renderProgress(){
  const d=partsDone();let n=0;
  $$('#parts .cd-button').forEach(b=>{const on=d[b.dataset.v];b.classList.toggle('done',!!on);if(on)n++});
  const pct=Math.round(n/5*100);$('#meter').style.width=pct+'%';$('#meterLabel').textContent='Lesson progress '+pct+'%';
}

/* ---------- audio ---------- */
let AC=null,master=null;
function ac(){
  if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.8;
    const comp=AC.createDynamicsCompressor();master.connect(comp);comp.connect(AC.destination)}catch(e){AC=null}}
  if(AC&&AC.state==='suspended'){AC.resume().catch(()=>{})}
  return AC;
}
function tone(m,dur=.7,when=0,vol=.32){
  const c=ac();if(!c)return;const t=c.currentTime+when+.01,f=hz(m);
  const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);
  g.gain.exponentialRampToValueAtTime(vol*.45,t+.18);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(Math.min(9000,f*8),t);lp.frequency.exponentialRampToValueAtTime(Math.min(4000,f*3),t+dur);
  const o1=c.createOscillator();o1.type='triangle';o1.frequency.value=f;
  const o2=c.createOscillator();o2.type='sine';o2.frequency.value=f*2;const g2=c.createGain();g2.gain.value=.22;
  o1.connect(lp);o2.connect(g2);g2.connect(lp);lp.connect(g);g.connect(master);
  o1.start(t);o2.start(t);o1.stop(t+dur+.05);o2.stop(t+dur+.05);
}
let playToken=0;
/* play a sequence of {m,beats}; onStep(i) fires as each note sounds */
async function playSeq(seq,beat=.42,onStep){
  const my=++playToken;ac();
  for(let i=0;i<seq.length;i++){
    if(my!==playToken)return false;
    const s=seq[i];if(s.m!=null)tone(s.m,Math.max(.5,s.beats*beat*1.1));onStep&&onStep(i,s);
    await sleep(s.beats*beat*1000);
  }
  if(my===playToken&&onStep)onStep(-1);
  return true;
}

/* ---------- keyboard ---------- */
const CENTERS=[];
function makeKeyboard(host,o){
  const start=o.start,end=o.end,onPress=o.onPress,minKeyW=o.minKeyW||34;
  host.innerHTML='';
  const scroll=document.createElement('div');scroll.className='kb-scroll';
  const kb=document.createElement('div');kb.className='kb';
  const whites=[];for(let m=start;m<=end;m++)if(!isBlack(m))whites.push(m);
  const ww=100/whites.length;kb.style.minWidth=(whites.length*minKeyW)+'px';kb.style.height=(o.height||170)+'px';
  const keys={},blacks=[];let wi=0;
  const api={keys,
    press(m,silent){if(!silent)tone(m);api.flash(m);onPress&&onPress(m)},
    flash(m,ms=240){const k=keys[m];if(!k)return;k.classList.add('down');setTimeout(()=>k.classList.remove('down'),ms)},
    setLabels(mode){for(const m in keys){const s=keys[m].querySelector('.kl');if(!s)continue;
      const black=isBlack(+m);s.textContent=mode==='none'?'':black&&!o.blackLabels?'':mode==='conly'?(pc(+m)===0?nm(+m):''):mode==='octave'?nm(+m):nm(+m,false)}},
    mark(m,cls){const k=keys[m];if(!k)return;k.classList.remove('mk-root','mk-note','mk-good','mk-bad');if(cls)k.classList.add('mk-'+cls)},
    clear(){for(const m in keys)api.mark(+m,null)},
    center(m){const k=keys[m];if(!k)return;const sl=k.offsetLeft-scroll.clientWidth/2+k.offsetWidth/2;scroll.scrollTo({left:sl,behavior:'smooth'})}
  };
  for(let m=start;m<=end;m++){
    const k=document.createElement('button');k.type='button';k.className='key '+(isBlack(m)?'black':'white');k.setAttribute('aria-label',nm(m));
    const s=document.createElement('span');s.className='kl';k.appendChild(s);
    if(isBlack(m)){k.style.left=(wi*ww-ww*.32)+'%';k.style.width=(ww*.64)+'%';blacks.push(k)}
    else{k.style.left=(wi*ww)+'%';k.style.width=ww+'%';kb.appendChild(k);wi++}
    keys[m]=k;
    if(o.interactive!==false){
      k.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();api.press(m)});
      k.addEventListener('click',e=>{if(e.detail===0)api.press(m)});
    }else{k.tabIndex=-1;k.style.cursor='default'}
  }
  blacks.forEach(b=>kb.appendChild(b));scroll.appendChild(kb);host.appendChild(scroll);
  api.setLabels(o.labels||'letters');
  if(o.centerOn!=null){CENTERS.push(()=>api.center(o.centerOn));requestAnimationFrame(()=>api.center(o.centerOn))}
  return api;
}

/* ---------- routing ---------- */
const VIEWS=['learn','play','test','apply','next'];
function show(v){
  if(!VIEWS.includes(v))v='learn';
  $$('.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));
  $$('#parts .cd-button').forEach(b=>b.classList.toggle('is-on',b.dataset.v===v));
  current=v;
  if(v==='next'&&!S.next){S.next=true;save()}
  if(v==='next')renderNextStatus();
  requestAnimationFrame(()=>CENTERS.forEach(f=>f()));
}
let current='learn';
$$('#parts .cd-button').forEach(b=>b.addEventListener('click',()=>{location.hash=b.dataset.v}));
window.addEventListener('hashchange',()=>{show(location.hash.slice(1));window.scrollTo({top:$('#parts').offsetTop-10,behavior:'smooth'})});


/* ---------- staff ---------- */
const STEPS=[0,2,4,5,7,9,11];
const LI=[0,0,1,1,2,3,3,4,4,5,5,6];
const dnOf=m=>oct(m)*7+LI[pc(m)];
const midiOf=dn=>{const o=Math.floor(dn/7),li=((dn%7)+7)%7;return(o+1)*12+STEPS[li]};
const CLEF={treble:{ref:38,lines:[0,1,2,3,4],min:-3,max:7},bass:{ref:26,lines:[0,1,2,3,4],min:-3,max:7},grand:{ref:38,lines:[0,1,2,3,4,6,7,8,9,10],min:-3,max:13},none:{ref:38,lines:[0,1,2,3,4],min:-1.5,max:5.5}};
const yOf=(clef,m)=>(CLEF[clef].ref-dnOf(m))/2;
const TREBLE_PATH='M1.15 3C.62 3 .62 2.3 1.15 2.3C1.95 2.3 2.05 3.45 1.15 3.55C.2 3.65-.15 2.6.4 1.9C.9 1.2 1.75.6 1.72-.6C1.7-1.45 1.28-1.6 1.08-1C.88-.4 1 2 1.22 4.6C1.32 5.4.62 5.6.5 5';
function clefSVG(type,x,y,S){
  if(type==='treble')return `<g transform="translate(${x} ${y}) scale(${S})"><path d="${TREBLE_PATH}" fill="none" stroke="var(--bone)" stroke-width=".17" stroke-linecap="round" stroke-linejoin="round"/><circle cx=".6" cy="5" r=".24" fill="var(--bone)"/></g>`;
  if(type==='bass')return `<g transform="translate(${x} ${y}) scale(${S})"><circle cx=".45" cy="1" r=".32" fill="var(--bone)"/><path d="M.45 1C.4.1 1.9-.25 2.02 1C2.12 2.3 1 3.35.1 3.9" fill="none" stroke="var(--bone)" stroke-width=".22" stroke-linecap="round"/><circle cx="2.55" cy=".5" r=".15" fill="var(--bone)"/><circle cx="2.55" cy="1.5" r=".15" fill="var(--bone)"/></g>`;
  return '';
}
/* lineSpace: where is m on clef, in words */
function where(clef,m){
  let y=yOf(clef,m),part=clef;
  if(clef==='grand'){if(y>5){y-=6;part='bass'}else if(y===5)return'on the ledger line between the staffs (middle C)';else part='treble'}
  if(clef==='none')part='staff';
  const ord=['1st','2nd','3rd','4th','5th'];
  if(Number.isInteger(y)&&y>=0&&y<=4)return`on the ${ord[4-y]} line${part!=='staff'?' of the '+part+' staff':''}`;
  if(y>0&&y<4)return`in the ${ord[Math.round(3.5-y)]} space${part!=='staff'?' of the '+part+' staff':''}`;
  if(y===4.5)return'just below the staff';
  if(y===-.5)return'just above the staff';
  const n=y>4?Math.floor(y-4):Math.floor(-y);
  return`${n} ledger line${n>1?'s':''} ${y>4?'below':'above'} the staff`;
}
const isLine=(clef,m)=>Number.isInteger(yOf(clef,m));
function makeStaff(host,o){
  const S=o.S||17,clef=o.clef,c=CLEF[clef];
  const X0=clef==='grand'||clef==='treble'||clef==='bass'?(o.clefW||66):24;
  let notes=[],hl=null,W=o.width||380;
  const padTop=(-c.min)*S+S*.6,H=(c.max-c.min)*S+S*1.6+(o.labels?S*1.2:0);
  const ty=y=>padTop+y*S;
  function noteX(i,n){if(o.single||n<=1)return o.noteX||Math.max(X0+60,W*.55);return X0+28+i*(o.step||36)}
  function render(list,opts){
    notes=list||notes;hl=opts&&opts.hl!==undefined?opts.hl:hl;
    if(!o.single&&o.grow){W=Math.max(o.width||380,X0+60+notes.length*(o.step||36))}
    let s=`<svg viewBox="0 0 ${W} ${H}" style="min-width:${Math.round(W*(o.minScale||.7))}px" role="img" aria-label="${clef} staff">`;
    s+=`<rect x="0" y="0" width="${W}" height="${H}" fill="transparent"/>`;
    if(hl==='spaces')for(let y=0;y<4;y++)s+=`<rect x="${X0-6}" y="${ty(y)+1}" width="${W-X0-6}" height="${S-2}" fill="rgba(229,48,58,.18)"/>`;
    c.lines.forEach(l=>{const on=hl==='lines'&&l<=4;s+=`<line x1="${clef==='none'?8:12}" x2="${W-8}" y1="${ty(l)}" y2="${ty(l)}" stroke="${on?'var(--accent)':'var(--bone)'}" stroke-width="${on?2.4:1.4}"/>`});
    if(clef==='grand'){s+=`<line x1="12" x2="12" y1="${ty(0)}" y2="${ty(10)}" stroke="var(--bone)" stroke-width="2"/>`;s+=clefSVG('treble',18,ty(0),S)+clefSVG('bass',20,ty(6),S)}
    else if(clef!=='none')s+=clefSVG(clef,18,ty(0),S);
    if(o.ghost)s+=`<g id="ghost"></g>`;
    notes.forEach((n,i)=>{
      const x=n.x||noteX(i,notes.length),y=n.dn!=null?(CLEF[clef==='none'?'treble':clef].ref-n.dn)/2:yOf(clef==='none'?'treble':clef,n.m);
      const led=[];
      if(clef==='grand'){if(y===5)led.push(5);for(let k=-1;k>=y;k--)led.push(k);for(let k=11;k<=y;k++)led.push(k)}
      else{for(let k=5;k<=y;k++)led.push(k);for(let k=-1;k>=y;k--)led.push(k)}
      led.forEach(k=>{s+=`<line x1="${x-S*1.15}" x2="${x+S*1.15}" y1="${ty(k)}" y2="${ty(k)}" stroke="var(--bone)" stroke-width="1.4"/>`});
      const col={cur:'var(--accent)',good:'var(--good)',bad:'var(--bad)',note:'var(--note)',dim:'var(--muted)'}[n.cls]||'var(--bone)';
      const op=n.cls==='dim'?.35:1;
      s+=`<g opacity="${op}"><ellipse cx="${x}" cy="${ty(y)}" rx="${S*.72}" ry="${S*.52}" transform="rotate(-22 ${x} ${ty(y)})" fill="${col}"/>`;
      if(!n.cls||n.cls==='plain')s+=`<ellipse cx="${x}" cy="${ty(y)}" rx="${S*.3}" ry="${S*.2}" transform="rotate(35 ${x} ${ty(y)})" fill="var(--panel)"/>`;
      {const acc=n.acc!=null?n.acc:(isBlack(n.m)?'♯':'');if(acc)s+=`<text x="${x-S*1.7}" y="${ty(y)+S*.5}" font-size="${S*1.45}" fill="${col}" text-anchor="middle" font-family="'Segoe UI Symbol','Apple Symbols','Noto Sans Symbols 2','DejaVu Sans',serif">${acc}</text>`}
      s+='</g>';
      if(n.label)s+=`<text x="${o.labels?x:x+S*1.5}" y="${o.labels?H-S*.5:ty(y)+S*.4}" font-size="${o.labels?S*1.05:S*1.2}" fill="${n.cls==='cur'?'var(--accent)':'var(--bone)'}" font-family="var(--font-head)" text-anchor="${o.labels?'middle':'start'}">${n.label}</text>`;
    });
    host.innerHTML=s+'</svg>';
    if(o.onClick){const svg=host.querySelector('svg');svg.style.cursor='pointer';
      svg.addEventListener('click',e=>{const r=svg.getBoundingClientRect();const py=(e.clientY-r.top)/r.height*H,px=(e.clientX-r.left)/r.width*W;
        let y=Math.round(((py-padTop)/S)*2)/2;y=Math.max(c.min+.5,Math.min(c.max-.5,y));
        o.onClick(midiOf(CLEF[clef==='none'?'treble':clef].ref-2*y),px,y)})}
  }
  render([]);
  return{render,get notes(){return notes},ty,S};
}


/* ---------- iframe auto-height (WordPress embed) ---------- */
(function(){if(window.parent===window)return;var last=0;function post(){var h=Math.ceil(document.documentElement.scrollHeight);if(Math.abs(h-last)>2){last=h;parent.postMessage({cdCourse:true,h:h},'*')}}
window.addEventListener('load',post);window.addEventListener('resize',post);window.addEventListener('hashchange',function(){setTimeout(post,60)});
if(window.ResizeObserver)new ResizeObserver(post).observe(document.body);setInterval(post,1000);})();

/* ---------- shared: lesson stepper ---------- */
function cdLessons(names){
  window.__LN=names;
  window.renderPills=function(){
    $('#pills').innerHTML=names.map((n,i)=>`<button class="pill${i===S.lesson?' on':''}${S.lessons[i]?' done':''}" data-i="${i}">${i+1} · ${n}</button>`).join('');
    $$('#pills .pill').forEach(p=>p.addEventListener('click',()=>goLesson(+p.dataset.i)));
  };
  window.goLesson=function(i){
    const last=names.length-1;S.lesson=Math.max(0,Math.min(last,i));playToken++;
    $$('.lesson').forEach(l=>l.classList.toggle('on',+l.dataset.l===S.lesson));
    $('#lPrev').disabled=S.lesson===0;
    $('#lNext').textContent=S.lesson===last?'Got it — finish Learn →':'Got it — next lesson →';
    renderPills();save();requestAnimationFrame(()=>CENTERS.forEach(f=>f()));
    document.dispatchEvent(new CustomEvent('cd-lesson',{detail:S.lesson}));
  };
  $('#lPrev').addEventListener('click',()=>goLesson(S.lesson-1));
  $('#lNext').addEventListener('click',()=>{
    S.lessons[S.lesson]=true;
    if(S.lesson===names.length-1){save();renderPills();location.hash='play'}else goLesson(S.lesson+1);
    window.scrollTo({top:$('#v-learn').offsetTop-10,behavior:'smooth'});
  });
}

/* ---------- shared: test engine ----------
   cfg.types {key:label}; cfg.queue [keys]; cfg.gen(type) -> q
   q: {prompt, choices[], answer, explain, setup(area, submit)} ; submit(ok) for custom answers; q.after(ok)
*/
function cdTest(cfg){
  let queue=[],qi=0,score=0,streak=0,extras=0,stats={},q=null,answered=false,t0=0,times=[];
  const total=()=>queue.length;
  function start(){
    queue=shuffle(cfg.queue.slice());qi=0;score=0;streak=0;extras=0;times=[];stats={};Object.keys(cfg.types).forEach(t=>stats[t]={r:0,n:0});
    $('#tStart').hidden=true;$('#tEnd').hidden=true;$('#tQ').hidden=false;ac();next();
  }
  function next(){
    if(qi>=queue.length)return finish();
    q=cfg.gen(queue[qi]);q.type=queue[qi];answered=false;
    $('#tCount').textContent=`Question ${qi+1} of ${queue.length} · ${cfg.types[q.type]}`;
    $('#tScore').textContent=`Score ${score} · Streak ${streak}`;
    $('#tPrompt').textContent=q.prompt;$('#tFb').hidden=true;$('#tNext').hidden=true;
    const A=$('#tArea');A.innerHTML='';
    if(q.setup)q.setup(A,ok=>{if(!answered)grade(ok)});
    $('#tChoices').innerHTML=(q.choices||[]).map(c=>`<button class="cd-button">${c}</button>`).join('');
    $$('#tChoices .cd-button').forEach(b=>b.addEventListener('click',()=>{if(answered)return;
      $$('#tChoices .cd-button').forEach(x=>{if(x.textContent===q.answer)x.classList.add('right');else if(x===b)x.classList.add('wrong')});
      grade(b.textContent===q.answer)}));
    t0=performance.now();
  }
  function grade(ok){
    answered=true;const dt=(performance.now()-t0)/1000;times.push(dt);stats[q.type].n++;
    if(ok){score++;streak++;stats[q.type].r++}else{streak=0;if(extras<3){queue.push(q.type);extras++}}
    if(q.after)q.after(ok);
    const fb=$('#tFb');fb.hidden=false;fb.className='msg '+(ok?'good':'bad');
    fb.innerHTML=`<span class="v">${ok?pick(['Nailed it.','Right on.','Correct.','Yes!']):pick(['Not quite.','Close.','Almost.'])}</span>${cfg.timed?` <span class="caption">${dt.toFixed(1)} s</span>`:''}<br>${q.explain}${!ok&&queue[queue.length-1]===q.type&&queue.length>qi+1?'<br><span class="caption">A similar question will come back.</span>':''}`;
    $('#tScore').textContent=`Score ${score} · Streak ${streak}`;
    $('#tNext').hidden=false;$('#tNext').textContent=qi+1>=queue.length?'See results →':'Next question →';$('#tNext').focus({preventScroll:true});
  }
  function finish(){
    $('#tQ').hidden=true;$('#tEnd').hidden=false;
    const pct=Math.round(score/total()*100),pass=pct>=80,avg=times.reduce((a,b)=>a+b,0)/Math.max(1,times.length);
    S.best=Math.max(S.best||0,pct);if(pass)S.test=true;save();
    $('#tPct').textContent=pct+'%';$('#tPct').style.color=pass?'var(--good)':'var(--bad)';
    $('#tVerdict').textContent=pass?'Passed':'Not yet — 80% to pass';
    $('#tDetail').textContent=`${score} of ${total()} correct${cfg.timed?` · ${avg.toFixed(1)} s per answer`:''} · best ${S.best}%`;
    $('#tBreak').innerHTML=Object.keys(cfg.types).map(t=>`<li>${cfg.types[t]} — ${stats[t].r}/${stats[t].n}${stats[t].n&&stats[t].r<stats[t].n?' <span class="caption">· review in Learn</span>':''}</li>`).join('');
    $('#tToApply').hidden=!pass;
  }
  $('#tGo').addEventListener('click',start);$('#tRetry').addEventListener('click',start);
  $('#tNext').addEventListener('click',()=>{qi++;next()});
  $('#tToApply').addEventListener('click',()=>{location.hash='apply'});
  if(S.test)$('#tStart').querySelector('h3').textContent=`Passed · best ${S.best}% — retake any time`;
}
const letterChoices=(ans,pool)=>shuffle([ans,...shuffle((pool||LET7).filter(x=>x!==ans)).slice(0,3)]);
function cdNextStatus(label){
  const d=partsDone(),left=['learn','play','test','apply'].filter(k=>!d[k]);
  $('#nextStatus').innerHTML=left.length?`Still to finish: ${left.map(x=>`<a href="#${x}" style="color:var(--bone)">${x}</a>`).join(' · ')}`:`<span class="ok">✓ ${label} complete</span>`;
}
function cdReset(){
  $('#resetAll').addEventListener('click',()=>{const b=$('#resetAll');if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='Tap again to confirm';setTimeout(()=>{b.dataset.c='';b.textContent='Reset my progress'},3000);return}
    try{localStorage.removeItem(KEY)}catch(e){}location.hash='learn';location.reload()});
}
/* standard guitar: string 0 = high E ... 5 = low E */
const OPEN=[64,59,55,50,45,40];
function fretX(k,N){const LL=870/(1-Math.pow(2,-N/12)),fx=j=>60+LL*(1-Math.pow(2,-j/12));return k?(fx(k-1)+fx(k))/2:28}
const STRING_Y=[32,64,96,128,160,192];
/* clickable fretboard: host, {frets, onTap(s,f,m)} -> {render(notes)} */
function makeFretboard(host,o){
  const N=o.frets||12;let notes=[];
  const uid='u'+Math.random().toString(36).slice(2,7);
  function render(list){notes=list||notes;host.innerHTML=window.castleFretboard({frets:N,notes}).replace(/(id="|url\(#)(fb[a-z0-9]+)/g,'$1$2'+uid)}
  host.addEventListener('click',e=>{if(!o.onTap)return;const svg=host.querySelector('svg');const r=svg.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width*960,y=(e.clientY-r.top)/r.height*250;
    let f=0,bd=1e9;for(let k=0;k<=N;k++){const d=Math.abs(fretX(k,N)-x);if(d<bd){bd=d;f=k}}
    let s=0;bd=1e9;STRING_Y.forEach((sy,j)=>{const d=Math.abs(sy-y);if(d<bd){bd=d;s=j}});
    o.onTap(s,f,OPEN[s]+f)});
  render([]);return{render};
}
function positionsOf(m,N){const r=[];OPEN.forEach((o,s)=>{const f=m-o;if(f>=0&&f<=(N||12))r.push({s,f})});return r}

/* ---------- shared: metronome click ---------- */
function click(when,accent){const c=ac();if(!c)return;const t=c.currentTime+(when||0)+.005;
  const o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=accent?1800:1200;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(accent?.35:.22,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.06);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+.08)}
/* spelling */
const sharpName=m=>NAMES[pc(m)];
const flatName=m=>isBlack(m)?NAMES[pc(m+1)]+'♭':NAMES[pc(m)];
