/* Songbook – design layer (CD Apps 2) and site theme bridge */
(function(){
"use strict";
var HOSTS='[data-cdm-app="songbook"]';
var CSS=`
:host{--ground:#0f0c0a;--card:rgba(11,10,9,.72);--panel:#1a1512;--border:rgba(233,226,208,.16);--outline:rgba(233,226,208,.55);--field:rgba(11,10,9,.78);--field-line:rgba(233,226,208,.3);
 --bone:#e9e2d0;--mut:#b3a893;--muted:#b3a893;--rust:#c8202a;--accent:#e8452c;--hl:#e8452c;--paper:#efe7d0;--paper-mid:#d8ccae;--paper-edge:#c9bb9c;--ink:#140d0b;--ink-muted:#5b4a3e;--good:#7bd389;--gold:#d9a441;
 --font-head:Anton,Impact,"Arial Narrow",sans-serif;--font-body:Oswald,"Arial Narrow",sans-serif;--font-sans:Oswald,"Arial Narrow",sans-serif;--font-mono:"Courier Prime","Courier New",monospace;--font-stencil:"Black Ops One",Impact,sans-serif;
 --cdm-grime-tex:none;
 display:block;container-type:inline-size;color:var(--bone);font:400 17px/1.6 var(--font-body)}
*{box-sizing:border-box}
[hidden]{display:none}
main.app{display:block}
:host([data-title="no"]) .app-title,:host([data-title="no"]) main>.lead{display:none}
.app-title{font:400 clamp(40px,8vw,84px)/.9 var(--font-head);text-transform:uppercase;color:var(--bone);margin:0 0 10px;filter:drop-shadow(4px 3px 0 rgba(200,32,42,.85))}
.app-title .r{color:#ff4a3d;filter:drop-shadow(2px 2px 0 #0b0908) drop-shadow(0 0 1px rgba(0,0,0,.8))}
.lead{font:400 18px/1.55 var(--font-body);color:var(--muted);margin:0 0 22px;max-width:60ch}
h2{font:400 clamp(34px,4.6vw,58px)/.9 var(--font-head);text-transform:uppercase;color:var(--bone);margin:64px 0 18px;filter:drop-shadow(3px 3px 0 rgba(0,0,0,.6))}
h2::after{content:"";display:block;height:clamp(12px,1.6vw,16px);width:min(100%,460px);margin-top:14px;background:var(--rust);clip-path:polygon(0 30%,3% 0,12% 20%,30% 0,55% 25%,78% 4%,97% 18%,100% 60%,92% 100%,70% 78%,48% 100%,22% 80%,6% 100%);transform:rotate(-.6deg)}
main>h2:first-of-type{margin-top:28px}
.hint{font:400 15px/1.55 var(--font-body);color:var(--muted);margin:12px 0 0;max-width:62ch}
.meta{margin-top:0}
.lv{font:700 11px/1 var(--font-mono);letter-spacing:.22em;text-transform:uppercase}
.lv1{color:var(--good)}.lv2{color:var(--gold)}.lv3{color:var(--accent)}
.label{font:700 11px/1 var(--font-mono);letter-spacing:.22em;text-transform:uppercase;color:var(--muted)}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.row.between{justify-content:space-between;margin-top:14px;gap:12px}

/* controls */
.ctl label{display:flex;flex-direction:column;gap:8px;font:700 11px/1 var(--font-mono);letter-spacing:.22em;text-transform:uppercase;color:var(--muted)}
.picker{display:grid;gap:14px;grid-template-columns:1fr 1fr 2fr}
button{cursor:pointer;font:400 13px/1.25 var(--font-stencil);letter-spacing:.14em;text-transform:uppercase;color:var(--bone);background:rgba(11,10,9,.45);border:1px solid var(--outline);border-radius:0;padding:10px 14px;transition:background .2s,border-color .2s}
button[aria-pressed="true"]{background:var(--rust);border-color:var(--rust)}
button.play{background:var(--rust);border-color:var(--rust);clip-path:polygon(2% 0,100% 6%,98% 100%,0 92%);padding:13px 22px;min-width:110px}
button:disabled{opacity:.45;cursor:default}
@media (hover:hover){button:hover:not(:disabled){background:var(--rust);border-color:var(--rust)}select:hover{border-color:rgba(233,226,208,.65)}}
button:focus-visible,select:focus-visible,input:focus-visible,summary:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
select{width:100%;font:400 17px/1.3 var(--font-body);color:var(--bone);background:var(--field) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='9' viewBox='0 0 14 9'%3E%3Cpath d='M1 1l6 6 6-6' fill='none' stroke='%23E9E2D0' stroke-width='2.5'/%3E%3C/svg%3E") no-repeat right 12px center/14px 9px;border:1px solid var(--field-line);border-radius:0;padding:12px 40px 12px 14px;min-width:0;-webkit-appearance:none;appearance:none;cursor:pointer;transition:border-color .2s;text-transform:none;letter-spacing:0}
select:focus-visible{border-color:var(--accent)}
select option,select optgroup{background:#120c0a;color:var(--bone)}
input[type=range]{width:100%;accent-color:var(--rust);margin:0}
.transport{margin:22px 0 26px}
button .ico{width:16px;height:16px;flex:none;fill:currentColor;stroke:currentColor;stroke-width:2;stroke-linecap:round}

/* the sheet: aged paper with tape, a coffee ring and a torn corner */
.sheet{position:relative;color:var(--ink);background:var(--cdm-grime-tex) 0 0/420px auto,linear-gradient(160deg,var(--paper),var(--paper-mid) 60%,var(--paper-edge));background-blend-mode:multiply,normal;
 padding:18px 10px 14px;box-shadow:0 16px 26px rgba(0,0,0,.55),0 0 0 1px rgba(0,0,0,.4);rotate:-.25deg;
 clip-path:polygon(0 0,100% 0,100% calc(100% - 26px),calc(100% - 9px) calc(100% - 15px),calc(100% - 18px) calc(100% - 8px),calc(100% - 30px) 100%,0 100%);transition:box-shadow .2s}
.sheet::before,.sheet::after{content:"";position:absolute;top:-6px;width:92px;height:24px;background:rgba(222,208,170,.72);box-shadow:0 1px 2px rgba(0,0,0,.25);pointer-events:none}
.sheet::before{left:22px;rotate:-4deg}
.sheet::after{right:30px;rotate:3deg}
.sheet .ring{position:absolute;right:7%;bottom:12%;width:120px;height:120px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,transparent 54%,rgba(120,72,32,.16) 57%,rgba(120,72,32,.06) 63%,transparent 66%)}
#score{position:relative;display:block;width:100%;height:auto;-webkit-user-select:none;user-select:none}
#score text{font-family:var(--font-mono)}
#score .clef,#score .acc{font-family:"Noto Music","Segoe UI Symbol","Apple Symbols",serif}
#score .tsig{font-family:var(--font-head)}
#score .tabl{font-family:var(--font-head)}
#score .mnum{font:700 11px var(--font-mono)}
#score .tup{font:italic 700 13px var(--font-mono)}
#score .fret{font:700 12px var(--font-mono);paint-order:stroke;stroke:#e2d7ba;stroke-width:5px;stroke-linejoin:round}
#score .nm{font:700 13px var(--font-mono)}
#score .n{color:var(--ink);cursor:pointer}
#score .n.ok{color:#1f6b35}
#score .n.cur{color:var(--rust)}
#score .n .hit{fill:var(--rust);fill-opacity:0}
#score .n.cur .hit{fill-opacity:.12}

/* answer line */
.answer{margin:18px 0 0;min-height:86px}
.status{font:700 12px/1.4 var(--font-mono);letter-spacing:.18em;text-transform:uppercase;color:var(--accent);min-height:17px}
.target{font:400 clamp(22px,3vw,30px)/1.15 var(--font-head);text-transform:uppercase;color:var(--bone);margin-top:8px}
.fb{font:400 16px/1.45 var(--font-body);color:var(--muted);min-height:25px;margin-top:6px}
.fb.ok{color:var(--good)}.fb.bad{color:var(--accent)}

/* score boxes */

/* rusty panels */
.panels{display:grid;gap:22px;grid-template-columns:1fr 1fr;margin:28px 0 18px}
.panels.one{grid-template-columns:minmax(0,460px)}
.settings{margin:22px 0 0}
.panel{position:relative;background:var(--cdm-grime-tex) 0 0/460px auto,radial-gradient(120% 90% at 18% 0%,rgba(130,44,22,.32),transparent 60%),linear-gradient(180deg,#221a16,var(--panel) 55%,#120e0c);background-blend-mode:multiply,normal,normal;border:1px solid #000;padding:26px 28px;box-shadow:inset 0 0 0 1px rgba(255,140,90,.12),inset 0 0 60px rgba(0,0,0,.65),0 24px 40px rgba(0,0,0,.5)}
.panel::before{content:"";position:absolute;inset:7px;pointer-events:none;background:radial-gradient(circle,#a39685 0 2.4px,#1e1915 2.9px 4.4px,transparent 4.9px) 0 0/11px 11px no-repeat,radial-gradient(circle,#a39685 0 2.4px,#1e1915 2.9px 4.4px,transparent 4.9px) 100% 0/11px 11px no-repeat,radial-gradient(circle,#a39685 0 2.4px,#1e1915 2.9px 4.4px,transparent 4.9px) 0 100%/11px 11px no-repeat,radial-gradient(circle,#a39685 0 2.4px,#1e1915 2.9px 4.4px,transparent 4.9px) 100% 100%/11px 11px no-repeat}
.panel .ttl{font:400 clamp(28px,3.6vw,44px)/1 var(--font-head);color:var(--bone);margin:0 0 14px;filter:drop-shadow(3px 2px 0 rgba(200,32,42,.85))}
details.panel>summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;margin:0}
details.panel>summary::-webkit-details-marker{display:none}
details.panel>summary::after{content:"";width:12px;height:12px;border-right:2px solid var(--bone);border-bottom:2px solid var(--bone);rotate:45deg;translate:0 -4px;transition:rotate .2s}
details.panel[open]>summary{margin-bottom:14px}
details.panel[open]>summary::after{rotate:225deg;translate:0 3px}
.toggles{display:flex;flex-wrap:wrap;gap:8px}
.bigrow{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 14px;min-height:64px}
.big{font:400 64px/.9 var(--font-head);color:var(--bone);filter:drop-shadow(3px 2px 0 rgba(200,32,42,.85))}
.beats{display:flex;gap:8px}
.beats i{width:14px;height:14px;background:rgba(233,226,208,.14);border:1px solid var(--border)}
.beats i.on{background:var(--gold);border-color:var(--gold)}.beats i.on.one{background:var(--accent);border-color:var(--accent)}

/* phones: staff first, the note line under it, then tempo */
@container (max-width:600px){
 .app-title{font-size:44px}
 h2{font-size:32px;margin:40px 0 14px}
 .picker{grid-template-columns:1fr 1fr}
 .picker .wide{grid-column:1/-1}
 .transport{display:grid;grid-template-columns:1fr 1fr;margin:16px 0 18px}
 .transport button{width:100%;justify-content:center}
 .panels{grid-template-columns:1fr;gap:16px}
 .panel{padding:20px 18px}
 .sheet{padding:16px 2px 12px}
}
@media (prefers-reduced-motion:reduce){button,select,.sheet,details.panel>summary::after{transition:none}}
`;
function themeRules(){var out=[];function walk(list,wrap){for(var i=0;i<list.length;i++){var r=list[i];
 if(r.media&&r.cssRules){walk(r.cssRules,"@media "+r.media.mediaText);continue}if(!r.selectorText)continue;
 var sels=r.selectorText.split(",").map(function(s){return s.trim()}).filter(function(s){return /^\.cdm-app(?![\w-])/.test(s)});
 if(!sels.length)continue;var ns=sels.map(function(s){return s===".cdm-app"?":host":s.replace(/^\.cdm-app\s+/,"")}).join(",");
 var t=ns+"{"+r.style.cssText+"}";out.push(wrap?wrap+"{"+t+"}":t)}}
 for(var s=0;s<document.styleSheets.length;s++){try{walk(document.styleSheets[s].cssRules)}catch(e){}}return out.join("\n")}
function apply(){var skin=themeRules();document.querySelectorAll(HOSTS).forEach(function(h){var r=h.shadowRoot;if(!r)return;
 var b=r.getElementById("cdm-base");if(!b){b=document.createElement("style");b.id="cdm-base";r.insertBefore(b,r.firstChild)}b.textContent=CSS;
 var k=r.getElementById("cdm-skin");if(!k){k=document.createElement("style");k.id="cdm-skin";r.appendChild(k)}k.textContent=skin;});}
window.CDMSongbookTheme={apply:apply};
apply();if(document.readyState!=="complete")window.addEventListener("load",apply);
})();
