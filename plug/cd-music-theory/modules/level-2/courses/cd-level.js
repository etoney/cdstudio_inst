/* CD Music Theory · Level 2 helpers (loaded after cd-course.js) */
const NAT={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const MAJ=[0,2,4,5,7,9,11,12], NMIN=[0,2,3,5,7,8,10,12], HMIN=[0,2,3,5,7,8,11,12], MMIN=[0,2,3,5,7,9,11,12];
const INT_NAMES=['Unison','minor 2nd','Major 2nd','minor 3rd','Major 3rd','Perfect 4th','Tritone','Perfect 5th','minor 6th','Major 6th','minor 7th','Major 7th','Octave'];
const INT_NUM=[1,2,2,3,3,4,4,5,6,6,7,7,8];
const accStr=a=>a>0?'♯'.repeat(a):a<0?'♭'.repeat(-a):'';
function parseName(s){const L=s[0];let a=0;for(const ch of s.slice(1)){if(ch==='♯'||ch==='#')a++;if(ch==='♭'||ch==='b')a--}return{L,li:LET7.indexOf(L),a,pc:((NAT[L]+a)%12+12)%12}}
/* spell a scale from a root name; returns [{name,m,dn,acc}] starting near C4 */
function spell(root,pattern,baseOct){
  const r=parseName(root);let rootMidi=(baseOct==null?60:12*(baseOct+1))+r.pc;
  if(r.L==='C'&&r.a<0)rootMidi+=12;if(r.L==='B'&&r.a>0)rootMidi-=12;
  const letterOct=Math.round((rootMidi-r.a-NAT[r.L])/12)-1,rootDn=letterOct*7+r.li;
  return pattern.map((st,i)=>{const L=LET7[(r.li+i)%7],m=rootMidi+st,dn=rootDn+i;const lo=Math.floor(dn/7),nat=12*(lo+1)+NAT[L];const a=m-nat;return{name:L+accStr(a),m,dn,acc:a?accStr(a):'',L,a}});
}
const KEYS=[{k:'C',n:0,t:'',min:'A'},{k:'G',n:1,t:'♯',min:'E'},{k:'D',n:2,t:'♯',min:'B'},{k:'A',n:3,t:'♯',min:'F♯'},{k:'E',n:4,t:'♯',min:'C♯'},{k:'B',n:5,t:'♯',min:'G♯'},{k:'F♯',n:6,t:'♯',min:'D♯'},{k:'C♯',n:7,t:'♯',min:'A♯'},
  {k:'F',n:1,t:'♭',min:'D'},{k:'B♭',n:2,t:'♭',min:'G'},{k:'E♭',n:3,t:'♭',min:'C'},{k:'A♭',n:4,t:'♭',min:'F'},{k:'D♭',n:5,t:'♭',min:'B♭'},{k:'G♭',n:6,t:'♭',min:'E♭'},{k:'C♭',n:7,t:'♭',min:'A♭'}];
const SHARP_ORDER=['F','C','G','D','A','E','B'],FLAT_ORDER=['B','E','A','D','G','C','F'];
const sigText=k=>k.n===0?'no sharps or flats':`${k.n} ${k.t==='♯'?'sharp':'flat'}${k.n>1?'s':''} (${(k.t==='♯'?SHARP_ORDER:FLAT_ORDER).slice(0,k.n).map(x=>x+k.t).join(' ')})`;
const keyOf=name=>KEYS.find(k=>k.k===name);
/* key-signature staff: makeStaff + accidentals drawn after the clef */
function makeKeyStaff(host,o){
  const ks={t:'',n:0};const S=o.S||17;
  const st=makeStaff(host,Object.assign({},o,{clefW:70+7*S*1.05}));
  const raw=st.render;
  function sig(){if(!ks.n)return'';const sharpDn=[38,35,39,36,33,37,34],flatDn=[34,37,33,36,32,35,31];const ref=CLEF[o.clef].ref;
    const off=o.clef==='bass'?-14:0;let g='';for(let i=0;i<ks.n;i++){const dn=(ks.t==='♯'?sharpDn:flatDn)[i]+off,y=st.ty((ref-dn)/2);
      g+=`<text x="${72+i*S*1.05}" y="${y+S*.62}" font-size="${S*1.9}" fill="var(--bone)" text-anchor="middle" font-family="'Segoe UI Symbol','Apple Symbols','Noto Sans Symbols 2','DejaVu Sans',serif">${ks.t}</text>`}return g}
  st.render=function(list,opts){raw(list,opts);const svg=host.querySelector('svg');if(svg)svg.insertAdjacentHTML('beforeend',sig())};
  st.setKey=function(k){ks.t=k?k.t:'';ks.n=k?k.n:0};
  return st;
}
function chord(ms,dur,when){ms.forEach(m=>tone(m,dur||1.2,when||0,.2))}
/* staff note from a spelled note; hide accidental when the key signature covers it */
const sNote=(n,extra)=>Object.assign({m:n.m,dn:n.dn,acc:n.acc},extra||{});
function X(){if(!S.x)S.x={};return S.x}
function playStatus(items){const done=items.every(i=>i[1]);if(!S.play&&done)S.play=true;
  $('#playStatus').innerHTML=S.play?'<span class="ok">✓ Play complete</span> · keep exploring, or head to the test':'To complete: '+items.map(i=>`${i[0]} <span class="${i[1]?'ok':''}">(${i[2]||(i[1]?'done':'not yet')})</span>`).join(' · ');save()}
function applyStatus(el,items){const done=items.every(i=>i[1]);if(!S.apply&&done)S.apply=true;
  $(el).innerHTML=S.apply?'<span class="ok">✓ Apply complete</span>':items.map(i=>`${i[0]} <span class="${i[1]?'ok':''}">(${i[2]||(i[1]?'done':'not yet')})</span>`).join(' · ');save()}
/* simple tap-the-notes exercise on a keyboard: target list of midi, onDone */
function tapExercise(kb,targets,onStep,onDone,onMiss){let i=0;return{press(m){if(i>=targets.length)return;if(m===targets[i]){kb.mark(m,'good');setTimeout(()=>kb.mark(m,null),300);i++;onStep&&onStep(i);if(i>=targets.length)onDone&&onDone()}else{kb.mark(m,'bad');setTimeout(()=>kb.mark(m,null),350);onMiss&&onMiss(m,targets[i])}},get i(){return i},reset(){i=0}}}
/* blues backing: loops 12 bars; returns stop() */
function bluesBacking(rootMidi,bpm,onBar){
  const c=ac();if(!c)return()=>{};let stop=false,bar=0;const spb=60/bpm;const prog=[0,0,0,0,5,5,0,0,7,5,0,7];
  function playBar(){if(stop)return;const deg=prog[bar%12],r=rootMidi+deg;onBar&&onBar(bar%12,deg);
    for(let b=0;b<4;b++){const t=b*spb;tone(r-12,spb*.9,t,.22);if(b%2===1)tone(r-12+7,spb*.5,t+spb*.5,.12);click(t,b===0);chord([r,r+4,r+7,r+10].map(x=>x),spb*.35,t+spb*.5)}
    bar++;setTimeout(playBar,spb*4*1000)}
  playBar();return()=>{stop=true};
}
/* level styles */
document.head.insertAdjacentHTML('beforeend','<style>.staffbox{overflow-x:auto;-webkit-overflow-scrolling:touch}.cd-button.right{background:var(--good);border-color:var(--good);color:#000}.cd-button.wrong{background:var(--bad);border-color:var(--bad);color:#000}</style>');
