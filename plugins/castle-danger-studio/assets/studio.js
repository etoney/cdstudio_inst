/* Castle Danger Studio 2.1.1 - horror composition studio. Castle Danger Music Company. Hosts Castle Danger instruments through the Castle Danger Studio Bridge. */
(function(){
"use strict";
var CSS="\n:host{display:block;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;\n  --bg:#060709;--bone:#c0c6ce;--dim:#67788f;--faint:#3d4a5b;--line:#030405;\n  --blood:#008cfe;--ember:#2bb5ff;--amber:#47bfff;--ghost:#7cc8ff;--lcdtext:#3cbbff;\n}\n*{box-sizing:border-box}\n:host{display:block;position:relative;width:100vw;max-width:100vw;margin-left:calc(50% - 50vw);background:var(--bg);color:var(--bone);text-align:left;line-height:normal;font-family:\"Trebuchet MS\",\"Segoe UI\",system-ui,sans-serif;font-size:13px}\n.cds{min-width:1240px;padding:14px;background:\n  radial-gradient(ellipse at 20% 0%,rgba(0,91,140,.25),transparent 50%),\n  radial-gradient(ellipse at 90% 100%,rgba(60,90,40,.12),transparent 50%),var(--bg)}\n.cds::before{content:\"\";position:absolute;inset:0;pointer-events:none;z-index:2;opacity:.09;\n  background-image:url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")}\nbutton,select,input{font:inherit}\n.panel{position:relative;border:2px solid var(--line);border-radius:6px;padding:16px 18px;\n  background:\n   radial-gradient(circle at 10px 10px,#8490a1 0 2px,#252d38 2.6px,transparent 3.6px),\n   radial-gradient(circle at calc(100% - 10px) 10px,#8490a1 0 2px,#252d38 2.6px,transparent 3.6px),\n   radial-gradient(circle at 10px calc(100% - 10px),#8490a1 0 2px,#252d38 2.6px,transparent 3.6px),\n   radial-gradient(circle at calc(100% - 10px) calc(100% - 10px),#8490a1 0 2px,#252d38 2.6px,transparent 3.6px),\n   radial-gradient(ellipse at 15% 20%,rgba(0,131,202,.33),transparent 45%),\n   radial-gradient(ellipse at 85% 78%,rgba(0,98,151,.4),transparent 50%),\n   radial-gradient(ellipse at 60% 8%,rgba(0,73,112,.3),transparent 40%),\n   radial-gradient(ellipse at 40% 95%,rgba(70,80,40,.18),transparent 40%),\n   linear-gradient(165deg,#1f262f,#0c1016 45%,#0f151d);\n  box-shadow:inset 0 1px 0 rgba(170,225,255,.07),inset 0 0 40px rgba(0,0,0,.75),0 4px 14px rgba(0,0,0,.6)}\n.plate{display:inline-block;background:linear-gradient(#47566a,#212831);color:#080b10;text-shadow:0 1px 0 rgba(184,230,255,.18);\n  font-weight:800;text-transform:uppercase;letter-spacing:.16em;font-size:10px;padding:3px 9px;border-radius:2px;\n  border:1px solid #040608;box-shadow:inset 0 1px 0 rgba(184,230,255,.25),0 1px 2px #000}\n.lcd{background:repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px 3px),radial-gradient(ellipse at 50% 40%,#0b1017,#030405);\n  border:2px solid #000;border-radius:4px;box-shadow:inset 0 0 18px rgba(0,0,0,.9),0 1px 0 rgba(160,222,255,.08);\n  color:var(--lcdtext);font-family:\"Courier New\",monospace;text-shadow:0 0 6px rgba(43,181,255,.6)}\n.btn{display:inline-flex;align-items:center;gap:7px;background:linear-gradient(#2b333e,#0f1317);border:1px solid #000;border-radius:4px;\n  color:var(--bone);padding:7px 11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:10.5px;cursor:pointer;\n  box-shadow:inset 0 1px 0 rgba(184,230,255,.12),0 2px 0 #000;white-space:nowrap}\n.btn:hover{background:linear-gradient(#333d4b,#13181e)}\n.btn:active{transform:translateY(1px);box-shadow:inset 0 1px 3px #000}\n.btn:disabled{opacity:.35;cursor:not-allowed;transform:none}\n.led{display:inline-block;width:7px;height:7px;border-radius:50%;background:#0f1925;box-shadow:inset 0 0 2px #000;flex:none}\n.btn.on .led,.led.on{background:var(--blood);box-shadow:0 0 6px var(--blood),0 0 12px rgba(0,140,254,.6)}\n.led.amber.on{background:var(--amber);box-shadow:0 0 6px var(--amber)}\n.led.green.on{background:#6dff8a;box-shadow:0 0 6px #6dff8a}\n.btn.primary{background:linear-gradient(#0072b0,#0e1823);border-color:#080b10;color:#b8e6ff}\n.btn.primary:hover{background:linear-gradient(#0087cf,#111d2b)}\n.btn.small{padding:4px 7px;font-size:9.5px}\nselect,input[type=number]{background:#070a0e;color:var(--bone);border:1px solid #000;border-radius:3px;padding:5px 6px;box-shadow:inset 0 1px 3px #000}\ninput[type=range]{accent-color:var(--ember);width:70px}\nlabel.f{display:flex;flex-direction:column;gap:3px;font-size:9.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--dim)}\n.hint{color:var(--dim);font-size:11.5px}\nh2{margin:0;font-family:Impact,\"Arial Black\",sans-serif;letter-spacing:.12em;font-weight:400;color:#c4cad2}\n\n/* Header */\n.head{display:flex;align-items:center;gap:22px;padding:14px 22px}\n.titlewrap{display:flex;align-items:center;gap:14px}\n.icon .flame{transform-origin:32px 34px;animation:flick 1.6s infinite ease-in-out;filter:drop-shadow(0 0 6px #2bb5ff)}\n@keyframes flick{0%,100%{transform:scale(1,1)}20%{transform:scale(.9,1.08) skewX(3deg)}45%{transform:scale(1.05,.94) skewX(-2deg)}70%{transform:scale(.95,1.05) skewX(1deg)}}\n.icon .sigil{animation:glow 3s infinite ease-in-out}\n@keyframes glow{0%,100%{opacity:.35}50%{opacity:1}}\nh1{margin:0;font-family:Impact,\"Haettenschweiler\",\"Arial Black\",sans-serif;font-weight:400;font-size:40px;letter-spacing:.14em;line-height:1;\n  background:linear-gradient(#d2d6dd,#6b809c 55%,#192a3d);-webkit-background-clip:text;background-clip:text;color:transparent;\n  filter:drop-shadow(0 2px 0 #000) drop-shadow(0 0 10px rgba(30,176,255,.18))}\n.tag{font-size:11px;letter-spacing:.3em;text-transform:uppercase;color:var(--dim);margin-top:4px}\n.readout{margin-left:auto;display:flex;gap:10px;align-items:center}\n.readout .lcd{padding:8px 12px;font-size:11px;line-height:1.5;min-width:300px}\n.vu{display:flex;gap:3px;align-items:flex-end;height:34px}\n.vu i{width:6px;background:#0f161f;border-radius:1px;height:100%}\n.vu i.on{background:var(--ember);box-shadow:0 0 6px var(--ember)}\n.vu i.hot.on{background:var(--blood)}\n\n/* Project bar */\n.bar{display:flex;align-items:flex-end;gap:14px;margin-top:12px;padding:12px 22px;flex-wrap:wrap}\n.bar .grp{display:flex;gap:8px;align-items:flex-end}\n.bar .sep{width:1px;align-self:stretch;background:rgba(0,0,0,.6);box-shadow:1px 0 0 rgba(160,222,255,.06)}\n.pos{padding:6px 12px;font-size:18px;min-width:120px;text-align:center}\n\n/* Screens */\n.screens{display:grid;grid-template-columns:repeat(6,1fr);gap:12px;margin-top:12px}\n.screen{padding:14px 14px 12px;display:flex;flex-direction:column;gap:8px;transition:filter .2s}\n.screen.locked{filter:saturate(.4) brightness(.6)}\n.screen .scr{height:92px;position:relative;overflow:hidden;cursor:pointer}\n.screen .scr canvas{position:absolute;inset:0;width:100%;height:100%}\n.screen .scr .msg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;font-size:13px;letter-spacing:.14em;padding:6px}\n.screen .scr .msg.pulse{animation:pulse 1.8s infinite;font-size:16px;font-weight:bold}\n@keyframes pulse{0%,100%{opacity:.45}50%{opacity:1;text-shadow:0 0 12px #2bb5ff,0 0 20px #008cfe}}\n.screen .mod{font-size:11px;color:var(--dim);display:flex;justify-content:space-between;align-items:center;min-height:16px}\n.screen .mod b{color:var(--bone);letter-spacing:.06em}\n.badge{font-size:8.5px;letter-spacing:.14em;text-transform:uppercase;padding:2px 5px;border-radius:2px;background:#101720;border:1px solid #000;color:var(--amber)}\n.badge.edit{color:var(--ghost)}\n.screen .acts{display:flex;gap:6px;flex-wrap:wrap}\n.screen.melody.empty{box-shadow:inset 0 0 40px rgba(0,0,0,.75),0 0 0 1px rgba(43,181,255,.3),0 0 22px rgba(0,140,254,.35)}\n\n/* Main */\n.main{display:grid;grid-template-columns:1fr 330px;gap:12px;margin-top:12px}\n.arr{padding:14px 16px 16px}\n.arr-top{display:flex;align-items:center;gap:10px;margin-bottom:10px}\n.tl{display:grid;grid-template-columns:240px 1fr;row-gap:4px;--ph:0%;--phop:0}\n.th{padding:6px 8px;background:linear-gradient(#12171f,#0a0e12);border:1px solid #000;border-radius:3px 0 0 3px;display:flex;flex-direction:column;gap:5px}\n.th .nm{display:flex;align-items:center;gap:6px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;font-size:11px}\n.th .nm small{font-weight:400;color:var(--dim);letter-spacing:.04em;text-transform:none;margin-left:auto;font-size:10.5px}\n.th .ctl{display:flex;align-items:center;gap:5px;font-size:9px;color:var(--dim);letter-spacing:.1em}\n.th .ctl input[type=range]{width:52px}\n.lane{position:relative;background:#06080a;border:1px solid #000;border-left:none;border-radius:0 3px 3px 0;min-height:52px;cursor:pointer;overflow:hidden}\n.lane canvas{position:absolute;inset:0;width:100%;height:100%}\n.lane::after{content:\"\";position:absolute;top:0;bottom:0;left:var(--ph);width:2px;background:#2fa1ff;box-shadow:0 0 8px #2fa1ff;opacity:var(--phop);pointer-events:none}\n.lane.ruler,.lane.chords{min-height:24px;cursor:default}\n.lane.ruler{cursor:pointer}\n.th.mini{justify-content:center;font-size:9.5px;letter-spacing:.16em;color:var(--dim);text-transform:uppercase}\n.mbtn{width:20px;height:18px;padding:0;justify-content:center;font-size:9px}\n.mbtn.on{background:linear-gradient(#0073b1,#0e1823);color:#fff}\n.mbtn.solo.on{background:linear-gradient(#0073b1,#0e1823)}\n\n/* Coach */\n.coach{padding:14px 16px;display:flex;flex-direction:column;gap:12px;max-height:640px;overflow:auto}\n.coach section{background:rgba(0,0,0,.28);border:1px solid #000;border-radius:4px;padding:10px 12px}\n.coach h3{margin:0 0 6px;font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:var(--amber);font-weight:700}\n.coach p{margin:0 0 7px;line-height:1.45;font-size:12px}\n.coach .scale{display:flex;gap:4px;flex-wrap:wrap;margin:6px 0}\n.coach .scale span{padding:3px 6px;font-size:11px;border-radius:2px;background:#0b0f15;border:1px solid #000}\n.coach .scale span.t{background:#162435;color:#b8e6ff}\n.coach ul{margin:0;padding-left:16px}\n.coach li{margin:0 0 6px;line-height:1.4;font-size:11.8px}\n.coach li b{color:#ced3da}\n\n/* Overlays */\n.overlay{position:fixed;inset:0;background:rgba(3,1,1,.82);backdrop-filter:blur(2px);display:none;align-items:center;justify-content:center;z-index:2147483000}\n.overlay.open{display:flex}\n.picker{width:900px;max-height:88vh;overflow:auto;padding:22px 26px}\n.picker .sub{color:var(--dim);margin:6px 0 16px;line-height:1.5}\n.mods{display:grid;grid-template-columns:1fr 1fr;gap:12px}\n.modcard{background:linear-gradient(#0d121a,#070a0e);border:1px solid #000;border-radius:5px;padding:14px;cursor:pointer;position:relative;box-shadow:inset 0 1px 0 rgba(170,225,255,.06)}\n.modcard:hover{box-shadow:0 0 0 1px var(--ember),0 0 18px rgba(43,181,255,.25)}\n.modcard.dis{opacity:.4;cursor:not-allowed}\n.modcard h4{margin:0;font-family:Impact,\"Arial Black\",sans-serif;font-weight:400;font-size:22px;letter-spacing:.12em;color:#cbd0d7}\n.modcard .tl2{color:var(--ember);font-size:10px;letter-spacing:.2em;text-transform:uppercase;margin:2px 0 8px}\n.modcard p{margin:0 0 8px;line-height:1.45;font-size:12px;color:#afb6c1}\n.chips{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px}\n.chips span{font-size:10px;padding:2px 7px;border-radius:10px;background:#111822;border:1px solid #000;color:var(--bone)}\n.cpu{display:flex;align-items:center;gap:4px;font-size:9.5px;letter-spacing:.14em;color:var(--dim);text-transform:uppercase}\n.cpu i{width:9px;height:9px;border-radius:1px;background:#0f161f}\n.cpu i.on{background:var(--amber);box-shadow:0 0 4px var(--amber)}\n.modcard .badges{position:absolute;top:12px;right:12px;display:flex;gap:5px}\n.foot{display:flex;justify-content:space-between;align-items:center;margin-top:16px;gap:12px}\n\n.editor{width:min(1500px,96vw);height:94vh;display:flex;flex-direction:column;gap:10px;padding:16px 20px}\n.ed-head{display:flex;align-items:center;gap:14px}\n.ed-head h2{font-size:30px}\n.ed-head .grow{flex:1}\n.synth{padding:12px 16px;background:linear-gradient(#111822,#080b10);border:2px solid #000;border-radius:5px;box-shadow:inset 0 0 30px rgba(0,0,0,.7);display:flex;gap:18px;align-items:flex-start}\n.synth .face{flex:none;width:210px;border-right:1px solid rgba(0,0,0,.7);padding-right:14px}\n.synth .face h3{margin:0;font-family:Impact,\"Arial Black\",sans-serif;font-weight:400;font-size:24px;letter-spacing:.14em;color:#cbd0d7}\n.synth .face .t{color:var(--ember);font-size:9.5px;letter-spacing:.22em;text-transform:uppercase;margin:2px 0 8px}\n.synth .face p{margin:0;font-size:11px;color:var(--dim);line-height:1.4}\n.knobs{display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start}\n.knob-wrap{display:flex;flex-direction:column;align-items:center;gap:4px;width:62px}\n.knob{width:46px;height:46px;border-radius:50%;position:relative;cursor:ns-resize;touch-action:none;\n  background:conic-gradient(from 225deg,#2bb5ff 0 var(--fill,0%),#101720 var(--fill,0%) 75%,transparent 75%);\n  box-shadow:0 3px 6px #000}\n.knob .cap{position:absolute;inset:4px;border-radius:50%;background:radial-gradient(circle at 38% 32%,#505d6d,#1c2229 58%,#080b0e);box-shadow:inset 0 1px 1px rgba(255,255,255,.18),0 1px 3px #000}\n.knob .cap i{position:absolute;left:50%;top:3px;width:3px;height:11px;margin-left:-1.5px;background:var(--ember);box-shadow:0 0 6px var(--ember);border-radius:2px}\n.klabel{font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:var(--bone);text-align:center}\n.kval{font-size:10px;padding:1px 4px;min-width:52px;text-align:center}\n.pr-tools{display:flex;align-items:center;gap:10px;flex-wrap:wrap}\n.ext-wrap{flex:1 1 60%;min-height:0;overflow:auto;border:2px solid #000;border-radius:5px;background:#060709;display:none}\n.pr-wrap.short{flex:1 1 40%}\n.pr-wrap{flex:1;overflow:auto;border:2px solid #000;border-radius:4px;background:#030506;position:relative;min-height:200px}\n.pr-inner{display:flex;width:max-content}\n.pr-keys{position:sticky;left:0;z-index:2;box-shadow:3px 0 6px rgba(0,0,0,.6)}\n.pr-grid{display:block;touch-action:none}\n.ed-foot{display:flex;justify-content:space-between;gap:12px;align-items:center}\n.kbd{display:inline-block;padding:1px 5px;border:1px solid #000;border-radius:3px;background:#0e1217;font-family:monospace;font-size:10.5px;color:var(--bone)}\n\n.sfx-layout{flex:1;display:grid;grid-template-columns:300px 1fr;gap:12px;min-height:0}\n.sfx-lib{overflow:auto;border:2px solid #000;border-radius:4px;background:#06080a;padding:8px}\n.sfx-lib h4{margin:8px 4px 6px;font-size:9.5px;letter-spacing:.2em;text-transform:uppercase;color:var(--amber)}\n.sfx-item{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:3px;cursor:pointer;border:1px solid transparent}\n.sfx-item:hover{background:#0b1016}\n.sfx-item.sel{border-color:var(--ember);background:#0d131a}\n.sfx-item .nm{flex:1;font-size:12px}\n.sfx-item small{color:var(--dim);font-size:10px}\n.toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:2147483003;padding:10px 16px;font-size:12px;display:none;max-width:640px;text-align:center}\n.toast.show{display:block}\n.fmts{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:16px 0}\n.fmt{background:linear-gradient(#0d121a,#070a0e);border:1px solid #000;border-radius:5px;padding:14px;cursor:pointer}\n.fmt h4{margin:0 0 4px;font-family:Impact,\"Arial Black\",sans-serif;font-weight:400;font-size:24px;letter-spacing:.14em;color:#cbd0d7}\n.fmt p{margin:0;font-size:11.5px;color:var(--dim);line-height:1.45}\n.fmt.sel{box-shadow:0 0 0 2px var(--ember),0 0 18px rgba(43,181,255,.3)}\n.exopts{display:flex;gap:14px;align-items:flex-end;flex-wrap:wrap;min-height:46px}\n.prog{height:10px;border:1px solid #000;border-radius:3px;background:#070a0d;margin:14px 0 6px;overflow:hidden}\n.prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#0072af,#2bb5ff);box-shadow:0 0 8px #2bb5ff}\n\n.cds>*{position:relative;z-index:3}\n.cds .overlay{position:fixed;z-index:2147483000}\nh1,h2,h3,h4,p{text-transform:none}\n\n/* App shell: one unit that fills the window */\n:host{position:fixed;inset:0;z-index:2147482000;width:auto;max-width:none;margin:0;overflow:auto;background:#050302}\n.cds{min-width:1240px;min-height:100%;height:100%;padding:0;display:flex;flex-direction:column;border:3px solid #050302;\n background:radial-gradient(circle at 12px 12px,#8490a1 0 2.4px,#252d38 3px,transparent 4px),\n radial-gradient(circle at calc(100% - 12px) 12px,#8490a1 0 2.4px,#252d38 3px,transparent 4px),\n radial-gradient(circle at 12px calc(100% - 12px),#8490a1 0 2.4px,#252d38 3px,transparent 4px),\n radial-gradient(circle at calc(100% - 12px) calc(100% - 12px),#8490a1 0 2.4px,#252d38 3px,transparent 4px),\n radial-gradient(ellipse at 12% 10%,rgba(0,131,202,.3),transparent 40%),\n radial-gradient(ellipse at 88% 85%,rgba(0,98,151,.38),transparent 45%),\n radial-gradient(ellipse at 55% 45%,rgba(0,73,112,.18),transparent 50%),\n radial-gradient(ellipse at 30% 95%,rgba(70,80,40,.16),transparent 40%),\n linear-gradient(165deg,#1f262f,#0c1016 45%,#0f151d);\n box-shadow:inset 0 0 90px rgba(0,0,0,.8),inset 0 1px 0 rgba(170,225,255,.08)}\n.cds>.panel,.cds .main>.panel,.cds .screens>.panel{background:none;border:0;border-radius:0;box-shadow:none}\n.cds>.head{padding:12px 24px;border-bottom:2px solid rgba(0,0,0,.8);box-shadow:0 1px 0 rgba(160,222,255,.06)}\n.cds>.bar{margin:0;padding:10px 24px;border-bottom:2px solid rgba(0,0,0,.8);box-shadow:0 1px 0 rgba(160,222,255,.06);background:rgba(0,0,0,.14)}\n.cds>.screens{margin:0;gap:0;border-bottom:2px solid rgba(0,0,0,.8);box-shadow:0 1px 0 rgba(160,222,255,.06)}\n.cds .screen{padding:12px 16px;border-right:2px solid rgba(0,0,0,.7);box-shadow:1px 0 0 rgba(160,222,255,.05)}\n.cds .screen:last-child{border-right:0;box-shadow:none}\n.cds .screen.melody.empty{box-shadow:inset 0 0 0 1px rgba(43,181,255,.35),inset 0 0 34px rgba(0,140,254,.3)}\n.cds>.main{margin:0;gap:0;flex:1;min-height:0}\n.cds .arr{overflow:auto;min-height:0;padding:14px 20px}\n.cds .coach{max-height:none;min-height:0;overflow:auto;border-left:2px solid rgba(0,0,0,.8);box-shadow:inset 1px 0 0 rgba(160,222,255,.05);background:rgba(0,0,0,.2)}\n.cds .lane{min-height:58px}\n.winbtns{display:flex;gap:8px;margin-left:10px}\na.btn{text-decoration:none}\n.btn.rec.on{background:linear-gradient(#006ac1,#00315a);color:#fff}\n.btn.rec.on .led{animation:blink .8s infinite}\n@keyframes blink{50%{opacity:.15}}\n.cds h1{font-size:30px;white-space:nowrap;letter-spacing:.12em}\n.cds .tag{letter-spacing:.24em}\n.cds>.bar{gap:10px;flex-wrap:nowrap}\n.cds>.bar .btn{padding:6px 9px}\n.cds>.bar .sep{margin:0 2px}\n.cds #pName{width:120px!important}\n.cds .lane.ruler,.cds .lane.chords{min-height:26px}.cds .lane.ruler.secs{min-height:42px}\n\n.cds{min-width:960px}.panel.bar{flex-wrap:wrap;row-gap:8px}.bar .grp{flex-wrap:wrap}.head .readout{min-width:0;flex:0 1 auto}.head #engineLcd{min-width:0;flex:1 1 150px;max-width:300px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.head .winbtns{flex-shrink:0}.synth{flex-wrap:wrap}.ekb{flex:1 0 100%;display:flex;flex-direction:column;gap:6px;border-top:1px solid rgba(0,0,0,.7);padding-top:10px}.ekb-bar{display:flex;align-items:center;gap:8px}.ekb-bar .lcd{padding:3px 8px;font-size:11px}.ekb-keys{position:relative;height:84px;touch-action:none;user-select:none;-webkit-user-select:none;border:2px solid #000;border-radius:4px;background:#000;overflow:hidden;cursor:pointer}.ekb-keys .wk{position:absolute;top:0;bottom:0;background:linear-gradient(#bcc2cb,#949eac);border-right:1px solid #101821;box-sizing:border-box;border-radius:0 0 3px 3px}.ekb-keys .wk b{position:absolute;bottom:3px;left:0;right:0;text-align:center;font:10px \"Trebuchet MS\",sans-serif;color:#111c29;pointer-events:none}.ekb-keys .bk{position:absolute;top:0;height:58%;background:linear-gradient(#1b2128,#040609);border:1px solid #000;border-radius:0 0 3px 3px;z-index:2;box-sizing:border-box}.ekb-keys .sc::after{content:\"\";position:absolute;left:32%;right:32%;bottom:17px;height:3px;border-radius:2px;background:#2bb5ff;opacity:.75;pointer-events:none}.ekb-keys .bk.sc::after{bottom:6px}.ekb-keys .tn::after{background:#1a98ff;opacity:1;height:5px;left:24%;right:24%;box-shadow:0 0 8px #1a98ff}.bar .f input,.bar .f select{font:13px/1.2 \"Trebuchet MS\",sans-serif!important;height:30px;box-sizing:border-box;padding:4px 8px!important;color:var(--bone);background:#070a0e;border:1px solid #000;border-radius:3px}.bar #pKey{min-width:62px}.bar .bstep{display:flex;align-items:center;gap:4px}.bar .bstep .btn{height:30px;min-width:28px;justify-content:center;font-size:15px;padding:0 8px}.bar #pBars{width:52px!important;text-align:center}.ekb-keys .out{filter:brightness(.42) saturate(.4)}.ekb-keys .wk.on{background:linear-gradient(#7ed2ff,#14adff)}.ekb-keys .bk.on{background:linear-gradient(#14adff,#0072af)}.pr-ruler{position:sticky;top:0;z-index:4;display:flex;width:max-content;height:18px;background:#070a0e;border-bottom:1px solid #000}.pr-corner{position:sticky;left:0;z-index:5;width:96px;flex:none;background:#070a0e;box-shadow:3px 0 6px rgba(0,0,0,.6);font:9px \"Trebuchet MS\",sans-serif;letter-spacing:.16em;color:#67788f;display:flex;align-items:center;justify-content:center}.pr-bars{display:block}.rack{margin-top:14px;padding-top:12px;border-top:2px solid rgba(0,0,0,.8);box-shadow:inset 0 1px 0 rgba(160,222,255,.06)}.rack-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}.rack-tabs{display:flex;gap:4px;flex-wrap:wrap}.rack-tabs small{opacity:.7;margin-left:4px}.rack-row{display:flex;gap:10px;overflow-x:auto;padding-bottom:6px;align-items:stretch}.fxu{flex:none;background:linear-gradient(#111822,#080b10);border:2px solid #000;border-radius:5px;box-shadow:inset 0 0 22px rgba(0,0,0,.7);padding:8px 10px;display:flex;flex-direction:column;gap:6px;max-width:330px}.tl{grid-template-columns:300px 1fr}.th .ctl{display:flex;align-items:center;gap:10px;font-size:9px;color:var(--dim);letter-spacing:.1em}.th .ms{display:flex;flex-direction:column;gap:4px;flex:none}.th .mbtn{width:34px;height:24px;font-size:12px;font-weight:700}.th .sl{flex:1;min-width:0;display:grid;gap:2px}.th .sl label{display:grid;grid-template-columns:30px 1fr;align-items:center;gap:6px;cursor:default}.th .sl input[type=range]{width:100%;height:18px;margin:0;cursor:pointer}.th .panl input[type=range]{background:linear-gradient(90deg,transparent calc(50% - 1px),rgba(80,194,255,.55) calc(50% - 1px),rgba(80,194,255,.55) calc(50% + 1px),transparent calc(50% + 1px))}.cds .lane{min-height:80px}.fxu.off,.fxu.muted{filter:saturate(.25) brightness(.6)}.fxu.solo{border-color:#0073b1;box-shadow:inset 0 0 22px rgba(0,0,0,.7),0 0 10px rgba(60,187,255,.35)}.fxh{display:flex;align-items:center;gap:4px}.fxh b{font-family:Impact,\"Arial Black\",sans-serif;font-weight:400;letter-spacing:.12em;font-size:13px;color:#cbd0d7;margin:0 auto 0 4px;text-transform:uppercase;white-space:nowrap}.fxpow.on{color:#2bb5ff;text-shadow:0 0 6px #2bb5ff}.fxk{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start}.fxsel{font-size:9px}.fxd{font-size:10px;color:var(--dim);line-height:1.35}.fxadd{flex:none;display:flex;align-items:center;justify-content:center;min-width:170px;border:2px dashed rgba(80,194,255,.25);border-radius:5px;padding:10px}.arr-hl{position:absolute;top:0;bottom:0;pointer-events:none;z-index:1;box-sizing:border-box}.arr-hl.sel{background:rgba(80,194,255,.16);border:1px solid rgba(100,201,255,.75)}.arr-hl.drop{background:rgba(124,200,255,.14);border:1px dashed rgba(124,200,255,.9)}.cds .lane{touch-action:none}.screen .scr{touch-action:none}.screen.dragging{opacity:.55}.screen.drop-target .scr{box-shadow:0 0 0 2px #7cc8ff,0 0 18px rgba(124,200,255,.55)}.th .mbtn{position:relative}.th .mbtn::after{content:'';position:absolute;top:3px;right:3px;width:6px;height:6px;border-radius:50%;background:#0c1118;box-shadow:inset 0 1px 1px rgba(0,0,0,.7),0 0 0 1px rgba(0,0,0,.5)}.th .mbtn.on::after{background:#2ab4ff;box-shadow:0 0 7px #2ab4ff,0 0 2px #a0deff}.th .mbtn.solo.on::after{background:#3abaff;box-shadow:0 0 7px #3abaff,0 0 2px #b8e6ff}.th.dim .nm,.th.dim .sl{opacity:.45}.pr-pat{position:sticky;top:18px;z-index:4;display:flex;width:max-content;height:28px;background:#090d12;border-bottom:1px solid #000}.pr-pat .pr-corner{height:28px}.pr-pat .pr-corner .btn{height:20px;padding:0 6px;font-size:10px;min-height:0}.pr-pat .pp{flex:none;display:flex;align-items:center;gap:4px;padding:0 6px;box-sizing:border-box;border-left:2px solid rgba(80,194,255,.45)}.pr-pat select{flex:1;min-width:0;height:21px;font-size:11px;background:#06080b;color:#b8e6ff;border:1px solid #242c36;border-radius:3px;padding:0 4px}.pr-pat .pp .btn{height:21px;min-height:0;padding:0 7px;font-size:12px}.cds-count{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;font:400 140px/1 Impact,'Arial Black',sans-serif;color:#2bb5ff;text-shadow:0 0 34px rgba(40,180,255,.85),0 5px 0 #000;pointer-events:none;z-index:60}.cds-count small{font:700 13px/1.4 'Courier New',monospace;letter-spacing:.3em;text-transform:uppercase;color:#b8e6ff;text-shadow:0 1px 0 #000}.cds-count.pop{animation:cdsPop .4s ease-out}@keyframes cdsPop{from{transform:translate(-50%,-50%) scale(1.45);opacity:1}to{transform:translate(-50%,-50%) scale(1);opacity:.9}}#mVol{width:74px;accent-color:#2bb5ff;vertical-align:middle;cursor:pointer;margin:0 2px}.sv-panel{width:600px;max-width:94vw;padding:22px 24px}.sv-h{margin:8px 0 2px;font-size:28px}.sv-sub{margin:0 0 12px;line-height:1.5}.sv-login{color:#4cc0ff;font-weight:700}.sv-list{max-height:44vh;overflow:auto;display:flex;flex-direction:column;gap:6px;margin-bottom:14px}.sv-row{display:flex;align-items:center;gap:8px;padding:8px 10px;background:rgba(0,0,0,.35);border:1px solid #000;border-radius:4px}.sv-row.cur{border-color:#2bb5ff;box-shadow:inset 0 0 0 1px rgba(43,181,255,.35)}.sv-nm{flex:1;min-width:0;font-weight:700;color:var(--bone);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sv-nm small{display:block;font-weight:400;font-size:11px;opacity:.65;margin-top:2px}.sv-empty{padding:18px;text-align:center;opacity:.65}.sv-foot{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:flex-end;margin-top:8px}.sv-name{flex:1;min-width:180px;background:#080b0e;color:var(--bone);border:1px solid #000;border-radius:4px;padding:8px 10px;font:inherit}.pr-pat .pr-corner{gap:3px;padding:0 3px;box-sizing:border-box}.pr-pat .pr-corner select{flex:1;min-width:0;height:20px;font-size:10px}.screen .plate .lane-x{margin-left:6px;background:none;border:0;color:#959fae;cursor:pointer;font-size:11px;padding:0 2px;line-height:1}.screen .plate .lane-x:hover{color:#2bb5ff}.screen.addlane .addbtn{display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;font:400 38px/1 Impact,'Arial Black',sans-serif;color:#4cc0ff;cursor:pointer;border:1px dashed rgba(80,194,255,.55);background:rgba(0,0,0,.35)}.screen.addlane .addbtn:hover{background:rgba(43,181,255,.12)}.screen.addlane .addbtn small{font:700 10px 'Courier New',monospace;letter-spacing:.2em;color:#bbc1cb;margin-top:6px}#laneOv .sv-nm{white-space:normal}.screen.panel{position:relative}.screen .plate .lane-x{position:absolute;top:3px;right:4px;margin:0;z-index:2;font-size:12px}.pk-h{grid-column:1/-1;font:400 20px/1 Anton,Impact,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#4cc0ff;margin:6px 2px -2px;border-bottom:1px solid rgba(80,194,255,.35);padding-bottom:6px}.pk-h small{font:700 10px 'Courier New',monospace;letter-spacing:.18em;color:#bbc1cb;margin-left:10px}.pl-info{padding:6px 4px;max-width:640px}.pl-nm{font:400 26px/1.1 Anton,Impact,sans-serif;color:#b8e6ff;letter-spacing:.03em}.pl-by{font-size:12px;color:#bbc1cb;opacity:.85;margin:4px 0 10px}.pl-acts{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px}#edAddHit{margin-left:8px;max-width:260px}#plCat{max-width:240px;height:30px}\n/* 1.8.2 look: Castle Danger Style Guide + gothic raven layer (dirty, rusty, gothic) */\n:host{--bone:#d8dce1;--dim:#97a1af;--blood:#0080e8;--ember:#15adff;--lcdtext:#15adff;--ink:#0b0a09;--bd:rgba(216,220,225,.16);--font-head:\"Anton\",Impact,sans-serif;--font-sans:\"Oswald\",\"Arial Narrow\",sans-serif;--font-mono:\"Courier Prime\",\"Courier New\",monospace;--font-stencil:\"Black Ops One\",\"Anton\",sans-serif;font-family:var(--font-sans);font-size:14px}\nh1,h2,h3,h4{font-family:var(--font-head);font-weight:400;text-transform:uppercase}\n.cds h1{background:none;-webkit-background-clip:border-box;background-clip:border-box;color:var(--bone);font-family:var(--font-head);font-size:38px;letter-spacing:.02em;filter:none;text-shadow:3px 3px 0 rgba(0,128,232,.6)}\nh2,.ed-head h2,.sv-h{letter-spacing:.02em;color:var(--bone);text-shadow:2px 2px 0 rgba(0,128,232,.55)}\n.modcard h4,.fmt h4,.synth .face h3,.fxh b,.pl-nm,.pk-h{font-family:var(--font-head);letter-spacing:.03em;color:var(--bone)}\n.tag,label.f,.th.mini,.klabel,.cpu,.badge,.coach h3,.sfx-lib h4,.modcard .tl2,.synth .face .t,.pr-corner,.cds-count small,.screen.addlane .addbtn small,.pk-h small{font-family:var(--font-mono);font-weight:700}\n.tag{letter-spacing:.24em;color:var(--dim);font-size:11px}\nlabel.f{font-size:10.5px;letter-spacing:.2em;color:var(--dim)}\n.coach h3{color:var(--ember);letter-spacing:.22em;font-size:11px}\n.coach p,.coach li{font-size:14px;line-height:1.45}\n.coach li b{color:var(--bone)}\n.coach section{background:rgba(11,10,9,.55);border:1px solid var(--bd);border-radius:0}\n.coach .scale span{border-radius:0;font-family:var(--font-mono);font-weight:700}\n.coach .scale span.t{background:var(--blood);color:var(--bone)}\n.hint,.picker .sub,.modcard p,.fmt p,.synth .face p{font-family:var(--font-sans);color:var(--dim)}\n.hint{font-size:13px}\n.btn{font-family:var(--font-stencil);font-weight:400;letter-spacing:.08em;font-size:11px;background:rgba(11,10,9,.6);border:1px solid rgba(216,220,225,.5);border-radius:0;color:var(--bone);box-shadow:0 2px 0 #000;transition:background .12s,border-color .12s}\n.btn:active{transform:translateY(1px);box-shadow:none}\n@media (hover:hover){.btn:not(:disabled):hover{background:var(--blood);border-color:var(--blood)}}\n.btn.primary{background:linear-gradient(#038eff,#0071ce 60%,#004a86);border-color:#000;color:var(--bone);clip-path:polygon(2px 0,100% 2px,calc(100% - 2px) 100%,0 calc(100% - 1px))}\n@media (hover:hover){.btn.primary:not(:disabled):hover{background:#1495ff}}\n.btn.on{border-color:var(--blood);background:rgba(0,128,232,.28)}\n.btn.rec.on,.mbtn.on{background:var(--blood);color:var(--bone)}\n.mbtn.solo.on{background:#0073b1}\n.btn:focus-visible,select:focus-visible,input:focus-visible,.modcard:focus-visible{outline:2px solid var(--ember);outline-offset:2px}\n.led.amber.on{background:var(--ember);box-shadow:0 0 6px var(--ember)}\n.plate{background:var(--ink);color:var(--bone);font-family:var(--font-stencil);font-weight:400;font-size:10.5px;letter-spacing:.14em;text-shadow:none;border:0;border-radius:0;box-shadow:0 2px 4px rgba(0,0,0,.6);padding:4px 10px;transform:rotate(-1deg);clip-path:polygon(0 8%,3% 0,97% 6%,100% 0,99% 92%,96% 100%,4% 94%,1% 100%)}\n.lcd{font-family:var(--font-mono);font-weight:700;color:var(--lcdtext);text-shadow:0 0 6px rgba(21,173,255,.55);border-radius:0}\nselect,input[type=number],.sv-name,.bar .f input,.bar .f select{font-family:var(--font-sans)!important;font-size:14px!important;background:var(--ink);color:var(--bone);border:1px solid rgba(216,220,225,.35);border-radius:0}\n.th{border-radius:0;background:linear-gradient(#0e1319,#080b0e)}\n.th .nm{font-family:var(--font-stencil);font-weight:400;letter-spacing:.1em;font-size:12px}\n.th .nm small{font-family:var(--font-sans);font-size:12px}\n.th .ctl,.th .sl label{font-family:var(--font-mono);font-weight:700}\n.lane{border-radius:0}\n.screen .mod{font-family:var(--font-sans);font-size:13px}\n.screen .mod b{font-family:var(--font-head);font-weight:400;letter-spacing:.04em;font-size:15px}\n.badge{border-radius:0;color:var(--ember);background:var(--ink);border:1px solid rgba(21,173,255,.5)}\n.badge.edit{color:var(--bone);border-color:rgba(216,220,225,.5)}\n.modcard,.fmt,.sv-row,.sfx-lib,.fxu,.synth,.pr-wrap,.ext-wrap{border-radius:0}\n.modcard:hover{box-shadow:0 0 0 1px var(--ember),0 0 18px rgba(21,173,255,.25)}\n.chips span{border-radius:0;font-family:var(--font-mono);font-weight:700}\n.knob .cap i{background:var(--ember);box-shadow:0 0 6px var(--ember)}\n.cds>.head{position:relative}\n.cds>.head::after{content:\"\";position:absolute;left:0;right:0;bottom:-2px;height:5px;background:repeating-linear-gradient(135deg,#0082ec 0 10px,#0b0a09 10px 20px);opacity:.85;pointer-events:none}\n.screen.addlane .addbtn{font-family:var(--font-head);color:var(--ember)}\n.cds-count{font-family:var(--font-head);color:var(--ember)}\n@media (max-width:900px){\n.cds>.head{position:sticky;left:0;z-index:20;width:100vw;max-width:100vw;flex-wrap:wrap;gap:10px;padding:10px 14px 14px}\n.cds .titlewrap{gap:10px;min-width:0}\n.cds .icon{width:40px;height:40px}\n.cds h1{font-size:26px;white-space:normal;line-height:1}\n.cds .tag{letter-spacing:.14em;font-size:10px}\n.head .readout{margin-left:0;width:100%;flex-wrap:wrap}\n.head #engineLcd,.head .vu{display:none}\n.head .winbtns{margin-left:0;flex-wrap:wrap;gap:8px}\n.head .winbtns .btn{min-height:40px}\n}\n\n:host{--raven:url(https://castledangermusic.com/wp-content/uploads/2026/12/cd-raven-emblem.webp);--crimson:#0064b7;--silver-hi:#f2f2f0;--silver:#b9b9b6;--silver-lo:#6d6d6a;--font-goth:\"New Rocker\",\"Pirata One\",serif;--tex-rust:none;--tex-grime:none;--tex-crack:none}\n.cds{background:linear-gradient(165deg,rgba(7,11,15,.55),rgba(3,5,6,.78) 50%,rgba(7,10,14,.62)),var(--tex-rust) center/520px repeat,#0c1016;background-blend-mode:normal}\n.cds::before{opacity:.5;background:var(--tex-grime) center/cover no-repeat;mix-blend-mode:multiply}\n.cds::after{content:\"\";position:absolute;inset:0;pointer-events:none;z-index:2;opacity:.07;background:var(--tex-crack) center/700px repeat;mix-blend-mode:screen}\n.cds>.head{padding:10px 24px 18px;background:linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,.2))}\n.cds>.head::after{bottom:-2px;height:12px;opacity:1;background:linear-gradient(var(--crimson),var(--crimson)) bottom/100% 2px no-repeat,repeating-linear-gradient(90deg,#050302 0 22px,transparent 22px 36px) bottom 2px left 0/100% 10px no-repeat}\n.cds .icon{display:none}\n.cds .titlewrap::before{content:\"\";flex:none;width:92px;height:100px;margin:-10px 0 -14px;background:var(--raven) center/contain no-repeat;filter:drop-shadow(0 4px 8px rgba(0,0,0,.8))}\n.cds h1{font-family:var(--font-goth);font-size:42px;letter-spacing:.01em;text-transform:none;line-height:.95;background:linear-gradient(180deg,var(--silver-hi) 0%,#d7d7d4 42%,var(--silver-lo) 52%,#cfcfcc 70%,#8b8b88 100%);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none;filter:drop-shadow(1px 0 0 var(--crimson)) drop-shadow(-1px 0 0 var(--crimson)) drop-shadow(0 1px 0 var(--crimson)) drop-shadow(0 -1px 0 var(--crimson)) drop-shadow(0 4px 6px #000)}\n.cds .tag{color:var(--silver);margin-top:6px}\nh2,.ed-head h2,.sv-h{font-family:var(--font-goth);text-transform:none;letter-spacing:.01em;font-size:34px;color:var(--silver-hi);text-shadow:2px 2px 0 var(--crimson),0 4px 8px #000}\n.plate{background:linear-gradient(180deg,var(--silver-hi),var(--silver) 45%,var(--silver-lo) 55%,#a9a9a6);color:#0d0e10;font-family:var(--font-stencil);text-shadow:0 1px 0 rgba(255,255,255,.4);box-shadow:inset 0 0 0 1px rgba(0,0,0,.55),0 2px 4px rgba(0,0,0,.7);clip-path:none;transform:none;border-left:4px solid var(--crimson);padding:4px 10px 4px 9px}\n.screen,.cds .coach{background:linear-gradient(rgba(4,6,8,.62),rgba(4,6,8,.78)),var(--tex-rust) center/420px;background-blend-mode:normal}\n.coach section{background:rgba(8,6,5,.72);border:1px solid rgba(0,100,183,.45);box-shadow:inset 0 0 18px rgba(0,0,0,.6)}\n.coach h3{font-family:var(--font-goth);text-transform:none;letter-spacing:.02em;font-size:20px;color:var(--silver-hi);text-shadow:1px 1px 0 var(--crimson)}\n.coach .scale span.t{background:var(--crimson)}\n.lane{background:#050608;box-shadow:inset 0 0 22px rgba(0,0,0,.85)}\n.th{background:linear-gradient(rgba(6,8,11,.72),rgba(3,5,6,.86)),var(--tex-rust) center/300px;background-blend-mode:normal;border-color:#000}\n.btn{background:linear-gradient(rgba(5,6,8,.74),rgba(5,3,2,.84)),var(--tex-rust) center/260px;background-blend-mode:normal;border-color:rgba(185,185,182,.55)}\n.btn.primary{background:linear-gradient(#038eff,#0071ce 60%,#004a86);background-blend-mode:normal}\n.btn.on{background:rgba(0,128,232,.35);background-blend-mode:normal}\n.lcd{background:repeating-linear-gradient(0deg,rgba(255,255,255,.03) 0 1px,transparent 1px 3px),radial-gradient(ellipse at 50% 40%,#0a0e14,#050202);border:2px solid #000;box-shadow:inset 0 0 18px rgba(0,0,0,.95),0 0 0 1px rgba(0,100,183,.5)}\n.picker,.editor,.sv-panel,#exOv>.panel,#askOv>.panel{border:1px solid rgba(0,100,183,.6)}\n.modcard,.fmt{background:linear-gradient(rgba(216,220,225,.9),rgba(188,194,204,.92)),var(--tex-grime) center/cover,#d8dce1;background-blend-mode:normal;border:1px solid #0e1216;color:#0e1216;transform:rotate(-.4deg);box-shadow:0 6px 14px rgba(0,0,0,.6)}\n.modcard:nth-child(2n),.fmt:nth-child(2n){transform:rotate(.5deg)}\n.modcard h4,.fmt h4{color:#0e1216;text-shadow:none}\n.modcard p,.fmt p{color:#28303a}\n.modcard .tl2{color:var(--crimson)}\n.modcard .chips span{background:transparent;border:1px solid #0e1216;color:#0e1216}\n.modcard .cpu{color:#4c596b}\n@media (hover:hover){.modcard:hover,.fmt:hover{transform:rotate(0) translateY(-2px);box-shadow:4px 4px 0 var(--blood),0 10px 18px rgba(0,0,0,.6)}}\n.fmt.sel{box-shadow:0 0 0 3px var(--blood),0 6px 14px rgba(0,0,0,.6)}\n/* 1.8.2b: less visible tiling (two offset rust layers, fixed to the window) + moss at the edges like the site */\n:host{--rust-field:var(--tex-rust) 0 0/640px fixed,var(--tex-rust) 211px 97px/1013px fixed}\n.cds{background:linear-gradient(165deg,rgba(7,11,15,.55),rgba(3,5,6,.78) 50%,rgba(7,10,14,.62)),var(--rust-field),#0c1016;background-blend-mode:normal,overlay,normal}\n.cds::after{background:var(--tex-crack) center/cover no-repeat}\n.screen,.cds .coach{background:linear-gradient(rgba(4,6,8,.62),rgba(4,6,8,.78)),var(--rust-field);background-blend-mode:normal,overlay,normal}\n.th{background:linear-gradient(rgba(6,8,11,.72),rgba(3,5,6,.86)),var(--rust-field);background-blend-mode:normal,overlay,normal}\n.btn{background:linear-gradient(rgba(5,6,8,.74),rgba(5,3,2,.84)),var(--rust-field);background-blend-mode:normal,overlay,normal}\n.btn.primary{background:linear-gradient(#038eff,#0071ce 60%,#004a86)}\n.btn.on{background:rgba(0,128,232,.35)}\n:host::before{content:\"\";position:fixed;inset:0;z-index:2147483000;pointer-events:none;opacity:.75;background:none 0 0/100% 100% no-repeat,radial-gradient(130% 110% at 50% 45%,transparent 60%,rgba(3,4,5,.45) 100%);-webkit-mask:radial-gradient(circle at 0 0,#000 0,transparent 26vmax),radial-gradient(circle at 100% 0,#000 0,transparent 26vmax),radial-gradient(circle at 0 100%,#000 0,transparent 26vmax),radial-gradient(circle at 100% 100%,#000 0,transparent 26vmax);mask:radial-gradient(circle at 0 0,#000 0,transparent 26vmax),radial-gradient(circle at 100% 0,#000 0,transparent 26vmax),radial-gradient(circle at 0 100%,#000 0,transparent 26vmax),radial-gradient(circle at 100% 100%,#000 0,transparent 26vmax)}\n/* 1.8.3 undo/redo buttons: compact glyphs in the header */\n.winbtns .btn.hist{padding:5px 8px;min-width:36px;justify-content:center;color:var(--silver-hi)}\n.winbtns .btn.hist svg{display:block;filter:drop-shadow(0 1px 0 #000)}\n.winbtns .btn.hist+.btn.hist{margin-left:-4px}\n.winbtns .btn.hist:disabled{opacity:.42}\n";
/* 1.8.7 titles: site app-bar title style, rusted plates (option A, Emil 2026-12-05) */
var TNZ="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.55' numOctaves='2' seed='3'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 9 0 0 0 -5.6'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\"),linear-gradient(#d8dce1,#d8dce1) !important";
var TFILL="background:"+TNZ+";-webkit-background-clip:text !important;background-clip:text !important;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;";
var TPLATE="background:linear-gradient(rgba(14,20,28,.45),rgba(5,7,10,.78)),none center/360px;color:#d8dce1;text-shadow:0 1px 0 #000;border:1px solid #000;border-left:4px solid #0080e8;box-shadow:inset 0 0 0 1px rgba(216,220,225,.14),0 3px 0 #000;";
CSS+="\n/* 1.8.7 titles */\n.cds h1{font-family:Anton,Impact,sans-serif;text-transform:uppercase;font-size:44px;letter-spacing:.01em;line-height:.95;"+TFILL+"filter:drop-shadow(3px 2px 0 rgba(0,128,232,.85)) drop-shadow(0 2px 0 rgba(0,0,0,.6))}\nh2,.ed-head h2,.sv-h{font-family:Anton,Impact,sans-serif;text-transform:uppercase;letter-spacing:.01em;"+TFILL+"filter:drop-shadow(2px 2px 0 rgba(0,128,232,.8))}\n.coach h3{font-family:Anton,Impact,sans-serif;text-transform:uppercase;color:#d8dce1;-webkit-text-fill-color:#d8dce1;background:none;text-shadow:2px 2px 0 rgba(0,128,232,.7)}\n.plate{"+TPLATE+"font-family:\"Black Ops One\",Anton,sans-serif}\n.cds .tag{white-space:nowrap}\n";
/* 1.8.8 gothic look (Emil 2026-12-05, from his Castle Danger Gothic Studio Interface image): carved stone title, castle + raven + hooded Coach art, riveted iron panels, parchment plates, LED dot lane screens (ledDots). */
CSS+="\n/* 1.8.8 gothic */\n"+":host{--g-noise:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' seed='7'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.6 -.55'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\");--g-castle:url(https://castledangermusic.com/wp-content/uploads/2026/12/cd-gothic-castle.webp);--g-raven:url(https://castledangermusic.com/wp-content/uploads/2026/12/cd-gothic-raven.webp);--g-coach:url(https://castledangermusic.com/wp-content/uploads/2026/12/cd-gothic-coach.webp);--g-rivets:radial-gradient(circle at 7px 7px,#516279 0 2.2px,#0000 3px),radial-gradient(circle at calc(100% - 7px) 7px,#516279 0 2.2px,#0000 3px),radial-gradient(circle at 7px calc(100% - 7px),#516279 0 2.2px,#0000 3px),radial-gradient(circle at calc(100% - 7px) calc(100% - 7px),#516279 0 2.2px,#0000 3px);--g-parch:linear-gradient(rgba(212,216,222,.42),rgba(212,216,222,.42)),var(--g-noise),radial-gradient(120% 140% at 30% 20%,#d1d5dc,#99a2b0 70%,#5d718c);--g-red:var(--g-noise),linear-gradient(#0086f4,#0060af 60%,#003c6e)}\n/* 1.8.11: header back on the 1.8.7 raven emblem and worn title (Emil, Dec 9); gothic header rules removed. */\n.panel{background:var(--g-rivets),var(--g-noise),linear-gradient(#11151a,#0a0d10);background-color:#0a0d10;border:2px solid #050302;border-radius:4px;outline:0;box-shadow:inset 0 0 0 1px rgba(158,167,181,.16),inset 0 0 22px rgba(0,0,0,.85),0 3px 0 #000}\n.plate{background:var(--g-parch);color:#06090d;text-shadow:none;border:2px solid #111d2a;border-left:2px solid #111d2a;box-shadow:inset 0 0 10px rgba(0,58,90,.6),0 2px 0 #000;font-family:\"IM Fell English SC\",Georgia,serif;font-size:16px;letter-spacing:.02em;text-transform:none;-webkit-text-fill-color:#06090d;clip-path:none}\n.screen>.plate::before{content:\"\";display:inline-block;vertical-align:-1px;width:10px;height:10px;margin-right:6px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#8ad6ff,#14adff 50%,#005989);box-shadow:0 0 8px #14adff}\n.arr-top .plate,.coach>.plate,.rack-top .plate{font-size:21px;padding:5px 14px}\n.btn{font-family:\"IM Fell English SC\",Georgia,serif;font-size:14px;letter-spacing:.04em;text-transform:none;color:#d8dce1;background:var(--g-noise),linear-gradient(#252d37,#0c1016);border:2px solid #050302;border-radius:4px;box-shadow:inset 0 0 0 1px rgba(158,167,181,.22),inset 0 1px 0 rgba(255,255,255,.08),0 2px 0 #000;clip-path:none}\n.btn.primary,.btn.on{background:var(--g-red);border-color:#000;color:#e8eaee;box-shadow:inset 0 0 0 1px rgba(150,218,255,.35),0 0 12px rgba(0,136,246,.45),0 2px 0 #000}\n@media (hover:hover){.btn:not(:disabled):hover{background:var(--g-red);border-color:#000;color:#fff}}\n.badge{font-family:Oswald,sans-serif;color:#1f9aff;border:1px solid #1d3047;background:rgba(0,54,99,.4)}\n.badge.edit{color:#47bfff;border-color:#0073b1;background:rgba(0,64,99,.35)}\n.screen .scr{background:#050302;border:2px solid #000;box-shadow:inset 0 0 0 1px #242c36}\n.mod b{font-family:Oswald,sans-serif;font-weight:500;font-size:17px;color:#d8dce1}\n.coach{position:relative}\n.coach::after{content:\"\";position:absolute;top:6px;right:6px;width:140px;height:265px;background:var(--g-coach) center/cover no-repeat;-webkit-mask:linear-gradient(90deg,#0000,#000 32%);mask:linear-gradient(90deg,#0000,#000 32%);pointer-events:none}\n.coach section:first-of-type{padding-right:128px;min-height:220px}\n.coach h3{font-family:\"Pirata One\",serif;font-size:28px;text-transform:none;letter-spacing:.01em;color:#008cfe;-webkit-text-fill-color:#008cfe;text-shadow:0 0 6px rgba(0,136,246,.4);background:none}\n.coach p,.coach li{font-family:\"IM Fell English\",Georgia,serif;font-size:17px;line-height:1.3;color:#d7dbe1}\nh2,.ed-head h2,.sv-h{font-family:\"Pirata One\",serif;text-transform:none;font-weight:400;background:var(--g-noise),linear-gradient(#e8eaed,#939dac 60%,#c5cbd3) !important;-webkit-background-clip:text !important;background-clip:text !important;filter:drop-shadow(0 2px 0 #06070a) drop-shadow(2px 3px 0 rgba(0,123,223,.6))}\n.f input,.f select{background-color:#060709;border:1px solid #2f3947;box-shadow:inset 0 2px 6px #000;color:#d8dce1}\n.hint{font-family:\"IM Fell English\",Georgia,serif;font-size:15px;color:#bdc3cc}\n.coach::after{top:48px;width:130px;height:246px}\n.coach section:first-of-type{padding-right:118px}\n@media (max-width:1180px){.cds .tag{display:none}.cds #vu{display:none}.cds #engineLcd{display:none}.cds h1{font-size:38px}.coach::after{display:none}.coach section:first-of-type{padding-right:0;min-height:0}}\n@media (max-width:1500px){.cds #vu{display:none}.cds #engineLcd{display:none}}\n/* 1.8.9: Coach sections keep their height (they overlapped when the Coach was short). */\n.coach>section{flex:none}";
/* 2.1.1: neon look, matching the Castle Danger Neon site theme. Older blocks above are recolored with the theme's own rules (inc/recolor.php). */
CSS+="\n/* 2.1.1 neon: the site's Dec 2026 look (Castle Danger Neon): night black, torn steel, electric blue, moonlight-white main buttons. */\n:host{--n:/wp-content/themes/castle-danger-neon/img;--neon:#12a5ff;--neon-hi:#5fd0ff;--steel:#b9bcc4;--night:#020408;--edge:rgba(34,135,216,.6);--tile:rgba(140,150,165,.42);--bone:#e6e9ef;--dim:#a4aebb;--blood:#0c98ff;--crimson:#1a8fe6;--ember:#19b4ff;--lcdtext:#5fd0ff;--bebas:\"CDN Bebas\",\"Bebas Neue\",Impact,sans-serif;--text:\"CDN Text\",\"Barlow Condensed\",\"Arial Narrow\",sans-serif;--font-head:var(--bebas);--font-stencil:var(--bebas);--font-goth:var(--bebas);--font-sans:var(--text);--font-mono:var(--text);--panel:url(/wp-content/plugins/castle-danger-studio/assets/neon/panel.webp);--nightimg:url(/wp-content/plugins/castle-danger-studio/assets/neon/night.webp);--g-steel:url(/wp-content/plugins/castle-danger-studio/assets/neon/steel.webp);--g-blue:url(/wp-content/plugins/castle-danger-studio/assets/neon/blue.webp);--frame:url(/wp-content/themes/castle-danger-neon/img/frame.webp);font-family:var(--text);background:var(--night)}\n:host::before,.cds::before,.cds::after{display:none}\n.cds{border:0;box-shadow:none;background:radial-gradient(60% 46% at 88% 0,rgba(0,98,214,.26),transparent 70%),radial-gradient(50% 50% at 0 100%,rgba(0,80,190,.2),transparent 70%),var(--nightimg) 0 0/800px,var(--night);}\n/* header */\n.cds>.head{padding:10px 24px 12px;background:linear-gradient(var(--night),rgba(2,4,8,.2));border-bottom:0;box-shadow:none}\n.cds>.head::after{left:0;right:0;bottom:0;height:2px;opacity:1;background:linear-gradient(90deg,#1473c4,#2aa6ff 30%,#2aa6ff 70%,#1473c4);box-shadow:0 0 9px rgba(0,140,255,.7)}\n.cds .titlewrap::before{width:84px;height:92px;margin:-8px 0 -8px;filter:none;background:url(/wp-content/plugins/castle-danger-studio/assets/neon/raven.webp) center/contain no-repeat,radial-gradient(closest-side,rgba(0,132,255,.42),transparent)}\n.cds h1{font-family:var(--bebas);font-size:58px;line-height:.9;letter-spacing:.006em;padding-top:.06em;white-space:nowrap;filter:none;background:var(--g-steel) 0 0/300px !important;!important;-webkit-background-clip:text !important;background-clip:text !important}\n.cds h1 span{color:transparent;-webkit-text-fill-color:transparent;background:var(--g-blue) 60px 90px/300px;-webkit-background-clip:text;background-clip:text;-webkit-text-stroke:.018em #0c8ff2}\n.cds .tag{font-family:var(--bebas);font-weight:400;font-size:15px;letter-spacing:.12em;color:#a4aebb;margin-top:2px}\n/* titles: painted steel, blue line under the big section heads */\nh2,.ed-head h2,.sv-h{font-family:var(--bebas);text-transform:uppercase;letter-spacing:.005em;font-size:44px;line-height:1;padding-top:.05em;filter:none;background:var(--g-steel) 0 0/300px !important;!important;-webkit-background-clip:text !important;background-clip:text !important}\n#pkTitle,#exOv h2{font-size:48px !important}\n.plate,.arr-top .plate,.coach>.plate,.rack-top .plate{font-family:var(--bebas);font-size:20px;line-height:1;letter-spacing:.03em;text-transform:uppercase;color:#eceff4;-webkit-text-fill-color:#eceff4;text-shadow:none;background:none;border:0;border-radius:0;box-shadow:none;padding:2px 0;transform:none}\n.arr-top .plate,.coach>.plate,.rack-top .plate{font-size:34px;color:#c3c7ce;-webkit-text-fill-color:#c3c7ce;white-space:nowrap}\n.coach>.plate{display:flex;align-items:center;gap:14px}\n.coach>.plate::after{content:\"\";flex:1;height:2px;background:linear-gradient(90deg,#2aa6ff,#1a8fe6 60%,transparent)}\n.picker>.plate,.ed-head>.plate,#exOv .plate,#askOv .plate,#laneOv .plate{color:#2fb4ff;-webkit-text-fill-color:#2fb4ff;letter-spacing:.1em}\n.screen>.plate{padding-right:18px}\n.screen>.plate::before{width:9px;height:9px;margin-right:8px;background:radial-gradient(circle at 35% 35%,#dff4ff,#19b4ff 50%,#0050a8);box-shadow:0 0 8px #0a8cff}\n.screen .plate .lane-x{color:#8d98a6}.screen .plate .lane-x:hover{color:#fff}\n/* buttons: steel outline; blue glow when on; moonlight white for main actions */\n.btn{font-family:var(--bebas);font-size:17px;line-height:1;letter-spacing:.03em;text-transform:uppercase;color:#e6e9ef;background:rgba(14,18,25,.82);border:1.5px solid rgba(174,179,188,.62);border-radius:7px;box-shadow:none;transition:border-color .15s,box-shadow .15s,background .15s}\n.cds>.bar .btn{padding:7px 11px}\n.btn.small,.btn.sm{font-size:14px;padding:4px 8px;border-radius:6px}\n.screen .btn{font-size:15px;padding:5px 9px;border-radius:6px}\n.btn.on{color:#5fd0ff;background:rgba(0,60,130,.3);border-color:#5fd0ff;box-shadow:0 0 4px #1fa8ff,0 0 12px rgba(0,132,255,.55),inset 0 0 10px rgba(0,132,255,.35)}\n.btn.primary{color:#07101c;background:linear-gradient(#eef4fb,#a9b7c8);border-color:#fff;box-shadow:0 0 4px #fff,0 0 14px rgba(190,220,255,.45);clip-path:none}\n@media (hover:hover){.btn:not(:disabled):hover{color:#fff;background:rgba(0,90,190,.35);border-color:#8adcff;box-shadow:0 0 14px rgba(0,132,255,.7)}.btn.primary:not(:disabled):hover{color:#07101c;background:linear-gradient(#fff,#eef4fb);border-color:#fff;box-shadow:0 0 5px #fff,0 0 24px rgba(190,220,255,.8)}}\n.btn:active:not(:disabled){transform:translateY(1px)}\n.btn:focus-visible,select:focus-visible,input:focus-visible,.modcard:focus-visible,.fmt:focus-visible{outline:2px solid #9be3ff;outline-offset:2px}\n.btn.rec.on{color:#fff;background:#c8202a;border-color:#ff8a8a;box-shadow:0 0 14px rgba(255,50,50,.6)}\n.led{background:#1a2532}\n.btn.on .led,.led.on,.led.amber.on{background:#3fc0ff;box-shadow:0 0 6px #0a9cff,0 0 12px rgba(0,132,255,.7)}\n.led.green.on{background:#6dff8a;box-shadow:0 0 6px #6dff8a}\n.btn.rec.on .led{background:#fff;box-shadow:0 0 6px #fff}\n.mbtn{font-size:14px !important;padding:0 !important;border-radius:5px !important}\n.mbtn.on{color:#fff;background:#0080e8;border-color:#5fd0ff}\n.mbtn.solo.on{color:#07101c;background:#ffc23a;border-color:#ffe3a0;box-shadow:0 0 10px rgba(255,190,60,.5)}\n.th .mbtn::after{background:#0a1018}.th .mbtn.on::after{background:#dff4ff;box-shadow:0 0 7px #5fd0ff}.th .mbtn.solo.on::after{background:#fff;box-shadow:0 0 6px #fff}\n/* fields */\nlabel.f{font-family:var(--bebas);font-weight:400;font-size:14px;letter-spacing:.09em;color:#8e9aa9}\nselect,input[type=number],.sv-name,.f input,.f select,.bar .f input,.bar .f select{font-family:var(--text) !important;font-size:16px !important;font-weight:500;color:#e6e9ef;background-color:#070b11;border:1px solid rgba(140,150,165,.55);border-radius:7px;box-shadow:none}\n#pName{background:#070b11 !important;border:1px solid rgba(140,150,165,.55) !important;border-radius:7px !important}\nselect:hover,.f input:hover{border-color:#5fd0ff}\ninput[type=range]{accent-color:#19a7ff}\n.cds>.bar{background:rgba(2,6,12,.55);border-bottom:1px solid rgba(40,130,220,.3);box-shadow:none}\n.bar .sep{background:#1c5e94;box-shadow:none;margin-block:6px !important}\n.lcd{font-family:var(--bebas);font-weight:400;letter-spacing:.06em;color:#5fd0ff;text-shadow:0 0 10px rgba(0,150,255,.85);background:repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px 3px),radial-gradient(ellipse at 50% 40%,#061a30,#02060c);border:1px solid var(--edge);border-radius:7px;box-shadow:inset 0 0 14px rgba(0,70,170,.4)}\n.pos{font-size:24px;line-height:1;padding:5px 12px}\n/* lanes: tiles like Featured tools */\n.cds>.screens{gap:12px;padding:14px 18px;border-bottom:1px solid rgba(40,130,220,.3);box-shadow:none}\n.cds .screens>.screen,.cds .screens>.screen:last-child{padding:12px 12px 11px;border:1.5px solid #4a525e;border-radius:10px;background:var(--panel) center/520px,#070b11;box-shadow:inset 0 0 16px rgba(0,60,140,.22);transition:border-color .2s,box-shadow .2s}\n@media (hover:hover){.cds .screens>.screen:not(.locked):hover{border-color:#5fd0ff;box-shadow:0 0 3px #1fa8ff,0 0 14px rgba(0,132,255,.6),inset 0 0 22px rgba(0,110,255,.4)}}\n.cds .screens>.screen.melody.empty{border-color:#5fd0ff;box-shadow:0 0 14px rgba(0,132,255,.6),inset 0 0 22px rgba(0,110,255,.4)}\n.screen .scr{background:#02060c;border:1px solid rgba(34,135,216,.5);border-radius:7px;box-shadow:inset 0 0 18px rgba(0,60,150,.35)}\n.screen .scr .msg{font-family:var(--bebas);letter-spacing:.08em}\n.mod b,.screen .mod b{font-family:var(--bebas);font-weight:400;font-size:21px;letter-spacing:.02em;color:#e6e9ef}\n.badge{font-family:var(--bebas);font-weight:400;font-size:13px;line-height:1;letter-spacing:.08em;padding:3px 6px;border-radius:5px;color:#8fa0b3;background:rgba(10,16,24,.8);border:1px solid rgba(140,150,165,.5)}\n.badge.edit{color:#5fd0ff;background:rgba(0,60,130,.3);border-color:#1a8fe6}\n.screen.addlane .addbtn{border:1.5px dashed rgba(95,208,255,.5);color:#19b4ff;font-family:var(--bebas);text-shadow:0 0 12px rgba(0,140,255,.8)}\n.screen.addlane .addbtn small{font-family:var(--bebas);font-weight:400;font-size:17px;letter-spacing:.06em;color:#dfe2e8;text-shadow:none}\n.screens>.screen>.plate{font-size:18px;letter-spacing:.015em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.screen .mod{gap:6px;min-width:0}.screen .mod b{font-size:19px;letter-spacing:.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.screen .badge{flex:none}\n/* arrangement */\n.cds .main>.panel.arr{padding:14px 20px}\n.arr-top{gap:18px;margin-bottom:12px}\n.hint,.picker .sub,.modcard p,.fmt p,.synth .face p{font-family:var(--text);font-size:15px;line-height:1.35;color:#b3bdca}\n.th{background:#0a0f16;border:1px solid rgba(140,150,165,.28);border-right:0;border-radius:7px 0 0 7px}\n.th .nm{font-family:var(--bebas);font-size:19px;letter-spacing:.03em;color:#eceff4}\n.th .nm small{font-family:var(--text);font-size:14px;color:#97a3b2}\n.th .ctl,.th .sl label{font-family:var(--bebas);font-weight:400;font-size:13px;letter-spacing:.06em;color:#8e9aa9}\n.th.mini{font-family:var(--bebas);font-weight:400;font-size:15px;letter-spacing:.09em;color:#8e9aa9}\n.lane{background:#04080e;border:1px solid rgba(140,150,165,.28);border-radius:0 7px 7px 0;box-shadow:inset 0 0 20px rgba(0,50,130,.22)}\n.lane::after{background:#fff;box-shadow:0 0 5px #fff,0 0 14px #1fa8ff}\n.arr-hl.sel{background:rgba(25,167,255,.16);border-color:#5fd0ff}\n.rack{border-top:1px solid rgba(40,130,220,.35);box-shadow:none}\n.fxu,.synth{background:var(--panel) center/640px,#070b11;border:1px solid var(--tile);border-radius:9px;box-shadow:none}\n.fxu.solo{border-color:#ffc23a}\n.fxh b{font-family:var(--bebas);font-size:20px;letter-spacing:.03em;color:#eceff4}\n.fxpow.on{color:#fff;text-shadow:none}\n.fxd{font-size:13px;color:#97a3b2}\n.fxadd{border:1.5px dashed rgba(95,208,255,.4);border-radius:9px}\n.klabel{font-family:var(--bebas);font-weight:400;font-size:13px;letter-spacing:.06em}.kval{font-size:14px;padding:1px 5px;border-radius:5px}\n.knob .cap{background:radial-gradient(circle at 38% 32%,#7d8896,#2a323d 58%,#0c1118)}\n.knob .cap i{background:#5fd0ff;box-shadow:0 0 6px #0a9cff}\n/* the Coach */\n.cds .main>.panel.coach{background:linear-gradient(rgba(2,6,12,.72),rgba(2,6,12,.72)),var(--panel) 0 0/640px;border-left:1px solid rgba(40,130,220,.35);box-shadow:none;padding:14px 18px}\n.coach::after{background:url(/wp-content/plugins/castle-danger-studio/assets/neon/coach.webp) center/cover no-repeat;top:60px}\n.coach section{background:rgba(5,9,15,.7);border:1px solid var(--tile);border-radius:9px;box-shadow:none;padding:12px 14px}\n.coach h3{font-family:var(--text);font-weight:700;font-size:22px;line-height:1.1;letter-spacing:.01em;text-transform:none;color:#2fb4ff;-webkit-text-fill-color:#2fb4ff;text-shadow:none}\n.coach p,.coach li{font-family:var(--text);font-size:16px;line-height:1.4;color:#d3d8e0}\n.coach li b,.coach p b{color:#fff}\n.coach .scale span{font-family:var(--text);font-weight:700;text-transform:none;font-size:16px;border-radius:5px;background:#0a0f16;border:1px solid var(--tile)}\n.coach .scale span.t{background:#0080e8;border-color:#5fd0ff;color:#fff}\n/* windows: grunge steel with the site's torn frame */\n.overlay{background:rgba(1,3,7,.8)}\n.overlay>.panel,#exOv>.panel,#askOv>.panel,.overlay>.picker,.overlay>.editor,.overlay>.sv-panel{clip-path:inset(4px);background:radial-gradient(50% 60% at 100% 0,rgba(0,110,255,.22),transparent),radial-gradient(46% 60% at 0 100%,rgba(0,110,255,.2),transparent),var(--panel) center/640px,#05080e;border:24px solid transparent;border-image:var(--frame) 48/24px stretch;border-radius:0;box-shadow:0 24px 80px #000;background-origin:border-box;background-clip:border-box;padding:10px 14px !important}\n.modcard,.fmt,.modcard:nth-child(2n),.fmt:nth-child(2n){transform:none;color:#d3d8e0;background:var(--panel) center/520px,#070b11;border:1.5px solid #4a525e;border-radius:10px;box-shadow:inset 0 0 16px rgba(0,60,140,.22);transition:border-color .2s,box-shadow .2s}\n@media (hover:hover){.modcard:not(.dis):hover,.fmt:hover{transform:none;border-color:#5fd0ff;box-shadow:0 0 3px #1fa8ff,0 0 14px rgba(0,132,255,.6),inset 0 0 22px rgba(0,110,255,.4)}}\n.fmt.sel{border-color:#5fd0ff;box-shadow:0 0 5px #1fa8ff,0 0 18px rgba(0,132,255,.75),inset 0 0 22px rgba(0,110,255,.4)}\n.modcard h4,.fmt h4{font-family:var(--bebas);font-size:30px;line-height:1;letter-spacing:.02em;color:#eceff4}\n.modcard .tl2,.synth .face .t{font-family:var(--bebas);font-weight:400;font-size:16px;letter-spacing:.06em;color:#2fb4ff}\n.modcard .chips span,.chips span{font-family:var(--text);font-weight:500;font-size:13px;border-radius:6px;color:#c3cad4;background:rgba(10,14,20,.8);border:1px solid var(--tile)}\n.modcard .cpu,.cpu{font-family:var(--bebas);font-weight:400;font-size:13px;letter-spacing:.08em;color:#97a3b2}\n.pk-h,.sfx-lib h4{font-family:var(--bebas);font-weight:400;font-size:24px;color:#dfe2e8;letter-spacing:.03em;border-color:#1a8fe6}\n.sfx-lib h4{font-size:18px;color:#2fb4ff}\n.pk-h small{font-family:var(--text);font-weight:500;font-size:14px;letter-spacing:.02em;color:#97a3b2}\n.synth .face h3,.pl-nm{font-family:var(--bebas);font-size:32px;line-height:1;color:#eceff4;letter-spacing:.02em}\n.sv-row{background:rgba(7,11,17,.8);border:1px solid var(--tile);border-radius:8px}.sv-row.cur{border-color:#5fd0ff}\n.sfx-lib,.pr-wrap,.ext-wrap{background:#04080e;border:1px solid var(--tile);border-radius:8px}\n.sfx-item .nm{font-size:15px}.sfx-item small{font-size:13px}\n.sfx-item.sel{border-color:#5fd0ff;background:#071a30}\n.ekb-keys{border:1px solid var(--tile);border-radius:7px}\n.ekb-keys .wk{background:linear-gradient(#e3e8ef,#b4bdc9);border-right-color:#1a222d}\n.ekb-keys .wk b{font:500 12px var(--text);color:#26303d}\n.kbd{font-family:var(--text);font-size:13px;background:#0a0f16;border:1px solid var(--tile);border-radius:5px}\n.prog{height:12px;border:1px solid var(--edge);border-radius:7px;background:#02060c}\n.toast{font-family:var(--text);font-weight:500;letter-spacing:.01em;font-size:16px;color:#eaf6ff;border-color:#5fd0ff;box-shadow:0 0 16px rgba(0,132,255,.55)}\n.cds-count{font-family:var(--bebas);color:#5fd0ff}\n.cds *,.overlay *{scrollbar-color:#2a6ea8 #04080e}\n.synth .knobs{flex:1 1 0;min-width:0;gap:8px 2px}.synth .knob-wrap{width:56px}.synth{gap:14px;padding:12px 14px}.synth .face{width:186px;padding-right:12px;border-color:rgba(40,130,220,.35)}.ekb{border-top-color:rgba(40,130,220,.35)}\n.overlay>.editor{overflow-y:auto;gap:9px}.editor>*{flex-shrink:0}.editor>.pr-wrap,.editor>.ext-wrap,.editor>.sfx-layout{flex-shrink:1;min-height:200px}\n.cds .screens>.screen{min-width:0}\n/* home note: gold, so it stands apart from the blue scale notes */\n.ekb-keys .tn::after{background:#f0a800;box-shadow:0 0 8px #ffc23a}\n@media (max-width:1180px){.screens>.screen>.plate::before{display:none}.screens>.screen>.plate{font-size:17px;letter-spacing:0;padding-right:10px}.screen .mod b{font-size:17px}.screen .badge{font-size:11px;padding:3px 4px;letter-spacing:.04em}.screen .btn{padding:5px 7px;font-size:14px}.cds h1{font-size:44px}.cds .titlewrap::before{width:66px;height:72px}.cds>.screens{gap:8px;padding:12px 10px}.cds .screens>.screen{padding:10px 8px}.cds>.screens{gap:6px}}\n.screen .mod>span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.screen.addlane .mod>span:first-child{white-space:normal}.screen .mod b{display:inline}\n@media (max-width:1180px){.cds>.screens{grid-template-columns:none !important;grid-auto-flow:column;grid-auto-columns:minmax(104px,1fr)}}\n.bar .f input,.bar .f select{height:32px;padding:0 8px !important;line-height:1.25}\n@media (min-width:1181px) and (max-width:1560px){.screen .mod b{font-size:17px;letter-spacing:0}.screen .badge{font-size:11.5px;padding:3px 5px;letter-spacing:.05em}.screen .mod{gap:4px}}\n\n/* 2.1.1: nothing for Safari to blend or filter while it scrolls. The tinted textures are baked images (neon/bake.py). */\n.cds,.cds *,.cds *::before,.cds *::after,.overlay,.overlay *{background-blend-mode:normal !important;mix-blend-mode:normal !important;backdrop-filter:none !important;-webkit-backdrop-filter:none !important}\n.cds svg,.cds svg *{filter:none !important}\n/* dropdowns draw themselves: Safari's own style turned them white with pale text */\n.cds select,.overlay select{-webkit-appearance:none;appearance:none;color:#e6e9ef !important;background:url(\"data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 12 8%27%3E%3Cpath d=%27M1 1.5l5 5 5-5%27 fill=%27none%27 stroke=%27%23cfd6e0%27 stroke-width=%272%27/%3E%3C/svg%3E\") right 9px center/11px no-repeat,#070b11 !important;padding-right:27px !important}.bar .f select{padding:0 27px 0 8px !important}\n.cds select option,.overlay select option{color:#e6e9ef;background:#070b11}\ninput[type=number]{-webkit-appearance:none;appearance:textfield}input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}\n/* upright iPad: one column, the Coach under the arrangement */\n@media (max-width:999px){\n.cds{min-width:700px;height:auto;min-height:100%}\n.cds>.head{position:relative;width:auto;max-width:none;flex-wrap:nowrap;gap:10px;padding:10px 16px 12px}\n.cds h1{font-size:34px;white-space:nowrap}.cds .titlewrap{gap:8px}.cds .titlewrap::before{width:48px;height:52px;margin:-4px 0}\n.head .winbtns{flex-wrap:nowrap;gap:6px;margin-left:auto}.head .winbtns .btn,.head #bApps{min-height:40px;font-size:15px;padding:6px 9px;white-space:nowrap}\n.cds>.bar{padding-inline:16px}.bar .sep{display:none}\n.cds>.screens{grid-auto-flow:row;grid-auto-columns:auto;grid-template-columns:repeat(5,minmax(0,1fr)) !important}\n.cds>.bar{column-gap:8px}#pMode{width:128px !important}.cds #pName{width:100px !important}\n.cds>.main{display:block;flex:none}.cds .main>.panel.arr,.cds .main>.panel.coach{overflow:visible;max-height:none}\n.cds .main>.panel.coach{border-left:0;border-top:1px solid rgba(40,130,220,.35)}\n.tl{grid-template-columns:230px minmax(0,1fr)}\n.ed-head{flex-wrap:wrap;row-gap:8px}.ed-head>.plate{white-space:nowrap}\n}\n@media (max-width:810px){.cds h1{font-size:27px}.cds .titlewrap::before{width:40px;height:44px}.head .winbtns{gap:5px}.head .winbtns .btn,.head #bApps{font-size:14px;padding:6px 8px}}\n";
var MARKUP="<div class=\"cds\"><header class=\"panel head\">\n  <a class=\"btn\" id=\"bApps\" href=\"/create/\" title=\"Back to all Castle Danger apps\">← All apps</a>\n  <div class=\"titlewrap\">\n    <svg class=\"icon\" viewBox=\"0 0 64 64\" width=\"60\" height=\"60\" aria-hidden=\"true\">\n      <g class=\"flame\"><path d=\"M32 4c5 7 7 11 3 17 4-1 6-3 6-7 4 6 2 13-5 15h-8c-7-2-9-9-5-15 0 4 2 6 6 7-4-6-2-10 3-17z\" fill=\"#2bb5ff\"/><path d=\"M32 18c2 4 3 7 1 10h-2c-2-3-1-6 1-10z\" fill=\"#7ad0ff\"/></g>\n      <path d=\"M5 36 L32 42 L59 36 V57 L32 62 L5 57Z\" fill=\"#111c29\" stroke=\"#040608\" stroke-width=\"2\"/>\n      <path d=\"M32 42V62\" stroke=\"#040608\" stroke-width=\"2\"/>\n      <path class=\"sigil\" d=\"M12 44 L26 47 M12 49 L26 52 M38 47 L52 44 M38 52 L52 49\" stroke=\"#2bb5ff\" stroke-width=\"1.6\"/>\n    </svg>\n    <div>\n      <h1>CASTLE DANGER <span>STUDIO</span></h1>\n      <div class=\"tag\">Horror composition studio · Castle Danger Music Company</div>\n    </div>\n  </div>\n  <div class=\"readout\">\n    <div class=\"lcd\" id=\"engineLcd\">ENGINE IDLE</div>\n    <div class=\"vu\" id=\"vu\"></div><div class=\"winbtns\"><button class=\"btn hist\" id=\"bUndo\" title=\"Undo (Ctrl+Z / ⌘Z)\" aria-label=\"Undo\" disabled><svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 14 4 9l5-5\"/><path d=\"M4 9h10.5a5.5 5.5 0 0 1 0 11H11\"/></svg></button><button class=\"btn hist\" id=\"bRedo\" title=\"Redo (Ctrl+Shift+Z or Ctrl+Y / ⌘⇧Z)\" aria-label=\"Redo\" disabled><svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m15 14 5-5-5-5\"/><path d=\"M20 9H9.5a5.5 5.5 0 0 0 0 11H13\"/></svg></button><button class=\"btn\" id=\"bFull\">⛶ Full screen</button><a class=\"btn\" id=\"bExit\" href=\"/castle-danger-studio/\" title=\"Leave the studio\">✕ Exit</a></div>\n  </div>\n</header>\n\n<div class=\"panel bar\">\n  <div class=\"grp\">\n    <label class=\"f\">Project<input id=\"pName\" style=\"width:150px;background:#070a0e;color:var(--bone);border:1px solid #000;border-radius:3px;padding:5px 6px\"></label>\n    <label class=\"f\">Key<select id=\"pKey\"></select></label>\n    <label class=\"f\">Mode<select id=\"pMode\"></select></label>\n    <label class=\"f\">Tempo<input id=\"pBpm\" type=\"number\" min=\"40\" max=\"200\" style=\"width:64px\"></label>\n    <label class=\"f\">Time<select id=\"pMeter\" title=\"Time signature\"></select></label>\n    <label class=\"f\">Space<select id=\"pSpace\" title=\"The room everything plays in\"></select></label>\n    <label class=\"f\">Bars<span class=\"bstep\"><button class=\"btn small\" id=\"bBarsDn\" title=\"Remove the last bar\">−</button><input id=\"pBars\" type=\"number\" min=\"1\" max=\"128\"><button class=\"btn small\" id=\"bBarsUp\" title=\"Add a bar at the end\">+</button></span></label>\n  </div>\n  <div class=\"sep\"></div>\n  <div class=\"grp\">\n    <button class=\"btn\" id=\"bPlay\"><span class=\"led green\"></span>Play</button>\n    <button class=\"btn\" id=\"bStop\">Stop</button>\n    <button class=\"btn on\" id=\"bLoop\"><span class=\"led amber on\"></span>Loop</button>\n    <button class=\"btn\" id=\"bMetro\" title=\"Metronome on/off\"><span class=\"led amber\"></span>Metro</button><input id=\"mVol\" type=\"range\" min=\"0\" max=\"100\" title=\"Metronome volume\"> <div class=\"lcd pos\" id=\"posLcd\">1 . 1</div>\n  </div>\n  <div class=\"sep\"></div>\n  <div class=\"grp\">\n    <label class=\"f\">Scene<select id=\"pScene\" title=\"Start from a horror scene: sets tempo, mode, space and instruments, then conjures every part\"></select></label>\n    <button class=\"btn primary\" id=\"bConjure\" disabled title=\"Write the parts for every lane from your melody. Lanes you edited yourself are kept.\">✦ Fill lanes</button>\n    <button class=\"btn\" id=\"bRemix\" disabled>↻ Remix</button>\n  </div>\n  <div class=\"sep\"></div>\n  <div class=\"grp\" style=\"margin-left:auto\">\n    <button class=\"btn primary\" id=\"bExport\">⤓ Export</button>\n    <button class=\"btn\" id=\"bSave\">Save</button>\n    <button class=\"btn\" id=\"bOpen\">Open</button>\n    <button class=\"btn\" id=\"bNew\">New</button>\n    <input type=\"file\" id=\"fileIn\" accept=\".json,application/json\" hidden>\n  </div>\n</div>\n\n<div class=\"screens\" id=\"screens\"></div>\n\n<div class=\"main\">\n  <div class=\"panel arr\">\n    <div class=\"arr-top\"><span class=\"plate\">Arrangement</span><span class=\"hint\">Click a lane to open its instrument. Click the bar ruler to set where playback starts. Drag across bars to select them, then drag the selection to duplicate or move it. Drag a screen onto another to copy a whole part.</span></div>\n    <div class=\"tl\" id=\"tl\"></div>\n    <div class=\"rack\" id=\"rack\"></div>\n  </div>\n  <aside class=\"panel coach\" id=\"coach\"></aside>\n</div>\n\n<!-- Instrument picker -->\n<div class=\"overlay\" id=\"pickerOv\">\n  <div class=\"panel picker\">\n    <span class=\"plate\" id=\"pkRole\">Melody</span>\n    <h2 style=\"margin-top:8px;font-size:30px\" id=\"pkTitle\">Choose an instrument</h2>\n    <p class=\"sub\" id=\"pkSub\"></p>\n    <div class=\"mods\" id=\"pkMods\"></div>\n    <div class=\"foot\">\n      <span class=\"hint\" id=\"pkBudget\"></span>\n      <button class=\"btn\" id=\"pkCancel\">Cancel</button>\n    </div>\n  </div>\n</div>\n\n<!-- Editor -->\n<div class=\"overlay\" id=\"edOv\">\n  <div class=\"panel editor\">\n    <div class=\"ed-head\">\n      <span class=\"plate\" id=\"edRole\">Melody</span>\n      <h2 id=\"edTitle\">Melody</h2>\n      <label class=\"f\" id=\"edPresetWrap\">Preset<select id=\"edPreset\"></select></label>\n      <div class=\"grow\"></div>\n      <button class=\"btn\" id=\"edPlay\"><span class=\"led green\"></span>Preview</button>\n      <button class=\"btn\" id=\"edMix\"><span class=\"led amber\"></span>With full mix</button>\n      <button class=\"btn\" id=\"edSwap\">Change instrument</button>\n      <button class=\"btn primary\" id=\"edSave\">Save to DAW</button>\n      <button class=\"btn\" id=\"edCancel\">Cancel</button>\n    </div>\n    <div class=\"synth\" id=\"edSynth\"></div>\n    <div class=\"ext-wrap\" id=\"edExt\"><slot name=\"synth\"><p class=\"hint\" style=\"padding:20px\">Loading the instrument…</p></slot></div>\n    <div class=\"pr-tools\" id=\"edTools\"></div>\n    <div class=\"pr-wrap\" id=\"prWrap\"><div class=\"pr-inner\"><canvas class=\"pr-keys\"></canvas><canvas class=\"pr-grid\"></canvas></div></div>\n    <div class=\"sfx-layout\" id=\"sfxLayout\" style=\"display:none\">\n      <div class=\"sfx-lib\" id=\"sfxLib\"></div>\n      <div class=\"pr-wrap\" id=\"sfxWrap\"><canvas id=\"sfxCanvas\" style=\"display:block;touch-action:none\"></canvas></div>\n    </div>\n    <div class=\"ed-foot\"><span class=\"hint\" id=\"edHint\"></span><span class=\"hint\" id=\"edStatus\"></span></div>\n  </div>\n</div>\n\n<div class=\"overlay\" id=\"askOv\" style=\"z-index:2147483002\"><div class=\"panel\" style=\"width:440px;padding:22px 24px\"><span class=\"plate\">Are you sure?</span><p id=\"askMsg\" style=\"line-height:1.5;margin:14px 0 18px;font-size:14px\"></p><div style=\"display:flex;gap:10px;justify-content:flex-end\"><button class=\"btn\" id=\"askNo\">Cancel</button><button class=\"btn primary\" id=\"askYes\">Yes</button></div></div></div>\n<div class=\"overlay\" id=\"exOv\"><div class=\"panel\" style=\"width:780px;padding:22px 26px\">\n  <span class=\"plate\">Export</span><h2 style=\"font-size:30px;margin-top:8px\">Export your piece</h2>\n  <div class=\"fmts\">\n    <div class=\"fmt\" data-f=\"wav\"><h4>WAV</h4><p>Lossless audio. Best for loading into your DAW or mastering.</p></div>\n    <div class=\"fmt\" data-f=\"mp3\"><h4>MP3</h4><p>Small audio file. Best for sharing, email and SoundCloud.</p></div>\n    <div class=\"fmt\" data-f=\"video\"><h4>VIDEO</h4><p>Animated arrangement with your audio. Best for YouTube and socials.</p></div>\n    <div class=\"fmt\" data-f=\"stems\"><h4>STEMS</h4><p>Every lane as its own WAV, in one zip. Best for mixing in your DAW.</p></div>\n  </div>\n  <div class=\"exopts\">\n    <label class=\"f\">Play through<select id=\"exRep\"><option value=\"1\">1×</option><option value=\"2\">2×</option><option value=\"3\">3×</option><option value=\"4\">4×</option></select></label>\n    <label class=\"f\" data-for=\"mp3\">MP3 quality<select id=\"exKbps\"><option value=\"192\">192 kbps</option><option value=\"320\" selected>320 kbps</option></select></label>\n    <label class=\"f\" data-for=\"video\">Video shape<select id=\"exShape\"><option value=\"land\">Landscape 16:9 (YouTube, desktop)</option><option value=\"port\">Portrait 9:16 (phones: TikTok, Reels, Shorts)</option><option value=\"sq\">Square 1:1 (Instagram feed)</option></select></label>\n    <label class=\"f\" data-for=\"video\">Quality<select id=\"exRes\"><option value=\"720\">720p</option><option value=\"1080\">1080p</option></select></label>\n    <button class=\"btn on\" id=\"exListen\" data-for=\"video\"><span class=\"led amber on\"></span>Listen while recording</button>\n  </div>\n  <canvas id=\"exPrev\" width=\"640\" height=\"360\" style=\"display:none;width:100%;margin-top:14px;border:2px solid #000;border-radius:4px;background:#000\"></canvas>\n  <div class=\"prog\"><i id=\"exBar\"></i></div><div class=\"hint\" id=\"exMsg\">&nbsp;</div>\n  <div class=\"foot\"><span class=\"hint\" id=\"exNote\"></span><div style=\"display:flex;gap:8px\"><button class=\"btn\" id=\"exClose\">Close</button><button class=\"btn primary\" id=\"exGo\">Export</button></div></div>\n</div></div>\n<div class=\"toast lcd\" id=\"toast\"></div></div>";
function boot(H){
if(H.shadowRoot)return;
var SR=H.attachShadow({mode:'open'});SR.innerHTML='<style>'+CSS+'</style>'+MARKUP;
H.removeAttribute('data-cdm-app');if(H.parentNode!==document.body)document.body.appendChild(H);document.documentElement.style.overflow='hidden';document.documentElement.classList.add('cds-app');var hs=document.createElement('style');hs.textContent='html.cds-app::before,html.cds-app::after,html.cds-app body::before,html.cds-app body::after{display:none!important}html.cds-app .cdr-grain,html.cds-app .cdm-stagebar{display:none!important}';document.head.appendChild(hs);var HOST=H;var PH=document.createElement('div');PH.className='cdm-studio-portal';document.body.appendChild(PH);var PSR=PH.attachShadow({mode:'open'});PSR.innerHTML='<style>'+CSS+':host{width:0;height:0;margin:0;position:static}</style><div class="cds-portal"></div>';var PW=PSR.querySelector('.cds-portal');['pickerOv','edOv','askOv','exOv','toast'].forEach(function(id){var el=SR.getElementById(id);if(el)PW.appendChild(el)});[SR,PSR].forEach(function(r){var clean=function(){r.querySelectorAll('style').forEach(function(x){if(/^cdm-/.test(x.id))x.remove()})};clean();new MutationObserver(clean).observe(r,{childList:true})});if(window.CDStudioBridge)window.CDStudioBridge.setHome(PH);


/* =====================================================================
   CASTLE DANGER STUDIO — web DAW (prototype)

   MODULE API — how new instruments plug in
   ------------------------------------------
   Each instrument is its own WordPress plugin. On the DAW page it only
   enqueues a tiny manifest (no audio code), e.g. from PHP:

     add_filter('cd_studio_modules', function($m){
       $m[] = ['id'=>'heresy','name'=>'Heresy','kind'=>'synth','weight'=>3,
               'tagline'=>'...','description'=>'...','bestFor'=>['Drones'],
               'src'=>plugins_url('module.js', __FILE__)];
       return $m; });

   The DAW prints those manifests into the page. When a user PICKS the
   instrument, the DAW injects its `src` script; that script calls
       window.CDStudio.defineModule('heresy', { params, presets, voice() })
   Modules nobody uses are unloaded again, so adding 30 instruments to the
   site costs nothing until they are actually used.

   A module object provides:
     params:  [{id,label,min,max,def,curve?:'log',unit?,step?}]
     presets: { 'Name': {paramId:value,...} }
     voice(ctx, out, time, midi, durSec, velocity, params) -> endTime
       (synth/perc)  — must only use the ctx it is given, so the same code
       plays live and renders offline for WAV export
     play(ctx, out, time, audioBuffer, gain) -> endTime   (sfx modules)
     rows?: [midi...] + labels?: {midi:'name'}  (perc: custom piano-roll rows)
     dispose?()
   Safety: weight (1–3) counts against the CPU budget; maxVoices caps
   polyphony per track; a global voice limiter drops notes before the
   browser chokes.
   ===================================================================== */

const $=(s,r)=>r?r.querySelector(s):(SR.querySelector(s)||PSR.querySelector(s)), $$=(s,r)=>r?[...r.querySelectorAll(s)]:[...SR.querySelectorAll(s),...PSR.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mtof=m=>440*Math.pow(2,(m-69)/12);
const NOTE=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
const pcOf=m=>((m%12)+12)%12;
const nn=m=>NOTE[pcOf(m)]+(Math.floor(m/12)-1);
const clone=o=>JSON.parse(JSON.stringify(o));
const uid=()=>Math.random().toString(36).slice(2,9);
function rngFrom(seed){let s=seed|0;return function(){s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function ask(msg){return new Promise(res=>{$('#askMsg').textContent=msg;const ov=$('#askOv');ov.classList.add('open');const done=v=>{ov.classList.remove('open');$('#askYes').onclick=$('#askNo').onclick=null;res(v)};$('#askYes').onclick=()=>done(true);$('#askNo').onclick=()=>done(false)})}
function toast(msg,ms=3200){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast._h);toast._h=setTimeout(()=>t.classList.remove('show'),ms)}

/* ------------------------------ Theory ------------------------------ */
const MODES={
  phrygian:{name:'Phrygian',steps:[0,1,3,5,7,8,10],mood:'Dark and claustrophobic. The flat 2nd sits a half step above home, so every melody feels pulled back into the dark.',tip:'Lean on the b2 → 1 move. It is the sound of something creeping up behind you.'},
  aeolian:{name:'Aeolian (natural minor)',steps:[0,2,3,5,7,8,10],mood:'Sad and haunted — the classic minor sound. Familiar, which makes it a great place to start.',tip:'The b6 falling to the 5th is a mournful, ghostly sigh.'},
  harmonic:{name:'Harmonic minor',steps:[0,2,3,5,7,8,11],mood:'Gothic and theatrical. The raised 7th leaves a wide gap after the b6 that sounds ancient and sinister.',tip:'Play b6 → 7 slowly; that augmented 2nd is pure vampire castle.'},
  phrygdom:{name:'Phrygian dominant',steps:[0,1,4,5,7,8,10],mood:'Ritualistic. A major 3rd with a flat 2nd — cult-chant energy.',tip:'Alternate the root and the b2 over a drone for a ritual feel.'},
  hungarian:{name:'Hungarian minor',steps:[0,2,3,6,7,8,11],mood:'Twisted and unstable — two augmented 2nds make it sound like a cursed folk song.',tip:'The #4 is a tritone above home — the "devil\'s interval". Land on it to unsettle people.'},
  doubleharm:{name:'Double harmonic (Byzantine)',steps:[0,1,4,5,7,8,11],mood:'Exotic and ominous: a flat 2nd and two wide gaps. It sounds like an ancient curse.',tip:'Slide b2 → 3 and b6 → 7; both gaps feel like a tomb opening.'},
  neapmin:{name:'Neapolitan minor',steps:[0,1,3,5,7,8,11],mood:'Harmonic minor with a flat 2nd: operatic, tragic, doomed.',tip:'Resolve the b2 down to home at the end of a phrase for a funeral-march close.'},
  neapmaj:{name:'Neapolitan major',steps:[0,1,3,5,7,9,11],mood:'A dark start (b2, b3) that rises into bright notes. Unsettling because it will not pick a side.',tip:'Climb the scale slowly; the lift after the b3 sounds like something waking up.'},
  ukrdorian:{name:'Ukrainian Dorian',steps:[0,2,3,6,7,9,10],mood:'Folk horror. The raised 4th gives a wailing, mournful cry.',tip:'Lean on the #4 and fall to the 5th, like a lament from a cursed village.'},
  persian:{name:'Persian',steps:[0,1,4,5,6,8,11],mood:'Very exotic and tense: flat 2nd, flat 5th and flat 6th crowd together. Nothing feels safe.',tip:'Use a b5 → 4 → b2 → 1 descent for a ritual chant.'},
  enigmatic:{name:'Enigmatic',steps:[0,1,4,6,8,10,11],mood:'Mysterious and alien: almost a whole-tone scale, with a half-step trap at each end.',tip:'Run up the whole steps, then drop the 7th to home. It sounds like a riddle with no answer.'},
  superlocrian:{name:'Super Locrian (altered)',steps:[0,1,3,4,6,8,10],mood:'The most unstable scale there is; nothing resolves. Pure tension.',tip:'Keep coming back to the root; it will still never feel like home.'},
  locrian:{name:'Locrian',steps:[0,1,3,5,6,8,10],mood:'The most unstable mode. Its home chord is diminished, so nothing ever fully resolves.',tip:'Locrian never rests — perfect for endless dread. Let the drone anchor the root.'},
  dorian:{name:'Dorian',steps:[0,2,3,5,7,9,10],mood:'Minor with a brighter 6th — eerie rather than evil. Good for mysterious, wandering themes.',tip:'The natural 6th is a strange glimmer of hope inside the dark.'},
  chromatic:{name:'Chromatic (all 12 notes)',steps:[0,1,3,5,7,8,10],all:[0,1,2,3,4,5,6,7,8,9,10,11],mood:'Every note is allowed, so nothing sounds wrong and nothing sounds safe. Creeping half steps, clusters and slides that never settle. Filled parts are built on dark Phrygian chords; your melody can use any note.',tip:'Crawl up or down in half steps (C, C#, D, D#…) over a held drone. It is the sound of something getting closer.'}
};
/* Time signatures. The grid is always 16th notes; a bar is spb steps long and beats mark where the count falls. */
const METERS={'4/4':{spb:16,beats:[0,4,8,12],label:'common time'},'2/2':{spb:16,beats:[0,8],label:'cut time'},'3/4':{spb:12,beats:[0,4,8],label:'waltz'},'6/8':{spb:12,beats:[0,6],label:'lilting'},'5/4':{spb:20,beats:[0,4,8,12,16],label:'uneven'},'7/8':{spb:14,beats:[0,4,8],label:'off-kilter'},'12/8':{spb:24,beats:[0,6,12,18],label:'slow swing'}};
const MET=()=>METERS[(Project.p&&Project.p.meter)||'4/4']||METERS['4/4'],SPB=()=>MET().spb,isBeat=st=>MET().beats.includes(((st%SPB())+SPB())%SPB());
/* 1.8.5 tempo map: p.tempo=[{bar,bpm}] changes the tempo from that bar on; p.sections=[{bar,name}] labels the ruler. Songs without them play at p.bpm as before. */
const TMAP={k:null,a:null,get(){const p=Project.p,S=SPB(),B=Math.max(1,p.bars|0),k=p.bpm+'|'+B+'|'+S+'|'+JSON.stringify(p.tempo||0);if(k===this.k)return this.a;const per=new Array(B).fill(+p.bpm||84);(Array.isArray(p.tempo)?p.tempo:[]).filter(x=>x&&x.bar>0&&x.bar<B&&+x.bpm>=40&&+x.bpm<=200).sort((a,b)=>a.bar-b.bar).forEach(x=>{for(let b=x.bar|0;b<B;b++)per[b]=+x.bpm});const st=[0];for(let b=0;b<B;b++)st.push(st[b]+S*60/per[b]/4);this.k=k;this.a={per,st,S,B};return this.a}};
const SXA=s=>{const a=TMAP.get(),b=Math.min(a.B-1,Math.max(0,Math.floor(s/a.S)));return 60/a.per[b]/4};
const TT=s=>{const a=TMAP.get();if(s<=0)return s*60/a.per[0]/4;const b=Math.floor(s/a.S);if(b>=a.B)return a.st[a.B]+(s-a.B*a.S)*60/a.per[a.B-1]/4;return a.st[b]+(s-b*a.S)*60/a.per[b]/4};
const TS=t=>{const a=TMAP.get();if(t<=0)return t*a.per[0]*4/60;let b=0;while(b<a.B&&a.st[b+1]<=t)b++;if(b>=a.B)return a.B*a.S+(t-a.st[a.B])*a.per[a.B-1]*4/60;return b*a.S+(t-a.st[b])*a.per[b]*4/60};
const HASSEC=p=>!!(p&&((Array.isArray(p.sections)&&p.sections.length)||(Array.isArray(p.tempo)&&p.tempo.length)));
function fitRhythm(r,S){const out=[];let t=0;for(const l of r){if(t>=S)break;const x=Math.min(l,S-t);out.push(x);t+=x}if(t<S)out[out.length-1]+=S-t;return out}
const Theory={
  steps(p){return MODES[p.mode].steps},
  pcs(p){return this.steps(p).map(s=>(s+p.key)%12)},
  inScale(p,m){const M=MODES[p.mode];if(M&&M.all)return true;return this.pcs(p).includes(pcOf(m))},
  snap(p,m){for(let d=0;d<7;d++){if(this.inScale(p,m-d))return m-d;if(this.inScale(p,m+d))return m+d;}return m},
  degreeName(p,m){const i=this.pcs(p).indexOf(pcOf(m));if(i<0)return null;const maj=[0,2,4,5,7,9,11];const diff=this.steps(p)[i]-maj[i];return (diff<0?'b':diff>0?'#':'')+(i+1)},
  triad(p,d){const st=this.steps(p);return[0,2,4].map(k=>{const i=d+k;return st[i%7]+(i>=7?12:0)})},
  /* 1.8.9: intervals are read mod 12 from the root, so Composer chords (root first, other tones in any octave, root can be negative) name correctly. */
  quality(o){if(!o||o.length<3)return'?';const iv=new Set(o.slice(1).map(x=>(((x-o[0])%12)+12)%12));const h=(a,b)=>iv.has(a)&&iv.has(b);if(h(3,7))return'min';if(h(4,7))return'maj';if(h(3,6))return'dim';if(h(4,8))return'aug';return'?'},
  roman(p,d,o){const R=['I','II','III','IV','V','VI','VII'][d];const maj=[0,2,4,5,7,9,11];const diff=this.steps(p)[d]-maj[d];const q=this.quality(o);
    return (diff<0?'b':diff>0?'#':'')+((q==='maj'||q==='aug')?R:R.toLowerCase())+(q==='dim'?'°':q==='aug'?'+':'')},
  chordName(p,o){const q=this.quality(o);return NOTE[(((p.key+o[0])%12)+12)%12]+({maj:'',min:'m',dim:'dim',aug:'aug'}[q]||'')}
};

/* ------------------------------- DSP -------------------------------- */
const DSP={
  _noise:new Map(),_curves:new Map(),_ir:new Map(),
  noise(sr){let b=this._noise.get(sr);if(!b){b=new AudioBuffer({length:sr*2,sampleRate:sr,numberOfChannels:1});const d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this._noise.set(sr,b)}return b},
  drive(a){const k=Math.round(a*20)/20;let c=this._curves.get(k);if(!c){c=new Float32Array(1024);const g=1+k*24;for(let i=0;i<1024;i++){const x=i/511.5-1;c[i]=Math.tanh(x*g)/Math.tanh(g)}this._curves.set(k,c)}return c},
  ir(sr){let b=this._ir.get(sr);if(!b){const len=Math.floor(sr*3.2);b=new AudioBuffer({length:len,sampleRate:sr,numberOfChannels:2});for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<len;i++){const t=i/sr;d[i]=t<.02?0:(Math.random()*2-1)*Math.pow(1-i/len,2.4)*Math.exp(-t*1.4)}}this._ir.set(sr,b)}return b},
  space(sr,name){const S={room:[1.1,.006,.9,[]],cathedral:[7.5,.045,.35,[[.031,.5],[.053,.4],[.087,.35],[.121,.3]]],crypt:[2.8,.012,.75,[[.017,.7],[.029,.6],[.041,.5],[.067,.45],[.089,.35]]],catacombs:[5.5,.02,.5,[[.19,.45],[.38,.3],[.57,.2],[.76,.13],[.95,.08]]]}[name];if(!S)return this.ir(sr);
    const k='sp|'+sr+'|'+name;let b=this._ir.get(k);if(b)return b;const [rt,pre,damp,er]=S,len=Math.floor(sr*Math.min(rt*1.1,9));b=new AudioBuffer({length:len,sampleRate:sr,numberOfChannels:2});
    for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let y=0;for(let i=0;i<len;i++){const t=i/sr;if(t<pre){d[i]=0;continue}const tt=t-pre,a=Math.max(.03,.95*Math.exp(-tt*damp*2.2)),x=(Math.random()*2-1)*Math.exp(-6.9*tt/rt);y+=(x-y)*a;d[i]=y*(2-a)}
      er.forEach(([et,g])=>{const i0=Math.floor((et+pre+(ch?.0037:0))*sr),n=Math.floor(sr*.004);for(let j=0;j<n&&i0+j<len;j++)d[i0+j]+=(Math.random()*2-1)*g*Math.exp(-j/(sr*.0012))})}
    this._ir.set(k,b);return b},
  adsr(param,t,dur,a,d,s,r,peak){param.setValueAtTime(0.0001,t);param.linearRampToValueAtTime(peak,t+a);param.setTargetAtTime(peak*s,t+a,Math.max(d,.005)/3);const off=t+Math.max(dur,a);param.setTargetAtTime(0,off,Math.max(r,.01)/4);return off+r*1.4+.05}
};

/* --------------------------- Built-in modules ------------------------ */
/* Built-in instruments. Full synths (Abyss, Heresy, …) come from their own plugins through the Castle Danger Studio Bridge. */
/* Sampled sounds from the MusyngKite General MIDI soundfont (CC BY-SA 3.0, via gleitz/midi-js-soundfonts) — the same choir Conjure uses */
const GMS={base:'https://gleitz.github.io/midi-js-soundfonts/MusyngKite/',buf:{},rv:{},pend:{},err:0,dead:false,NF:['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'],L0:.9,L1:2.55,X:.4,
  root(m,lo,hi){lo=lo||24;hi=hi||96;return Math.max(lo,Math.min(hi,lo+Math.round((m-lo)/3)*3))},
  oc(){return this._oc||(this._oc=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,1,44100))},
  load(inst,r){const k=inst+'|'+r;if(this.buf[k])return Promise.resolve(this.buf[k]);if(this.pend[k])return this.pend[k];if(this.dead)return Promise.resolve(null);
    const p=fetch(this.base+inst+'-mp3/'+this.NF[r%12]+(Math.floor(r/12)-1)+'.mp3').then(x=>{if(!x.ok)throw new Error('missing');return x.arrayBuffer()}).then(a=>new Promise((res,rej)=>{const q=this.oc().decodeAudioData(a,res,rej);if(q&&q.then)q.then(res,rej)}))
      .then(b=>{const nb=this.prep(b);this.buf[k]=nb;return nb}).catch(e=>{if(e instanceof TypeError&&++this.err>=4)this.dead=true;return null}).finally(()=>{delete this.pend[k]});
    this.pend[k]=p;return p},
  prep(b){const sr=b.sampleRate,n=b.length,ch=b.numberOfChannels,out=new AudioBuffer({length:n,sampleRate:sr,numberOfChannels:ch});let pk=0;for(let c=0;c<ch;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(d[i]))}const k=pk>0?.9/pk:1;
    const a=Math.floor(this.L0*sr),e=Math.floor(this.L1*sr),x=Math.floor(this.X*sr),ok=e<n&&a>x;
    for(let c=0;c<ch;c++){const s=b.getChannelData(c),d=out.getChannelData(c);for(let i=0;i<n;i++)d[i]=s[i]*k;if(ok)for(let i=e-x;i<e;i++){const f=(i-(e-x))/x;d[i]=(s[i]*Math.cos(f*Math.PI/2)+s[i-(e-a)]*Math.sin(f*Math.PI/2))*k}}
    return out},
  reversed(inst,r){const k=inst+'|'+r,b=this.buf[k];if(!b)return null;if(this.rv[k])return this.rv[k];const o=new AudioBuffer({length:b.length,sampleRate:b.sampleRate,numberOfChannels:b.numberOfChannels});for(let c=0;c<b.numberOfChannels;c++){const s=b.getChannelData(c),d=o.getChannelData(c),n=s.length;for(let i=0;i<n;i++)d[i]=s[n-1-i]}return this.rv[k]=o},
  play(ctx,dest,t,len,m,inst,g,o){o=o||{};const r=this.root(m,o.lo,o.hi),b=o.reverse?this.reversed(inst,r):this.buf[inst+'|'+r];if(!b){this.load(inst,r);return null}
    const s=ctx.createBufferSource();s.buffer=b;const rate=Math.pow(2,(m-r)/12+(o.cents||0)/1200)*(o.rate||1),t0=t+(o.delay||0);s.playbackRate.setValueAtTime(rate,t0);
    if(o.glide)s.playbackRate.exponentialRampToValueAtTime(Math.max(.05,rate*Math.pow(2,o.glide/12)),t0+Math.max(.05,o.glideT||len));
    if(!o.oneshot&&!o.reverse&&len>(this.L1-.2)/rate){s.loop=true;s.loopStart=this.L0;s.loopEnd=this.L1}
    const gg=ctx.createGain();gg.gain.value=g;s.connect(gg).connect(dest);s.start(t0,o.offset||0);s.stop(t0+len+.05);return s},
  need(inst,ms,lo,hi){return Promise.all([...new Set(ms.map(m=>this.root(m,lo,hi)))].map(r=>this.load(inst,r)))}
};
const nzGain=bw=>Math.min(60,.5/Math.sqrt(Math.max(1,bw)/22050));
const MODULE_CODE={
  requiem:{
    params:[
      {id:'vowel',label:'Vowel',min:0,max:3,def:0,step:1,names:['Ah','Oh','Mm (hum)','Chant']},
      {id:'section',label:'Voices',min:0,max:3,def:0,step:1,names:['Full choir','Women','Men','Children']},
      {id:'swell',label:'Swell',min:0,max:1,def:.35},
      {id:'divisi',label:'Divisi',min:0,max:3,def:0,step:1,names:['Unison','Minor 2nd','Cluster','Tritone']},
      {id:'ens',label:'Ensemble',min:0,max:1,def:.4},
      {id:'dark',label:'Tone',min:600,max:14000,def:7000,curve:'log',unit:'Hz'},
      {id:'breath',label:'Breath',min:0,max:1,def:.1},
      {id:'release',label:'Release',min:.2,max:5,def:1.6,curve:'log',unit:'s'},
      {id:'punch',label:'Punch',min:0,max:1,def:0}],
    presets:{'Requiem':{vowel:0,section:0,swell:.45,divisi:0,ens:.4,dark:6000,breath:.1,release:1.8},
      'Black Mass':{vowel:3,section:2,swell:.6,divisi:2,ens:.5,dark:3000,breath:.2,release:2.5},
      'Monastery Chant':{vowel:1,section:2,swell:.3,divisi:0,ens:.25,dark:4000,breath:.05,release:1.2},
      'Possessed Children':{vowel:1,section:3,swell:.5,divisi:1,ens:.7,dark:9000,breath:.2,release:2},
      'Dies Irae':{vowel:0,section:0,swell:.05,divisi:0,ens:.5,dark:12000,breath:0,release:.8},
      'Choir of the Damned':{vowel:0,section:0,swell:.7,divisi:3,ens:.8,dark:5000,breath:.3,release:3},
      'Humming Nuns':{vowel:2,section:1,swell:.6,divisi:0,ens:.3,dark:2500,breath:.05,release:2},
      'Cathedral Ghosts':{vowel:1,section:1,swell:.8,divisi:1,ens:.6,dark:7000,breath:.35,release:3.5},
      'Choir Hit':{vowel:0,section:0,swell:0,divisi:0,ens:.5,dark:12000,breath:0,release:.35,punch:.8},
      'Zombie Choir Hit':{vowel:3,section:2,swell:0,divisi:1,ens:.9,dark:4500,breath:.15,release:.5,punch:.9}},
    VOW:[['choir_aahs'],['voice_oohs'],['voice_oohs'],['choir_aahs','voice_oohs']],
    pitches(m,p){const out=[[m,1]],s=p.section|0,d=p.divisi|0;if(s===0&&m>=50)out.push([m-12,.45]);if(s===3)out.push([m+12,.4]);if(d===1)out.push([m+1,.5]);if(d===2){out.push([m+1,.45]);out.push([m-1,.45])}if(d===3)out.push([m+6,.5]);return out},
    preload(){['choir_aahs','voice_oohs'].forEach(i=>{for(let r=48;r<=72;r+=3)GMS.load(i,r)})},
    ready(tr){const R=MODULE_CODE.requiem,p=Object.assign(Modules.defaults(R),tr.params||{}),V=R.VOW[p.vowel|0]||R.VOW[0],ms=[];(tr.notes||[]).forEach(n=>R.pitches(n.m,p).forEach(([x])=>ms.push(x)));return Promise.all(V.map(i=>GMS.need(i,ms,36,84)))},
    voice(ctx,out,t,m,dur,vel,p){const R=MODULE_CODE.requiem,V=R.VOW[p.vowel|0]||R.VOW[0],atk=.03+Math.pow(p.swell||0,1.6)*3,rel=p.release||1.5,hold=Math.max(dur,atk*.6),end=t+hold+rel*1.6,len=end-t;
      const o=ctx.createGain(),pk=Math.max(.05,vel),pu=p.punch||0;o.gain.setValueAtTime(.0001,t);if(pu>.02){o.gain.linearRampToValueAtTime(pk*(1+pu*.8),t+Math.min(atk,.012));o.gain.setTargetAtTime(pk,t+.02,.09)}else o.gain.linearRampToValueAtTime(pk,t+atk);o.gain.setValueAtTime(pk,t+hold);o.gain.setTargetAtTime(.0001,t+hold,rel/3.5);
      const s=p.section|0,lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=Math.min(p.dark||7000,(p.vowel|0)===2?650:s===2?2600:20000);lp.Q.value=.5;o.connect(lp);
      let last=lp;if(s===3||s===1){const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=s===3?380:180;lp.connect(hp);last=hp}last.connect(out);
      const P=R.pitches(m,p),lay=V.length>1?.7:1,e=p.ens||0;let any=false;
      P.forEach(([mm,g])=>V.forEach(inst=>{if(GMS.play(ctx,o,t,len,mm,inst,g*lay,{lo:36,hi:84,offset:pu>.02?.18:0}))any=true;if(e>.05&&g===1)GMS.play(ctx,o,t,len,mm,inst,g*lay*e*.7,{lo:36,hi:84,cents:(Math.random()<.5?-1:1)*(6+e*14),delay:.012+e*.02})}));
      if(!any)[-7,7].forEach(c=>{const v=ctx.createOscillator();v.type='sawtooth';v.frequency.value=440*Math.pow(2,(m-69)/12);v.detune.value=c;const f1=ctx.createBiquadFilter();f1.type='bandpass';f1.frequency.value=(p.vowel|0)===0?760:420;f1.Q.value=3;const g=ctx.createGain();g.gain.value=.6;v.connect(f1).connect(g).connect(o);v.start(t);v.stop(end)});
      if((p.breath||0)>.01){const n=ctx.createBufferSource();n.buffer=DSP.noise(ctx.sampleRate);n.loop=true;const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=2400;bp.Q.value=.7;const bg=ctx.createGain();bg.gain.value=p.breath*.09;n.connect(bp).connect(bg).connect(o);n.start(t,Math.random());n.stop(end)}
      if(pu>.02){const n=ctx.createBufferSource();n.buffer=DSP.noise(ctx.sampleRate);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1400;bp.Q.value=.8;const g=ctx.createGain();g.gain.setValueAtTime(pu*.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.07);n.connect(bp).connect(g).connect(o);n.start(t,Math.random());n.stop(t+.09)}
      return end}},
  shriek:{
    params:[
      {id:'art',label:'Bowing',min:0,max:7,def:0,step:1,names:['Sustain','Tremolo','Cluster','Screech','Glissando down','Swarm','Pizzicato','Col legno']},
      {id:'spread',label:'Spread',min:1,max:12,def:3,step:1,unit:'st'},
      {id:'speed',label:'Motion',min:0,max:1,def:.4},
      {id:'swell',label:'Swell',min:0,max:1,def:.15},
      {id:'dark',label:'Tone',min:600,max:16000,def:9000,curve:'log',unit:'Hz'},
      {id:'grit',label:'Grit',min:0,max:1,def:.1},
      {id:'release',label:'Release',min:.05,max:4,def:.6,curve:'log',unit:'s'}],
    presets:{'Bleeding Strings':{art:0,spread:3,speed:.3,swell:.45,dark:6000,grit:.05,release:1.4},
      'Stalker Tremolo':{art:1,spread:3,speed:.4,swell:.1,dark:9000,grit:.1,release:.5},
      'Cluster Dread':{art:2,spread:4,speed:.3,swell:.6,dark:7000,grit:.1,release:1.6},
      'Psycho Stabs':{art:3,spread:2,speed:.2,swell:0,dark:14000,grit:.25,release:.15},
      'The Descent':{art:4,spread:12,speed:.7,swell:.2,dark:8000,grit:.1,release:.8},
      'Swarm of Souls':{art:5,spread:6,speed:.6,swell:.5,dark:7000,grit:.15,release:1.5},
      'Haunted Quartet':{art:6,spread:1,speed:.2,swell:0,dark:9000,grit:0,release:.4},
      'Spider Legs':{art:7,spread:1,speed:.5,swell:0,dark:12000,grit:.2,release:.2}},
    instFor(a){return a===1||a===2||a===5?'tremolo_strings':a===3?'violin':a>=6?'pizzicato_strings':'string_ensemble_1'},
    preload(){['string_ensemble_1','tremolo_strings'].forEach(i=>{for(let r=48;r<=72;r+=3)GMS.load(i,r)})},
    ready(tr){const K=MODULE_CODE.shriek,p=Object.assign(Modules.defaults(K),tr.params||{}),a=p.art|0,inst=K.instFor(a),ms=[];(tr.notes||[]).forEach(n=>{ms.push(a===3?n.m+12:n.m);if(a===2)for(let k=1;k<=(p.spread|0);k++)ms.push(n.m+k)});return GMS.need(inst,ms,24,96)},
    voice(ctx,out,t,m,dur,vel,p){const K=MODULE_CODE.shriek,a=p.art|0,inst=K.instFor(a),piz=a>=6,atk=piz?.003:.01+Math.pow(p.swell||0,1.5)*2.2,rel=piz?Math.min(.6,p.release||.4):(p.release||.6),hold=piz?Math.min(dur,1.2):Math.max(dur,atk*.5),end=t+hold+rel*1.6,len=end-t;
      const o=ctx.createGain(),pk=Math.max(.05,vel)*.6;o.gain.setValueAtTime(.0001,t);o.gain.linearRampToValueAtTime(pk,t+atk);o.gain.setValueAtTime(pk,t+hold);o.gain.setTargetAtTime(.0001,t+hold,rel/3.5);
      const sh=ctx.createWaveShaper();sh.curve=DSP.drive(p.grit||0);const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=p.dark||9000;sh.connect(lp).connect(out);let any=false;
      const P=(mm,g,opt)=>{const s=GMS.play(ctx,o,t,len,mm,inst,g,Object.assign({lo:24,hi:96},opt||{}));if(s)any=true;return s};
      if(a===3){const tr=ctx.createOscillator();tr.frequency.value=7+(p.speed||0)*9;const tg=ctx.createGain();tg.gain.value=.35;const am=ctx.createGain();am.gain.value=.7;tr.connect(tg).connect(am.gain);o.connect(am).connect(sh);tr.start(t);tr.stop(end)}else o.connect(sh);
      if(a===0||a===1)P(m,1);
      else if(a===2){const n=Math.max(1,p.spread|0);for(let k=0;k<=n;k++)P(m+k,1.3/Math.sqrt(n+1),{cents:(Math.random()*2-1)*8})}
      else if(a===3){P(m+12,1,{glide:p.spread||2,glideT:Math.max(.08,hold*(1-(p.speed||0)*.7))});P(m+12,.6,{cents:25,glide:p.spread||2,glideT:Math.max(.08,hold*(1-(p.speed||0)*.7))})}
      else if(a===4)P(m,1,{glide:-(p.spread||12),glideT:Math.max(.2,hold*(1.2-(p.speed||0)*.8))});
      else if(a===5){for(let k=0;k<6;k++){const s=P(m+(Math.random()*2-1)*(p.spread||3)*.25,.42,{delay:Math.random()*.25*(p.speed||.5)});if(s){const l=ctx.createOscillator();l.frequency.value=.2+Math.random()*(.5+(p.speed||0)*3);const lg=ctx.createGain();lg.gain.value=15+(p.spread||3)*12;l.connect(lg).connect(s.detune);l.start(t);l.stop(end)}}}
      else if(a===6)P(m,1,{oneshot:true});
      else if(a===7){P(m,.7,{oneshot:true});const n=ctx.createBufferSource();n.buffer=DSP.noise(ctx.sampleRate);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=2800;bp.Q.value=2;const ng=ctx.createGain();ng.gain.setValueAtTime(.6,t);ng.gain.exponentialRampToValueAtTime(.001,t+.04);n.connect(bp).connect(ng).connect(o);n.start(t,Math.random());n.stop(t+.06)}
      if(!any){const v=ctx.createOscillator();v.type='sawtooth';v.frequency.value=440*Math.pow(2,(m-69)/12);const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=2200;const g=ctx.createGain();g.gain.value=.35;v.connect(f).connect(g).connect(o);v.start(t);v.stop(end)}
      return end}},
  limbo:{
    params:[
      {id:'type',label:'Texture',min:0,max:6,def:0,step:1,names:['Wind through ruins','Ghost voices','Frozen bells','Abyss drone','Rusted machine','Distant choir','Bowed metal']},
      {id:'motion',label:'Motion',min:0,max:1,def:.4},
      {id:'dark',label:'Tone',min:300,max:12000,def:3500,curve:'log',unit:'Hz'},
      {id:'swell',label:'Swell',min:0,max:1,def:.6},
      {id:'release',label:'Release',min:.3,max:8,def:3,curve:'log',unit:'s'},
      {id:'grit',label:'Grit',min:0,max:1,def:.1}],
    presets:{'Ruins at Midnight':{type:0,motion:.45,dark:3000,swell:.7,release:3,grit:0},'Ghosts in the Walls':{type:1,motion:.5,dark:2600,swell:.6,release:4,grit:.05},'Frozen Chapel':{type:2,motion:.35,dark:7000,swell:.4,release:5,grit:0},
      'Abyss Below':{type:3,motion:.3,dark:900,swell:.7,release:4,grit:.2},'Rusted Asylum':{type:4,motion:.6,dark:5000,swell:.4,release:2.5,grit:.35},'Distant Mass':{type:5,motion:.35,dark:1400,swell:.8,release:5,grit:0},'Bowed Graves':{type:6,motion:.4,dark:6000,swell:.6,release:4,grit:.05}},
    ready(tr){const L=MODULE_CODE.limbo,p=Object.assign(Modules.defaults(L),tr.params||{}),ty=p.type|0,ms=(tr.notes||[]).map(n=>n.m);if(ty===1)return GMS.need('voice_oohs',ms.map(m=>m+12).concat(ms.map(m=>m+19)),36,84);if(ty===5)return GMS.need('choir_aahs',ms.concat(ms.map(m=>m+7)),36,84);return Promise.resolve()},
    voice(ctx,out,t,m,dur,vel,p){const ty=p.type|0,mo=p.motion||0,atk=.2+Math.pow(p.swell||0,1.3)*5,rel=p.release||3,hold=Math.max(dur,atk),end=t+hold+rel*1.5,len=end-t,f=440*Math.pow(2,(m-69)/12);
      const o=ctx.createGain(),pk=Math.max(.05,vel)*.5;o.gain.setValueAtTime(.0001,t);o.gain.linearRampToValueAtTime(pk,t+atk);o.gain.setValueAtTime(pk,t+hold);o.gain.setTargetAtTime(.0001,t+hold,rel/3.5);
      const sh=ctx.createWaveShaper();sh.curve=DSP.drive(p.grit||0);const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=p.dark||3500;o.connect(sh).connect(lp).connect(out);
      const st=[],L=(fr,dep,par)=>{const l=ctx.createOscillator();l.frequency.value=fr;l.detune.value=Math.random()*1200;const g=ctx.createGain();g.gain.value=dep;l.connect(g).connect(par);st.push(l);return l},noise=()=>{const n=ctx.createBufferSource();n.buffer=DSP.noise(ctx.sampleRate);n.loop=true;st.push(n);return n};
      if(ty===0){[[1,.9,6],[2.3,.5,10]].forEach(([r,g,q],k)=>{const n=noise(),bp=ctx.createBiquadFilter();bp.type='bandpass';const fc=Math.min(6000,f*2*r);bp.frequency.value=fc;bp.Q.value=q;L(.05+mo*.25+k*.07,fc*(.3+mo*.35),bp.frequency);const gg=ctx.createGain();const G=g*nzGain(fc/q)*.5;gg.gain.value=G;L(.11+k*.05+mo*.3,G*.6,gg.gain);n.connect(bp).connect(gg).connect(o)})}
      else if(ty===1||ty===5){const inst=ty===1?'voice_oohs':'choir_aahs',ghost=ty===1;const a=GMS.play(ctx,o,t,len,ghost?m+12:m,inst,.8,{lo:36,hi:84,rate:ghost?.5:1});const b=GMS.play(ctx,o,t,len,ghost?m+19:m+7,inst,.45,{lo:36,hi:84,delay:ghost?.8:.3,rate:ghost?.5:1});
        if(ghost){const r=GMS.play(ctx,o,t,Math.min(len,6),m+12,inst,.5,{lo:36,hi:84,reverse:true,rate:.5});if(r)L(.05,20,r.detune)}
        [a,b].forEach(s=>{if(s)L(.07+mo*.3,8+mo*30,s.detune)});if(ty===5)L(.18+mo*.4,pk*.45,o.gain);
        if(!a&&!b){const v=ctx.createOscillator();v.type='triangle';v.frequency.value=f;st.push(v);v.connect(o)}}
      else if(ty===2){[[1,1],[2.01,.5],[2.76,.45],[5.4,.25],[8.93,.12]].forEach(([r,g],k)=>{const v=ctx.createOscillator();v.type='sine';v.frequency.value=f*r;v.detune.value=(Math.random()*2-1)*6;const sg=ctx.createGain();sg.gain.value=g*.5;L(.1+k*.13+mo*.5,g*.3,sg.gain);v.connect(sg).connect(o);st.push(v)})}
      else if(ty===3){[[0,'sawtooth',.5],[-12,'sawtooth',.45],[-24,'sine',.8],[7,'triangle',.18]].forEach(([iv,w,g])=>{[-1,1].forEach(sg=>{const v=ctx.createOscillator();v.type=w;v.frequency.value=f*Math.pow(2,iv/12);v.detune.value=sg*(4+mo*10);const gg=ctx.createGain();gg.gain.value=g*.35;v.connect(gg).connect(o);st.push(v)})});L(.03+mo*.1,(p.dark||900)*.6,lp.frequency)}
      else if(ty===4){const n=noise(),dl=ctx.createDelay(.1),per=1/Math.max(30,Math.min(330,f));dl.delayTime.value=per;const fb=ctx.createGain();fb.gain.value=.86;const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1800;bp.Q.value=.6;const ng=ctx.createGain();ng.gain.value=.25;n.connect(bp).connect(ng).connect(dl);dl.connect(fb).connect(dl);const dg=ctx.createGain();dg.gain.value=1.5;dl.connect(dg).connect(o);L(.07+mo*.4,per*.04,dl.delayTime);
        const cl=Math.floor(len*(.4+mo*1.2));for(let k=0;k<cl;k++){const tt=t+atk*.3+Math.random()*hold,c=ctx.createBufferSource();c.buffer=DSP.noise(ctx.sampleRate);const cb=ctx.createBiquadFilter();cb.type='bandpass';cb.frequency.value=600+Math.random()*3000;cb.Q.value=8;const cg=ctx.createGain();cg.gain.setValueAtTime(.0001,tt);cg.gain.exponentialRampToValueAtTime(1.2,tt+.005);cg.gain.exponentialRampToValueAtTime(.0001,tt+.25);c.connect(cb).connect(cg).connect(o);c.start(tt,Math.random());c.stop(tt+.3)}}
      else if(ty===6){[1,1.58,2.37,3.11,4.3].forEach((r,k)=>{const n=noise(),bp=ctx.createBiquadFilter();bp.type='bandpass';const fc=Math.min(9000,f*r);bp.frequency.value=fc;bp.Q.value=60;const g=ctx.createGain();const G=nzGain(fc/60)*.35/(k+1);g.gain.value=G;L(.09+k*.07+mo*.4,G*.5,g.gain);n.connect(bp).connect(g).connect(o)})}
      st.forEach(s=>{s.start(t);s.stop(end+.05)});return end}},
  lullaby:{
    params:[
      {id:'kind',label:'Sound',min:0,max:10,def:0,step:1,names:['Music box','Toy piano','Xylophone','Kalimba','Glockenspiel','Carousel','Recorder','Toy organ','Hum','Wind-up','Ice cream truck']},
      {id:'decay',label:'Ring',min:.3,max:5,def:1.6,curve:'log',unit:'s'},
      {id:'bright',label:'Tines',min:0,max:1,def:.5},
      {id:'wow',label:'Wow',min:0,max:40,def:8,unit:'¢'},
      {id:'wowRate',label:'Wow rate',min:.02,max:6,def:.8,unit:'Hz'},
      {id:'warp',label:'Out of tune',min:0,max:40,def:6,unit:'¢'},
      {id:'rust',label:'Rust',min:0,max:1,def:.1},
      {id:'swell',label:'Swell',min:0,max:1,def:0},
      {id:'slow',label:'Wind-down',min:0,max:1,def:0},
      {id:'twin',label:'Twin',min:0,max:30,def:0,unit:'¢'},
      {id:'age',label:'Age',min:0,max:1,def:0},
      {id:'horn',label:'Horn speaker',min:0,max:1,def:0}],
    presets:{
      'Cursed Music Box':{kind:0,decay:1.6,bright:.5,wow:8,wowRate:.5,warp:6,rust:.1,drift:.2},
      'Broken Nursery':{kind:0,decay:2.4,bright:.7,wow:28,wowRate:.35,warp:26,rust:.3,clash:.25,clashIv:0,drift:.4},
      'Attic Celesta':{kind:0,decay:3.5,bright:.3,wow:4,wowRate:.08,warp:3,rust:0,reso:.25,air:.1},
      'Corroded Toy':{kind:0,decay:.9,bright:.9,wow:14,wowRate:3,warp:14,rust:.75,ring:.25},
      'Melted Music Box':{kind:0,decay:2.8,bright:.45,wow:38,wowRate:.06,warp:30,rust:.1,slow:.3,twin:20,age:.4,drift:.6},
      'Lullaby in a Tin Can':{kind:0,decay:1.4,bright:.8,wow:10,wowRate:.4,warp:10,rust:.4,horn:.75,reso:.3},
      'Dying Wind-Up':{kind:9,decay:2.2,bright:.6,wow:12,wowRate:.5,warp:14,rust:.15,slow:.7,age:.3,drift:.3},
      'Toy Piano Funeral':{kind:1,decay:1.4,bright:.6,wow:6,wowRate:.7,warp:18,rust:.15,age:.3,clash:.3,clashIv:1},
      'Rotten Xylophone':{kind:2,decay:1.2,bright:.6,wow:3,wowRate:1,warp:22,rust:.2,age:.2,ring:.3},
      'Kalimba in the Crib':{kind:3,decay:2,bright:.5,wow:10,wowRate:.5,warp:10,rust:.05,age:.15,reso:.3,drift:.25},
      'Nightlight Glockenspiel':{kind:4,decay:3,bright:.55,wow:5,wowRate:.4,warp:8,rust:0,twin:8,age:.1,drift:.3},
      'Sick Bay Chimes':{kind:4,decay:4,bright:.8,wow:16,wowRate:.3,warp:35,rust:.2,twin:25,age:.15,clash:.4,clashIv:0,ring:.15},
      'Backwards Lullaby':{kind:4,decay:2.5,bright:.5,wow:8,wowRate:.6,warp:10,rust:.05,swell:.55,age:.2,drift:.4},
      'Haunted Carousel':{kind:5,decay:1.5,bright:.6,wow:22,wowRate:.6,warp:20,rust:.25,twin:12,age:.35,air:.25,drift:.3},
      'Calliope of the Damned':{kind:5,decay:1.5,bright:.7,wow:18,wowRate:.25,warp:24,rust:.35,twin:10,age:.3,air:.35,clash:.3,clashIv:1,reso:.3,horn:.4},
      'Recorder Recital':{kind:6,decay:1.5,bright:.4,wow:14,wowRate:.5,warp:24,rust:.05,age:.25,air:.5},
      'Ice Cream Truck':{kind:10,decay:1.3,bright:.85,wow:9,wowRate:.3,warp:8,rust:.45,twin:5,age:.2,horn:.85,drift:.2},
      'Melting Ice Cream Truck':{kind:10,decay:1.6,bright:.8,wow:30,wowRate:.15,warp:22,rust:.6,twin:12,slow:.35,age:.4,horn:.9,drift:.6,clash:.2,clashIv:0},
      'Hand-Me-Down Organ':{kind:7,decay:1.5,bright:.4,wow:6,wowRate:1.6,warp:8,rust:.5,age:.55,air:.1,horn:.3},
      'Hush Little Ghost':{kind:8,decay:2,bright:.3,wow:9,wowRate:.4,warp:12,rust:0,swell:.25,twin:14,age:.2,air:.4,drift:.3}},
    voice(ctx,out,t,m,dur,vel,p){
      const K=Math.round(p.kind||0),f=mtof(m),b=p.bright,SUS=K>=5&&K<=8;
      const mix=ctx.createGain();const hn=+p.horn||0;mix.gain.value=.24*vel*([1,1,1.1,1.1,.9,.7,.9,.55,1.3,1,.5][K]||1);
      const sh=ctx.createWaveShaper();sh.curve=DSP.drive(p.rust);
      if(hn>0){const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=250+hn*450;hp.Q.value=.7+hn*2.5;const pk=ctx.createBiquadFilter();pk.type='peaking';pk.frequency.value=1700;pk.Q.value=1.4;pk.gain.value=hn*9;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=7000-hn*3800;lp.Q.value=1+hn*2;mix.connect(hp).connect(pk).connect(lp).connect(sh)}else mix.connect(sh);
      const rc=ctx.createGain();rc.gain.value=1/(1+(p.rust||0)*9);
      sh.connect(rc);if(p.age>0){const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=18000*Math.pow(1/14,p.age);lp.Q.value=.5;rc.connect(lp).connect(out)}else rc.connect(out);
      const dt=(Math.random()*2-1)*p.warp;
      const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=p.wowRate;lg.gain.value=p.wow;lfo.connect(lg);
      const P=[[[1,1],[2,.5*b],[3,.3*b],[4.2,.18*b],[5.4,.12*b]],[[1,1],[2,.25*b],[3.95,.35*b],[6.8,.15*b]],[[1,1],[3.93,.45*b],[9.4,.15*b]],[[1,1],[6.2,.3*b],[2.01,.12*b]],
        [[1,1],[2.76,.5*b],[5.4,.3*b],[8.9,.15*b]],[[1,1],[2,.55*b+.1],[3,.3*b],[4,.15*b]],[[1,1],[2,.06],[3,.1*b+.03]],[[1,1],[3,.33],[5,.2*b],[7,.14*b]],
        [[1,1],[2,.5],[3,.12*b],[4,.05*b]],[[1,1],[2,.5*b],[3,.3*b],[4.2,.18*b],[5.4,.12*b]],[[1,1],[3,.33*b+.12],[5,.2*b+.05],[7,.14*b],[9,.11*b],[2,.06],[4.02,.05*b]]][K]||[[1,1]];
      const dec=p.decay*([1,.7,.35,.8,1.3,1,1,1,1,1,1.4][K]||1),atk=.003+(p.swell||0)*1.5+(K===8?.12:SUS?.02:0),rel=SUS?Math.min(.6,.12+p.decay*.08):0;
      const slow=K===9?Math.max(p.slow||0,.45):(p.slow||0),hold=Math.max(dur||0,atk);
      const end=SUS?t+hold+rel*4+.1:t+atk+dec*1.8+.1;
      let vib=null;if(SUS){const v=ctx.createOscillator();vib=ctx.createGain();v.frequency.value=K===5?6.5:5.2;vib.gain.value=K===5?14:K===8?10:6;v.connect(vib);v.start(t);v.stop(end)}
      const sets=(p.twin||0)>0?[-p.twin/2,p.twin/2]:[0];
      sets.forEach(tw=>P.forEach(([r,a],i)=>{if(a<.005)return;
        const o=ctx.createOscillator(),g=ctx.createGain(),amp=a/Math.sqrt(sets.length);o.frequency.value=f*r;o.detune.setValueAtTime(dt+tw,t);
        if(slow>0)o.detune.linearRampToValueAtTime(dt+tw-slow*300,SUS?t+Math.max(hold,.3):t+atk+dec*1.6+.05);
        lg.connect(o.detune);if(vib)vib.connect(o.detune);
        g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+atk);
        if(SUS){g.gain.setTargetAtTime(amp*.8,t+atk,.2);g.gain.setTargetAtTime(0,t+hold,rel)}else g.gain.setTargetAtTime(0,t+atk,dec/(1+i*.9)/3);
        o.connect(g).connect(mix);o.start(t);o.stop(end)}));
      lfo.start(t);lfo.stop(end);return end}},
  ossuary:{
    ready(tr){return Perc.ready()},
    rows:[52,51,50,49,47,46,44,41,53,54,55,56,48,45,57,58,59,60,63,64,62,61,42,39,38,37,36,35],
    groups:[{name:'Bones & metal',col:'#7d8b96',keys:[52,51,50,49,47,46,44,41]},{name:'War',col:'#1f8fff',keys:[53,54,55,56,48,45,57,58,59,60]},{name:'Kit',col:'#5fd0ff',keys:[63,64,62,61,42,39,38,37,36,35]}],
    labels:{52:'Gong of the dead',51:'Rusted pipe',50:'Anvil',49:'Funeral bell',48:'War drum',47:'Skull block',46:'Chains',45:'Tomb tom',44:'Teeth rattle',42:'Clock tick',41:'Coffin knock',39:'Ghost clap',38:'Bone snap',37:'Coffin rim',36:'Heartbeat',35:'Grave kick',53:'Taiko war drum',54:'Taiko high',55:'Deep drum',56:'Battle tom',57:'Marching snare',58:'Snare roll',59:'Snare flam',60:'Rimshot',61:'Closed hat',62:'Open hat',63:'Crash',64:'Ride'},
    params:[
      {id:'tune',label:'Tune',min:-12,max:12,def:0,unit:'st',step:1},
      {id:'decay',label:'Decay',min:.3,max:2.5,def:1},
      {id:'grit',label:'Grit',min:0,max:1,def:.2},
      {id:'tone',label:'Tone',min:500,max:14000,def:8000,curve:'log',unit:'Hz'},
      {id:'body',label:'Body',min:0,max:1,def:.5},
      {id:'punch',label:'Punch',min:0,max:1,def:.3}],
    /* 1.8.12: presets reworked with Body (low weight; big drums get a sub layer) and Punch (attack, louder snare); war drums rebuilt as layered drum skins */
    presets:{'Bone Yard':{tune:0,decay:1,grit:.15,tone:9000,body:.55,punch:.45},'Deep Crypt':{tune:-6,decay:1.6,grit:.25,tone:3200,body:.75,punch:.25},'Clockwork':{tune:4,decay:.6,grit:.05,tone:12000,body:.3,punch:.55},
      'War Ritual':{tune:-3,decay:1.4,grit:.15,tone:7500,body:.8,punch:.6},'Rust Factory':{tune:2,decay:.9,grit:.5,tone:11000,body:.45,punch:.65},'Catacomb Echo':{tune:-5,decay:2.2,grit:.1,tone:4500,body:.65,punch:.2},
      'Battlefield':{tune:-2,decay:1.5,grit:.12,tone:9000,body:.9,punch:.8},'Thunder Pit':{tune:-5,decay:2.3,grit:.2,tone:5000,body:1,punch:.55},'Funeral March':{tune:-2,decay:1.4,grit:.1,tone:6500,body:.7,punch:.5},
      'Slasher Kit':{tune:1,decay:.75,grit:.3,tone:13000,body:.6,punch:.9},'Dry Bones':{tune:2,decay:.5,grit:0,tone:14000,body:.25,punch:.5}},
    samp:{bufs:{},state:'idle',list:(function(){const a=[];[1,3,5,7,9].forEach(v=>[1,2].forEach(r=>a.push('snare-hit-v'+v+'-rr'+r)));a.push('snare-roll-f','snare-roll-mf');return a})()},
    preload(){const S=MODULE_CODE.ossuary.samp;if(S.state!=='idle')return;S.state='loading';const B=['https://cdn.jsdelivr.net/gh/etoney/cdstudio_inst@main/','https://raw.githubusercontent.com/etoney/cdstudio_inst/main/','https://raw.githubusercontent.com/etoney/cdstudio_inst/ossuary-snare/'];
      const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext,oc=new OC(1,1,44100);
      const one=async n=>{for(const b of B){try{const r=await fetch(b+'percussion/'+n+'.wav');if(!r.ok)continue;const ab=await r.arrayBuffer();S.bufs[n]=await new Promise((res,rej)=>{const pr=oc.decodeAudioData(ab,res,rej);if(pr&&pr.then)pr.then(res,rej)});return}catch(e){}}};
      Promise.all(S.list.map(one)).then(()=>{S.state=Object.keys(S.bufs).length?'ready':'failed'})},
    voice(ctx,out,t,m,dur,vel,p){
      if(m>=PERC_BASE)return Perc.voice(ctx,out,t,m,dur,vel,p);
      const tu=Math.pow(2,p.tune/12),dm=p.decay,bd=p.body==null?.5:p.body,pu=p.punch==null?.3:p.punch;const o=ctx.createGain();o.gain.value=vel;const sh=ctx.createWaveShaper();sh.curve=DSP.drive(p.grit);
      const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=p.tone;const post=ctx.createBiquadFilter();post.type='lowshelf';post.frequency.value=110;post.gain.value=(bd-.5)*8;const pk=ctx.createBiquadFilter();pk.type='peaking';pk.frequency.value=2800;pk.Q.value=.9;pk.gain.value=(pu-.3)*9;o.connect(sh).connect(post).connect(pk).connect(lp).connect(out);let end=t+.1;
      const osc=(type,f0,f1,dec,amp,tt=t)=>{const s=ctx.createOscillator();s.type=type;s.frequency.setValueAtTime(f0,tt);s.frequency.exponentialRampToValueAtTime(f1,tt+dec*.6);
        const g=ctx.createGain();g.gain.setValueAtTime(amp,tt);g.gain.exponentialRampToValueAtTime(.0001,tt+dec);s.connect(g).connect(o);s.start(tt);s.stop(tt+dec+.05);end=Math.max(end,tt+dec+.05)};
      const nz=(type,f,q,dec,amp,tt=t)=>{const s=ctx.createBufferSource();s.buffer=DSP.noise(ctx.sampleRate);const fl=ctx.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;
        const g=ctx.createGain();g.gain.setValueAtTime(amp,tt);g.gain.exponentialRampToValueAtTime(.0001,tt+dec);s.connect(fl).connect(g).connect(o);s.start(tt,Math.random());s.stop(tt+dec+.05);end=Math.max(end,tt+dec+.05)};
      const fm=(f,ratio,idx,dec,amp)=>{const car=ctx.createOscillator(),mod=ctx.createOscillator(),mg=ctx.createGain(),g=ctx.createGain();car.frequency.value=f;mod.frequency.value=f*ratio;
        mg.gain.setValueAtTime(f*idx,t);mg.gain.exponentialRampToValueAtTime(f*.2,t+dec*.45);g.gain.setValueAtTime(amp,t);g.gain.exponentialRampToValueAtTime(.0001,t+dec);
        mod.connect(mg).connect(car.frequency);car.connect(g).connect(o);const e2=t+dec+.05;car.start(t);mod.start(t);car.stop(e2);mod.stop(e2);end=Math.max(end,e2)};
      const skin=(f,dec,amp,modes)=>{const s=ctx.createOscillator();s.frequency.setValueAtTime(f*1.8,t);s.frequency.exponentialRampToValueAtTime(f*1.04,t+.04);s.frequency.exponentialRampToValueAtTime(f*.9,t+dec);
        const g=ctx.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.003);g.gain.setTargetAtTime(amp*.55,t+.02,.08);g.gain.exponentialRampToValueAtTime(.0001,t+dec);s.connect(g).connect(o);s.start(t);s.stop(t+dec+.05);
        modes.forEach(([r,a,d])=>osc('sine',f*r*1.25,f*r,d*dec,amp*a));nz('lowpass',700+pu*2600,.7,.035,amp*(.35+pu*.5));osc('triangle',f*9,f*3,.014,amp*.25*pu);
        nz('bandpass',f*3,1.3,dec*.4,amp*.18);if(bd>.5)osc('sine',f*.75,f*.68,dec*1.15,amp*(bd-.5)*.5);end=Math.max(end,t+dec*1.15+.05)};
      const keys=[35,36,37,38,39,41,42,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64];const d=keys.reduce((a,b)=>Math.abs(b-m)<Math.abs(a-m)?b:a);
      const SB=MODULE_CODE.ossuary.samp.bufs;if(MODULE_CODE.ossuary.samp.state==='idle')MODULE_CODE.ossuary.preload();
      const sg=Math.max(0,pu-.3)*4,pl=(buf,tt,g,len,loop)=>{const s=ctx.createBufferSource();s.buffer=buf;s.playbackRate.value=tu;const gg=ctx.createGain();gg.gain.value=g;s.connect(gg).connect(o);if(sg){const bo=ctx.createGain();bo.gain.value=vel*sg;gg.connect(bo).connect(post)}if(loop){s.loop=true;s.loopStart=2;s.loopEnd=Math.min(buf.duration-.3,7)}
        if(len){gg.gain.setValueAtTime(g,tt+len);gg.gain.exponentialRampToValueAtTime(.0001,tt+len+.12*dm);s.start(tt);s.stop(tt+len+.15*dm);end=Math.max(end,tt+len+.15*dm)}else{s.start(tt);end=Math.max(end,tt+buf.duration/tu)}};
      const hit=(tt,a)=>{const x=vel*a,lv=x>.82?9:x>.62?7:x>.42?5:x>.22?3:1,b=SB['snare-hit-v'+lv+'-rr'+(Math.random()<.5?1:2)];if(!b)return false;pl(b,tt,a);return true};
      const rollS=()=>{const rb=SB[vel>.62?'snare-roll-f':'snare-roll-mf']||SB['snare-roll-f']||SB['snare-roll-mf'];if(!rb)return false;const len=Math.max(.5,dur||.5);pl(rb,t,1,len,len>rb.duration-1);hit(t,.55);return true};
      const sn=(tt,a)=>{if(hit(tt,a))return;osc('triangle',330*tu,280*tu,.09,.45*a,tt);osc('sine',520*tu,480*tu,.05,.2*a,tt);nz('bandpass',4500*tu,.8,.22*dm,.85*a,tt);nz('highpass',7000,1,.08,.35*a,tt);nz('bandpass',1800*tu,1,.03,.55*a,tt)};
      if(d===36){osc('sine',95*tu,38*tu,.45*dm,.9);nz('lowpass',300,1,.04,.3)}
      else if(d===35){osc('sine',120*tu,32*tu,.9*dm,1);nz('lowpass',220,1,.03,.45)}
      else if(d===37){osc('triangle',1700*tu,1500*tu,.025,.5);nz('bandpass',3200*tu,4,.03*dm,.6)}
      else if(d===39){for(let k=0;k<4;k++)nz('bandpass',1100*tu,1.2,.045,.7,t+k*.011);nz('bandpass',1100*tu,.8,.35*dm,.22,t+.04)}
      else if(d===41){osc('triangle',210*tu,130*tu,.18*dm,.7);nz('bandpass',520*tu,3,.08*dm,.6)}
      else if(d===38){nz('bandpass',1900*tu,1.4,.12*dm,.9);osc('triangle',340*tu,180*tu,.06*dm,.5)}
      else if(d===42){nz('highpass',7000,1,.035*dm,.6);osc('square',2600*tu,2400*tu,.015,.12)}
      else if(d===44){for(let k=0;k<10;k++)nz('highpass',5200,1,.022,.42*(1-k/12),t+k*.026*dm)}
      else if(d===45){osc('sine',165*tu,95*tu,.38*dm,.9);nz('lowpass',900,1,.05,.3)}
      else if(d===48)skin(84*tu,.95*dm,.6,[[1.59,.3,.5],[2.14,.18,.35]]);
      else if(d===47){osc('sine',920*tu,880*tu,.09*dm,.8);osc('sine',2350*tu,2300*tu,.035,.3);nz('bandpass',1250*tu,6,.03,.3)}
      else if(d===46){for(let k=0;k<7;k++)nz('bandpass',3000+Math.random()*3500,6,.05+Math.random()*.06,.5,t+Math.random()*.35*dm)}
      else if(d===50){[[1,.6,1.6],[2.76,.35,1.1],[5.4,.22,.7],[8.1,.12,.45]].forEach(([r,a,dc])=>osc('sine',520*tu*r,520*tu*r*.998,dc*dm,a));nz('highpass',4000,1,.02,.5)}
      else if(d===51){[[1,.5,1.1],[2.32,.35,.8],[4.25,.25,.55],[6.63,.15,.35]].forEach(([r,a,dc])=>osc('sine',290*tu*r,286*tu*r,dc*dm,a));nz('bandpass',2400*tu,3,.04,.5)}
      else if(d===53){skin(60*tu,1.5*dm,.6,[[1.59,.32,.55],[2.14,.2,.38],[2.65,.1,.25]]);nz('lowpass',240,.7,1.1*dm,.22,t+.008)}
      else if(d===54)skin(138*tu,.6*dm,.6,[[1.59,.3,.5],[2.14,.2,.3]]);
      else if(d===55){skin(45*tu,2.4*dm,.65,[[1.59,.28,.6],[2.14,.14,.4]]);nz('lowpass',170,.7,1.8*dm,.3,t+.01)}
      else if(d===56)skin(96*tu,.9*dm,.6,[[1.59,.34,.55],[2.14,.22,.35],[2.3,.14,.3]]);
      else if(d===57)sn(t,1);
      else if(d===58&&rollS()){}
      else if(d===58){const len=Math.max(.5,dur||.5),te=t+len,te2=te+.14*dm;
        const src=ctx.createBufferSource();src.buffer=DSP.noise(ctx.sampleRate);src.loop=true;const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=1300;const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=3800*tu;bp.Q.value=.7;
        const am=ctx.createGain();am.gain.value=.55;const rate=24+Math.random()*4,l1=ctx.createOscillator();l1.type='sawtooth';l1.frequency.value=rate;const l1g=ctx.createGain();l1g.gain.value=-.32;const l2=ctx.createOscillator();l2.type='sine';l2.frequency.value=rate/2;const l2g=ctx.createGain();l2g.gain.value=.08;
        const jit=ctx.createOscillator();jit.frequency.value=3.1;const jg=ctx.createGain();jg.gain.value=rate*.06;jit.connect(jg).connect(l1.frequency);
        l1.connect(l1g).connect(am.gain);l2.connect(l2g).connect(am.gain);
        const env=ctx.createGain();env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(.5,t+.025);env.gain.linearRampToValueAtTime(.78,Math.max(t+.05,te-.03));env.gain.exponentialRampToValueAtTime(.0001,te2);
        src.connect(hp).connect(bp).connect(am).connect(env).connect(o);
        const hp2=ctx.createBiquadFilter();hp2.type='highpass';hp2.frequency.value=7000;const sz=ctx.createGain();sz.gain.value=.22;src.connect(hp2).connect(sz).connect(env);
        const bo=ctx.createOscillator();bo.type='triangle';bo.frequency.value=205*tu;const bg=ctx.createGain();bg.gain.value=.16;bo.connect(bg).connect(am);
        [src,l1,l2,jit,bo].forEach(x=>{x.start(t);x.stop(te2+.05)});end=Math.max(end,te2+.05);osc('triangle',330*tu,290*tu,.04,.25,t);nz('bandpass',1800*tu,1,.02,.35,t)}
      else if(d===59){sn(t,.45);sn(t+.028,1)}
      else if(d===60){osc('triangle',1150*tu,950*tu,.04,.55);nz('bandpass',2600*tu,3,.05,.6);sn(t,.55)}
      else if(d===61){nz('highpass',8000,1,.05*dm,.55);nz('bandpass',10500,.7,.035*dm,.3)}
      else if(d===62){nz('highpass',7500,1,.42*dm,.5);nz('bandpass',9500,.6,.3*dm,.3)}
      else if(d===63){nz('highpass',4200,.8,1.9*dm,.55);nz('bandpass',6800,.5,1.2*dm,.35);nz('highpass',9000,1,.6*dm,.3)}
      else if(d===64){osc('sine',3350*tu,3300*tu,.6*dm,.14);osc('sine',5120*tu,5050*tu,.4*dm,.07);nz('highpass',8000,1,.35*dm,.28);nz('bandpass',5500,2,.9*dm,.12)}
      else if(d===52)fm(55*tu,1.41,6,6*dm,.55);
      else fm(110*tu,2.76,4,4.5*dm,.5);
      return end}},
  graveyard:{
    params:[],presets:{},
    play(ctx,out,t,buf,gain,dur,o){const s=ctx.createBufferSource();s.buffer=buf;const g=ctx.createGain();s.connect(g).connect(out);
      const[fi,fo,len]=sfxFades(buf,dur,o),end=t+len,G=Math.max(0,gain),gg=g.gain;if(dur>buf.duration+.02)s.loop=true;
      const ramp=(t0,t1,a,b,sh)=>{for(let k=1;k<=16;k++){const x=k/16;gg.linearRampToValueAtTime(a+(b-a)*sh(x),t0+(t1-t0)*x)}};
      gg.setValueAtTime(0,t);if(fi>.005)ramp(t,t+fi,0,G,x=>x*x);else gg.linearRampToValueAtTime(G,t+.002);
      const fs=Math.max(t+Math.max(fi,.002),end-fo);gg.setValueAtTime(G,fs);ramp(fs,end,G,0,x=>1-(1-x)*(1-x));
      s.start(t);s.stop(end+.02);return end}}
};

/* ------------- Dread layer: horror sound-design controls shared by the melodic players ------------- */
const DREAD_PARAMS=[
  {id:'clash',label:'Clash',min:0,max:1,def:0},
  {id:'clashIv',label:'Clash interval',min:0,max:2,def:0,step:1,names:['Minor 2nd','Tritone','Major 7th']},
  {id:'drift',label:'Drift',min:0,max:1,def:0},
  {id:'air',label:'Breath',min:0,max:1,def:0},
  {id:'reso',label:'Haunt filter',min:0,max:1,def:0},
  {id:'ring',label:'Ring',min:0,max:1,def:0}];
const Dread={IV:[1,6,11],abs:null,
  voice(mod,ctx,out,t,m,dur,vel,p){
    const cl=+p.clash||0,dr=+p.drift||0,air=+p.air||0,rs=+p.reso||0,rg=+p.ring||0;
    if(!(cl||dr||air||rs||rg))return mod.voice(ctx,out,t,m,dur,vel,p);
    const f=mtof(m),bus=ctx.createGain(),srcs=[];
    const osc=fr=>{const o=ctx.createOscillator();o.frequency.value=fr;srcs.push(o);return o};
    let lfo=null;if(dr>0)lfo=osc(.06+Math.random()*.12);const sh=lfo?Math.max(0,Math.min(.03,t-ctx.currentTime-.004)):0,t0=t-sh;
    const lane=sign=>{if(!lfo)return bus;const d=ctx.createDelay(.2);d.delayTime.value=sh;const g=ctx.createGain();g.gain.value=sign*dr*sh*.85;lfo.connect(g).connect(d.delayTime);d.connect(bus);return d};
    let end=mod.voice(ctx,lane(1),t0,m,dur,vel,p)+sh;
    if(cl>0){const iv=this.IV[Math.round(p.clashIv||0)]||1;end=Math.max(end,mod.voice(ctx,lane(-1),t0,m+iv,dur,vel*cl*.75,p)+sh)}
    end+=lfo?.1:0;let x=bus;
    if(rg>0){const rm=ctx.createGain();rm.gain.value=1-rg;const ro=osc(f*2.41),rgG=ctx.createGain();rgG.gain.value=rg;ro.connect(rgG).connect(rm.gain);x.connect(rm);x=rm}
    if(rs>0){const pk=ctx.createBiquadFilter();pk.type='peaking';pk.frequency.value=900;pk.Q.value=4+rs*14;pk.gain.value=6+rs*16;const sl=osc(.03+Math.random()*.06),sg=ctx.createGain();sg.gain.value=1500;sl.connect(sg).connect(pk.detune);const pc=ctx.createGain();pc.gain.value=1/(1+rs*1.6);x.connect(pk);pk.connect(pc);x=pc}
    x.connect(out);
    if(air>0){if(!this.abs){const c=new Float32Array(1024);for(let i=0;i<1024;i++)c[i]=Math.abs(i/511.5-1);this.abs=c}
      /* breath: noise shaped into the note's own pitch (fundamental + octave), a soft aspiration band and slow flutter, following the note's loudness */
      const sh=ctx.createWaveShaper();sh.curve=this.abs;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=6;const eg=ctx.createGain();eg.gain.value=air*2.8;
      const n=ctx.createBufferSource();n.buffer=DSP.noise(ctx.sampleRate);n.loop=true;srcs.push(n);const sum=ctx.createGain();
      const band=(fc,q,lv)=>{const b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=fc;b.Q.value=q;const g=ctx.createGain();g.gain.value=lv*Math.sqrt(ctx.sampleRate/2/(fc/q))*.35;n.connect(b).connect(g).connect(sum)};
      const f0=Math.min(2400,Math.max(110,f));band(f0,9,1);band(Math.min(4800,f0*2),9,.55);band(Math.min(6000,f0*3),7,.2);band(1300,.9,.18);
      const soft=ctx.createBiquadFilter();soft.type='lowpass';soft.frequency.value=Math.min(5200,Math.max(1800,f0*5));soft.Q.value=.5;
      const fl=ctx.createGain();fl.gain.value=.8;const fo=osc(3.5+Math.random()*2),fog=ctx.createGain();fog.gain.value=.18;fo.connect(fog).connect(fl.gain);const so=osc(.15+Math.random()*.2),sog=ctx.createGain();sog.gain.value=.15;so.connect(sog).connect(fl.gain);
      const ng=ctx.createGain();ng.gain.value=0;bus.connect(sh).connect(lp).connect(eg).connect(ng.gain);sum.connect(soft).connect(fl).connect(ng).connect(out)}
    srcs.forEach(s=>{s.start(t);s.stop(end+.3)});return end}};
['shriek','requiem','limbo','lullaby'].forEach(k=>{const M=MODULE_CODE[k];if(M&&M.params)M.params.push(...DREAD_PARAMS.map(x=>({...x})))});
{const PX={
  shriek:{'Bleeding Strings':{clash:.2,drift:.35},'Stalker Tremolo':{reso:.35,drift:.2},'Cluster Dread':{clash:.55,clashIv:0,drift:.5},'Psycho Stabs':{clash:.4,clashIv:2,ring:.1},
    'The Descent':{drift:.6,reso:.25},'Swarm of Souls':{drift:.7,air:.2,clash:.25},'Haunted Quartet':{drift:.3,air:.15},'Spider Legs':{ring:.25,clash:.2,clashIv:1},
    'Tritone Procession':{art:0,swell:.4,dark:.5,clash:.45,clashIv:1,drift:.45,reso:.3,air:.15},'Breathing Bows':{swell:.6,dark:.6,air:.5,drift:.4,reso:.2}},
  requiem:{'Black Mass':{drift:.4,reso:.25},'Possessed Children':{clash:.35,clashIv:1,ring:.15,drift:.3},'Choir of the Damned':{clash:.3,drift:.45,reso:.2},'Cathedral Ghosts':{air:.35,drift:.35},
    'Humming Nuns':{air:.3,drift:.2},'Zombie Choir Hit':{ring:.3,clash:.3},'Dies Irae':{clash:.25,clashIv:1},'Monastery Chant':{drift:.2,air:.15},
    'Whispering Congregation':{swell:.5,dark:.6,breath:.8,air:.6,drift:.5,reso:.3},'Minor Second Mass':{swell:.4,clash:.5,clashIv:0,drift:.5,air:.2}},
  limbo:{'Ruins at Midnight':{drift:.35,air:.2},'Ghosts in the Walls':{air:.45,reso:.35,drift:.3},'Frozen Chapel':{drift:.3,reso:.2},'Abyss Below':{clash:.35,clashIv:1,drift:.5},
    'Rusted Asylum':{ring:.3,reso:.3},'Distant Mass':{air:.25,drift:.3},'Bowed Graves':{clash:.25,clashIv:0,drift:.4},
    'Breathing Dark':{dark:.7,air:.6,drift:.5,reso:.3},'Tritone Fog':{clash:.4,clashIv:1,drift:.6,reso:.25,air:.2}}};
 for(const k in PX){const M=MODULE_CODE[k];if(!M)continue;for(const n in PX[k]){if(M.presets[n])Object.assign(M.presets[n],PX[k][n]);else M.presets[n]={...PX[k][n]}}}}

/* ------------------------- Module registry -------------------------- */
const Modules={
  manifests:[],loaded:new Map(),_pending:new Map(),
  register(m){if(!this.manifests.find(x=>x.id===m.id))this.manifests.push(m)},
  manifest(id){return this.manifests.find(m=>m.id===id)},
  get(id){return this.loaded.get(id)},
  forKind(kind){return this.manifests.filter(m=>m.kind===kind)},
  /* load on demand: inline code (prototype) or a WordPress module script (src) */
  load(id){
    if(this.loaded.has(id))return Promise.resolve(this.loaded.get(id));
    if(this._pending.has(id))return this._pending.get(id);
    const man=this.manifest(id);if(!man)return Promise.reject(new Error('Unknown module '+id));
    const pr=new Promise((res,rej)=>{
      const done=code=>{const mod=Object.assign({id,manifest:man},code);if(code&&code.preload)try{code.preload()}catch(e){}this.loaded.set(id,mod);this._pending.delete(id);UI.engine();res(mod)};
      if(man.external){if(!BRIDGE){this._pending.delete(id);rej(new Error('The Castle Danger Studio Bridge plugin is not active'));return}BRIDGE.load(id).then(api=>done({api,params:[],presets:{}})).catch(e=>{this._pending.delete(id);rej(e)})}
      else if(man.src){window.CDStudio._wait[id]=done;const s=document.createElement('script');s.src=man.src;s.async=true;s.onerror=()=>{this._pending.delete(id);rej(new Error('Could not load '+man.name))};document.head.appendChild(s)}
      else setTimeout(()=>done(MODULE_CODE[id]),0);
    });
    this._pending.set(id,pr);return pr},
  gc(inUse){for(const id of [...this.loaded.keys()])if(!inUse.has(id)){const m=this.loaded.get(id);try{m.dispose&&m.dispose()}catch(e){}this.loaded.delete(id)}UI.engine()},
  defaults(mod,preset){const p={};mod.params.forEach(x=>p[x.id]=x.def);if(preset&&mod.presets[preset])Object.assign(p,mod.presets[preset]);return p}
};
window.CDStudio={_wait:{},defineModule(id,code){const w=this._wait[id];if(w){delete this._wait[id];w(code)}},registerManifest(m){Modules.register(m)}};

[
  {id:'lullaby',name:'Lullaby',kind:'synth',weight:1,maxVoices:12,tagline:'Cursed toy box',isNew:true,
   description:'A worn-out toy box: music box, toy piano, xylophone, kalimba, glockenspiel, carousel organ, recorder, toy organ and a hummed lullaby, all warped, rusted and out of tune. Innocent sounds made wrong are a horror classic.',
   bestFor:['Main melodies','Childlike themes','Intros','Quiet moments','Carnival creep'],
   learn:'A sweet sound playing a dark mode is instant unease — try your melody here first.'},
  {id:'ossuary',name:'Ossuary',kind:'perc',weight:1,maxVoices:16,tagline:'Bone percussion',isNew:true,
   description:'Heartbeats, bone snaps, clock ticks, chains, coffin knocks and a funeral bell — rhythm made from things that go bump. Add percussion sounds people make and share in Heresy, Abyss or Exhume as extra rows.',
   bestFor:['Heartbeat pulses','Ticking tension','Ritual rhythms'],
   learn:'Rhythm drives tension. A heartbeat that speeds up or a clock that ticks faster tells the listener something is coming.'},
  {id:'requiem',name:'Requiem',kind:'synth',weight:2,maxVoices:10,tagline:'Gothic choir',isNew:true,
   description:'A real sampled choir: ah, oh, hum and chant, with slow swells, divisi clusters and children\'s voices. The sound of cathedrals, black masses and possessed congregations. Also plays the choir and voice sounds people make and share in Heresy, Abyss or Exhume.',
   bestFor:['Choir pads','Gothic themes','Climaxes','Cathedral scenes'],
   learn:'Slow-swelling voices on a minor chord are the oldest trick in horror scoring. Hold the chords long and let the cathedral do the rest.'},
  {id:'shriek',name:'Shriek',kind:'synth',weight:2,maxVoices:12,tagline:'Strings & brass',isNew:true,
   description:'Plays strings and brass: a sampled string section that bows, trembles, swarms, screeches and slides, every Heresy factory sound, and the strings and brass sounds people make and share in Heresy, Abyss or Exhume.',
   bestFor:['Stabs','Tension clusters','Brass calls','Chase scenes','Descents'],
   learn:'Strings playing notes right next to each other sound like a scream held in. Short screeches on the beat are the jump scare.'},
  {id:'limbo',name:'Limbo',kind:'synth',weight:2,maxVoices:6,tagline:'Textures & synth sounds',isNew:true,
   description:'Plays bass, leads, pads, textures and drones: slow, evolving soundscapes (wind, ghost voices, frozen bells, rust and bowed metal), every Abyss and Exhume factory sound, and the sounds in those categories people make and share in Heresy, Abyss or Exhume.',
   bestFor:['Atmosphere','Intros','Under dialogue','Scene changes'],
   learn:'Texture is the room the horror lives in. Hold one long note per section and let it slowly change. Listeners feel it more than they hear it.'},
  {id:'graveyard',name:'Graveyard FX',kind:'sfx',weight:1,maxVoices:12,tagline:'Sound effects',
   description:'Built-in horror effects, FX sounds people make and share in Heresy, Abyss or Exhume, and the community library from the conjure_sounds repo.',
   bestFor:['Thunder','Creaks','Whispers','Rain & night ambience','Ravens, wolves & owls','Risers','Gunfire & explosions','Air raid sirens'],
   learn:'Sound effects tell a story the music can\'t — place them where you want the listener to jump. Long ambiences like rain or radio static sound best with a slow fade in and out.'}
].forEach(m=>Modules.register(m));
const BRIDGE=window.CDStudioBridge||null;
(window.CDStudioModules||[]).forEach(m=>Modules.register(m));
if(BRIDGE)BRIDGE.list().forEach(m=>Modules.register(Object.assign({},m,{external:true,maxVoices:16,tagline:m.tagline||'',bestFor:m.bestFor||[],learn:m.learn||''})));

/* ------------------------------ SFX lib ------------------------------ */
const SFX_REPO={owner:'etoney',repo:'conjure_sounds',branches:['main','master']};
function mkBuf(sec,fn){const sr=44100,len=Math.floor(sec*sr);const b=new AudioBuffer({length:len,sampleRate:sr,numberOfChannels:1});const d=b.getChannelData(0);fn(d,sr,len);
  let pk=0;for(let i=0;i<len;i++)pk=Math.max(pk,Math.abs(d[i]));if(pk>0){const k=.89/pk;for(let i=0;i<len;i++)d[i]*=k}return b}
function reso(f,sr,R){const o={y1:0,y2:0,a2:-R*R,set(f){this.a1=2*R*Math.cos(2*Math.PI*f/sr)},run(x){const y=x+this.a1*this.y1+this.a2*this.y2;this.y2=this.y1;this.y1=y;return y}};o.set(f);return o}
/* 1.8.4 Graveyard: loop-safe buffers, fades, improved and new built-in effects */
function mkLoop(sec,fn,xf){xf=xf||.5;return mkBuf(sec,(d,sr,len)=>{const N=Math.floor(xf*sr),tmp=new Float32Array(len+N);fn(tmp,sr,len+N);for(let i=0;i<len;i++)d[i]=tmp[i];for(let i=0;i<N;i++){const w=i/N;d[i]=tmp[i]*Math.sqrt(w)+tmp[len+i]*Math.sqrt(1-w)}})}
/* fade in/out for Graveyard clips (seconds): per-event fi/fo, else the sound's own default, else an automatic tail when a clip is cut short or looped */
function sfxFades(buf,dur,o){const len=dur>0?dur:buf.duration,df=buf._fade||[0,0];let fi=o&&o.fi!=null?Math.max(0,+o.fi):df[0],fo=o&&o.fo!=null?Math.max(0,+o.fo):(dur>0?Math.max(df[1],Math.min(1.5,Math.max(.08,len*.25))):Math.max(df[1],.01));
  const lim=len*.95;if(fi+fo>lim){const k=lim/(fi+fo);fi*=k;fo*=k}return[fi,Math.max(.006,fo),len]}
const BUILTIN_SFX=[
  {id:'thunder',name:'Distant thunder',gen:()=>mkBuf(4.5,(d,sr,len)=>{let b=0,r=0,tg=0;for(let i=0;i<len;i++){const t=i/sr;if(i%1500===0)tg=Math.random();r+=(tg-r)*.0008;b=(b+.02*(Math.random()*2-1))/1.02;const cr=t<.3?Math.exp(-t*14)*(Math.random()*2-1)*.05:0;d[i]=b*Math.exp(-t*.7)*(.35+r)+cr}})},
  {id:'creak',name:'Door creak',gen:()=>mkBuf(1.8,(d,sr,len)=>{const r1=reso(620,sr,.993),r2=reso(1340,sr,.99);let ph=0;const T=len/sr;for(let i=0;i<len;i++){const t=i/sr;const rate=35+110*Math.pow(Math.sin(Math.PI*t/T),2)+20*Math.sin(t*9);ph+=rate/sr;let x=0;if(ph>=1){ph-=1;x=Math.random()*.5+.5}r1.set(620+120*Math.sin(t*2.1));d[i]=(r1.run(x)*.6+r2.run(x)*.4)*Math.sin(Math.PI*t/T)}})},
  {id:'whisper',name:'Whispers',gen:()=>mkBuf(4,(d,sr,len)=>{const r=reso(2000,sr,.96),r2=reso(3200,sr,.95);const T=len/sr;for(let i=0;i<len;i++){const t=i/sr;r.set(1600+900*Math.sin(t*1.7)+400*Math.sin(t*5.3));const syl=Math.pow(Math.max(0,Math.sin(2*Math.PI*3.1*t+2*Math.sin(2*Math.PI*.6*t))),2);const x=Math.random()*2-1;d[i]=(r.run(x)+r2.run(x)*.6)*(.25+syl)*Math.sin(Math.PI*t/T)}})},
  {id:'heart',name:'Heartbeat',gen:()=>mkBuf(1.3,(d,sr,len)=>{let ph=[0,0];for(let i=0;i<len;i++){const t=i/sr;let v=0;[[0,1],[.3,.75]].forEach(([t0,a],k)=>{const u=t-t0;if(u>=0){const f=40+45*Math.exp(-u*25);ph[k]+=f/sr;v+=a*Math.sin(2*Math.PI*ph[k])*Math.exp(-u*11)}});d[i]=v}})},
  {id:'scrape',name:'Metal scrape',gen:()=>mkBuf(2.5,(d,sr,len)=>{const r1=reso(2400,sr,.995),r2=reso(4100,sr,.993),r3=reso(5900,sr,.99);const T=len/sr;for(let i=0;i<len;i++){const t=i/sr;const am=Math.pow(.5+.5*Math.sin(2*Math.PI*(28+10*Math.sin(t*1.3))*t),3);const x=(Math.random()*2-1)*am;r1.set(2400+300*t/T);d[i]=(r1.run(x)+r2.run(x)*.7+r3.run(x)*.4)*Math.pow(Math.sin(Math.PI*t/T),.6)}})},
  {id:'toll',name:'Church bell toll',gen:()=>mkBuf(6,(d,sr,len)=>{const f=98,P=[[.5,.5,.35],[1,1,.6],[1.19,.6,.9],[1.5,.45,1.1],[2,.5,.8],[2.52,.3,1.6],[3,.25,1.9],[4.17,.18,2.6]];for(let i=0;i<len;i++){const t=i/sr;let v=0;for(const[r,a,dc]of P)v+=a*Math.sin(2*Math.PI*f*r*t)*Math.exp(-t*dc);d[i]=v*Math.min(1,t*200)}})},
  {id:'riser',name:'Dread riser',gen:()=>mkBuf(3.5,(d,sr,len)=>{const r=reso(300,sr,.97);let ph=0;for(let i=0;i<len;i++){const u=i/len;r.set(300+5500*u*u);ph+=(70+700*u*u)/sr;const env=Math.pow(u,2.2)*(u>.97?(1-u)/.03:1);d[i]=(r.run(Math.random()*2-1)*.05+Math.sin(2*Math.PI*ph)*.6)*env}})},
  {id:'footsteps',name:'Footsteps on old floor',gen:()=>mkBuf(3.6,(d,sr,len)=>{const steps=[.15,1,1.85,2.7];const r1=reso(95,sr,.985),r2=reso(240,sr,.97),rc=reso(780,sr,.992);let lp=0;
    for(let i=0;i<len;i++){const t=i/sr;let x=0,c=0;for(const s of steps){const u=t-s;if(u>=0&&u<.25)x+=(Math.random()*2-1)*Math.exp(-u*38);if(u>=.06&&u<.5)c+=(Math.random()<.004?1:0)*Math.exp(-(u-.06)*6)}lp+=(x-lp)*.2;d[i]=r1.run(lp)*.5+r2.run(lp)*.25+rc.run(c)*.35}})},
  {id:'knock',name:'Three knocks',gen:()=>mkBuf(2.2,(d,sr,len)=>{const hits=[.1,.42,.74];const r1=reso(170,sr,.9985),r2=reso(410,sr,.997),r3=reso(980,sr,.993);
    for(let i=0;i<len;i++){const t=i/sr;let x=0;for(const h of hits){const u=t-h;if(u>=0&&u<.02)x+=(Math.random()*2-1)*(1-u/.02)}d[i]=r1.run(x)+r2.run(x)*.6+r3.run(x)*.25}})},
  {id:'chains',name:'Rattling chains',gen:()=>mkBuf(3,(d,sr,len)=>{const R=[reso(2300,sr,.998),reso(3400,sr,.997),reso(4700,sr,.996),reso(6100,sr,.995)];const T=len/sr;
    for(let i=0;i<len;i++){const t=i/sr;const dens=.0015+.006*Math.pow(Math.sin(Math.PI*t/T),2)*(.6+.4*Math.sin(t*7));const x=Math.random()<dens?(Math.random()*2-1):0;let v=0;R.forEach((r,k)=>{if(x&&Math.random()<.5)r.set([2300,3400,4700,6100][k]*(.9+Math.random()*.2));v+=r.run(x)});d[i]=v}})},
  {id:'wind',name:'Howling wind',gen:()=>mkBuf(7,(d,sr,len)=>{const r1=reso(500,sr,.996),r2=reso(900,sr,.994);let b=0;const T=len/sr;
    for(let i=0;i<len;i++){const t=i/sr;b=(b+.02*(Math.random()*2-1))/1.02;const w=Math.random()*2-1;r1.set(420+260*Math.sin(t*.9)+120*Math.sin(t*2.3));r2.set(780+330*Math.sin(t*.6+1)+90*Math.sin(t*3.1));
      const env=Math.pow(Math.sin(Math.PI*t/T),.7);d[i]=(r1.run(w)*.012+r2.run(w)*.008+b*.6)*env*(.6+.4*Math.sin(t*.45))}})},
  {id:'drips',name:'Cave drips',gen:()=>mkBuf(4,(d,sr,len)=>{const drops=[.1,.9,1.45,2.3,3.05];const f0=[900,1200,780,1050,1350];let echo=new Float32Array(Math.floor(sr*.23));
    for(let i=0;i<len;i++){const t=i/sr;let v=0;drops.forEach((s,k)=>{const u=t-s;if(u>=0&&u<.12){const f=f0[k]*(1+u*14);v+=Math.sin(2*Math.PI*f*u)*Math.exp(-u*45)}});const e=echo[i%echo.length];const y=v+e*.42;echo[i%echo.length]=y;d[i]=y}})},
  {id:'clock',name:'Clock ticking',gen:()=>mkBuf(4,(d,sr,len)=>{const rA=reso(2600,sr,.994),rB=reso(1900,sr,.994),rL=reso(320,sr,.996);
    for(let i=0;i<len;i++){const t=i/sr,k=Math.floor(t/.5),u=t-k*.5;const x=u<.004?(Math.random()*2-1):0;d[i]=(k%2?rB.run(x):rA.run(x))*.7+rL.run(x)*.5}})},
  {id:'stinger',name:'Shriek stinger',gen:()=>mkBuf(2.5,(d,sr,len)=>{const fs=[1240,1318,1397,1480];const ph=[0,0,0,0];
    for(let i=0;i<len;i++){const t=i/sr;let v=0;fs.forEach((f,k)=>{ph[k]+=f*(1+.012*Math.sin(2*Math.PI*(6.5+k)*t))/sr;ph[k]%=1;v+=(ph[k]*2-1)*.25});const bow=(Math.random()*2-1)*.08;
      d[i]=(v+bow)*Math.min(1,t*60)*Math.exp(-t*1.3)*(.8+.2*Math.sin(2*Math.PI*11*t))}})},
  {id:'boom',name:'Sub boom',gen:()=>mkBuf(3.5,(d,sr,len)=>{let ph=0,lp=0;for(let i=0;i<len;i++){const t=i/sr;const f=28+42*Math.exp(-t*3);ph+=f/sr;lp+=((Math.random()*2-1)-lp)*.05;
    d[i]=Math.sin(2*Math.PI*ph)*Math.exp(-t*.9)*Math.min(1,t*400)+lp*Math.exp(-t*7)*.8}})},
  {id:'growl',name:'Creature growl',gen:()=>mkBuf(3,(d,sr,len)=>{const F=[reso(450,sr,.985),reso(900,sr,.98),reso(2300,sr,.97)];let ph=0;const T=len/sr;
    for(let i=0;i<len;i++){const t=i/sr;const f=55+18*Math.sin(t*2.2)+12*(Math.random()-.5);ph+=f/sr;let x=0;if(ph>=1){ph-=1;x=1}x+=(Math.random()*2-1)*.08;F[0].set(420+120*Math.sin(t*1.6));
      const env=Math.pow(Math.sin(Math.PI*Math.min(1,t/T)),.5)*(.7+.3*Math.sin(t*5));d[i]=(F[0].run(x)+F[1].run(x)*.6+F[2].run(x)*.25)*env}})},
  {id:'breath',name:'Heavy breathing',gen:()=>mkBuf(4.4,(d,sr,len)=>{const r1=reso(900,sr,.95),r2=reso(1800,sr,.93);const seg=[[0,1.1,'in'],[1.2,1.0,'out'],[2.3,1.0,'in'],[3.4,.95,'out']];
    for(let i=0;i<len;i++){const t=i/sr;let a=0,fq=900;for(const[s,l,k]of seg){const u=(t-s)/l;if(u>=0&&u<=1){a=Math.sin(Math.PI*u)*(k==='in'?.7:1);fq=k==='in'?1100+300*u:800-200*u}}r1.set(fq);const x=Math.random()*2-1;d[i]=(r1.run(x)+r2.run(x)*.4)*a}})},
  {id:'musicbox',name:'Broken music box',gen:()=>mkBuf(5,(d,sr,len)=>{const notes=[[0,76],[.35,79],[.72,83],[1.15,81],[1.7,76],[2.4,74],[3.3,71]];const det=[0,.4,-.3,.7,-.6,1.1,-1.4];
    for(let i=0;i<len;i++){const t=i/sr;let v=0;notes.forEach(([s,m],k)=>{const u=t-s;if(u>=0){const f=440*Math.pow(2,(m-69+det[k])/12);v+=(Math.sin(2*Math.PI*f*u)+.35*Math.sin(2*Math.PI*f*3.98*u)*Math.exp(-u*9))*Math.exp(-u*2.2)}});d[i]=v}})},
  {id:'glass',name:'Glass shatter',gen:()=>mkBuf(2.4,(d,sr,len)=>{const R=[];for(let k=0;k<10;k++)R.push(reso(2500+Math.random()*7000,sr,.997));let hp=0,px=0;
    for(let i=0;i<len;i++){const t=i/sr;const n=Math.random()*2-1;hp=.9*(hp+n-px);px=n;const burst=hp*Math.exp(-t*18);let v=burst*.6;R.forEach(r=>{const x=Math.random()<.0009*Math.exp(-t*2.5)?(Math.random()*2-1):0;v+=r.run(x+burst*.02)*.5});d[i]=v}})},
  {id:'reverse',name:'Reverse swell',gen:()=>mkBuf(3,(d,sr,len)=>{let hp=0,px=0;const r=reso(5000,sr,.9);for(let i=0;i<len;i++){const u=i/len;const n=Math.random()*2-1;hp=.95*(hp+n-px);px=n;r.set(3000+5000*u);
    d[i]=(hp*.7+r.run(n)*.08)*Math.pow(u,3)*(u>.985?(1-u)/.015:1)}})},
  {id:'radio',name:'Radio static',gen:()=>mkBuf(5,(d,sr,len)=>{const r=reso(1200,sr,.9);let ph=0,tone=0,tf=600;for(let i=0;i<len;i++){const t=i/sr;if(i%Math.floor(sr*.35)===0){tone=Math.random()<.5?1:0;tf=300+Math.random()*1400}
    const n=Math.random()*2-1;const cr=Math.random()<.002?(Math.random()*2-1)*3:0;ph+=(tf+80*Math.sin(t*30))/sr;r.set(900+600*Math.sin(t*.8));d[i]=r.run(n)*.06+n*.15+cr*.4+tone*Math.sin(2*Math.PI*ph)*.25*(.5+.5*Math.sin(t*13))}})},
  {id:'scream',name:'Distant scream',gen:()=>mkBuf(2.6,(d,sr,len)=>{const F=[reso(800,sr,.99),reso(1250,sr,.985),reso(2700,sr,.98)];let ph=0;const T=len/sr;
    for(let i=0;i<len;i++){const t=i/sr,u=t/T;const f=(520+380*Math.sin(Math.PI*Math.min(1,u*1.3))-200*u)*(1+.03*Math.sin(2*Math.PI*7*t));ph+=f/sr;ph%=1;const x=(ph*2-1)+(Math.random()*2-1)*.25;
      const env=Math.min(1,t*12)*Math.pow(1-u,1.4);d[i]=(F[0].run(x)*.8+F[1].run(x)*.6+F[2].run(x)*.3)*env}})},
  {id:'flies',name:'Buzzing flies',gen:()=>mkBuf(4.5,(d,sr,len)=>{const fl=[[180,0],[215,1.7],[243,3.1]];const ph=[0,0,0];const r=reso(1500,sr,.9);const T=len/sr;
    for(let i=0;i<len;i++){const t=i/sr;let v=0;fl.forEach(([f,o],k)=>{const ff=f*(1+.08*Math.sin(t*(1.3+k*.7)+o)+.02*Math.sin(t*23+o));ph[k]+=ff/sr;ph[k]%=1;v+=(ph[k]*2-1)*(.4+.6*Math.pow(.5+.5*Math.sin(t*(.9+k*.4)+o),2))});
      d[i]=(v*.5+r.run(v)*.03)*Math.pow(Math.sin(Math.PI*t/T),.5)}})},
  {id:'gunshot',name:'Gunshot',gen:()=>mkBuf(2.4,(d,sr,len)=>{let lp=0,l2=0,ph=0;for(let i=0;i<len;i++){const t=i/sr,n=Math.random()*2-1;const crack=n*Math.exp(-t*85)*Math.min(1,t/.0006);ph+=(42+130*Math.exp(-t*28))/sr;const body=Math.sin(2*Math.PI*ph)*Math.exp(-t*13)*Math.min(1,t/.001);lp+=(n-lp)*.07;l2+=(lp-l2)*.25;const tail=l2*Math.exp(-t*2.4)*Math.min(1,t*40)*1.6;d[i]=crack*.85+body*.75+tail}
    for(const[dl,g]of[[.19,.32],[.47,.14]]){const D=Math.floor(dl*sr);let q=0;for(let i=len-1;i>=D;i--){d[i]+=d[i-D]*g}}})},
  {id:'gunfire',name:'Distant gunfire',gen:()=>mkBuf(6.5,(d,sr,len)=>{const sh=[.2,1.15,1.5,2.95,3.38,3.6,4.9,5.3];let a=0,b=0,ph=0;for(let i=0;i<len;i++){const t=i/sr,n=Math.random()*2-1;let x=0,s=0;for(const s0 of sh){const u=t-s0;if(u>=0&&u<.6){x+=n*Math.exp(-u*24)*Math.min(1,u/.003);s+=Math.exp(-u*9)}}a+=(x-a)*.09;b+=(a-b)*.09;ph+=55/sr;d[i]=b*3.2+Math.sin(2*Math.PI*ph)*s*.18}
    for(const[dl,g]of[[.38,.38],[.9,.2],[1.6,.1]]){const D=Math.floor(dl*sr);for(let i=len-1;i>=D;i--){d[i]+=d[i-D]*g}}})},
  {id:'machinegun',name:'Machine gun burst',gen:()=>mkBuf(3.6,(d,sr,len)=>{const sh=[];for(let t=.05;t<2.3;t+=1/13.5)sh.push([t+(Math.random()-.5)*.008,.75+Math.random()*.25]);let lp=0,l2=0,act=0,ph=[];for(let i=0;i<len;i++){const t=i/sr,n=Math.random()*2-1;let x=0,y=0;sh.forEach(([s0,g],k)=>{const u=t-s0;if(u>=0&&u<.25){x+=n*g*Math.exp(-u*150)*Math.min(1,u/.0005);ph[k]=(ph[k]||0)+(48+110*Math.exp(-u*40))/sr;y+=g*Math.sin(2*Math.PI*ph[k])*Math.exp(-u*30)}});act+=((t<2.3?1:0)-act)*(t<2.3?.0004:.00006);lp+=(n-lp)*.06;l2+=(lp-l2)*.3;d[i]=x*.8+y*.6+l2*act*1.1}
    for(const[dl,g]of[[.23,.3],[.55,.12]]){const D=Math.floor(dl*sr);for(let i=len-1;i>=D;i--){d[i]+=d[i-D]*g}}})},
  {id:'explosion',name:'Explosion',gen:()=>mkBuf(8,(d,sr,len)=>{const bl=[[0,1],[.55,.55],[1.25,.35]];let a=0,b=0,m=0,c=0,cl=0,ph=0,ph2=0,wob=1,wt=1;for(let i=0;i<len;i++){const t=i/sr,n=Math.random()*2-1;let crack=0,shock=0;bl.forEach(([s0,g],k)=>{const u=t-s0;if(u>=0&&u<2){crack+=g*n*Math.exp(-u*22)*Math.min(1,u/.002);shock+=g*Math.sin(2*Math.PI*(30*u+90*(1-Math.exp(-u*5))/5))*Math.exp(-u*2.4)*Math.min(1,u/.003)}});cl+=(crack-cl)*.45;ph+=(29+6*Math.exp(-t*.8))/sr;const sub=Math.sin(2*Math.PI*ph)*(1-Math.exp(-t*30))*Math.exp(-t*.5);if(i%3300===0)wt=.55+Math.random()*.9;wob+=(wt-wob)*.0003;a+=(n-a)*.03;b+=(a-b)*.03;const rumble=b*14*wob*(1-Math.exp(-t*12))*Math.exp(-t*.42);m+=(n-m)*.12;const roar=m*2.2*(1-Math.exp(-t*40))*Math.exp(-t*1.3);let p=0;if(t>.4&&Math.random()<.004*Math.exp(-(t-.4)*.9))p=Math.random()*2-1;c+=(p-c)*.3;d[i]=cl*1.1+shock*1.3+sub*1.2+rumble+roar+c*2.5}
    let pk=0;for(let i=0;i<len;i++)pk=Math.max(pk,Math.abs(d[i]));const dr=3.2,k=Math.tanh(dr);for(let i=0;i<len;i++)d[i]=Math.tanh(d[i]/pk*dr)/k;
    for(const[dl2,g]of[[.62,.28],[1.35,.14],[2.2,.07]]){const D=Math.floor(dl2*sr);for(let i=len-1;i>=D;i--){d[i]+=d[i-D]*g}}})},
  {id:'artillery',name:'Distant artillery',gen:()=>mkBuf(9,(d,sr,len)=>{const bo=[.3,3.3,5.8];let a=0,b=0,ph=0;for(let i=0;i<len;i++){const t=i/sr,n=Math.random()*2-1;let x=0,s=0;for(const s0 of bo){const u=t-s0;if(u>=0&&u<3){const e=Math.min(1,u/.02)*Math.exp(-u*3.2);x+=n*e;s+=e}}a+=(x-a)*.03;b+=(a-b)*.03;ph+=(34+8*Math.sin(t*.7))/sr;d[i]=b*7+Math.sin(2*Math.PI*ph)*s*.45}
    for(const[dl,g]of[[.65,.3],[1.4,.15]]){const D=Math.floor(dl*sr);for(let i=len-1;i>=D;i--){d[i]+=d[i-D]*g}}})},
  {id:'airraid',name:'Air raid siren',gen:()=>mkBuf(13,(d,sr,len)=>{let p1=0,p2=0,lp=0;const T=len/sr;for(let i=0;i<len;i++){const t=i/sr;let f;if(t<4)f=95+430*(1-Math.exp(-t*1.1))/(1-Math.exp(-4.4));else if(t<7)f=525+6*Math.sin(t*2.3);else f=95+430*Math.exp(-(t-7)*.42);f*=1+.004*Math.sin(t*31);p1=(p1+f/sr)%1;p2=(p2+f*1.19/sr)%1;let v=0;for(let k=1;k<=8;k++){const g=1/k;v+=g*Math.sin(2*Math.PI*k*p1)+g*.8*Math.sin(2*Math.PI*k*p2)}const amp=Math.pow(Math.min(1,Math.max(0,(f-95)/260)),.8)*(1+.08*Math.sin(t*5.2))*Math.min(1,(T-t)/.6);lp+=(v-lp)*.3;d[i]=lp*amp}
    for(const[dl,g]of[[.42,.3],[.95,.18],[1.7,.09]]){const D=Math.floor(dl*sr);for(let i=len-1;i>=D;i--){d[i]+=d[i-D]*g}}})}
];
const SFX_NEW={
  thunder:{id:'thunder',name:'Distant thunder',fade:[0,.8],gen:()=>mkBuf(4.5,(d,sr,len)=>{const B=[[0,1,.08]];let t0=.04;for(let k=0;k<7;k++){t0+=.12+Math.random()*.42;B.push([t0,.3+Math.random()*.7,.2+Math.random()*.5])}let m=0,m2=0,a=0,b=0,c=0,e1=0;const T=len/sr;
    for(let i=0;i<len;i++){const t=i/sr,n=Math.random()*2-1;let e=0;for(const[s,g,w]of B){const u=t-s;if(u>=0)e+=g*Math.min(1,u/(w*.25))*Math.exp(-u/w)}e1+=(e-e1)*.002;
      m+=(n-m)*.12;m2+=(m-m2)*.12;a+=(n-a)*.03;b+=(a-b)*.03;c+=(b-c)*.03;const crack=n*Math.exp(-t*14)*Math.min(1,t/.002)*(1+Math.sin(t*170));
      d[i]=(crack*.3+m2*e1*.4+b*e1*6+c*Math.exp(-t*.45)*4)*Math.min(1,(T-t)/.5)}})},
  whisper:{id:'whisper',name:'Whispers',fade:[.15,.6],gen:()=>mkBuf(4,(d,sr,len)=>{const V=[[700,1150,2600],[300,2250,3000],[600,1000,2450],[450,1800,2600],[360,850,2350],[500,1500,2500]];const T=len/sr;
    const voice=(off,lv)=>{const F=[reso(700,sr,.975),reso(1200,sr,.97),reso(2500,sr,.96)],cur=V[0].slice();let vi=0,sy=0,syT=0,s=0,sT=0,h=0,hx=0,nx=Math.floor(sr*(.05+off));
      for(let i=0;i<len;i++){const t=i/sr,n=Math.random()*2-1;if(i>=nx){nx=i+Math.floor(sr*(.07+Math.random()*.12));vi=Math.floor(Math.random()*V.length);const r=Math.random();syT=r<.22?0:.4+Math.random()*.6;sT=r>.78?1:0}
        for(let k=0;k<3;k++){cur[k]+=(V[vi][k]-cur[k])*.003;F[k].set(cur[k])}sy+=(syT-sy)*.005;s+=(sT-s)*.008;h=.3*(h+n-hx);hx=n;
        const g=t<off?0:Math.pow(Math.sin(Math.PI*Math.min(1,(t-off)/(T-off))),.35);d[i]+=((F[0].run(n)*.7+F[1].run(n)*.5+F[2].run(n)*.35)*.03*sy+h*s*.22)*g*lv}};
    voice(0,1);voice(.6,.55);voice(1.3,.35)})},
  radio:{id:'radio',name:'Radio static',fade:[.1,1.8],gen:()=>mkLoop(5,(d,sr,len)=>{const F=[reso(600,sr,.97),reso(1100,sr,.965),reso(2400,sr,.95)],VW=[[700,1150,2500],[350,2100,2900],[500,900,2400],[600,1700,2500]];
    let l1=0,l2=0,h=0,hx=0,q=.8,qT=.8,cr=0,crf=0,wp=0,wf=900,wT=900,wa=0,waT=0,vo=0,voT=0,vp=0,f0=130,vi=0,nx=0;
    for(let i=0;i<len;i++){const t=i/sr,n=Math.random()*2-1;l1+=(n-l1)*.38;l2+=(l1-l2)*.38;h=.958*(h+l2-hx);hx=l2;
      if(i>=nx){nx=i+Math.floor(sr*(.12+Math.random()*.25));qT=.4+Math.random()*.6;if(Math.random()<.25){wT=380+Math.random()*1900;waT=Math.random()<.55?.05+Math.random()*.05:0}voT=Math.random()<.4?.6+Math.random()*.4:0;vi=Math.floor(Math.random()*VW.length);f0=105+Math.random()*60}
      q+=(qT-q)*.0005;wf+=(wT-wf)*.00025;wa+=(waT-wa)*.0004;vo+=(voT-vo)*.002;
      if(Math.random()<.0012)cr=(Math.random()*2-1)*(Math.random()<.12?2.6:1);cr*=.9;crf+=(cr-crf)*.55;wp=(wp+wf/sr)%1;
      vp+=f0*(1+.04*Math.sin(t*5.5))/sr;let x=0;if(vp>=1){vp-=1;x=1}for(let k=0;k<3;k++)F[k].set(VW[vi][k]*(1+.03*Math.sin(t*3+k)));
      const v=(F[0].run(x)*.5+F[1].run(x)*.35+F[2].run(x)*.2)*.0125*vo*(.6+.4*Math.sin(2*Math.PI*4.2*t));
      d[i]=h*.5*q+crf*.55+Math.sin(2*Math.PI*wp)*wa+v*q+(Math.sin(2*Math.PI*120*t)*.03+Math.sin(2*Math.PI*240*t)*.015)*q}},.6)},
  rain:{id:'rain',isNew:true,name:'Rain on gravestones',fade:[.8,2],gen:()=>mkLoop(8,(d,sr,len)=>{const T=len/sr;
    for(let k=0,N=Math.floor(T*170);k<N;k++){const s=Math.floor(Math.random()*len),a=Math.pow(Math.random(),2.2)*.5,f=1600+Math.random()*2800,dc=60+Math.random()*90,L=Math.floor(sr*.03);let ph=0;
      for(let j=0;j<L&&s+j<len;j++){const u=j/sr;ph+=f*(1+u*22)/sr;d[s+j]+=a*(Math.sin(2*Math.PI*ph)*Math.exp(-u*dc)+(j<40?(Math.random()*2-1)*(1-j/40)*.8:0))}}
    let l=0,h=0,hx=0,sw=0;for(let i=0;i<len;i++){const n=Math.random()*2-1;l+=(n-l)*.5;h=.94*(h+l-hx);hx=l;sw+=((Math.random()*2-1)-sw)*.00005;d[i]+=h*(.22+sw*3)}},1)},
  raven:{id:'raven',isNew:true,name:'Raven caws',gen:()=>mkBuf(3.4,(d,sr,len)=>{const caws=[[.08,.36,520],[.62,.32,500],[1.12,.42,470],[2.15,.3,540]];const F=[reso(1150,sr,.985),reso(1700,sr,.975),reso(2900,sr,.96)];let ph=0;
    for(let i=0;i<len;i++){const t=i/sr;let a=0,f=500;for(const[s,l,f0]of caws){const u=t-s;if(u>=0&&u<l){a=Math.min(1,u/.02)*Math.pow(1-u/l,.6)*(u<l*.3?1:.85);f=f0*(1.08-.22*u/l)}}
      ph+=f*(1+.05*(Math.random()-.5))/sr;let x=0;if(ph>=1){ph-=1;x=1}x+=(Math.random()*2-1)*.15*(1+Math.sin(2*Math.PI*70*t));const r=1+.3*Math.sin(2*Math.PI*f*.5*t);
      d[i]=(F[0].run(x)*.6+F[1].run(x)*.5+F[2].run(x)*.25)*a*r}
    for(const[dl,g]of[[.21,.18],[.47,.08]]){const D=Math.floor(dl*sr);for(let i=len-1;i>=D;i--)d[i]+=d[i-D]*g}})},
  wolf:{id:'wolf',isNew:true,name:'Wolf howl',fade:[.05,.8],gen:()=>mkBuf(6,(d,sr,len)=>{const H=(t0,sc,lv)=>{let ph=0,b=0;const L=4.2*sc;for(let i=Math.floor(t0*sr);i<len;i++){const u=Math.max(0,(i/sr-t0)/L);if(u>1)break;
      let f=u<.15?330+250*Math.pow(u/.15,.7):u<.75?580+15*Math.sin(u*9):580-200*Math.pow((u-.75)/.25,1.5);f=f*sc*(1+.012*Math.sin(2*Math.PI*5.2*u*L));ph+=f/sr;b+=((Math.random()*2-1)-b)*.3;
      const env=Math.min(1,u/.08)*Math.pow(1-u,.5)*(1-.15*Math.cos(Math.PI*2*u));d[i]+=(Math.sin(2*Math.PI*ph)+.28*Math.sin(4*Math.PI*ph)+.08*Math.sin(6*Math.PI*ph)+b*.05)*env*lv}};
    H(.05,1,1);H(1.4,.93,.35);for(const[dl,g]of[[.33,.3],[.71,.18],[1.2,.1]]){const D=Math.floor(dl*sr);for(let i=len-1;i>=D;i--)d[i]+=d[i-D]*g}})},
  owl:{id:'owl',isNew:true,name:'Owl hoots',gen:()=>mkBuf(4,(d,sr,len)=>{const hs=[[.1,.32],[.62,.16],[.82,.16],[1.05,.55],[2.5,.32]];let ph=0,b=0;
    for(let i=0;i<len;i++){const t=i/sr;let a=0,f=360;for(const[s,l]of hs){const u=t-s;if(u>=0&&u<l){const x=u/l;a=Math.min(1,x/.18)*Math.pow(1-x,.8);f=375-35*x}}ph+=f/sr;b+=((Math.random()*2-1)-b)*.15;
      d[i]=(Math.sin(2*Math.PI*ph)+.12*Math.sin(4*Math.PI*ph)+b*.12)*a}for(const[dl,g]of[[.27,.22],[.6,.1]]){const D=Math.floor(dl*sr);for(let i=len-1;i>=D;i--)d[i]+=d[i-D]*g}})},
  fire:{id:'fire',isNew:true,name:'Crackling torch fire',fade:[.6,1.6],gen:()=>mkLoop(6,(d,sr,len)=>{let a=0,b=0,w=1,wT=1,c=0,p=0;const R=[reso(2600,sr,.9),reso(4200,sr,.88)],P=reso(420,sr,.97);
    for(let i=0;i<len;i++){const n=Math.random()*2-1;a+=(n-a)*.05;b+=(a-b)*.08;if(i%2000===0)wT=.6+Math.random()*.8;w+=(wT-w)*.0004;
      if(Math.random()<.0016)c=(Math.random()*2-1);c*=.82;if(Math.random()<.00012)p=(Math.random()<.5?-1:1)*2;p*=.9;R[0].set(2000+Math.random()*1800);
      d[i]=b*2.2*w+(R[0].run(c)+R[1].run(c)*.6)*.12+P.run(p)*.035+n*.012*w}},.8)},
  moan:{id:'moan',isNew:true,name:'Ghostly moan',fade:[.4,1.2],gen:()=>mkBuf(5.5,(d,sr,len)=>{const T=len/sr;const V=(det,lv,dl)=>{const F=[reso(380,sr,.992),reso(800,sr,.988),reso(2400,sr,.98)];let ph=0;
      for(let i=Math.floor(dl*sr);i<len;i++){const t=i/sr-dl,u=t/(T-dl);if(u>1)break;const f=(150+40*Math.sin(Math.PI*u)-30*u)*det*(1+.015*Math.sin(2*Math.PI*4.5*t)+.03*Math.sin(t*1.3));ph+=f/sr;let x=0;if(ph>=1){ph-=1;x=1}
        x+=(Math.random()*2-1)*.012;F[0].set(330+120*Math.sin(Math.PI*u*1.5));F[1].set(700+250*Math.sin(Math.PI*u));const env=Math.pow(Math.sin(Math.PI*u),1.2)*(.75+.25*Math.sin(t*2.3+det*9));
        d[i]+=(F[0].run(x)+F[1].run(x)*.45+F[2].run(x)*.08)*env*lv}};V(1,1,0);V(1.5,.4,.5);V(.996,.5,.9)})},
  slam:{id:'slam',isNew:true,name:'Door slam',gen:()=>mkBuf(2.6,(d,sr,len)=>{const R=[reso(78,sr,.9992),reso(142,sr,.999),reso(390,sr,.997),reso(720,sr,.993)],L=[reso(3100,sr,.998),reso(4700,sr,.997)];let lp=0;
    for(let i=0;i<len;i++){const t=i/sr,n=Math.random()*2-1;const hit=t<.012?n*(1-t/.012):0;lp+=(hit-lp)*.3;const lat=(Math.abs(t-.09)<.003||Math.abs(t-.16)<.002)?n:0;
      d[i]=R[0].run(lp)*.9+R[1].run(lp)*.6+R[2].run(lp)*.35+R[3].run(hit)*.2+(L[0].run(lat)+L[1].run(lat)*.6)*.08+n*Math.exp(-t*40)*.15}
    for(const[dl,g]of[[.11,.25],[.29,.16],[.55,.08]]){const D=Math.floor(dl*sr);for(let i=len-1;i>=D;i--)d[i]+=d[i-D]*g}})},
  crypt:{id:'crypt',isNew:true,name:'Crypt lid sliding',fade:[.05,.4],gen:()=>mkBuf(4,(d,sr,len)=>{const R=[reso(190,sr,.995),reso(470,sr,.993),reso(960,sr,.99),reso(1900,sr,.985)],B=[reso(60,sr,.9993),reso(110,sr,.999)];let ph=0,g=0,lp=0;
    for(let i=0;i<len;i++){const t=i/sr,n=Math.random()*2-1;const on=t>.1&&t<2.9?1:0;g+=(on-g)*.0015;const rate=40+70*Math.random()*(.5+.5*Math.sin(t*3.7));ph+=rate/sr;let x=n*.15;if(ph>=1){ph-=1;x+=(Math.random()*2-1)*2}
      lp+=(x-lp)*.4;const th=t>=3&&t<3.015?n*(1-(t-3)/.015):0;d[i]=(R[0].run(lp)*.5+R[1].run(lp)*.4+R[2].run(lp)*.25+R[3].run(x)*.1)*g*(.7+.3*Math.sin(t*11))+B[0].run(th)*.04+B[1].run(th)*.03}})},
  chimes:{id:'chimes',isNew:true,name:'Haunted wind chimes',fade:[.05,1.5],gen:()=>mkBuf(7,(d,sr,len)=>{const notes=[69,70,75,76,81,82,87];const P=[[1,1,.9],[2.76,.5,1.5],[5.4,.25,2.4],[8.93,.12,3.6]];
    for(let k=0;k<16;k++){const s=Math.random()*5,m=notes[Math.floor(Math.random()*notes.length)],f=440*Math.pow(2,(m-69)/12)*(1+(Math.random()-.5)*.006),a=.25+Math.random()*.75*(1-s/6),st=Math.floor(s*sr);
      for(const[r,g,dc]of P){const w=2*Math.PI*f*r/sr,cw=Math.cos(w),sw=Math.sin(w),dk=Math.exp(-dc/sr);let c=Math.cos(r),q=Math.sin(r),A=g*a;for(let i=st;i<len&&A>1e-4;i++){const u=i-st;d[i]+=q*A*Math.min(1,u/40);const c2=c*cw-q*sw;q=c*sw+q*cw;c=c2;A*=dk}}}
    const D=Math.floor(.0037*sr);for(let i=0;i<len;i++){const ph=Math.sin(2*Math.PI*.7*i/sr);if(i>=D)d[i]+=d[i-D]*.12*ph}})},
  crickets:{id:'crickets',isNew:true,name:'Night crickets',fade:[.8,1.5],gen:()=>mkLoop(6,(d,sr,len)=>{
    for(const[f,rate,lv,off]of[[4300,2.1,1,0],[4650,1.7,.6,.3],[3950,2.6,.4,.7],[5100,1.3,.25,.1]]){let ph=0;for(let i=0;i<len;i++){const t=i/sr,c=((t*rate+off)%1);let a=0;if(c<.22){const p=(c/.22)*3,fr=p%1;a=Math.sin(Math.PI*Math.min(1,fr/.8))*(fr<.8?1:0)}ph+=f*(1+.004*Math.sin(t*7))/sr;d[i]+=Math.sin(2*Math.PI*ph)*a*lv*.5}}
    let l=0;for(let i=0;i<len;i++){l+=((Math.random()*2-1)-l)*.02;d[i]+=l*.6}},.5)},
  heartfast:{id:'heartfast',isNew:true,name:'Racing heartbeat',gen:()=>mkBuf(4.4,(d,sr,len)=>{const beats=[];let t=.05,bpm=88;while(t<4){beats.push(t);t+=60/bpm;bpm=Math.min(165,bpm*1.11)}
    for(const b of beats)for(const[o,a]of[[0,1],[.17,.7]]){let ph=0;const st=Math.floor((b+o)*sr);for(let i=st;i<Math.min(len,st+sr*.35);i++){const u=(i-st)/sr;const f=38+50*Math.exp(-u*25);ph+=f/sr;d[i]+=a*Math.sin(2*Math.PI*ph)*Math.exp(-u*12)*Math.min(1,u*300)}}})},
  bats:{id:'bats',isNew:true,name:'Bat swarm',fade:[.3,.8],gen:()=>mkBuf(3.5,(d,sr,len)=>{const T=len/sr;let a=0,b=0;
    for(let i=0;i<len;i++){const t=i/sr,n=Math.random()*2-1;a+=(n-a)*.15;b+=(a-b)*.3;const env=Math.pow(Math.sin(Math.PI*t/T),.8);const fl=Math.pow(.5+.5*Math.sin(2*Math.PI*(14+3*Math.sin(t*2))*t),3)+Math.pow(.5+.5*Math.sin(2*Math.PI*(17.5)*t+1),3)*.7;d[i]=b*fl*env*.5}
    for(let k=0;k<26;k++){const s=Math.random()*(T-.2),f0=7500+Math.random()*3500,L=.025+Math.random()*.03,st=Math.floor(s*sr),A=.15+Math.random()*.25*Math.sin(Math.PI*s/T);let ph=0;
      for(let i=0;i<L*sr&&st+i<len;i++){const u=i/sr/L;ph+=f0*(1-.35*u)/sr;d[st+i]+=Math.sin(2*Math.PI*ph)*Math.sin(Math.PI*u)*A}}})},
  rope:{id:'rope',isNew:true,name:'Hangman\'s rope creak',fade:[.2,.8],gen:()=>mkBuf(6,(d,sr,len)=>{const r1=reso(310,sr,.996),r2=reso(780,sr,.993),r3=reso(1450,sr,.99);let ph=0;
    for(let i=0;i<len;i++){const t=i/sr,sw=Math.sin(2*Math.PI*t/2.6);const sp=Math.abs(Math.cos(2*Math.PI*t/2.6));const act=Math.max(0,sp-.35)/.65;const rate=18+70*act;ph+=rate/sr;let x=0;if(ph>=1){ph-=1;x=(.6+Math.random()*.4)*act}
      r1.set(300+40*sw);d[i]=(r1.run(x)*.6+r2.run(x)*.35+r3.run(x)*.15)}})}
};
BUILTIN_SFX.forEach((x,i)=>{if(SFX_NEW[x.id]){BUILTIN_SFX[i]=SFX_NEW[x.id];delete SFX_NEW[x.id]}});BUILTIN_SFX.push(...Object.values(SFX_NEW));
const SFX={
  bufs:new Map(),repo:{status:'idle',items:[],branch:null,error:''},
  name(id){if(!id)return'';if(String(id).startsWith('cs:')){const r=Shots.rec(id);return r?r.name:'Shared sound'}const b=BUILTIN_SFX.find(x=>x.id===id);if(b)return b.name;const r=this.repo.items.find(x=>x.id===id);return r?r.name:id.replace(/^repo:/,'').split('/').pop()},
  get(id){return this.bufs.get(id)},
  async ensure(id){if(this.bufs.has(id))return this.bufs.get(id);
    if(id.startsWith('cs:')){let r=Shots.rec(id);if(!r){await PlayerLib.load();r=Shots.rec(id)}if(!r)throw new Error('Unknown sound '+id);const buf=await Shots.ensure(r,'fx');this.bufs.set(id,buf);return buf}
    const b=BUILTIN_SFX.find(x=>x.id===id);if(b){const buf=b.gen();if(b.fade)buf._fade=b.fade;this.bufs.set(id,buf);return buf}
    if(id.startsWith('repo:')){let item=this.repo.items.find(x=>x.id===id);const path=id.slice(5);
      const url=item?item.url:`https://raw.githubusercontent.com/${SFX_REPO.owner}/${SFX_REPO.repo}/${this.repo.branch||'main'}/${path.split('/').map(encodeURIComponent).join('/')}`;
      const res=await fetch(url);if(!res.ok)throw new Error('HTTP '+res.status);Engine.init();const buf=await Engine.ctx.decodeAudioData(await res.arrayBuffer());this.bufs.set(id,buf);return buf}
    throw new Error('Unknown sound '+id)},
  async listRepo(){if(this.repo.status==='loading'||this.repo.status==='ok')return;this.repo.status='loading';
    for(const br of SFX_REPO.branches){try{const r=await fetch(`https://api.github.com/repos/${SFX_REPO.owner}/${SFX_REPO.repo}/git/trees/${br}?recursive=1`);
      if(!r.ok){this.repo.error='GitHub said '+r.status;continue}const j=await r.json();
      this.repo.items=(j.tree||[]).filter(x=>x.type==='blob'&&!/^instruments\//.test(x.path)&&/\.(wav|mp3|ogg|flac|m4a)$/i.test(x.path)).map(x=>({id:'repo:'+x.path,
        name:x.path.split('/').pop().replace(/\.[^.]+$/,'').replace(/[_-]+/g,' '),folder:x.path.includes('/')?x.path.split('/').slice(0,-1).join('/'):'',
        url:`https://raw.githubusercontent.com/${SFX_REPO.owner}/${SFX_REPO.repo}/${br}/${x.path.split('/').map(encodeURIComponent).join('/')}`}));
      this.repo.branch=br;this.repo.status='ok';return}catch(e){this.repo.error=e.message||'network error'}}
    this.repo.status='error'}
};

/* ------------------------------- Engine ------------------------------ */
function buildMaster(ctx){const master=ctx.createGain();master.gain.value=.5;const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=28;hp.Q.value=.7;const mud=ctx.createBiquadFilter();mud.type='peaking';mud.frequency.value=320;mud.Q.value=1;mud.gain.value=-1;
  const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=2.5;comp.knee.value=10;comp.attack.value=.02;comp.release.value=.25;
  const lim=ctx.createDynamicsCompressor();lim.threshold.value=-2;lim.ratio.value=20;lim.knee.value=0;lim.attack.value=.002;lim.release.value=.12;const out=ctx.createGain();out.gain.value=.89;
  const conv=ctx.createConvolver();conv.buffer=DSP.space(ctx.sampleRate,(Project.p&&Project.p.space)||'hall');const revIn=ctx.createGain(),revOut=ctx.createGain();revOut.gain.value=.8;
  revIn.connect(conv).connect(revOut).connect(master);hp.connect(mud).connect(comp).connect(lim).connect(out).connect(ctx.destination);const gIn=ctx.createGain();gIn.connect(hp);const mfx=fxChain(ctx,master,gIn);let an=null;if(ctx.createAnalyser){an=ctx.createAnalyser();an.fftSize=512;out.connect(an)}return{master,revIn,conv,analyser:an,masterFx:l=>mfx.apply(l),glitchIn:gIn,comp,post:hp,rawMode(){hp.frequency.value=5;mud.gain.value=0;comp.threshold.value=0;comp.ratio.value=1;comp.knee.value=0;lim.threshold.value=0;lim.ratio.value=1;out.gain.value=1}}}
function buildChain(ctx,master,revIn){const input=ctx.createGain(),pan=ctx.createStereoPanner(),send=ctx.createGain();pan.connect(master);const fxc=fxChain(ctx,input,pan);pan.connect(send).connect(revIn);
  return{input,pan,send,applyFx:l=>fxc.apply(l),set(tr,now){const t=now||ctx.currentTime;input.gain.setTargetAtTime(trOn(tr)?tr.vol:0,t,.015);pan.pan.setTargetAtTime(tr.pan||0,t,.02);send.gain.setTargetAtTime(tr.rev,t,.02)},
    kill(){try{input.gain.setTargetAtTime(0,ctx.currentTime,.02)}catch(e){}setTimeout(()=>{try{input.disconnect();pan.disconnect();send.disconnect()}catch(e){}},200)}}}
const audible=(t,all)=>!t.mute&&(!all.some(x=>x.solo)||t.solo);
const trOn=tr=>{if(!tr||/~/.test(tr.id))return true;const all=(typeof Project!=='undefined'&&Project.p&&Project.p.tracks)||[];return all.some(x=>x.id===tr.id)?audible(tr,all):!tr.mute};

const Engine={
  renders:new Map(),liveMods:new Set(),
  ctx:null,chains:new Map(),playing:false,voices:[],perTrack:new Map(),dropped:0,MAX_VOICES:48,CPU_BUDGET:14,startStep:0,queue:[],loop:true,
  init(){if(this.ctx)return;const AC=window.AudioContext||window.webkitAudioContext;this.ctx=new AC({latencyHint:'interactive'});const m=buildMaster(this.ctx);Object.assign(this,m);this.masterFx(Project.p.masterFx)},
  setSpace(){if(this.ctx&&this.conv)this.conv.buffer=DSP.space(this.ctx.sampleRate,(Project.p&&Project.p.space)||'hall')},
  applyFx(sel){if(!this.ctx)return;if(sel==='master'){this.masterFx(Project.p.masterFx);return}const tr=Project.track(sel);if(!tr)return;const c=this.chains.get(tr.id);if(c)c.applyFx(tr.fx);const e=this.chains.get(tr.id+'~ed');if(e)e.applyFx(tr.fx)},
  async resume(){this.init();if(this.ctx.state!=='running')await this.ctx.resume()},
  chain(tr){let c=this.chains.get(tr.id);if(!c){c=buildChain(this.ctx,this.master,this.revIn);this.chains.set(tr.id,c);c.applyFx(tr.fx);c.input.gain.value=trOn(tr)?tr.vol:0;c.pan.pan.value=tr.pan||0;c.send.gain.value=tr.rev}else c.set(tr);return c},
  allowVoice(trId,maxV){const now=this.ctx.currentTime;this.voices=this.voices.filter(e=>e>now);let a=(this.perTrack.get(trId)||[]).filter(e=>e>now);
    if(this.voices.length>=this.MAX_VOICES||a.length>=maxV){this.dropped++;this.perTrack.set(trId,a);return null}this.perTrack.set(trId,a);return a},
  noteOn(tr,mod,t,n,sx){const man=mod.manifest;const a=this.allowVoice(tr.id,man.maxVoices||8);if(!a)return;const c=this.chain(tr);
    try{const end=Dread.voice(mod,this.ctx,c.input,t,n.m,n.l*sx,n.v,tr.params);this.voices.push(end);a.push(end)}catch(e){console.warn(e)}},
  sfxOn(tr,mod,t,ev){const buf=SFX.get(ev.id);if(!buf)return;const a=this.allowVoice(tr.id,12);if(!a)return;const end=mod.play(this.ctx,this.chain(tr).input,t,buf,ev.g,ev.l?ev.l*SXA(ev.s||0):0,ev);this.voices.push(end);a.push(end)},
  audition(tr,m){const mod=Modules.get(tr.moduleId);if(mod&&mod.manifest.external){mod.api.noteOn(m,.85);setTimeout(()=>mod.api.noteOff(m),380);return}if(!this.ctx)return;if(!mod||!mod.voice)return;this.noteOn(tr,mod,this.ctx.currentTime+.01,{m,l:2,v:.85},60/Project.p.bpm/4)},
  renderKey(tr){const p=Project.p;return JSON.stringify([tr.moduleId,tr.patch,tr.notes,p.bpm,p.bars,p.meter,p.tempo||0])},
  async ensureRendered(tr){const k=this.renderKey(tr),c=this.renders.get(tr.id);if(c&&c.key===k)return c.buf;
    const mod=await Modules.load(tr.moduleId),api=mod.api,sx=60/Project.p.bpm/4;const prev=api.getPatch();if(tr.patch)api.setPatch(tr.patch);else tr.patch=prev;
    toast(`Rendering ${mod.manifest.name} — ${(roleOf(tr.role)||{}).label||''}…`,30000);let buf=null;
    try{if(tr.notes.length)buf=await api.render(tr.notes.map(n=>({t:TT(n.s),d:TT(n.s+n.l)-TT(n.s),m:n.m,v:n.v})),TT(Project.p.bars*SPB()))}finally{try{api.setPatch(prev)}catch(e){}}
    this.renders.set(tr.id,{key:k,buf});toast('Ready',900);return buf},
  async prepare(tracks){await Promise.all(tracks.map(t=>Modules.load(t.moduleId)));
    {const rd=tracks.map(t=>{const md=Modules.get(t.moduleId);return md&&md.ready?md.ready(t):null}).filter(Boolean);if(rd.length){const tm=setTimeout(()=>toast('Loading choir and string samples…',4000),500);try{await Promise.race([Promise.all(rd),new Promise(r=>setTimeout(r,20000))])}catch(e){}clearTimeout(tm)}}
    for(const t of tracks){const m=Modules.manifest(t.moduleId);if(m&&m.external&&!t.__live){try{await this.ensureRendered(t)}catch(e){toast('Could not render '+m.name+': '+e.message,6000)}}}const ids=new Set();tracks.forEach(t=>(t.events||[]).forEach(e=>e.id&&ids.add(e.id)));
    for(const id of ids){try{await SFX.ensure(id)}catch(e){toast('Could not load sound: '+SFX.name(id))}}},
  async play(getTracks,{loop=true,from=null}={}){await this.resume();this.stop(true);this.getTracks=getTracks;await this.prepare(getTracks());await GLITCH.ensure(this.ctx,this,null,getTracks());if(this.glitchNode)try{this.glitchNode.port.postMessage({t:'go'})}catch(e){}
    this.loop=loop;this.step=from!=null?from:this.startStep;this.firstStep=this.step;this.nextTime=this.ctx.currentTime+.06;this.queue=[];this.playing=true;this.ending=false;
    this.timer=setInterval(()=>this.tick(),25);this.tick();UI.transport()},
  tick(){if(!this.playing)return;const ctx=this.ctx,total=Project.p.bars*SPB(),sx=60/Project.p.bpm/4,ahead=ctx.currentTime+.12;
    while(!this.ending&&this.nextTime<ahead){if(this.step>=total){if(this.loop)this.step=0;else{this.ending=true;break}}
      const sxs=SXA(this.step);this.scheduleStep(this.step,this.nextTime,sxs);this.queue.push([this.nextTime,this.step]);this.step++;this.nextTime+=sxs}
    if(this.ending&&ctx.currentTime>=this.nextTime)this.stop()},
  scheduleStep(step,time,sx){if((this.metro||this.userMetro)&&isBeat(step))this.click(time,step%SPB()===0);const tracks=this.getTracks();tracks.forEach(tr=>{const mod=Modules.get(tr.moduleId);if(!mod)return;if(!audible(tr,tracks)&&!(mod.manifest.external&&!tr.__live))return;
    if(mod.manifest.external){
      if(tr.__live){(tr.notes||[]).forEach(n=>{if(n.s===step)this.liveNote(mod,time,n,sx)})}
      else if(step===0||step===this.firstStep){const c=this.renders.get(tr.id);if(c&&c.buf&&TT(step)<c.buf.duration){const s=this.ctx.createBufferSource();s.buffer=c.buf;s.connect(this.chain(tr).input);s.start(time,TT(step))}}
      return}
    if(mod.manifest.kind==='glitch'){if(this.glitchNode)(tr.events||[]).forEach(e=>{if(e.s===step)this.glitchNode.port.postMessage({t:'ev',at:time,dur:(e.l||8)*sx,type:e.type,p:e.p||{},sx,hold:glSec(glHold(tracks,e,Project.p.bars*SPB(),this.loop),sx)})})}
    else if(mod.manifest.kind==='sfx'){(tr.events||[]).forEach(e=>{if(e.s===step)this.sfxOn(tr,mod,time,e)})}
    else (tr.notes||[]).forEach(n=>{if(n.s===step)this.noteOn(tr,mod,time,n,sx)})})},
  click(t,acc){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.value=acc?1760:1180;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,(acc?.6:.34)*(this.metroVol==null?.7:this.metroVol)),t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.06);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.07)},
  liveNote(mod,time,n,sx){const d=Math.max(0,(time-this.ctx.currentTime)*1000),api=mod.api;this.liveMods.add(api);
    setTimeout(()=>{if(this.playing)api.noteOn(n.m,n.v)},d);setTimeout(()=>api.noteOff(n.m),d+Math.max(30,n.l*sx*1000-15))},
  stop(quiet){clearInterval(this.timer);this.liveMods.forEach(a=>{try{a.allOff()}catch(e){}});this.liveMods.clear();if(this.glitchNode)try{this.glitchNode.port.postMessage({t:'clear'})}catch(e){}const was=this.playing;this.playing=false;this.queue=[];this.chains.forEach(c=>c.kill());this.chains.clear();this.voices=[];this.perTrack.clear();if(!quiet||was)UI.transport()},
  position(){if(!this.playing||!this.queue.length)return null;const now=this.ctx.currentTime;while(this.queue.length>1&&this.queue[1][0]<=now)this.queue.shift();
    const [t,s]=this.queue[0];if(t>now)return null;const sx=SXA(s);return s+clamp((now-t)/sx,0,1)},
  activeVoices(){if(!this.ctx)return 0;const now=this.ctx.currentTime;return this.voices.filter(e=>e>now).length},
  async renderMix(repeats,only,opt){const p=Project.p,tracks=p.tracks;await this.prepare(only?tracks.filter(t=>only.has(t.id)):tracks);
    const sx=60/p.bpm/4,loopLen=TT(p.bars*SPB()),sr=44100,off=.05,len=Math.ceil((off+loopLen*repeats+6)*sr);const ctx=new OfflineAudioContext(2,len,sr);const m=buildMaster(ctx);if(opt&&opt.raw)m.rawMode();m.masterFx(Project.p.masterFx);if(!only){const evs=[];tracks.forEach(tr=>{if(!audible(tr,tracks))return;const mm=Modules.manifest(tr.moduleId);if(!mm||mm.kind!=='glitch')return;for(let r=0;r<repeats;r++)(tr.events||[]).forEach(e=>evs.push({at:off+r*loopLen+TT(e.s),dur:(e.l||8)*SXA(e.s),type:e.type,p:e.p||{},sx,hold:glSec(glHold(tracks,e,p.bars*SPB(),r<repeats-1),sx)}))});if(evs.length)await GLITCH.ensure(ctx,m,evs,tracks)}
    tracks.forEach(tr=>{if(only?!only.has(tr.id):!audible(tr,tracks))return;const mod=Modules.get(tr.moduleId);if(!mod)return;const c=buildChain(ctx,m.master,m.revIn);c.input.gain.value=tr.vol;c.pan.pan.value=tr.pan||0;c.send.gain.value=tr.rev;c.applyFx(tr.fx);
      if(mod.manifest.external){const rb=this.renders.get(tr.id);if(rb&&rb.buf)for(let r=0;r<repeats;r++){const s=ctx.createBufferSource();s.buffer=rb.buf;s.connect(c.input);s.start(off+r*loopLen)}return}
      for(let r=0;r<repeats;r++){const o=off+r*loopLen;
        if(mod.manifest.kind==='sfx')(tr.events||[]).forEach(e=>{const b=SFX.get(e.id);if(b)mod.play(ctx,c.input,o+TT(e.s),b,e.g,e.l?e.l*SXA(e.s):0,e)});
        else (tr.notes||[]).forEach(n=>{try{Dread.voice(mod,ctx,c.input,o+TT(n.s),n.m,TT(n.s+n.l)-TT(n.s),n.v,tr.params)}catch(e){}})}});
    let buf=await ctx.startRendering();
    let last=0;for(let c=0;c<2;c++){const d=buf.getChannelData(c);for(let i=d.length-1;i>last;i--)if(Math.abs(d[i])>2e-4){last=i;break}}
    const end=only&&only.keepLen?Math.min(buf.length,only.keepLen):Math.min(buf.length,Math.max(Math.ceil((off+loopLen*repeats)*sr),last+Math.round(.4*sr)));
    if(end<buf.length){const t=new AudioBuffer({length:end,sampleRate:sr,numberOfChannels:2});for(let c=0;c<2;c++){const d=buf.getChannelData(c).subarray(0,end);const f=Math.round(.3*sr);for(let i=0;i<f;i++)d[end-1-i]*=i/f;t.copyToChannel(d,c)}buf=t}
    return{buf,sx,loopLen,off,repeats}}
};
function wavBlob(buf){const ch=buf.numberOfChannels,len=buf.length,sr=buf.sampleRate;const dv=new DataView(new ArrayBuffer(44+len*ch*2));const w=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');dv.setUint32(4,36+len*ch*2,true);w(8,'WAVE');w(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,ch,true);dv.setUint32(24,sr,true);dv.setUint32(28,sr*ch*2,true);dv.setUint16(32,ch*2,true);dv.setUint16(34,16,true);w(36,'data');dv.setUint32(40,len*ch*2,true);
  const data=[];for(let c=0;c<ch;c++)data.push(buf.getChannelData(c));let o=44;for(let i=0;i<len;i++)for(let c=0;c<ch;c++){const v=clamp(data[c][i],-1,1);dv.setInt16(o,v<0?v*32768:v*32767,true);o+=2}
  return new Blob([dv],{type:'audio/wav'})}

/* ------------------------------ Export ------------------------------- */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
async function zipStore(name,blob){const data=new Uint8Array(await blob.arrayBuffer());let crc=0xFFFFFFFF;for(let i=0;i<data.length;i++)crc=CRC[(crc^data[i])&255]^(crc>>>8);crc=(crc^0xFFFFFFFF)>>>0;
  const nm=new TextEncoder().encode(name),lh=new DataView(new ArrayBuffer(30)),ch=new DataView(new ArrayBuffer(46)),ed=new DataView(new ArrayBuffer(22));
  [[0,0x04034b50,4],[4,20,2],[6,0,2],[8,0,2],[10,0,2],[12,0x21,2],[14,crc,4],[18,data.length,4],[22,data.length,4],[26,nm.length,2],[28,0,2]].forEach(([o,v,z])=>z===4?lh.setUint32(o,v,true):lh.setUint16(o,v,true));
  [[0,0x02014b50,4],[4,20,2],[6,20,2],[8,0,2],[10,0,2],[12,0,2],[14,0x21,2],[16,crc,4],[20,data.length,4],[24,data.length,4],[28,nm.length,2],[30,0,2],[32,0,2],[34,0,2],[36,0,2],[38,0,4],[42,0,4]].forEach(([o,v,z])=>z===4?ch.setUint32(o,v,true):ch.setUint16(o,v,true));
  const cdOff=30+nm.length+data.length,cdLen=46+nm.length;[[0,0x06054b50,4],[4,0,2],[6,0,2],[8,1,2],[10,1,2],[12,cdLen,4],[16,cdOff,4],[20,0,2]].forEach(([o,v,z])=>z===4?ed.setUint32(o,v,true):ed.setUint16(o,v,true));
  return new Blob([lh,nm,data,ch,nm,ed],{type:'application/zip'})}
/* Saves through the artifact viewer when present, otherwise a normal browser download (the site) */
async function saveFile(name,blob){
  let dl=null;if(window.claude&&typeof window.claude.use==='function'){try{dl=await window.claude.use('downloads')}catch(e){}}
  if(dl){try{await dl.save({filename:name,data:blob});toast('Saved '+name);return true}catch(e){const code=e&&e.code;
      if(code==='rejected_extension'){const zn=name.replace(/\.[^.]+$/,'')+'.zip';try{await dl.save({filename:zn,data:await zipStore(name,blob)});toast(`Saved ${zn} — this preview can't save .${name.split('.').pop()} directly, so it's inside the zip`,6000);return true}catch(e2){toast(e2&&e2.code==='declined'?'Save cancelled':'Could not save: '+((e2&&e2.message)||'unknown'));return false}}
      toast(code==='declined'?'Save cancelled':'Could not save: '+((e&&e.message)||code||'unknown'));return false}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000);toast('Downloaded '+name);return true}
const fileBase=()=>(Project.p.name||'castle-danger-studio').replace(/[^\w\- ]+/g,'').trim()||'castle-danger-studio';
const LAME_SRCS=['https://cdnjs.cloudflare.com/ajax/libs/lamejs/1.2.1/lame.min.js','https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js'];
const loadScript=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>{s.remove();rej()};document.head.appendChild(s)});
async function loadLame(){if(window.lamejs)return;for(const src of LAME_SRCS){try{await loadScript(src);if(window.lamejs)return}catch(e){}}throw new Error('the MP3 encoder could not load (check your connection)')}
async function mp3Blob(buf,kbps,onP){await loadLame();const enc=new lamejs.Mp3Encoder(2,buf.sampleRate,kbps),L=buf.getChannelData(0),Rr=buf.getChannelData(1),out=[],B=1152*16;
  const toI=(a,s,e)=>{const r=new Int16Array(e-s);for(let i=s;i<e;i++){const v=clamp(a[i],-1,1);r[i-s]=v<0?v*32768:v*32767}return r};
  for(let i=0,k=0;i<L.length;i+=B,k++){const e=Math.min(L.length,i+B);const d=enc.encodeBuffer(toI(L,i,e),toI(Rr,i,e));if(d.length)out.push(new Uint8Array(d));if(k%12===0){onP(i/L.length);await new Promise(r=>setTimeout(r,0))}}
  const f=enc.flush();if(f.length)out.push(new Uint8Array(f));return new Blob(out,{type:'audio/mpeg'})}

/* Video scene: the whole arrangement as glowing lanes, current chord, oscilloscope */
const VF='"CDN Text","Trebuchet MS","Segoe UI",Helvetica,Arial,sans-serif';
const LANE_COL={melody:'#5fd0ff',harmony:'#1f8fff',bass:'#4a63e0',pulse:'#d3dae4',drone:'#4f7fae',pad:'#8f74b8',choir:'#c9b8e8',texture:'#6f9aa6',sfx:'#9fbf7a'};
function makeScene(cv,mix,an){const g=cv.getContext('2d'),W=cv.width,H=cv.height,p=Project.p,tot=p.bars*SPB();
  const MODE=H>W*1.2?'port':(Math.abs(W-H)<W*.2?'sq':'land'),k=MODE==='land'?W/1280:W/720;
  const tracks=p.tracks.filter(t=>audible(t,p.tracks));const lanes=tracks.map(t=>{const isS=(Modules.manifest(t.moduleId)||{}).kind==='sfx';const ms=(t.notes||[]).map(n=>n.m);
    return{t,isS,lo:ms.length?Math.min(...ms):0,hi:ms.length?Math.max(...ms):1,name:(roleOf(t.role)||{}).label||t.role,mod:(Modules.manifest(t.moduleId)||{}).name||''}});
  const noise=document.createElement('canvas');noise.width=256;noise.height=256;{const ng=noise.getContext('2d'),id=ng.createImageData(256,256);for(let i=0;i<id.data.length;i+=4){const v=Math.random()*255;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=18}ng.putImageData(id,0,0)}
  const M=Math.max(W,H);
  const bg=document.createElement('canvas');bg.width=W;bg.height=H;{const b=bg.getContext('2d');let gr=b.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#101821');gr.addColorStop(.5,'#070a0e');gr.addColorStop(1,'#0b1017');b.fillStyle=gr;b.fillRect(0,0,W,H);
    [[.15,.2,.5,'rgba(0,124,190,.35)'],[.85,.8,.55,'rgba(0,91,140,.4)'],[.6,.05,.35,'rgba(0,73,112,.3)'],[.35,.95,.4,'rgba(70,80,40,.15)']].forEach(([x,y,r,c])=>{const q=b.createRadialGradient(x*W,y*H,0,x*W,y*H,r*M);q.addColorStop(0,c);q.addColorStop(1,'transparent');b.fillStyle=q;b.fillRect(0,0,W,H)});
    b.fillStyle=b.createPattern(noise,'repeat');b.fillRect(0,0,W,H);const v=b.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,M*.75);v.addColorStop(0,'transparent');v.addColorStop(1,'rgba(0,0,0,.75)');b.fillStyle=v;b.fillRect(0,0,W,H);
    [[24,24],[W-24,24],[24,H-24],[W-24,H-24]].forEach(([x,y])=>{b.fillStyle='#252d38';b.beginPath();b.arc(x,y,7*k,0,7);b.fill();b.fillStyle='#8490a1';b.beginPath();b.arc(x-1,y-1,4*k,0,7);b.fill()})}
  /* layout per shape: landscape keeps the original design; portrait and square stack it for phones */
  const Lay=MODE==='land'?{px:60,py:48,fx:78,fy:118,tx:110,ty:142,ts:58,sy:172,ss:17,cx:W/k-70,cy:140,cs:84,ca:'right',csy:172,wy:250,wa:52,wx:60,lx:170,ly:330,lb:70,top:false}
   :MODE==='port'?{px:40,py:56,fx:56,fy:126,tx:88,ty:150,ts:54,sy:184,ss:17,cx:360,cy:330,cs:120,ca:'center',csy:372,wy:470,wa:70,wx:40,lx:40,ly:570,lb:110,top:true}
   :{px:40,py:40,fx:56,fy:108,tx:88,ty:130,ts:48,sy:160,ss:15,cx:680,cy:236,cs:66,ca:'right',csy:266,wy:236,wa:34,wx:40,lx:40,ly:310,lb:60,top:true,ww:400};
  const fit=(txt,size,maxW,font)=>{let s=size;g.font=s*k+'px '+font;while(s>10&&g.measureText(txt).width>maxW){s-=2;g.font=s*k+'px '+font}return s};
  const wave=new Float32Array(an?an.fftSize:2048);const LX=Lay.lx*k,LW=W-LX-(MODE==='land'?60:40)*k,LY=Lay.ly*k,LH=H-LY-Lay.lb*k,lh=lanes.length?LH/lanes.length:LH;
  const IMP='"CDN Bebas", Impact, "Arial Black", sans-serif';
  return function draw(t){const loopT=t-mix.off,rep=Math.floor(loopT/mix.loopLen),step=loopT<0?-1:TS(loopT%mix.loopLen);g.drawImage(bg,0,0);
    g.save();g.fillStyle='#47566a';g.fillRect(Lay.px*k,Lay.py*k,330*k,22*k);g.fillStyle='#080b10';g.font='bold '+12*k+'px '+VF;g.fillText('CASTLE DANGER MUSIC COMPANY',(Lay.px+12)*k,(Lay.py+16)*k);
    const fl=1+Math.sin(t*9)*.06+Math.sin(t*23)*.04;g.translate(Lay.fx*k,Lay.fy*k);g.scale(1/fl*k,fl*k);g.shadowColor='#2bb5ff';g.shadowBlur=18;g.fillStyle='#2bb5ff';g.beginPath();g.moveTo(0,-26);g.bezierCurveTo(14,-8,12,6,0,12);g.bezierCurveTo(-12,6,-14,-8,0,-26);g.fill();g.fillStyle='#7ad0ff';g.beginPath();g.moveTo(0,-8);g.bezierCurveTo(5,0,4,6,0,8);g.bezierCurveTo(-4,6,-5,0,0,-8);g.fill();g.restore();
    const title=(p.name||'Untitled').toUpperCase().slice(0,26),tmax=(MODE==='land'?W*.55:W-Lay.tx*k-30*k);
    g.save();fit(title,Lay.ts,tmax,IMP);const tg=g.createLinearGradient(0,(Lay.ty-52)*k,0,(Lay.ty+8)*k);tg.addColorStop(0,'#d2d6dd');tg.addColorStop(.6,'#6b809c');tg.addColorStop(1,'#192a3d');g.fillStyle=tg;g.shadowColor='#000';g.shadowOffsetY=3;
    g.fillText(title,Lay.tx*k,Lay.ty*k);g.restore();
    const sub=NOTE[p.key]+' '+MODES[p.mode].name+'  ·  '+p.bpm+' BPM  ·  Made in Castle Danger Studio';
    g.fillStyle='#67788f';fit(sub,Lay.ss,W-(Lay.tx+2)*k-30*k,VF);g.fillText(sub,(Lay.tx+2)*k,Lay.sy*k);
    const ch=p.chords.length&&step>=0?p.chords[Math.floor(step/SPB())]:null;if(ch){g.save();g.textAlign=Lay.ca;g.shadowColor='#2bb5ff';g.shadowBlur=22;g.fillStyle=ch.chrom?'#ffc23a':'#b8e6ff';g.font=Lay.cs*k+'px '+IMP;g.fillText(Theory.chordName(p,ch.o),Lay.cx*k,Lay.cy*k);
      g.shadowBlur=0;g.fillStyle='#67788f';g.font=(MODE==='land'?20:18)*k+'px '+VF;g.fillText(ch.roman+'  ·  bar '+(Math.floor(step/SPB())+1),(Lay.cx-(Lay.ca==='right'?2:0))*k,Lay.csy*k);g.restore()}
    if(an){an.getFloatTimeDomainData(wave);g.save();g.strokeStyle='#2bb5ff';g.lineWidth=2.5*k;g.shadowColor='#2bb5ff';g.shadowBlur=14;g.beginPath();const y0=Lay.wy*k,amp=Lay.wa*k,x0=Lay.wx*k,ww=Lay.ww?Lay.ww*k:W-2*x0;
      for(let i=0;i<wave.length;i+=2){const x=x0+i/wave.length*ww,y=y0+clamp(wave[i]*2.2,-1,1)*amp;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.restore()}
    lanes.forEach((L,i)=>{const y=LY+i*lh,col=LANE_COL[laneType(L.t.role)]||'#14adff';g.fillStyle=i%2?'rgba(0,0,0,.35)':'rgba(0,0,0,.22)';g.fillRect(LX,y+2,LW,lh-4);
      g.save();if(Lay.top){g.textAlign='left';g.fillStyle=col;g.font='bold '+13*k+'px '+VF;g.fillText(L.name.toUpperCase(),LX+8*k,y+16*k);const nw=g.measureText(L.name.toUpperCase()).width;g.fillStyle='#67788f';g.font=11*k+'px '+VF;g.fillText(L.mod,LX+16*k+nw,y+16*k)}
      else{g.textAlign='right';g.fillStyle=col;g.font='bold '+13*k+'px '+VF;g.fillText(L.name.toUpperCase(),LX-14*k,y+lh/2-1*k);g.fillStyle='#67788f';g.font=11*k+'px '+VF;g.fillText(L.mod,LX-14*k,y+lh/2+13*k)}g.restore();
      const xs=s=>LX+s/tot*LW,top=Lay.top?Math.min(20*k,lh*.3):0,y1=y+top,lh1=lh-top;
      if(L.isS)(L.t.events||[]).forEach(ev=>{const b=SFX.get(ev.id),len=b?b.duration/mix.sx:8,on=step>=ev.s&&step<ev.s+len;g.globalAlpha=on?1:.45;g.fillStyle=col;if(on){g.shadowColor=col;g.shadowBlur=16}g.fillRect(xs(ev.s),y1+6*k,Math.max(4,Math.min(len/tot*LW,LX+LW-xs(ev.s))),Math.max(4,lh1-12*k));g.shadowBlur=0;g.globalAlpha=1;
        g.fillStyle='#070a0e';g.font=11*k+'px '+VF;if(Math.min(len/tot*LW,LX+LW-xs(ev.s))>70*k)g.fillText(SFX.name(ev.id),xs(ev.s)+5*k,y1+lh1/2+4*k)});
      else{const span=Math.max(8,L.hi-L.lo+2),nh=Math.max(2*k,Math.min(9*k,(lh1-12*k)/span));(L.t.notes||[]).forEach(n=>{const on=step>=n.s&&step<n.s+n.l,yy=y1+6*k+(L.hi+1-n.m)/span*(lh1-12*k-nh);g.globalAlpha=on?1:.42;g.fillStyle=on?'#b8e6ff':col;
        if(on){g.shadowColor=col;g.shadowBlur=18}g.fillRect(xs(n.s),yy,Math.max(2,n.l/tot*LW-1),nh);g.shadowBlur=0});g.globalAlpha=1}});
    for(let b=0;b<=p.bars;b++){g.fillStyle='rgba(80,194,255,.18)';g.fillRect(LX+b/p.bars*LW,LY,1,LH)}
    if(step>=0&&rep<mix.repeats){const x=LX+step/tot*LW;g.save();g.fillStyle='#ffffff';g.shadowColor='#ffffff';g.shadowBlur=16;g.fillRect(x-1,LY-6*k,3*k,LH+12*k);g.restore()}
    g.fillStyle='#3d4a5b';g.font=13*k+'px '+VF;const fy=H-(MODE==='land'?34:Math.max(34,Lay.lb*.45))*k;g.fillText('castledangermusic.com',LX,fy);if(mix.repeats>1&&rep>=0&&rep<mix.repeats){g.textAlign='right';g.fillText('pass '+(rep+1)+' of '+mix.repeats,LX+LW,fy);g.textAlign='left'}
    const fade=Math.min(1,t/.6,(mix.buf.duration-t)/1.2);if(fade<1){g.fillStyle='rgba(0,0,0,'+(1-clamp(fade,0,1))+')';g.fillRect(0,0,W,H)}}}
async function recordVideo(mix,res,listen,onP,state,prev){const sh=($('#exShape')||{}).value||'land',Lq=res==='1080'?1080:720,[W,H]=sh==='port'?[Lq,Math.round(Lq*16/9)]:sh==='sq'?[Lq,Lq]:[Math.round(Lq*16/9),Lq];
  if(W>H){prev.width=640;prev.height=Math.round(640*H/W);prev.style.width='100%';prev.style.height='';prev.style.marginLeft=prev.style.marginRight=''}else{prev.width=Math.round(360*W/H);prev.height=360;prev.style.width='auto';prev.style.height='360px';prev.style.marginLeft=prev.style.marginRight='auto'}const cv=document.createElement('canvas');cv.width=W;cv.height=H;
  await Engine.resume();Engine.stop(true);const ctx=Engine.ctx,dest=ctx.createMediaStreamDestination(),src=ctx.createBufferSource(),an=ctx.createAnalyser();an.fftSize=2048;src.buffer=mix.buf;src.connect(an);src.connect(dest);
  let mon=null;if(listen){mon=ctx.createGain();mon.gain.value=.9;src.connect(mon).connect(ctx.destination)}
  const draw=makeScene(cv,mix,an);draw(0);
  const types=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4;codecs=avc1,mp4a','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
  const mime=types.find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t));if(!window.MediaRecorder||!cv.captureStream)throw new Error('This browser cannot record video');
  const stream=new MediaStream([...cv.captureStream(30).getVideoTracks(),...dest.stream.getAudioTracks()]);
  const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:res==='1080'?9e6:5e6,audioBitsPerSecond:192000});const chunks=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
  const stopped=new Promise(r=>rec.onstop=r);rec.start(500);const t0=ctx.currentTime+.2;src.start(t0);const pg=prev.getContext('2d');
  await new Promise(done=>{const iv=setInterval(()=>{const t=Math.max(0,ctx.currentTime-t0);draw(t);pg.drawImage(cv,0,0,prev.width,prev.height);onP(t/mix.buf.duration);
    if(t>=mix.buf.duration+.25||state.cancel){clearInterval(iv);try{src.stop()}catch(e){}setTimeout(()=>{rec.stop();done()},150)}},1000/30)});
  await stopped;stream.getTracks().forEach(t=>t.stop());try{src.disconnect();mon&&mon.disconnect()}catch(e){}
  if(state.cancel)return null;const ext=(mime||'').includes('mp4')?'mp4':'webm';return{blob:new Blob(chunks,{type:(mime||'video/webm').split(';')[0]}),ext}}

const Exporter={fmt:'wav',busy:false,state:null,
  init(){$$('#exOv .fmt').forEach(el=>el.onclick=()=>{if(!this.busy){this.fmt=el.dataset.f;this.ui()}});$('#exClose').onclick=()=>{if(this.busy){this.state.cancel=true}else $('#exOv').classList.remove('open')};
    $('#exGo').onclick=()=>this.go();$('#exListen').onclick=()=>{const b=$('#exListen');b.classList.toggle('on');$('#exListen .led').classList.toggle('on')};$('#exRep').onchange=()=>this.ui();$('#exRes').onchange=()=>this.ui();try{const v=localStorage.getItem('cds-vshape');if(v)$('#exShape').value=v}catch(e){}$('#exShape').onchange=()=>{try{localStorage.setItem('cds-vshape',$('#exShape').value)}catch(e){}this.ui()}},
  open(){if(!Project.p.tracks.length){toast('Nothing to export yet — add a melody first');return}Engine.stop();$('#exOv').classList.add('open');this.prog(0,'');$('#exPrev').style.display='none';this.ui()},
  ui(){$$('#exOv .fmt').forEach(el=>el.classList.toggle('sel',el.dataset.f===this.fmt));$$('#exOv [data-for]').forEach(el=>el.style.display=el.dataset.for===this.fmt?'':'none');
    const p=Project.p,secs=TT(p.bars*SPB())*(+$('#exRep').value);
    $('#exNote').textContent=this.fmt==='video'?`Video records in real time — about ${Math.ceil(secs+3)} seconds. ${({land:'Landscape',port:'Portrait (9:16, for phones)',sq:'Square'})[$('#exShape').value]||'Landscape'} ${$('#exRes').value==='1080'?'1080p':'720p'}, MP4 where your browser supports it, otherwise WebM.`:
      this.fmt==='mp3'?'Renders the mix, then encodes it (the encoder loads the first time you use it).':this.fmt==='stems'?`Renders ${stemTracks().length} lane${stemTracks().length===1?'':'s'} one at a time (muted lanes are left out), plus the full mix, as 44.1 kHz 16-bit WAVs that all start at the same moment and have the same length. They download as one zip.`:'Renders the full mix at 44.1 kHz, 16-bit stereo.';
    $('#exGo').textContent=this.busy?'Working…':'Export '+this.fmt.toUpperCase();$('#exGo').disabled=this.busy;$('#exClose').textContent=this.busy?'Cancel':'Close'},
  prog(f,msg){$('#exBar').style.width=Math.round(clamp(f,0,1)*100)+'%';if(msg!=null)$('#exMsg').innerHTML=msg||'&nbsp;'},
  async go(){if(this.busy)return;this.busy=true;this.state={cancel:false};this.ui();const reps=+$('#exRep').value,base=fileBase()+(reps>1?` (${reps}x)`:'');
    try{this.prog(.03,this.fmt==='stems'?'Rendering the full mix…':'Rendering the mix…');let mix;if(this.fmt==='stems')mix=await Engine.renderMix(reps);else{try{mix=await Polish.run(reps,this)}catch(e){if(e&&e.cancel)throw e;console.warn('Polish skipped',e);mix=await Engine.renderMix(reps)}}if(this.state.cancel)throw{cancel:1};
      if(this.fmt==='wav'){this.prog(.9,'Writing WAV…');await saveFile(base+'.wav',wavBlob(mix.buf))}
      else if(this.fmt==='stems'){await exportStems(base,reps,mix,this)}
      else if(this.fmt==='mp3'){this.prog(.15,'Encoding MP3…');const b=await mp3Blob(mix.buf,+$('#exKbps').value,f=>this.prog(.15+f*.8));await saveFile(base+'.mp3',b)}
      else{$('#exPrev').style.display='block';this.prog(0,'Recording video… keep this tab open');const v=await recordVideo(mix,$('#exRes').value,$('#exListen').classList.contains('on'),f=>this.prog(f),this.state,$('#exPrev'));
        if(!v)throw{cancel:1};this.prog(1,'Saving video…');await saveFile(base+'.'+v.ext,v.blob)}
      this.prog(1,'Done.')}
    catch(e){if(e&&e.cancel)this.prog(0,'Cancelled.');else{console.warn(e);this.prog(0,'Export failed: '+(e.message||e))}}
    this.busy=false;this.ui()}
};

/* ------------------------------ Polish ------------------------------
   Automatic, invisible finishing for WAV / MP3 / video exports (stems are left raw):
   1. every lane is rendered on its own and a spectral, time-varying EQ carves room for higher-priority lanes
      (melody first; bass owns the lows), 2. gentle tonal balance, mono lows, glue compression,
   3. loudness normalised (about -14 LUFS) and a look-ahead limiter with a -1 dBFS ceiling. */
const Polish={N:2048,H:1024,B:28,TARGET:-14,CEIL:Math.pow(10,-1/20),
  PRI:{melody:9,choir:8,bass:7,pulse:6,harmony:5,texture:4,pad:3,drone:2,sfx:1},
  prep(sr){const N=this.N,B=this.B;if(this._sr===sr)return;this._sr=sr;const lg=Math.log2(N);
    this.rev=new Uint32Array(N);for(let i=0;i<N;i++){let r=0;for(let b=0;b<lg;b++)r|=((i>>b)&1)<<(lg-1-b);this.rev[i]=r}
    this.cs=new Float64Array(N/2);this.sn=new Float64Array(N/2);for(let i=0;i<N/2;i++){this.cs[i]=Math.cos(2*Math.PI*i/N);this.sn[i]=Math.sin(2*Math.PI*i/N)}
    this.win=new Float64Array(N);for(let n=0;n<N;n++)this.win[n]=Math.sin(Math.PI*(n+.5)/N);
    this.bb=new Uint8Array(N/2+1);this.b0=new Uint8Array(N/2+1);this.bw=new Float32Array(N/2+1);
    for(let k=0;k<=N/2;k++){const f=Math.max(20,k*sr/N),p=Math.log(f/20)/Math.log(1000)*B;this.bb[k]=Math.max(0,Math.min(B-1,Math.floor(p)));const q=Math.max(0,Math.min(B-1.001,p-.5));this.b0[k]=Math.floor(q);this.bw[k]=q-Math.floor(q)}
    this.fc=new Float32Array(B);for(let b=0;b<B;b++)this.fc[b]=20*Math.pow(1000,(b+.5)/B)},
  fft(re,im,inv){const N=re.length,rv=this.rev;for(let i=0;i<N;i++){const j=rv[i];if(j>i){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
    for(let sz=2;sz<=N;sz<<=1){const h=sz>>1,st=N/sz;for(let i=0;i<N;i+=sz)for(let j=0,k=0;j<h;j++,k+=st){const c=this.cs[k],s=inv?this.sn[k]:-this.sn[k],a=i+j,b=a+h,tr=re[b]*c-im[b]*s,ti=re[b]*s+im[b]*c;re[b]=re[a]-tr;im[b]=im[a]-ti;re[a]+=tr;im[a]+=ti}}
    if(inv)for(let i=0;i<N;i++){re[i]/=N;im[i]/=N}},
  tick(){return new Promise(r=>setTimeout(r,0))},
  async energy(L,R,chk){const N=this.N,H=this.H,B=this.B,F=Math.ceil(L.length/H)+1,E=new Float32Array(F*B),re=new Float64Array(N),im=new Float64Array(N),w=this.win,len=L.length;
    for(let f=0;f<F;f++){const s=f*H-H;for(let n=0;n<N;n++){const i=s+n,ok=i>=0&&i<len;re[n]=ok?L[i]*w[n]:0;im[n]=ok?R[i]*w[n]:0}this.fft(re,im,false);
      for(let k=1;k<N/2;k++){E[f*B+this.bb[k]]+=(re[k]*re[k]+im[k]*im[k]+re[N-k]*re[N-k]+im[N-k]*im[N-k])*.5}
      if(f%400===399){await this.tick();if(chk)chk()}}return{E,F}},
  async carve(L,R,G,F,outL,outR,chk){const N=this.N,H=this.H,B=this.B,re=new Float64Array(N),im=new Float64Array(N),w=this.win,len=L.length;
    for(let f=0;f<F;f++){const s=f*H-H;let any=false;for(let b=0;b<B;b++)if(G[f*B+b]<.999){any=true;break}
      if(!any)continue;
      for(let n=0;n<N;n++){const i=s+n,ok=i>=0&&i<len;re[n]=ok?L[i]*w[n]:0;im[n]=ok?R[i]*w[n]:0}this.fft(re,im,false);
      for(let k=0;k<=N/2;k++){const b=this.b0[k],x=this.bw[k],g0=G[f*B+b],g1=G[f*B+Math.min(B-1,b+1)],g=g0+(g1-g0)*x-1;
        re[k]*=g;im[k]*=g;if(k>0&&k<N/2){re[N-k]*=g;im[N-k]*=g}}
      /* re/im now hold X*(gain-1): the change only, added onto the mix */
      this.fft(re,im,true);for(let n=0;n<N;n++){const i=s+n;if(i>=0&&i<len){outL[i]+=re[n]*w[n];outR[i]+=im[n]*w[n]}}
      if(f%300===299){await this.tick();if(chk)chk()}}},
  async lufs(Lc,Rc,sr){const oc=new OfflineAudioContext(2,Lc.length,sr),b=oc.createBuffer(2,Lc.length,sr);b.copyToChannel(Lc,0);b.copyToChannel(Rc,1);const s=oc.createBufferSource();s.buffer=b;
    const hs=oc.createBiquadFilter();hs.type='highshelf';hs.frequency.value=1500;hs.gain.value=4;const hp=oc.createBiquadFilter();hp.type='highpass';hp.frequency.value=38;hp.Q.value=.5;s.connect(hs).connect(hp).connect(oc.destination);s.start();
    const r=await oc.startRendering(),a=r.getChannelData(0),c=r.getChannelData(1),blk=Math.round(sr*.4),hop=Math.round(sr*.1),ms=[];
    for(let i=0;i+blk<=a.length;i+=hop){let q=0;for(let j=i;j<i+blk;j++)q+=a[j]*a[j]+c[j]*c[j];ms.push(q/blk)}
    const lk=m=>-.691+10*Math.log10(m+1e-12),avg=x=>x.reduce((p,q)=>p+q,0)/x.length;let g=ms.filter(m=>lk(m)>-70);if(!g.length)return -70;const rel=lk(avg(g))-10;g=g.filter(m=>lk(m)>rel);return g.length?lk(avg(g)):-70},
  async run(reps,X){const sr=44100;this.prep(sr);const chk=()=>{if(X.state.cancel)throw{cancel:1}};
    const p=Project.p,tracks=p.tracks;X.prog(.03,'Rendering the mix…');const mix=await Engine.renderMix(reps,null,{raw:true});chk();
    const len=mix.buf.length,ML=mix.buf.getChannelData(0).slice(),MR=mix.buf.getChannelData(1).slice();
    const list=tracks.filter(t=>{if(!audible(t,tracks))return false;const m=Modules.manifest(t.moduleId);if(!m||m.kind==='glitch')return false;return (t.notes&&t.notes.length)||(t.events&&t.events.length)});
    if(list.length>1){const st=[];
      for(let i=0;i<list.length;i++){chk();X.prog(.06+.5*i/list.length,'Polishing: listening to '+escH((roleOf(list[i].role)||{label:list[i].role}).label)+'…');
        const only=new Set([list[i].id]);only.keepLen=len;const r=await Engine.renderMix(reps,only,{raw:true});const L=new Float32Array(len),R=new Float32Array(len);L.set(r.buf.getChannelData(0).subarray(0,len));R.set(r.buf.getChannelData(1).subarray(0,len));
        const en=await this.energy(L,R,chk);st.push({tr:list[i],L,R,E:en.E,F:en.F})}
      const B=this.B,F=st[0].F,fc=this.fc;let peak=0;for(const s of st)for(let i=0;i<s.E.length;i++)if(s.E[i]>peak)peak=s.E[i];const floor=peak*1e-6;
      const pri=(s,b)=>(fc[b]<150&&s.tr.role==='bass')?10:(this.PRI[s.tr.role]||3);
      for(let si=0;si<st.length;si++){chk();const me=st[si];X.prog(.58+.3*si/st.length,'Polishing: making room around '+escH((roleOf(me.tr.role)||{label:me.tr.role}).label)+'…');
        const G=new Float32Array(F*B).fill(1),cs=new Float32Array(B),tmp=new Float32Array(B);let used=false;
        for(let f=0;f<F;f++){for(let b=0;b<B;b++){const ei=me.E[f*B+b];let eh=0;const pm=pri(me,b);for(const o of st)if(o!==me&&pri(o,b)>pm)eh+=o.E[f*B+b];
            let cut=0;if(ei>floor&&eh>floor){const r=10*Math.log10(eh/ei),mx=fc[b]<150?7:4.5;cut=mx*Math.max(0,Math.min(1,(r+6)/12))}
            cs[b]+=(cut-cs[b])*(cut>cs[b]?.6:.15)}
          for(let b=0;b<B;b++)tmp[b]=.25*cs[Math.max(0,b-1)]+.5*cs[b]+.25*cs[Math.min(B-1,b+1)];
          for(let b=0;b<B;b++){if(tmp[b]>.05)used=true;G[f*B+b]=Math.pow(10,-tmp[b]/20)}}
        if(used)await this.carve(me.L,me.R,G,F,ML,MR,chk);me.L=me.R=null}}
    chk();X.prog(.9,'Polishing: final shaping…');await this.tick();
    const buf=await this.master(ML,MR,sr);chk();mix.buf=buf;return mix},
  async master(L0,R0,sr){const len=L0.length;
    // tonal balance: compare the long-term spectrum with a gently falling target and nudge it (max 3 dB)
    const en=await this.energy(L0,R0),B=this.B,F=en.F,avg=new Float64Array(B);let fr=0;
    for(let f=0;f<F;f++){let t=0;for(let b=0;b<B;b++)t+=en.E[f*B+b];if(t>1e-6){fr++;for(let b=0;b<B;b++)avg[b]+=en.E[f*B+b]}}
    const oct=[63,125,250,500,1000,2000,4000,8000],meas=oct.map(c=>{let s=0,n=0;for(let b=0;b<B;b++)if(this.fc[b]>=c/1.41&&this.fc[b]<c*1.41){s+=avg[b];n++}return 10*Math.log10((s+1e-20)/Math.max(1,n))});
    const slope=-1.5,tgt=oct.map(c=>slope*Math.log2(c/1000)),off=meas.reduce((a,m,i)=>a+m-tgt[i],0)/oct.length;
    const corr=fr?oct.map((c,i)=>Math.max(-3,Math.min(3,(tgt[i]+off-meas[i])*.5))):oct.map(()=>0);
    let rms=0;for(let i=0;i<len;i++)rms+=L0[i]*L0[i]+R0[i]*R0[i];rms=10*Math.log10(rms/(2*len)+1e-12);
    const oc=new OfflineAudioContext(2,len,sr),b=oc.createBuffer(2,len,sr);b.copyToChannel(L0,0);b.copyToChannel(R0,1);const src=oc.createBufferSource();src.buffer=b;
    const hp=oc.createBiquadFilter();hp.type='highpass';hp.frequency.value=28;hp.Q.value=.7;let node=src.connect(hp);
    oct.forEach((c,i)=>{if(Math.abs(corr[i])<.2)return;const q=oc.createBiquadFilter();q.type='peaking';q.frequency.value=c;q.Q.value=1.2;q.gain.value=corr[i];node=node.connect(q)});
    const mud=oc.createBiquadFilter();mud.type='peaking';mud.frequency.value=320;mud.Q.value=1;mud.gain.value=-1;node=node.connect(mud);
    const sp=oc.createChannelSplitter(2),mg=oc.createChannelMerger(2);node.connect(sp);
    const mid=oc.createGain(),side=oc.createGain();const g=(v)=>{const x=oc.createGain();x.gain.value=v;return x};
    sp.connect(g(.5),0).connect(mid);sp.connect(g(.5),1).connect(mid);sp.connect(g(.5),0).connect(side);sp.connect(g(-.5),1).connect(side);
    const shp=oc.createBiquadFilter();shp.type='highpass';shp.frequency.value=140;shp.Q.value=.7;side.connect(shp);
    mid.connect(mg,0,0);mid.connect(mg,0,1);shp.connect(mg,0,0);shp.connect(g(-1)).connect(mg,0,1);
    const cp=oc.createDynamicsCompressor();cp.threshold.value=Math.max(-40,Math.min(-6,rms+4));cp.ratio.value=2;cp.knee.value=10;cp.attack.value=.025;cp.release.value=.3;
    mg.connect(cp).connect(oc.destination);src.start();const r=await oc.startRendering();
    const L=r.getChannelData(0),R=r.getChannelData(1);
    // loudness and ceiling
    const lu=await this.lufs(L,R,sr);let pk=0;for(let i=0;i<len;i++){const a=Math.abs(L[i]),c=Math.abs(R[i]);if(a>pk)pk=a;if(c>pk)pk=c}
    if(pk<1e-6)return r;const pkd=20*Math.log10(pk),ceilD=20*Math.log10(this.CEIL);let gd=this.TARGET-lu;const over=pkd+gd-ceilD;if(over>6)gd-=over-6;gd=Math.max(-24,Math.min(18,gd));const G=Math.pow(10,gd/20);
    const ce=this.CEIL*.995,la=Math.round(sr*.004),need=new Float32Array(len);for(let i=0;i<len;i++){const a=Math.max(Math.abs(L[i]),Math.abs(R[i]))*G;need[i]=a>ce?ce/a:1}
    const gn=new Float32Array(len),dq=new Int32Array(len);let h=0,t=0;
    for(let i=len-1;i>=0;i--){while(t>h&&need[dq[t-1]]>=need[i])t--;dq[t++]=i;while(dq[h]>i+la)h++;gn[i]=need[dq[h]]}
    const rel=1-Math.exp(-1/(sr*.08));let gg=1;for(let i=0;i<len;i++){const tg=gn[i];gg=tg<gg?tg:gg+(tg-gg)*rel;gn[i]=gg}
    const at=1-Math.exp(-1/(sr*.0015));for(let i=len-2;i>=0;i--){const v=gn[i+1]+(1-gn[i+1])*at;if(gn[i]>v)gn[i]=v}
    for(let i=0;i<len;i++){const k=G*gn[i];let a=L[i]*k,c=R[i]*k;if(a>ce)a=ce;else if(a<-ce)a=-ce;if(c>ce)c=ce;else if(c<-ce)c=-ce;L[i]=a;R[i]=c}
    const out=new AudioBuffer({length:len,sampleRate:sr,numberOfChannels:2});out.copyToChannel(L,0);out.copyToChannel(R,1);return out}};

/* ------------------------------ Stems ------------------------------ */
function stemTracks(){const p=Project.p;return p.tracks.filter(t=>{const m=Modules.manifest(t.moduleId);if(!m||m.kind==='glitch'||t.mute)return false;return (t.notes&&t.notes.length)||(t.events&&t.events.length)})}
function stemName(tr,i){const r=roleOf(tr.role)||{label:tr.role},m=Modules.manifest(tr.player||tr.moduleId)||{name:''};return (String(i+1).padStart(2,'0')+' '+r.label+(m.name?' - '+m.name:'')).replace(/[\\/:*?"<>|]+/g,'-')}
function zipBlob(files){const T=zipBlob.T||(zipBlob.T=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})());
  const crc=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};const enc=new TextEncoder(),parts=[],cen=[];let off=0;
  files.forEach(([name,d])=>{const nb=enc.encode(name),c=crc(d),h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nb.length,true);parts.push(new Uint8Array(h.buffer),nb,d);
    const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint32(16,c,true);ch.setUint32(20,d.length,true);ch.setUint32(24,d.length,true);ch.setUint16(28,nb.length,true);ch.setUint32(42,off,true);cen.push(new Uint8Array(ch.buffer),nb);off+=30+nb.length+d.length});
  const cs=cen.reduce((a,b)=>a+b.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);return new Blob([...parts,...cen,new Uint8Array(e.buffer)],{type:'application/zip'})}
async function exportStems(base,reps,mix,X){const list=stemTracks();if(!list.length)throw new Error('No lanes with notes to export');const files=[],len=mix.buf.length;
  files.push(['00 Full mix.wav',new Uint8Array(await wavBlob(mix.buf).arrayBuffer())]);
  for(let i=0;i<list.length;i++){if(X.state.cancel)throw{cancel:1};const tr=list[i],nm=stemName(tr,i);X.prog(.08+.82*i/list.length,'Rendering stem '+(i+1)+' of '+list.length+': '+escH(nm)+'…');
    const only=new Set([tr.id]);only.keepLen=len;const r=await Engine.renderMix(reps,only);let b=r.buf;
    if(b.length!==len){const t=new AudioBuffer({length:len,sampleRate:b.sampleRate,numberOfChannels:2});for(let c=0;c<2;c++)t.copyToChannel(b.getChannelData(c).subarray(0,Math.min(len,b.length)),c);b=t}
    files.push([nm+'.wav',new Uint8Array(await wavBlob(b).arrayBuffer())])}
  if(X.state.cancel)throw{cancel:1};X.prog(.94,'Zipping '+files.length+' files…');await new Promise(r=>setTimeout(r,30));await saveFile(base+' (stems).zip',zipBlob(files))}

/* ------------------------------ Project ------------------------------ */
const ROLES=[
  {id:'melody',label:'Melody',num:'01',kind:'synth',range:[48,84],kb:60,def:'lullaby',preset:'Cursed Music Box',mix:{vol:.8,rev:.35},blurb:'The tune people remember. Everything else is built from it.'},
  {id:'harmony',label:'Harmony',num:'02',kind:'synth',range:[40,79],kb:60,defs:['heresy','lullaby'],preset:'Attic Celesta',xpreset:{heresy:'Possession Choir'},mix:{vol:.5,rev:.5},blurb:'Chords under the melody that set the emotion.'},
  {id:'bass',label:'Bass',num:'03',kind:'synth',range:[24,55],kb:36,defs:['abyss','lullaby'],preset:'Hand-Me-Down Organ',xpreset:{abyss:'Crypt Reese'},mix:{vol:.7,rev:.08},blurb:'The low foundation — it tells your ear which chord is happening.'},
  {id:'pulse',label:'Pulse',num:'04',kind:'perc',def:'ossuary',preset:'Bone Yard',mix:{vol:.8,rev:.2},blurb:'Heartbeats and ticking — rhythm that builds tension.'},
  {id:'drone',label:'Drone',num:'05',kind:'synth',range:[24,60],kb:36,defs:['heresy','lullaby'],preset:'Melted Music Box',xpreset:{heresy:'Abyssal Drone'},mix:{vol:.45,rev:.6},blurb:'A held note under everything — the floor the dread stands on.'},
  {id:'pad',label:'Pad',num:'06',kind:'synth',range:[36,84],kb:60,defs:['abyss','heresy','lullaby'],preset:'Nightlight Glockenspiel',xpreset:{abyss:'Wailing Wall',heresy:'Breathing Wall'},mix:{vol:.4,rev:.55},blurb:'A soft wash of held chords — the atmosphere that fills the space behind everything.'},
  {id:'choir',label:'Choir',num:'07',kind:'synth',range:[36,84],kb:60,defs:['requiem','heresy'],preset:'Requiem',xpreset:{heresy:'Possession Choir'},mix:{vol:.55,rev:.55},blurb:'Voices: held, breathing choir chords that move with the harmony.'},
  {id:'texture',label:'Texture',num:'08',kind:'synth',range:[24,84],kb:48,defs:['limbo','heresy'],preset:'Ruins at Midnight',xpreset:{heresy:'Wraith Wind'},mix:{vol:.45,rev:.6},blurb:'Slow, evolving soundscapes: wind, ghosts and rust behind the music.'},
  {id:'sfx',label:'Sound FX',num:'09',kind:'sfx',def:'graveyard',mix:{vol:.8,rev:.4},blurb:'Thunder, creaks and whispers placed in time.'}
];
ROLES.forEach(r=>{if(r.defs)r.def=r.defs.find(id=>Modules.manifest(id))||'lullaby'});
{const gm=Modules.forKind('glitch');if(gm.length)ROLES.push({id:'glitch',label:'Glitch',num:'10',kind:'glitch',def:gm[0].id,mix:{vol:1,rev:0},blurb:'Tape stops, stutters and other glitches that break into the whole mix.'})}
const modCost=id=>{const m=Modules.manifest(id)||{};return m.external?1:(m.weight||1)};
const freshTexture=pick=>{const P=MODULE_CODE.limbo.presets,used=((Project.p&&Project.p.tracks)||[]).filter(t=>laneType(t.role)==='texture').map(t=>t.params&&t.params.type),c=Object.keys(P).filter(n=>!used.includes(P[n].type)),a=c.length?c:Object.keys(P);return a[Math.floor((pick||Math.random)()*a.length)]};
const laneType=k=>String(k||'').replace(/\d+$/,'');
const roleOf=id=>{const base=ROLES.find(r=>r.id===laneType(id));if(!base)return undefined;let L=null;try{L=Project.p&&Project.p.lanes}catch(e){}const i=L?L.indexOf(id):-1;if(id===base.id&&i<0)return base;const suf=String(id).slice(base.id.length);return Object.assign({},base,{id,label:base.label+(suf?' '+suf:''),num:i>=0?String(i+1).padStart(2,'0'):base.num})};
const SPACES=[['room','Small room'],['hall','Hall'],['cathedral','Cathedral'],['crypt','Crypt'],['catacombs','Catacombs']];
const SCENES=[
 {id:'cathedral',name:'Haunted cathedral',bpm:60,mode:'aeolian',meter:'4/4',space:'cathedral',mel:['requiem','Requiem'],
  inst:{harmony:['heresy',null],choir:['requiem','Requiem'],bass:['abyss',null],drone:['heresy',null],pad:['shriek','Bleeding Strings'],texture:['limbo','Distant Mass'],pulse:['ossuary','Catacomb Echo']},
  styles:{harmony:'sustain',choir:'phrase',bass:'hold',drone:'octave',pad:'open',pulse:'funeral'},blurb:'a choir and strings holding long chords in a vast stone cathedral, with a funeral drum far away.'},
 {id:'blackmass',name:'Black mass',bpm:72,mode:'phrygian',meter:'4/4',space:'crypt',mel:['requiem','Monastery Chant'],
  inst:{choir:['requiem','Black Mass'],bass:['abyss',null],drone:['limbo','Abyss Below'],pad:['shriek','Cluster Dread'],texture:['limbo','Ghosts in the Walls'],pulse:['ossuary','War Ritual']},
  styles:{choir:'chant',bass:'heart',drone:'low',pad:'close',pulse:'taiko'},blurb:'chanting men, clustered strings and ritual drums down in the crypt.'},
 {id:'chase',name:'Slasher chase',bpm:156,mode:'phrygian',meter:'4/4',space:'hall',mel:['shriek','Bleeding Strings'],
  inst:{harmony:['shriek','Stalker Tremolo'],bass:['abyss',null],choir:['requiem','Dies Irae'],texture:['limbo','Rusted Asylum'],pulse:['ossuary','Slasher Kit']},
  styles:{harmony:'pulse',bass:'octave',choir:'chant',pulse:'charge'},blurb:'fast tremolo strings, a shouting choir and pounding drums. Run.'},
 {id:'dread',name:'Dread build',bpm:84,mode:'locrian',meter:'4/4',space:'hall',mel:['lullaby','Cursed Music Box'],
  inst:{harmony:['shriek','Cluster Dread'],bass:['abyss',null],drone:['limbo','Abyss Below'],choir:['requiem','Choir of the Damned'],texture:['limbo','Ghosts in the Walls'],pulse:['ossuary','Deep Crypt']},
  styles:{harmony:'late',bass:'creep',drone:'low',choir:'swell',pulse:'heartbeat'},blurb:'string clusters creep in under a heartbeat while the choir of the damned swells.'},
 {id:'nursery',name:'Graveyard lullaby',bpm:72,mode:'harmonic',meter:'3/4',space:'crypt',mel:['lullaby','Broken Nursery'],
  inst:{harmony:['lullaby','Attic Celesta'],bass:['abyss',null],choir:['requiem','Possessed Children'],texture:['limbo','Ruins at Midnight'],pulse:['ossuary','Clockwork']},
  styles:{harmony:'broken',bass:'hold',choir:'hold',pulse:'clock'},blurb:'a broken music box, a ticking clock and children singing where no children should be.'},
 {id:'war',name:'War of the damned',bpm:100,mode:'phrygdom',meter:'4/4',space:'hall',mel:['requiem','Dies Irae'],
  inst:{harmony:['shriek','Stalker Tremolo'],choir:['requiem','Dies Irae'],bass:['abyss',null],texture:['limbo','Bowed Graves'],pulse:['ossuary','Battlefield']},
  styles:{harmony:'pulse',bass:'octave',choir:'chant',pulse:'warmarch'},blurb:'a war choir and marching snares over tremolo strings.'},
 {id:'catacombs',name:'Lost in the catacombs',bpm:64,mode:'doubleharm',meter:'4/4',space:'catacombs',mel:['requiem','Cathedral Ghosts'],
  inst:{drone:['limbo','Abyss Below'],harmony:['shriek','Swarm of Souls'],choir:['requiem','Humming Nuns'],texture:['limbo','Ghosts in the Walls'],pulse:['ossuary','Catacomb Echo']},
  styles:{harmony:'sustain',drone:'fifth',choir:'hold',pulse:'sparse'},blurb:'swarming strings and humming nuns echoing down endless tunnels.'}
];
/* Account saves (server) */
const Cloud={nonce:null,cfg(){return window.CDS_ACCOUNT||{rest:'/wp-json/cdstudio/v1/',ajax:'/wp-admin/admin-ajax.php',login:'/wp-login.php',limit:5}},
  async init(force){if(this.nonce!==null&&!force)return this.nonce;try{const r=await fetch(this.cfg().ajax+'?action=rest-nonce',{credentials:'same-origin',cache:'no-store'});const t=(await r.text()).trim();this.nonce=r.ok&&/^[a-f0-9]{10}$/i.test(t)?t:''}catch(e){this.nonce=''}return this.nonce},
  async req(path,opt,retry){await this.init();if(!this.nonce){const e=new Error('Log in to use your saves');e.login=true;throw e}
    const r=await fetch(this.cfg().rest+path,Object.assign({credentials:'same-origin',cache:'no-store',headers:{'X-WP-Nonce':this.nonce,'Content-Type':'application/json'}},opt||{}));const j=await r.json().catch(()=>({}));
    if(r.status===403&&j.code==='rest_cookie_invalid_nonce'&&!retry){await this.init(true);return this.req(path,opt,true)}if(r.status===401){const e=new Error('Log in to use your saves');e.login=true;throw e}if(!r.ok)throw new Error(j.message||('Server error '+r.status));return j},
  list(){return this.req('projects')},get(id){return this.req('projects/'+id)},put(o){return this.req('projects',{method:'POST',body:JSON.stringify(o)})},del(id){return this.req('projects/'+id,{method:'DELETE'})},
  cur(){try{return JSON.parse(localStorage.getItem('cdstudio.cloud')||'null')}catch(e){return null}},setCur(c){try{if(c)localStorage.setItem('cdstudio.cloud',JSON.stringify(c));else localStorage.removeItem('cdstudio.cloud')}catch(e){}}};
const escH=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Project={
  p:null,
  blank(){return{v:1,lanes:['melody'],name:'Untitled ritual',key:2,mode:'phrygian',meter:'4/4',bpm:84,bars:8,seed:1,tracks:[],chords:[],lessons:[],stale:false}},
  track(role){return this.p.tracks.find(t=>t.role===role)},
  cpu(except){return this.p.tracks.reduce((s,t)=>t.role===except?s:s+modCost(t.moduleId),0)},
  async makeTrack(role,moduleId,preset){const r=roleOf(role);const mod=await Modules.load(moduleId);
    return{id:uid(),role,moduleId,params:Modules.defaults(mod,preset),patch:mod.external?mod.api.getPatch():((mod.manifest&&mod.manifest.external&&mod.api&&mod.api.presetPatch&&mod.api.presetPatch((r.xpreset&&r.xpreset[moduleId])||preset))||null),notes:[],events:[],vol:r.mix.vol,pan:0,rev:r.mix.rev,mute:false,solo:false,auto:false,player:EXT_PLAYER[moduleId]||null}},
  setTrack(tr){const i=this.p.tracks.findIndex(t=>t.role===tr.role);if(i>=0)this.p.tracks[i]=tr;else{this.p.tracks.push(tr);const L=this.lanes();this.p.tracks.sort((a,b)=>L.indexOf(a.role)-L.indexOf(b.role))}},
  lanes(){const p=this.p;if(!p.lanes){p.lanes=['melody'];ROLES.forEach(r=>{if(r.id!=='melody'&&p.tracks.some(t=>t.role===r.id))p.lanes.push(r.id)})}p.tracks.forEach(t=>{if(!p.lanes.includes(t.role))p.lanes.push(t.role)});if(!p.lanes.includes('melody'))p.lanes.unshift('melody');return p.lanes},
  lanesR(){return this.lanes().map(k=>roleOf(k)).filter(Boolean)},
  removeLane(k){if(k==='melody')return;this.p.lanes=this.lanes().filter(x=>x!==k);this.removeTrack(k);this.save();this.gc()},
  removeTrack(role){this.p.tracks=this.p.tracks.filter(t=>t.role!==role)},
  hasMelody(){const t=this.track('melody');return!!(t&&t.notes.length)},
  save(){clearTimeout(this._h);this._h=setTimeout(()=>{this._h=0;const s=JSON.stringify(this.p);try{localStorage.setItem('cdstudio.project',s)}catch(e){}Hist.note(s)},400)},
  load(){try{const s=localStorage.getItem('cdstudio.project')||localStorage.getItem('grimoire.project');if(s){const p=JSON.parse(s);if(p&&p.v===1)return p}}catch(e){}return null},
  gc(extra){const s=new Set(this.p.tracks.map(t=>t.moduleId));if(extra)s.add(extra);Modules.gc(s)}
};
/* 1.8.3 undo/redo: snapshots of the whole project, taken when it is saved (changes within 0.4 s merge into one step) */
const Hist={u:[],r:[],cur:null,max:80,busy:false,
  reset(){this.u=[];this.r=[];this.cur=JSON.stringify(Project.p);this.btns()},
  note(s){if(this.busy)return;if(this.cur==null){this.cur=s;return}if(s===this.cur)return;this.u.push(this.cur);if(this.u.length>this.max)this.u.shift();this.r=[];this.cur=s;this.btns()},
  flush(){if(Project._h){clearTimeout(Project._h);Project._h=0}const s=JSON.stringify(Project.p);try{localStorage.setItem('cdstudio.project',s)}catch(e){}this.note(s)},
  async go(dir){if(this.busy||!Project.p)return;this.flush();const from=dir<0?this.u:this.r,to=dir<0?this.r:this.u;if(!from.length){toast(dir<0?'Nothing to undo':'Nothing to redo',1200);return}
    const s=from.pop();to.push(this.cur);this.cur=s;this.busy=true;
    try{const p=JSON.parse(s);await Promise.all(p.tracks.map(t=>Modules.load(t.moduleId).catch(()=>{})));Project.p=p;Project.gc();try{localStorage.setItem('cdstudio.project',s)}catch(e){}
      if(Engine.startStep>=p.bars*SPB())Engine.startStep=0;UI.all();toast(dir<0?'Undone':'Redone',900)}
    catch(e){toast('Could not '+(dir<0?'undo':'redo')+': '+(e&&e.message||e))}
    finally{this.busy=false;this.btns()}},
  btns(){const a=$('#bUndo'),b=$('#bRedo');if(a)a.disabled=!this.u.length;if(b)b.disabled=!this.r.length}};

/* ---------------------- Conjure engine (generator) ------------------- */
const Conjure={
  analyzeMelody(p){const t=Project.track('melody');if(!t||!t.notes.length)return[];const ns=[...t.notes].sort((a,b)=>a.s-b.s);const out=[];const last=ns[ns.length-1];
    const lo=Math.min(...ns.map(n=>n.m)),hi=Math.max(...ns.map(n=>n.m));
    out.push(`<b>Range:</b> ${nn(lo)} to ${nn(hi)} (${hi-lo} semitones). ${hi-lo<8?'A narrow range feels hushed and trapped.':hi-lo>15?'A wide range feels dramatic — big leaps are like screams.':'A comfortable, singable range.'}`);
    out.push(pcOf(last.m)===p.key?`<b>Ending:</b> it ends on ${NOTE[p.key]}, home. It will sound finished.`:`<b>Ending:</b> it ends on ${NOTE[pcOf(last.m)]}, not home (${NOTE[p.key]}). The listener is left hanging — very horror.`);
    const outside=ns.filter(n=>!Theory.inScale(p,n.m)).length;if(outside)out.push(`<b>${outside} note${outside>1?'s are':' is'} outside ${NOTE[p.key]} ${MODES[p.mode].name}.</b> Chromatic notes sound extra wrong — great if you meant it.`);
    const st=Theory.steps(p);if(st[1]===1){const b2=ns.filter(n=>pcOf(n.m)===(p.key+1)%12).length;if(b2)out.push(`<b>Uses the b2 (${NOTE[(p.key+1)%12]}) ${b2}×.</b> That half step above home is this mode's signature dread.`)}
    if(st.includes(6)){const tt=ns.filter(n=>pcOf(n.m)===(p.key+6)%12).length;if(tt)out.push(`<b>Touches the tritone (${NOTE[(p.key+6)%12]}) ${tt}×.</b> The devil's interval — the most unstable sound in music.`)}
    return out},
  chords(p,rng,vary){const mel=(Project.track('melody')||{notes:[]}).notes;const out=[];let prev=null;
    for(let b=0;b<p.bars;b++){const w=new Array(12).fill(0);mel.forEach(n=>{const S=SPB(),s0=Math.max(n.s,b*S),s1=Math.min(n.s+n.l,b*S+S);if(s1>s0)w[pcOf(n.m)]+=(s1-s0)*(n.s===s0&&isBeat(n.s)?1.5:1)});
      const c=[];for(let d=0;d<7;d++){const o=Theory.triad(p,d);c.push({deg:d,o,roman:Theory.roman(p,d,o)})}
      if(vary>0){c.push({deg:-1,o:[1,5,8],roman:'bII',chrom:'neapolitan'});c.push({deg:-2,o:[6,10,13],roman:'bV',chrom:'tritone'})}
      let best=null;c.forEach(x=>{const pcs=x.o.map(v=>(v+p.key)%12);let fit=0,clash=0;w.forEach((v,pc)=>{if(!v)return;if(pcs.includes(pc))fit+=v;else clash+=v});
        let sc=fit-clash*.35;if(x.deg===0&&(b===0||b===p.bars-1))sc+=6;if(prev&&prev.roman===x.roman)sc-=3;if(x.chrom)sc-=4;if(b===p.bars-2&&(x.deg===4||x.deg===1||x.chrom))sc+=2;
        sc+=rng()*(vary?6:1.8);x.score=sc;x.fit=pcs.filter(pc=>w[pc]>0).map(pc=>NOTE[pc]);if(!best||sc>best.score)best=x});
      out.push({o:best.o,roman:best.roman,chrom:best.chrom||null,deg:best.deg,fit:best.fit});prev=best}
    return out},
  near(pc,lo){return lo+((pc-lo)%12+12)%12},
  harmony(p,chords,style){const S=SPB(),beats=MET().beats,notes=[];chords.forEach((c,b)=>{const v=c.o.map(x=>this.near((p.key+x)%12,55)).sort((a,b)=>a-b);const s0=b*S;
      if(style==='sustain'){/* 1.8.6: a chord that stays is held, not struck again */const pv=notes.slice(-v.length);if(b&&pv.length===v.length&&pv.every((n,i)=>n.m===v[i]&&n.s+n.l===s0))pv.forEach(n=>n.l+=S);else v.forEach(m=>notes.push({s:s0,l:S,m,v:.65}))}
      else if(style==='pulse')beats.forEach(s=>v.forEach(m=>notes.push({s:s0+s,l:3,m,v:s?.5:.65})));
      else if(style==='broken'){const seq=[0,2,1,2];beats.forEach((s,i)=>{const nx=beats[i+1]!=null?beats[i+1]:S;notes.push({s:s0+s,l:Math.max(1,nx-s),m:v[seq[i%4]],v:i?.55:.65})})}
      else if(style==='late'){const st=beats[1]!=null?beats[1]:Math.floor(S/2);v.forEach(m=>notes.push({s:s0+st,l:S-st,m,v:.6}))}
      else{const seq=[0,1,2,1];for(let i=0;i*2<S;i++){const k=seq[i%4];notes.push({s:s0+i*2,l:2,m:v[k]+(i%4===2?12:0),v:.6})}}});return notes},
  bass(p,chords,style){const S=SPB(),beats=MET().beats,mid=beats[Math.floor(beats.length/2)]||0,notes=[];chords.forEach((c,b)=>{const root=this.near((p.key+c.o[0])%12,31);const s0=b*S;
      if(style==='hold'){/* 1.8.6: tie a root that stays, and lean into a new root with a half step on the last 8th */const nx=chords[b+1],nr=nx?this.near((p.key+nx.o[0])%12,31):root,pv=notes[notes.length-1];
        if(pv&&pv.m===root&&pv.s+pv.l===s0&&pv.l<4*S)pv.l+=S;else notes.push({s:s0,l:S,m:root,v:.8});if(nr!==root&&S>=8){const last=notes[notes.length-1];last.l-=2;let ap=nr+(nr>root?-1:1);if(ap===root)ap=nr+(nr>root?1:-1);notes.push({s:s0+S-2,l:2,m:ap,v:.62})}}
      else if(style==='heart'){notes.push({s:s0,l:2,m:root,v:.9});if(3<S)notes.push({s:s0+3,l:Math.min(3,Math.max(1,(mid||S)-3)),m:root,v:.7});if(mid){notes.push({s:s0+mid,l:2,m:root,v:.85});if(mid+3<S)notes.push({s:s0+mid+3,l:Math.min(3,S-mid-3),m:root,v:.65})}}
      else if(style==='octave'){for(let i=0;i*2<S;i++)notes.push({s:s0+i*2,l:2,m:root+(i%2?12:0),v:i%2?.6:.85})}
      else if(style==='fifth'){const f5=root+7>43?root-5:root+7;notes.push({s:s0,l:mid||S,m:root,v:.85});if(mid)notes.push({s:s0+mid,l:S-mid,m:f5,v:.7})}
      else{const n=Math.floor(S/2);for(let i=0;i<n;i++)notes.push({s:s0+i*2,l:2,m:root+(i===Math.floor(n/2)?12:0),v:i%2?.6:.85});const nx=chords[b+1];if(nx){const nr=this.near((p.key+nx.o[0])%12,31);notes[notes.length-1].m=nr+1}}});return notes},
  pulse(p,rng,vary,style){const S=SPB(),beats=MET().beats,notes=[],B=p.bars,N=(s,m,v)=>{if(s>=0&&s<B*S)notes.push({s,l:1,m,v})};style=style||'heartbeat';
    for(let b=0;b<B;b++){const s0=b*S,late=b>=B/2,last=b===B-1;
      if(style==='heartbeat'){beats.forEach((bt,i)=>{if(i%2===0){N(s0+bt,36,i?.95:1);if(bt+3<S&&!beats.includes(bt+3))N(s0+bt+3,36,.68)}});
        const tick=late?2:(S%4===0&&beats[1]!==6?4:2);for(let s=0;s<S;s+=tick)N(s0+s,42,beats.includes(s)?.5:.35);
        if(vary&&b%2===1&&rng()<.7)N(s0+S-2,38,.6)}
      else if(style==='clock'){for(let s=0;s<S;s+=2)N(s0+s,42,beats.includes(s)?.55:.38);N(s0,41,.8);if(late)for(let s=1;s<S;s+=4)N(s0+s,44,.35);if(b%4===0)N(s0,49,.55)}
      else if(style==='ritual'){beats.forEach((bt,i)=>{N(s0+bt,i%2?45:48,i?.75:1)});N(s0+S-3,45,.6);if(late)beats.forEach(bt=>N(s0+bt+2,47,.45));if(b===0||last)N(s0,52,.7)}
      else if(style==='gallop'){beats.forEach(bt=>{N(s0+bt,35,.95);N(s0+bt+2,45,.6);N(s0+bt+3,45,.7)});if(late)beats.forEach((bt,i)=>{if(i%2)N(s0+bt,39,.6)})}
      else if(style==='march'){beats.forEach((bt,i)=>{N(s0+bt,i%2?37:35,i%2?.7:.95);if(late&&i%2)N(s0+bt,39,.55)});if(b%2===1)N(s0+S-1,37,.45)}
      else if(style==='tribal'){const pat=[0,3,6,8,11,14];pat.forEach((s,i)=>{if(s<S)N(s0+s,i%3===2?45:48,.6+.3*(i===0))});for(let s=2;s<S;s+=4)N(s0+s,44,.3);if(late)N(s0+S-2,47,.5)}
      else{N(s0,36,.85);if(beats.length>2)N(s0+beats[Math.floor(beats.length/2)],36,.6);if(rng()<.5)N(s0+Math.floor(rng()*S),[50,51,46,47][Math.floor(rng()*4)],.5);if(late&&rng()<.5)N(s0+S-1,44,.35)}
      if(vary&&rng()<.3&&6<S)N(s0+6,41,.55)}
    N(0,[49,52,50][Math.floor(rng()*3)],.8);N((B-1)*S+(beats[Math.floor(beats.length/2)]||Math.floor(S/2)),[46,51,52][Math.floor(rng()*3)],.7);return notes},
  pad(p,chords,vary,style){const S=SPB(),notes=[];let prev=null;const open=style!=='close';chords.forEach((c,b)=>{const pcs=c.o.map(x=>(p.key+x)%12);
    const v=open?[this.near(pcs[0],45)].concat(pcs.map(pc=>this.near(pc,60))):pcs.map(pc=>this.near(pc,57));if((vary||style==='shimmer')&&pcs[2]!=null)v.push(this.near(pcs[2],72));const key=v.join(',');
    if(prev&&prev.key===key){prev.ns.forEach(n=>n.l+=S);return}const ns=v.map((m,i)=>({s:b*S,l:S,m,v:i?.5:.42}));notes.push(...ns);prev={key,ns}});return notes},
  drone(p,vary,style){const tonic=this.near(p.key,38),st=Theory.steps(p),total=p.bars*SPB();const n=[{s:0,l:total,m:tonic,v:.8}];
    if(style==='octave')n.push({s:0,l:total,m:tonic+12,v:.45});else if(style==='low')n.push({s:0,l:total,m:tonic-12,v:.5},{s:0,l:total,m:tonic+st[4],v:.4});else n.push({s:0,l:total,m:tonic+st[4],v:.55});
    if(vary&&st[1]===1)n.push({s:0,l:total,m:tonic+13,v:.3});if(vary&&style==='octave')n.push({s:0,l:total,m:tonic+6,v:.22});return n},
  sfx(p,rng,vary){const S=SPB(),B=p.bars,sx=60/p.bpm/4,pick=a=>a[Math.floor(rng()*a.length)];
    const ev=[{s:0,id:pick(['thunder','thunder','wind','boom','radio','drips']),g:.7}];
    ev.push({s:Math.floor(B/2)*S,id:pick(vary?['scrape','chains','knock','footsteps','glass','flies']:['creak','creak','knock','footsteps','clock']),g:.6});
    if(B>=6&&rng()<.6)ev.push({s:Math.floor(B/4)*S+Math.floor(S/2),id:pick(['whisper','breath','musicbox','chains','drips']),g:.45});
    const rs=Math.max(0,(B-1)*S-Math.round(3.4/sx));ev.push({s:rs,id:pick(['riser','riser','reverse']),g:.5});
    ev.push({s:(B-1)*S+4,id:pick(vary?['toll','scream','growl','breath','stinger']:['whisper','whisper','toll','stinger']),g:.6});return ev},
  async run(roles,vary){const p=Project.p;p.stale=false;p.seed=1+Math.floor(Math.random()*999983);const rng=rngFrom(p.seed*7919);const pk=a=>a[Math.floor(rng()*a.length)];
    const styles={harmony:pk(['sustain','sustain','pulse','arp','broken','late']),bass:pk(['hold','heart','creep','octave','fifth']),pulse:pk(['heartbeat','clock','ritual','gallop','march','tribal','sparse']),drone:pk(['fifth','octave','low']),pad:pk(['open','close','shimmer']),choir:pk(['hold','phrase','swell','chant'])};
    if(this._force){Object.assign(styles,this._force);this._force=null}const chords=(roles.length===1&&p.chords&&p.chords.length===p.bars)?p.chords:this.chords(p,rng,vary);p.chords=chords;const lessons=[];const kept=[];
    const SO={harmony:['sustain','pulse','arp','broken','late'],bass:['hold','heart','creep','octave','fifth'],pulse:['heartbeat','clock','ritual','gallop','march','tribal','sparse'],drone:['fifth','octave','low'],pad:['open','close','shimmer'],choir:['hold','phrase','swell','chant']};
    for(const role of roles){const r=roleOf(role),ty=laneType(role);let tr=Project.track(role);if(!r||ty==='glitch')continue;if(ty==='melody'&&!(tr&&tr.mode==='counter'))continue;
      if(tr&&!tr.auto&&roles.length>1){kept.push(r.label);continue}
      if(!tr){if(Project.cpu(role)+modCost(r.def)>Engine.CPU_BUDGET){toast('CPU budget full — skipped '+r.label);continue}tr=await Project.makeTrack(role,r.def,ty==='texture'&&r.def==='limbo'?freshTexture(rng):r.preset)}
      else await Modules.load(tr.moduleId);
      const idx=Project.lanes().filter(k=>laneType(k)===ty).indexOf(role),O=SO[ty],st=idx>0&&O?O[(O.indexOf(styles[ty])+idx+O.length)%O.length]:styles[ty],S2=Object.assign({},styles,{[ty]:st});
      if(ty==='melody')tr.notes=this.counter(p,chords,rng);
      if(ty==='harmony')tr.notes=this.harmony(p,chords,S2.harmony);
      if(ty==='bass')tr.notes=this.bass(p,chords,S2.bass);
      if(ty==='pulse'){tr.notes=SO.pulse.includes(S2.pulse)?this.pulse(p,rng,vary,S2.pulse):(()=>{const S=SPB(),o=[];for(let b=0;b<p.bars;b++)DRUMS.bar(S2.pulse,rng,b>=p.bars/2).forEach(n=>o.push(Object.assign(n,{s:n.s+b*S})));return o})();tr.barPat=Array(p.bars).fill(S2.pulse)}
      if(ty==='drone')tr.notes=this.drone(p,vary,S2.drone);
      if(ty==='pad')tr.notes=this.pad(p,chords,vary,S2.pad);
      if(ty==='texture')tr.notes=this.texture(p,chords,rng);if(ty==='choir')tr.notes=this.choir(p,chords,rng,(tr.params&&tr.params.punch>.3&&S2.choir!=='chant')?'hits':S2.choir);if(ty==='sfx')tr.events=this.sfx(p,rng,vary);
      tr.auto=true;Project.setTrack(tr);lessons.push(...this.explain(role,p,chords,S2,vary))}
    if(kept.length)lessons.unshift(`<b>Kept your edits:</b> ${kept.join(', ')} ${kept.length>1?'were':'was'} edited by you, so ${kept.length>1?'they were':'it was'} left alone. Use that lane's ✦ Fill button to replace it.`);
    p.lessons=lessons;Project.save();Project.gc();UI.all()},
  choir(p,chords,rng,style){const S=SPB(),beats=MET().beats,bu=BU(beats,S),B=p.bars,notes=[],V=[[48,60],[55,67],[60,74]];let prev=[52,59,64];
    const C=b=>chords[b]||chords[chords.length-1]||{o:[0,3,7]};
    const voice=c=>{const pcs=c.o.slice(0,3).map(o=>(((p.key+o)%12)+12)%12),out=V.map(([lo,hi],i)=>{let best=null,bd=99;for(let m=lo;m<=hi;m++){if(!pcs.includes(m%12))continue;const d=Math.abs(m-prev[i]);if(d<bd){bd=d;best=m}}return best==null?prev[i]:best});if(out[1]===out[2]&&pcs.length>1){const alt=pcs.find(x=>x!==out[2]%12);for(let m=V[1][0];m<=V[1][1];m++)if(m%12===alt){out[1]=m;break}}prev=out;return out};
    const add=(s,l,ms,v)=>ms.forEach((m,i)=>notes.push({s,l:Math.max(1,Math.min(l,B*S-s)),m,v:v*(i===2?.92:1)}));
    for(let b=0;b<B;b++){const s0=b*S,ms=voice(C(b)),last=b===B-1;
      if(style==='phrase')add(s0,(b%2===1||last)?S-Math.max(2,Math.floor(bu/2)):S,ms,.78);
      else if(style==='swell'){const st=Math.min(bu,S-2);add(s0+st,S-st-1,ms,.8)}
      else if(style==='chant'){const r=this.near((((p.key+C(b).o[0])%12)+12)%12,48),f=r+7,step=Math.max(2,bu*2>S?bu:bu*2);for(let s=0;s<S;s+=step)add(s0+s,Math.min(step,S-s)-1,[r,r+12,f],s?.7:.82)}
      else if(style==='hits'){add(s0,2,ms,.9);if(b>=B/2&&beats.length>2)add(s0+beats[2],2,ms,.75)}
      else add(s0,S-1,ms,.78)}
    return notes},
  counter(p,chords,rng){const mel=Project.track('melody'),mn=(mel&&mel.notes)||[],S=SPB(),beats=MET().beats,bu=BU(beats,S),B=p.bars,out=[];let prev=null;
    const at=s=>{let n=null;for(const x of mn)if(x.s<=s&&x.s+x.l>s&&(!n||x.m>n.m))n=x;return n};
    for(let b=0;b<B;b++){const c=chords[b]||{o:[0,3,7]},pcs=c.o.map(o=>(((p.key+o)%12)+12)%12);
      for(let s=b*S;s<(b+1)*S;s+=bu){const m=at(s),l=Math.min(bu,(b+1)*S-s);let target;if(m){target=m.m-(rng()<.5?9:4);const pm=at(s-bu);if(pm&&prev!=null)target=prev-Math.sign(m.m-pm.m)*2}else target=prev==null?60:prev+(rng()<.5?-2:2);
        target=Math.max(52,Math.min(76,target));let best=null,bd=99;for(let x=48;x<=79;x++){if(!pcs.includes(x%12))continue;if(m&&(x%12===m.m%12||Math.abs(x-m.m)<3))continue;const d=Math.abs(x-target);if(d<bd){bd=d;best=x}}if(best==null)continue;
        const lst=out[out.length-1];if(lst&&lst.m===best&&lst.s+lst.l===s&&rng()<.7)lst.l+=l;else out.push({s,l,m:best,v:.62+rng()*.15});prev=best}}
    return out},
  texture(p,chords,rng){const S=SPB(),B=p.bars,seg=B>=8?4:B>=4?2:B,notes=[];for(let b=0;b<B;b+=seg){const c=chords[b];const pc=c&&c.o?(((p.key+c.o[0])%12)+12)%12:p.key;const m=this.near(pc,43),l=Math.min(seg,B-b)*S;notes.push({s:b*S,l,m,v:.7});if(rng()<.5)notes.push({s:b*S+Math.floor(l/2),l:Math.ceil(l/2),m:m+7,v:.5})}return notes},
  async scene(id){const sc=SCENES.find(x=>x.id===id);if(!sc)return;const p=Project.p;if(p.tracks.some(t=>t.role!=='melody'&&((t.notes||[]).length||(t.events||[]).length))&&!await ask('Start the "'+sc.name+'" scene? It sets the tempo, mode and space, and replaces every part except your melody and sound effects.'))return;
    Engine.stop();toast('Summoning '+sc.name+'…',4000);if(METERS[sc.meter]&&(p.meter||'4/4')!==sc.meter)await UI.setMeter(sc.meter);p.bpm=sc.bpm;if(MODES[sc.mode])p.mode=sc.mode;p.space=sc.space;p.scene=sc.id;const ok=x=>!!Modules.manifest(x);
    const pre=(mi,pr,r)=>{const md=Modules.get(mi);return pr&&md&&md.presets&&md.presets[pr]?pr:(mi===r.def?r.preset:null)};
    let mel=Project.track('melody');if(!mel||!(mel.notes||[]).length){const r=roleOf('melody'),mi=ok(sc.mel[0])?sc.mel[0]:r.def;await Modules.load(mi);mel=await Project.makeTrack('melody',mi,pre(mi,sc.mel[1],r));mel.notes=suggestMelody(p,rngFrom(Date.now()%100000));Project.setTrack(mel)}
    const roles=[];for(const role of Object.keys(sc.inst)){const r=roleOf(role);if(!r)continue;let mi=sc.inst[role][0];if(!ok(mi))mi=r.def;try{await Modules.load(mi)}catch(e){mi=r.def;await Modules.load(mi)}const tr=await Project.makeTrack(role,mi,pre(mi,sc.inst[role][1],r));tr.auto=true;Project.setTrack(tr);roles.push(role)}
    {const keep=Project.lanes().filter(k=>k==='melody'||(['sfx','glitch'].includes(laneType(k))&&Project.track(k)));if(!keep.some(k=>laneType(k)==='sfx'))roles.push('sfx');p.lanes=[...new Set(keep.concat(roles))];p.tracks=p.tracks.filter(t=>p.lanes.includes(t.role))}this._force=sc.styles;Engine.setSpace();await this.run(roles,0);toast(sc.name+': '+sc.blurb,7000)},
  explain(role,p,chords,styles,vary){const L=[];role=laneType(role);if(role==='melody')L.push('<b>Counter-melody:</b> a second line that moves against your melody: when the melody climbs it falls, using notes of each chord a 3rd or 6th away, so the two lines answer each other.');
    if(role==='harmony'){L.push(`<b>Harmony (${styles.harmony}):</b> one chord per bar, picked by checking which chord shares the most notes with your melody in that bar. ${{sustain:'Held chords let the melody float on top.',pulse:'Repeated chord stabs on each beat feel like footsteps.',arp:'Arpeggios play the chord one note at a time — restless and searching.',broken:'A broken chord walks root, 5th, 3rd, 5th on each beat — like a music box slowly turning.',late:'Each chord arrives a beat late, so the melody is left alone for a moment at every bar line.'}[styles.harmony]}`);
      chords.forEach((c,i)=>{const nm=Theory.chordName(p,c.o);
        if(c.chrom==='neapolitan')L.push(`<b>Bar ${i+1} — ${nm} (bII):</b> a chromatic "Neapolitan" chord from outside the mode, a half step above home. It sounds like a door opening onto something wrong.`);
        else if(c.chrom==='tritone')L.push(`<b>Bar ${i+1} — ${nm} (bV):</b> a chord rooted a tritone from home — the devil's interval as a whole chord.`);
        else if(i===0||i===chords.length-1)L.push(`<b>Bar ${i+1} — ${nm} (${c.roman}):</b> ${i===0?'starts':'ends'} on the home chord so the piece feels anchored.`);
        else if(c.fit.length)L.push(`<b>Bar ${i+1} — ${nm} (${c.roman}):</b> shares ${c.fit.join(', ')} with your melody, so they blend.`)})}
    if(role==='choir')L.push('<b>Choir ('+styles.choir+'):</b> three voices sing the chord of each bar, each moving to the nearest note of the next chord so the lines stay smooth. '+({hold:'Each chord is held for the whole bar with a short breath before the next.',phrase:'The voices sing in two-bar phrases and breathe at the end of each one, like a real choir.',swell:'Each chord enters a beat late and swells in, so it feels like the voices rise out of the dark.',chant:'A chant on the root, its octave and its 5th, in long syllables. Bare 5ths sound ancient and ritual.',hits:'Short choir stabs on the downbeats, with extra hits in the second half.'}[styles.choir]||''));
    if(role==='texture')L.push('<b>Texture:</b> one long, slowly changing sound per section on the chord\'s root, the atmosphere behind everything. Listeners feel it more than they hear it.');
    if(role==='bass')L.push(`<b>Bass (${styles.bass}):</b> plays the root of each chord so your ear knows where the harmony is. ${{hold:'Long held roots are heavy and patient.',heart:'The lub-dub rhythm doubles as a heartbeat.',creep:'Walking eighths end on a note a half step above the next root — it slides down into each chord like something crawling.',octave:'Root and octave bounce in eighths — restless, like pacing.',fifth:'The root, then the 5th halfway through the bar — a slow, heavy sway.'}[styles.bass]}`);
    if(role==='pulse')L.push('<b>Pulse ('+styles.pulse+'):</b> '+({heartbeat:'a heartbeat on the strong beats with a clock ticking above it. In the second half the ticks double, so it feels faster at the same tempo.',clock:'a clock ticking eighths with a coffin knock on each downbeat; teeth start rattling on the off-beats in the second half.',ritual:'war drums and tomb toms on every beat like a procession, with a gong at the start and the end.',gallop:'a galloping kick-and-tom figure, like something running at you. Ghost claps join in the second half.',march:'a slow funeral march: kick on the strong beats, coffin rim on the weak ones.',tribal:'a syncopated drum circle over a rattle of teeth.',sparse:'almost nothing, just a lonely heartbeat and the odd anvil, pipe or chain. Silence is scarier than noise.'}[styles.pulse]||('the '+DRUMS.name(styles.pulse)+' pattern from the drum menu.')));
    if(role==='drone')L.push('<b>Drone:</b> '+NOTE[p.key]+({octave:' and its octave',low:' doubled an octave lower, plus its 5th'}[styles.drone]||' plus its 5th')+' held for the whole piece, a <i>pedal point</i>. Chords move above it, so some clash and some agree.'+(vary&&Theory.steps(p)[1]===1?' Remix added a quiet b2 a half step above, a dissonant hum.':''));
    if(role==='pad')L.push('<b>Pad ('+styles.pad+'):</b> the same chords as the Harmony, '+(styles.pad==='close'?'packed close together in the middle':'spread wide, a low root plus the chord an octave up')+', held for each bar. When a chord repeats, the pad just keeps holding, so it breathes slowly behind everything.'+((vary||styles.pad==='shimmer')?' The 5th on top adds shimmer.':''));
    if(role==='sfx')L.push('<b>Sound FX:</b> an opening sound sets the scene, something lands mid-way, and a riser or reverse swell pulls into the last bar so the ending hits harder. Every fill picks different sounds.');
    return L}
};

/* ------------------------------ Knobs ------------------------------- */
function fmtVal(pr,v){if(pr.names)return pr.names[Math.round(v)]||'';if(pr.unit==='Hz')return v>=1000?(v/1000).toFixed(1)+'k':v<10?v.toFixed(2):Math.round(v)+'';if(pr.unit==='s')return v<1?Math.round(v*1000)+'ms':v.toFixed(2)+'s';
  if(pr.unit==='¢'||pr.unit==='st')return Math.round(v)+pr.unit;if(pr.unit==='oct')return v.toFixed(1)+' oct';if(pr.max===1&&pr.min===0)return Math.round(v*100)+'%';return v.toFixed(2)}
function makeKnob(pr,value,onChange){const el=document.createElement('div');el.className='knob-wrap';el.innerHTML=`<div class="knob" title="Drag up/down · Shift = fine · Double-click = reset"><div class="cap"><i></i></div></div><div class="klabel">${pr.label}</div><div class="kval lcd"></div>`;
  const toN=v=>pr.curve==='log'?Math.log(v/pr.min)/Math.log(pr.max/pr.min):(v-pr.min)/(pr.max-pr.min);
  const fromN=n=>{n=clamp(n,0,1);let v=pr.curve==='log'?pr.min*Math.pow(pr.max/pr.min,n):pr.min+n*(pr.max-pr.min);if(pr.step)v=Math.round(v/pr.step)*pr.step;return v};
  let v=value;const k=el.querySelector('.knob'),cap=el.querySelector('.cap'),out=el.querySelector('.kval');
  const draw=()=>{const n=clamp(toN(v),0,1);cap.style.transform=`rotate(${-135+n*270}deg)`;k.style.setProperty('--fill',(n*75)+'%');out.textContent=fmtVal(pr,v)};draw();
  k.addEventListener('pointerdown',e=>{k.setPointerCapture(e.pointerId);const y0=e.clientY,n0=toN(v);const mv=ev=>{v=fromN(n0+(y0-ev.clientY)/(ev.shiftKey?600:160));draw();onChange(v)};
    const up=()=>{k.removeEventListener('pointermove',mv);k.removeEventListener('pointerup',up)};k.addEventListener('pointermove',mv);k.addEventListener('pointerup',up)});
  k.addEventListener('dblclick',()=>{v=pr.def;draw();onChange(v)});
  k.addEventListener('wheel',e=>{e.preventDefault();v=fromN(toN(v)-Math.sign(e.deltaY)*.02);draw();onChange(v)},{passive:false});
  el.setValue=nv=>{v=nv;draw()};return el}

/* ---------------------------- Piano roll ----------------------------- */
const E={};// editor state
/* Ossuary bar patterns: song parts and grooves you can drop into any bar, each with a remix */
const BU=(b,S)=>b.length>1?b[1]-b[0]:Math.max(2,Math.floor(S/4)),QN=(b,S)=>(S%4===0&&b[1]!==6)?4:BU(b,S);
const BASSPAT={
  list:[['hold','Root hold','basic'],['quarters','Quarter notes','basic'],['pulse8','Pulsing 8ths','basic'],['octave','Octave bounce','basic'],['fifth','Root & fifth','basic'],
    ['heart','Heartbeat','horror'],['creep','Creep (half-step)','horror'],['doom','Doom drop','horror'],['tremolo','Tremolo 16ths','horror'],['march','March','war'],['gallop','Gallop','war'],['kick','Follow the kick','lock']],
  groups(){const G={basic:'Basic',horror:'Horror',war:'War',lock:'Lock to drums'};return Object.keys(G).map(k=>[G[k],this.list.filter(x=>x[2]===k)])},
  name(id){const o=this.list.find(x=>x[0]===id);return o?o[1]:id==='empty'?'Empty':''},grooves(){return this.list.map(x=>x[0])},
  root(b){const p=Project.p,c=p.chords&&p.chords[b];const pc=c&&c.o?(((p.key+c.o[0])%12)+12)%12:p.key;return Conjure.near(pc,31)},
  bar(style,b){const S=SPB(),beats=MET().beats,q=QN(beats,S),mid=beats[Math.floor(beats.length/2)]||Math.floor(S/2),rt=this.root(b),out=[],N=(s,l,m,v)=>{if(s>=0&&s<S)out.push({s,l:Math.max(1,Math.min(l,S-s)),m,v})};
    switch(style){
      case 'hold':N(0,S,rt,.8);break;
      case 'quarters':for(let s=0;s<S;s+=q)N(s,q,rt,s?.72:.88);break;
      case 'pulse8':for(let s=0;s<S;s+=2)N(s,2,rt,beats.includes(s)?.88:.64);break;
      case 'octave':for(let s=0,i=0;s<S;s+=2,i++)N(s,2,rt+(i%2?12:0),i%2?.62:.86);break;
      case 'fifth':{const f=rt+7>43?rt-5:rt+7;beats.forEach((bt,i)=>N(bt,(beats[i+1]||S)-bt,i%2?f:rt,i?.74:.88));break}
      case 'heart':[0,mid].filter((v,i,a)=>a.indexOf(v)===i).forEach(s0=>{N(s0,2,rt,.92);if(s0+3<S)N(s0+3,2,rt,.68)});break;
      case 'creep':for(let s=0,i=0;s<S;s+=q,i++)N(s,q,rt+(i%2?1:0),i%2?.7:.82);break;
      case 'doom':N(0,mid||S,rt+12,.82);if(mid)N(mid,S-mid,rt,.95);break;
      case 'tremolo':for(let s=0;s<S;s++)N(s,1,rt,s%q?.52:.8);break;
      case 'march':beats.forEach(bt=>{N(bt,2,rt,.9);if(q>=4)N(bt+3,1,rt,.6)});break;
      case 'gallop':for(let s=0;s<S;s+=q){N(s,2,rt,.9);if(q>=4){N(s+2,1,rt,.66);N(s+3,1,rt,.72)}}break;
      case 'kick':{const pt=Project.track('pulse'),s0=b*S,K=[35,36,53,55];let ks=pt?[...new Set((pt.notes||[]).filter(n=>n.s>=s0&&n.s<s0+S&&K.includes(n.m)).map(n=>n.s-s0))].sort((x,y)=>x-y):[];if(!ks.length)ks=beats.slice();ks.forEach((s,i)=>N(s,Math.max(1,Math.min(4,(ks[i+1]||S)-s)),rt,.86));break}}
    return out},
  apply(b,style,noSnap){const S=SPB(),s0=b*S;if(!noSnap)Ed.snap();E.work.notes=E.work.notes.filter(n=>n.s<s0||n.s>=s0+S).concat(style==='empty'?[]:this.bar(style,b).map(n=>Object.assign(n,{s:n.s+s0})));
    E.work.barPat=E.work.barPat||[];E.work.barPat[b]=style;E.sel=null;PR.draw();Ed.dirty();Ed.histBtns()}
};
const DRUMS={
  list:[['intro','Intro','part'],['build','Build-up','part'],['fill','Fill','part'],['break','Break','part'],['outro','Outro','part'],
    ['rock','Rock beat','common'],['halftime','Half-time','common'],['four','Four on the floor','common'],['boombap','Boom bap','common'],['shuffle','Shuffle','common'],['sixeight','6/8 groove','common'],['punk','Punk','common'],['trap','Trap hats','common'],['doublekick','Double kick','common'],['blast','Blast beat','common'],
    ['warmarch','War march','war'],['charge','Battle charge','war'],['taiko','Taiko ostinato','war'],['funeral','Funeral drum','war'],['roll','Snare roll build','war'],['warfill','War fill','war'],
    ['heartbeat','Heartbeat','horror'],['clock','Clock','horror'],['ritual','Ritual','horror'],['gallop','Gallop','horror'],['march','Funeral march','horror'],['tribal','Tribal','horror'],['sparse','Sparse','horror']],
  groups(){const G={part:'Song parts',common:'Common beats',war:'War drums',horror:'Horror grooves'};return Object.keys(G).map(k=>[G[k],this.list.filter(x=>x[2]===k)])},
  name(id){const o=this.list.find(x=>x[0]===id);return o?o[1]:id==='empty'?'Empty':''},
  bar(style,rng,late){const S=SPB(),beats=MET().beats,out=[],r=()=>rng(),N=(s,m,v)=>{if(s>=0&&s<S)out.push({s,l:1,m,v:Math.max(.15,Math.min(1,v*(.9+r()*.2)))})},NL=(s,m,v,l)=>{if(s>=0&&s<S)out.push({s,l:Math.max(1,Math.min(l,S-s)),m,v})},q=QN(beats,S);
    const mid=beats[Math.floor(beats.length/2)]||Math.floor(S/2);
    switch(style){
      case 'intro':N(0,r()<.5?52:49,.6);beats.forEach((bt,i)=>N(bt,42,i?.28:.4));if(r()<.6)N(mid,36,.5);break;
      case 'build':for(let s=0;s<S;s+=(s<S/2?2:1))N(s,42,.25+.5*s/S);beats.forEach(bt=>N(bt,35,.7+.25*bt/S));for(let s=Math.floor(S*.75);s<S;s++)N(s,s%2?45:48,.4+.5*(s-S*.75)/(S*.25));break;
      case 'fill':{beats.forEach((bt,i)=>{if(i<beats.length/2)N(bt,35,.9)});const st=Math.floor(S/2),toms=[48,45,45,38];for(let s=st;s<S;s++)if(r()<.8)N(s,toms[Math.floor((s-st)/(S-st)*toms.length)]||45,.5+.4*(s-st)/(S-st));N(S-1,39,.85);break}
      case 'break':N(0,36,.7);if(r()<.5)N(mid,[46,44,47][Math.floor(r()*3)],.35);break;
      case 'outro':N(0,35,1);N(0,r()<.5?52:49,.8);beats.slice(1).forEach((bt,i)=>N(bt,42,.4-.1*i));if(r()<.5)N(mid,36,.45);break;
      case 'heartbeat':{beats.forEach((bt,i)=>{if(i%2===0){N(bt,36,i?.95:1);if(bt+3<S&&!beats.includes(bt+3))N(bt+3,36,.68)}});const tick=late?2:(S%4===0&&beats[1]!==6?4:2);for(let s=0;s<S;s+=tick)N(s,42,beats.includes(s)?.5:.35);if(r()<.4)N(S-2,38,.55);break}
      case 'clock':for(let s=0;s<S;s+=2)N(s,42,beats.includes(s)?.55:.38);N(0,41,.8);if(late||r()<.4)for(let s=1;s<S;s+=4)N(s,44,.35);break;
      case 'ritual':beats.forEach((bt,i)=>N(bt,i%2?45:48,i?.75:1));N(S-3,45,.6);if(late||r()<.4)beats.forEach(bt=>N(bt+2,47,.45));break;
      case 'gallop':beats.forEach(bt=>{N(bt,35,.95);N(bt+2,45,.6);N(bt+3,45,.7)});if(late||r()<.4)beats.forEach((bt,i)=>{if(i%2)N(bt,39,.6)});break;
      case 'march':beats.forEach((bt,i)=>{N(bt,i%2?37:35,i%2?.7:.95);if((late||r()<.3)&&i%2)N(bt,39,.55)});if(r()<.5)N(S-1,37,.45);break;
      case 'tribal':[0,3,6,8,11,14].forEach((s,i)=>{if(s<S)N(s,i%3===2?45:48,.6+.3*(i===0))});for(let s=2;s<S;s+=4)N(s,44,.3);if(late||r()<.4)N(S-2,47,.5);break;
      case 'sparse':N(0,36,.85);if(beats.length>2)N(mid,36,.6);if(r()<.6)N(Math.floor(r()*S),[50,51,46,47][Math.floor(r()*4)],.5);break
      case 'rock':for(let s=0;s<S;s+=2)N(s,61,beats.includes(s)?.6:.42);beats.forEach((bt,i)=>{if(i%2===0)N(bt,35,i?.85:.95);else N(bt,38,.85)});if(beats.length>2&&(late||r()<.5))N(beats[2]+2<S?beats[2]+2:S-2,35,.7);break;
      case 'halftime':{for(let s=0;s<S;s+=2)N(s,61,s%4?.35:.5);N(0,35,.95);const k2=Math.round(S*.625/2)*2;if(k2!==mid&&k2<S)N(k2,35,.7);N(mid,38,.9);if(late||r()<.4)N(S-2,62,.45);break}
      case 'four':{for(let s=0;s<S;s+=q){N(s,35,.92);if(s+q/2<S)N(s+Math.floor(q/2),62,.5)}beats.forEach((bt,i)=>{if(i%2)N(bt,39,.75)});if(late)for(let s=1;s<S;s+=2)N(s,61,.3);break}
      case 'boombap':N(0,35,.95);for(let s=0;s<S;s+=2)N(s,61,s%q?.35:.5);if(S>=16){N(7,35,.6);N(10,35,.8)}else N(Math.min(S-2,6),35,.7);beats.forEach((bt,i)=>{if(i%2)N(bt,38,.9)});if(late||r()<.4)N(S-1,35,.5);break;
      case 'shuffle':for(let s=0,i=0;s<S;s+=q,i++){N(s,64,.5);if(q>=4)N(s+3,64,.35);if(i%2===0)N(s,35,.85);else N(s,38,.8);if(q>=4&&i%2===1&&(late||r()<.35))N(s+3,35,.5)}break;
      case 'sixeight':{for(let s=0;s<S;s+=2)N(s,61,beats.includes(s)?.55:.38);N(0,35,.95);const b2=beats.length>1?beats[beats.length>2?2:1]:mid;N(b2,38,.85);if(late||r()<.4)N(Math.max(2,b2-2),35,.55);break}
      case 'punk':for(let s=0;s<S;s+=2)N(s,61,.5);for(let s=0,i=0;s<S;s+=q,i++)N(s,i%2?38:35,i%2?.9:.95);if(late||r()<.4)N(S-2,35,.6);if(r()<.3)N(0,63,.6);break;
      case 'trap':{for(let s=0;s<S;s+=2)N(s,61,.45);const rs=S-4-2*Math.floor(r()*2);for(let s=rs+1;s<rs+4&&s<S;s+=2)N(s,61,.32);N(0,35,.95);N(Math.min(S-1,Math.round(S*.4375)),35,.7);if(r()<.5)N(Math.min(S-1,Math.round(S*.6875)),35,.65);N(mid,39,.85);N(mid,38,.6);if(late||r()<.3)N(S-3,62,.4);break}
      case 'doublekick':for(let s=0;s<S;s++)N(s,35,s%2?.68:.85);for(let s=0,i=0;s<S;s+=q,i++){if(i%2)N(s,38,.95);N(s,s===0?63:64,s===0?.7:.45)}break;
      case 'blast':for(let s=0;s<S;s+=2){N(s,35,.85);N(s+1,38,.75)}for(let s=0;s<S;s+=q)N(s,s===0?63:64,s===0?.75:.5);break;
      case 'warmarch':N(0,59,.9);for(let s=2;s<S;s+=2)N(s,57,beats.includes(s)?.85:.45);beats.forEach((bt,i)=>{if(i%2===0)N(bt,55,i?.8:.95)});if(late||r()<.5)N(S-1,57,.7);break;
      case 'charge':for(let s=0;s<S;s+=q)N(s,53,s?.8:1);for(let s=Math.floor(S/2);s<S-q;s++)if(s%q)N(s,54,.45+.4*(s-S/2)/(S/2));N(0,55,.9);if(r()<.5)N(0,63,.5);NL(S-q,58,.65,q);break;
      case 'taiko':{const sc=S/16;[0,3,6,8,11,14].forEach((p,i)=>N(Math.round(p*sc),i%3===2?54:53,i===0?1:.75));N(0,55,.85);N(Math.round(10*sc),54,.55);if(late||r()<.4)N(S-1,60,.6);break}
      case 'funeral':N(0,55,.95);if(beats.length>2)N(mid,55,.7);NL(S-q,58,.45,q-1);beats.forEach((bt,i)=>{if(i%2)N(bt,60,.4)});if(r()<.35)N(0,49,.45);break;
      case 'roll':{const h=Math.floor(S/2);NL(0,58,.5,h);NL(h,58,.75,S-h-1);N(S-1,59,.95);beats.forEach((bt,i)=>{if(i%2===0)N(bt,55,.6+.3*bt/S)});break}
      case 'warfill':{const h=Math.floor(S/2),T=[54,56,53,55];N(0,55,.9);for(let s=0;s<h;s+=2)N(s,s%4?57:59,.6+.2*(s===0));for(let s=h;s<S;s++)if(r()<.85)N(s,T[Math.floor((s-h)/(S-h)*T.length)],.6+.35*(s-h)/(S-h));break}}
    return out},
  apply(b,style,noSnap){const S=SPB(),s0=b*S,late=b>=Project.p.bars/2;if(!noSnap)Ed.snap();
    E.work.notes=E.work.notes.filter(n=>n.s<s0||n.s>=s0+S).concat(style==='empty'?[]:this.bar(style,Math.random,late).map(n=>Object.assign(n,{s:n.s+s0})));
    E.work.barPat=E.work.barPat||[];E.work.barPat[b]=style;E.sel=null;PR.draw();Ed.dirty();Ed.histBtns()},
  grooves(){return this.list.filter(x=>x[2]!=='part').map(x=>x[0])}
};
const PR={rowH:15,colW:20,keyW:96,
  init(){this.wrap=$('#prWrap');this.kc=$('.pr-keys',this.wrap);this.gc=$('.pr-grid',this.wrap);const g=this.gc;
    {const ru=document.createElement('div');ru.className='pr-ruler';ru.innerHTML='<div class="pr-corner">BAR</div><canvas class="pr-bars"></canvas>';this.wrap.insertBefore(ru,this.wrap.firstChild);this.rc=ru.querySelector('canvas');this.rc.style.cursor='pointer';this.rc.title='Click a bar to start playback and recording there';
      this.rc.addEventListener('click',e=>{const r=this.rc.getBoundingClientRect(),st=Math.floor((e.clientX-r.left)/this.colW),bar=Math.max(0,Math.min(Project.p.bars-1,Math.floor(st/SPB())));Engine.startStep=bar*SPB();this.drawBars(parseFloat(this.rc.style.width)||r.width,window.devicePixelRatio||1);try{UI.pos()}catch(x){}if(E.previewing&&!E.recording)Ed.togglePreview().then(()=>Ed.togglePreview())})}
    g.addEventListener('pointerdown',e=>this.down(e));g.addEventListener('pointermove',e=>this.move(e));g.addEventListener('pointerup',()=>this.up());g.addEventListener('pointercancel',()=>this.up());
    g.addEventListener('dblclick',e=>{const h=this.hit(e);if(h)this.remove(h.n)});g.addEventListener('contextmenu',e=>{e.preventDefault();const h=this.hit(e);if(h)this.remove(h.n)});
    this.kc.addEventListener('pointerdown',e=>{const r=Math.floor(e.offsetY/this.rowH);if(E.perc&&this.groups&&e.offsetX<11&&this.rows[r]!=null){const gi=this.grpOf(this.rows[r]);if(gi>=0){const G=this.groups[gi],a=E.work.notes.filter(n=>G.keys.includes(n.m));this.setSel(a);this.draw();toast(a.length?'Selected '+a.length+' '+G.name+' hit'+(a.length>1?'s':''):'No '+G.name+' hits yet');return}}if(this.rows[r]!=null){Ed.audition(this.rows[r]);Ed.capture('on',this.rows[r],.8);this._kd=this.rows[r]}});this.kc.addEventListener('pointerup',()=>{if(this._kd!=null){Ed.capture('off',this._kd);this._kd=null}});
    this.kc.addEventListener('dblclick',e=>{const m=this.rows[Math.floor(e.offsetY/this.rowH)];if(m==null)return;const a=E.work.notes.filter(n=>n.m===m);this.setSel(a);this.draw();toast(a.length?'Selected '+a.length+' '+(this.labels[m]||nn(m))+' note'+(a.length>1?'s':''):'Nothing on that row yet',2000)})},
  config(rows,labels,cols){this.rows=rows;this.labels=labels||{};this.cols=cols;const H=rows.length*this.rowH,W=cols*this.colW,dpr=window.devicePixelRatio||1;
    [[this.kc,this.keyW],[this.gc,W]].forEach(([c,w])=>{c.width=w*dpr;c.height=H*dpr;c.style.width=w+'px';c.style.height=H+'px';c.getContext('2d').setTransform(dpr,0,0,dpr,0,0)});this.drawKeys();this.drawBars(W,dpr);this.draw();this.patRow()},
  patRow(){let row=this.wrap.querySelector('.pr-pat');const P=E.perc?DRUMS:(laneType(E.role)==='bass'&&!E.sfx?BASSPAT:null);if(!P){if(row)row.remove();return}
    if(!row){row=document.createElement('div');row.className='pr-pat';this.rc.parentNode.after(row)}
    const S=SPB(),B=Project.p.bars,cur=E.work.barPat||[],what=E.perc?'drums':'bass';
    const opts=sel=>P.groups().map(([gl,items])=>'<optgroup label="'+gl+'">'+items.map(o=>'<option value="'+o[0]+'"'+(sel===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</optgroup>').join('');
    let h='<div class="pr-corner"><select data-allp title="Use one '+what+' pattern for every bar"><option value="">All bars…</option>'+opts(null)+'<option value="empty">Empty</option></select><button class="btn sm" data-all title="Remix every bar that has a pattern">⟳</button></div>';
    for(let b=0;b<B;b++)h+='<div class="pp" style="width:'+(S*this.colW)+'px"><select data-b="'+b+'" title="Change the '+what+' in bar '+(b+1)+'"><option value="">Bar '+(b+1)+': choose '+what+'…</option>'+opts(cur[b])+'<option value="empty"'+(cur[b]==='empty'?' selected':'')+'>Empty bar</option></select><button class="btn sm" data-r="'+b+'" title="Remix bar '+(b+1)+'">⟳</button></div>';
    row.innerHTML=h;row.querySelectorAll('select').forEach(s=>s.onkeydown=e=>e.stopPropagation());
    row.querySelectorAll('select[data-b]').forEach(s=>{s.onchange=()=>{if(s.value)P.apply(+s.dataset.b,s.value)}});
    row.querySelector('[data-allp]').onchange=e=>{const v=e.target.value;if(!v)return;Ed.snap();for(let b=0;b<B;b++)P.apply(b,v,true);this.patRow();toast('Every bar now uses '+(P.name(v)||'Empty'),2500)};
    row.querySelectorAll('[data-r]').forEach(bn=>bn.onclick=()=>{const b=+bn.dataset.r,sel=row.querySelector('select[data-b="'+b+'"]');let st=(E.work.barPat||[])[b];if(!st||st==='empty'){const g=P.grooves();st=g[Math.floor(Math.random()*g.length)];sel.value=st}P.apply(b,st)});
    row.querySelector('[data-all]').onclick=()=>{const bp=E.work.barPat||[];if(!bp.some(x=>x&&x!=='empty')){toast('Choose a pattern for a bar first, then remix them all');return}Ed.snap();bp.forEach((st,b)=>{if(st&&st!=='empty'&&b<B)P.apply(b,st,true)})}},
  drawBars(W,dpr){const c=this.rc;if(!c)return;c.width=W*dpr;c.height=18*dpr;c.style.width=W+'px';c.style.height='18px';const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,18);{const s0=Engine.startStep||0;g.fillStyle='rgba(47,161,255,.28)';g.fillRect(s0*this.colW,0,SPB()*this.colW,18)}
    for(let k=0;k<=this.cols;k++){const bar=k%SPB()===0;if(!bar&&!isBeat(k))continue;g.fillStyle=bar?'rgba(80,194,255,.65)':'rgba(160,222,255,.22)';g.fillRect(k*this.colW,bar?0:12,bar?2:1,bar?18:6);if(bar&&k<this.cols){g.fillStyle='#3cbbff';g.font='bold 12px "CDN Text", "Arial Narrow", sans-serif';g.fillText(String(k/SPB()+1),k*this.colW+5,13)}}},
  rowOf(m){return this.rows.indexOf(m)},
  drawKeys(){const g=this.kc.getContext('2d'),p=Project.p;g.clearRect(0,0,this.keyW,this.rows.length*this.rowH);
    this.rows.forEach((m,i)=>{const y=i*this.rowH;if(E.perc){const gi=this.grpOf(m),G=gi>=0?this.groups[gi]:null;g.fillStyle=i%2?'#131922':'#202730';g.fillRect(0,y,this.keyW,this.rowH);if(G){g.fillStyle=G.col;g.globalAlpha=.85;g.fillRect(0,y,10,this.rowH);g.globalAlpha=1;if(i===0||this.grpOf(this.rows[i-1])!==gi){g.fillStyle='rgba(160,222,255,.55)';g.fillRect(0,y,this.keyW,1)}}g.fillStyle='#cdd1d8';g.font='12px "CDN Text", "Arial Narrow", sans-serif';g.fillText(this.labels[m]||nn(m),G?14:8,y+this.rowH/2+4)}
      else{const pc=pcOf(m),black=[1,3,6,8,10].includes(pc);g.fillStyle=black?'#0d1015':'#afb7c2';g.fillRect(0,y,this.keyW,this.rowH);g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,y+this.rowH-1,this.keyW,1);
        const inS=Theory.inScale(p,m),tonic=pc===p.key;if(inS){g.fillStyle=tonic?'#f0a800':'#2bb5ff';g.fillRect(this.keyW-7,y+3,4,this.rowH-6)}
        g.font='11px "CDN Text", "Arial Narrow", sans-serif';g.fillStyle=black?'#72839a':'#101821';if(pc===0||tonic||inS)g.fillText(nn(m)+(inS&&!E.perc?'  '+(Theory.degreeName(p,m)||''):''),5,y+11)}});
    if(E.perc&&this.groups)this.groups.forEach(G=>{const ix=this.rows.map((m,i)=>G.keys.includes(m)?i:-1).filter(i=>i>=0);if(ix.length<3)return;const y0=Math.min(...ix)*this.rowH,h=ix.length*this.rowH;g.save();g.translate(7.5,y0+h/2);g.rotate(-Math.PI/2);g.fillStyle='#070a0e';g.font='bold 9px "CDN Text", "Arial Narrow", sans-serif';g.textAlign='center';g.fillText(G.name.toUpperCase(),0,0);g.restore()})},
  draw(){if(!this.rows)return;const g=this.gc.getContext('2d'),W=this.cols*this.colW,H=this.rows.length*this.rowH,p=Project.p;g.clearRect(0,0,W,H);
    this.rows.forEach((m,i)=>{const y=i*this.rowH;let c;if(E.perc)c=i%2?'#0a0e12':'#0c1117';else{const pc=pcOf(m),inS=Theory.inScale(p,m),black=[1,3,6,8,10].includes(pc);c=pc===p.key?'#2e2508':inS?(black?'#10161d':'#1b2129'):(black?'#06080a':'#080b0e')}
      g.fillStyle=c;g.fillRect(0,y,W,this.rowH);g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,y+this.rowH-1,W,1)});
    if(E.perc&&this.groups)this.rows.forEach((m,i)=>{if(i&&this.grpOf(m)!==this.grpOf(this.rows[i-1])){g.fillStyle='rgba(120,208,255,.4)';g.fillRect(0,i*this.rowH-1,W,2)}});
    for(let c=0;c<=this.cols;c++){const bl=c%SPB()===0;g.fillStyle=bl?'rgba(80,194,255,.4)':isBeat(c)?'rgba(160,222,255,.13)':'rgba(160,222,255,.045)';g.fillRect(c*this.colW,0,bl?2:1,H)}
    if(E.ghostOn&&E.ghost)E.ghost.forEach(n=>{const r=this.rowOf(n.m);if(r<0)return;g.strokeStyle='rgba(124,200,255,.45)';g.lineWidth=1;g.strokeRect(n.s*this.colW+1.5,r*this.rowH+2.5,n.l*this.colW-3,this.rowH-5)});
    E.work.notes.forEach(n=>{const r=this.rowOf(n.m);if(r<0)return;const x=n.s*this.colW,y=r*this.rowH,w=n.l*this.colW,sel=this.isSel(n);
      const gr=g.createLinearGradient(0,y,0,y+this.rowH);gr.addColorStop(0,sel?'#7ed2ff':'#14adff');gr.addColorStop(1,sel?'#0097e8':'#0072af');g.globalAlpha=.55+n.v*.45;g.fillStyle=gr;g.fillRect(x+1,y+1,w-2,this.rowH-2);g.globalAlpha=1;
      g.strokeStyle=sel?'#b8e6ff':'#0c1219';g.lineWidth=1;g.strokeRect(x+1.5,y+1.5,w-3,this.rowH-3);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(x+w-5,y+4,2,this.rowH-8)});
    if(this.drag&&this.drag.mode==='box'){const b=this.drag,bx=Math.min(b.x0,b.x1),by=Math.min(b.y0,b.y1);g.fillStyle='rgba(120,208,255,.12)';g.fillRect(bx,by,Math.abs(b.x1-b.x0),Math.abs(b.y1-b.y0));g.strokeStyle='#7ed2ff';g.setLineDash([4,3]);g.strokeRect(bx+.5,by+.5,Math.abs(b.x1-b.x0),Math.abs(b.y1-b.y0));g.setLineDash([])}
    Ed.histBtns();if(E.stepIn){g.fillStyle='rgba(109,255,138,.6)';g.fillRect(E.cursor*this.colW,0,2,H)}
    const pos=Engine.position();if(pos!=null&&E.previewing){g.fillStyle='#ffffff';g.fillRect(pos*this.colW,0,2,H)}},
  cell(e){return{col:clamp(Math.floor(e.offsetX/this.colW),0,this.cols-1),row:clamp(Math.floor(e.offsetY/this.rowH),0,this.rows.length-1),x:e.offsetX}},
  hit(e){const{row,x}=this.cell(e),m=this.rows[row],s=x/this.colW;const n=[...E.work.notes].reverse().find(n=>n.m===m&&s>=n.s&&s<n.s+n.l);return n?{n,edge:(n.s+n.l)*this.colW-x<7}:null},
  pitchAt(row){let m=this.rows[row];if(!E.perc&&E.lock){const s=Theory.snap(Project.p,m);if(this.rowOf(s)>=0)m=s}return m},
  down(e){if(e.button!==0)return;const fs=E.fut;Ed.snap();this.gc.setPointerCapture(e.pointerId);const h=this.hit(e),{col,row}=this.cell(e),mod=e.shiftKey||e.ctrlKey||e.metaKey,add=mod||E.selMode;
    if(h&&add&&this.isSel(h.n)&&!h.edge){const a=this.selNotes();this.drag={mode:'gmove',n:h.n,start:col,row0:row,tog:true,orig:a.map(n=>({n,s:n.s,r:this.rowOf(n.m)})).filter(o=>o.r>=0)};Ed.audition(h.n.m)}
    else if(h&&add){this.setSel(this.selNotes().concat([h.n]));this.drag={mode:'none',n:h.n,start:col};Ed.audition(h.n.m)}
    else if(h&&this.isSel(h.n)&&this.selNotes().length>1&&!h.edge){const a=this.selNotes();this.drag={mode:'gmove',n:h.n,start:col,row0:row,orig:a.map(n=>({n,s:n.s,r:this.rowOf(n.m)})).filter(o=>o.r>=0)};Ed.audition(h.n.m)}
    else if(h){this.setSel([h.n]);this.drag={mode:h.edge?'resize':'move',off:col-h.n.s,n:h.n,start:col};Ed.audition(h.n.m)}
    else if(add){this.drag={mode:'box',x0:e.offsetX,y0:e.offsetY,x1:e.offsetX,y1:e.offsetY,base:mod?this.selNotes():[],start:col}}
    else{const m=this.pitchAt(row);const n={s:col,l:Math.min(E.curLen,this.cols-col),m,v:.8};E.work.notes.push(n);this.setSel([n]);this.drag={mode:'resize',n,fresh:true,start:col};Ed.audition(m);Ed.dirty()}
    this.drag.fs=fs;clearTimeout(this._lp);if(h&&!add&&e.pointerType!=='mouse'){const n=h.n;this._lp=setTimeout(()=>{if(this.drag&&this.drag.n===n&&!this.drag.changed){this.drag=null;this.remove(n,true);try{navigator.vibrate&&navigator.vibrate(15)}catch(x){}toast('Note deleted')}},550)}
    this.draw()},
  move(e){const d=this.drag;if(!d){const h=this.hit(e);this.gc.style.cursor=h?(h.edge?'ew-resize':'grab'):'crosshair';return}
    if(d.mode==='none')return;
    if(d.mode==='box'){d.x1=e.offsetX;d.y1=e.offsetY;const c0=Math.min(d.x0,d.x1)/this.colW,c1=Math.max(d.x0,d.x1)/this.colW,r0=Math.floor(Math.min(d.y0,d.y1)/this.rowH),r1=Math.floor(Math.max(d.y0,d.y1)/this.rowH);const inb=E.work.notes.filter(n=>{const r=this.rowOf(n.m);return r>=r0&&r<=r1&&n.s<c1&&n.s+n.l>c0});E.ms=new Set(d.base.concat(inb));E.sel=inb.length?inb[inb.length-1]:(d.base[d.base.length-1]||null);this.draw();return}
    if(d.mode==='gmove'){const{col,row}=this.cell(e);let ds=col-d.start,dr=row-d.row0;for(const o of d.orig){ds=clamp(ds,-o.s,this.cols-o.n.l-o.s);dr=clamp(dr,-o.r,this.rows.length-1-o.r)}const key=ds+','+dr;if(key!==d.k){d.k=key;for(const o of d.orig){o.n.s=o.s+ds;o.n.m=this.rows[o.r+dr]}if(dr!==(d.lastDr||0)){d.lastDr=dr;Ed.audition(d.n.m)}if(ds||dr){d.changed=true;clearTimeout(this._lp);Ed.dirty()}}this.draw();return}
const{col,row}=this.cell(e),n=d.n,b0=n.s+','+n.m+','+n.l;
    if(d.mode==='move'){n.s=clamp(col-d.off,0,this.cols-n.l);const m=this.pitchAt(row);if(m!==n.m){n.m=m;Ed.audition(m)}}
    else if(!(d.fresh&&col===d.start))n.l=clamp(col-n.s+1,1,this.cols-n.s);
    d.moved=true;if(b0!==n.s+','+n.m+','+n.l){d.changed=true;clearTimeout(this._lp);Ed.dirty()}this.draw()},
  up(){clearTimeout(this._lp);const d=this.drag;if(d){if(d.mode==='resize'&&d.changed)E.curLen=d.n.l;if(!d.changed&&!d.fresh&&E.hist&&E.hist.length){E.hist.pop();E.fut=d.fs||[]}}this.drag=null;if(d&&d.mode==='gmove'&&!d.changed)this.setSel(d.tog?this.selNotes().filter(x=>x!==d.n):[d.n]);if(d)this.draw();Ed.histBtns();Ed.selInfo()},
  grpOf(m){return this.groups?this.groups.findIndex(G=>G.keys.includes(m)):-1},
  isSel(n){return E.sel===n||!!(E.ms&&E.ms.has(n))},
  selNotes(){return E.work?E.work.notes.filter(n=>this.isSel(n)):[]},
  setSel(a){E.ms=new Set(a);E.sel=a.length?a[a.length-1]:null;Ed.histBtns();Ed.selInfo()},
  removeSel(){const a=this.selNotes();if(!a.length)return false;Ed.snap();E.work.notes=E.work.notes.filter(n=>!a.includes(n));E.sel=null;E.ms=null;Ed.dirty();this.draw();Ed.selInfo();return true},
  remove(n,noSnap){if(!noSnap)Ed.snap();E.work.notes=E.work.notes.filter(x=>x!==n);if(E.sel===n)E.sel=null;if(E.ms)E.ms.delete(n);Ed.dirty();this.draw();Ed.selInfo()}
};

/* SFX lane editor */
const SL={colW:14,h:150,
  init(){this.c=$('#sfxCanvas');const c=this.c;c.addEventListener('pointerdown',e=>this.down(e));c.addEventListener('pointermove',e=>this.move(e));c.addEventListener('pointerup',()=>this.drag=null);
    c.addEventListener('dblclick',e=>{const h=this.hit(e);if(h){E.work.events=E.work.events.filter(x=>x!==h);E.selEv=null;Ed.dirty();this.draw();Ed.sfxTools()}})},
  config(cols){this.cols=cols;const W=cols*this.colW,dpr=window.devicePixelRatio||1;this.c.width=W*dpr;this.c.height=this.h*dpr;this.c.style.width=W+'px';this.c.style.height=this.h+'px';this.c.getContext('2d').setTransform(dpr,0,0,dpr,0,0);this.layout();this.draw()},
  layout(){const sx=60/Project.p.bpm/4;const lanes=[];E.work.events.sort((a,b)=>a.s-b.s).forEach(ev=>{const b=SFX.get(ev.id);const nat=b?Math.max(2,Math.round(b.duration/sx)):8;ev._nat=nat;const len=ev.l||nat;ev._len=len;let li=lanes.findIndex(end=>end<=ev.s);if(li<0){li=lanes.length;lanes.push(0)}lanes[li]=ev.s+len;ev._lane=Math.min(li,4)})},
  hit(e){const s=e.offsetX/this.colW,lane=Math.floor((e.offsetY-18)/26);return[...E.work.events].reverse().find(ev=>ev._lane===lane&&s>=ev.s&&s<ev.s+ev._len)||null},
  down(e){this.c.setPointerCapture(e.pointerId);const h=this.hit(e),col=clamp(Math.floor(e.offsetX/this.colW),0,this.cols-1);
    if(h&&(h.s+h._len)*this.colW-e.offsetX<9){E.selEv=h;this.drag={ev:h,size:true};this.draw();Ed.sfxTools();return}
    if(h){E.selEv=h;this.drag={ev:h,off:col-h.s};const b=SFX.get(h.id);if(b)Ed.previewSfx(h.id)}
    else if(E.sfxSel&&E.glitch){const T=(E.mod.types||{})[E.sfxSel]||{};const ev={s:col,type:E.sfxSel,l:Math.min(T.len||8,this.cols-col),p:GL.def(T)};E.work.events.push(ev);E.selEv=ev;this.drag={ev,off:0};Ed.dirty()}
    else if(E.sfxSel){const ev={s:col,id:E.sfxSel,g:.7};E.work.events.push(ev);E.selEv=ev;this.drag={ev,off:0};Ed.dirty();Ed.previewSfx(ev.id)}
    else toast('Pick a sound from the library first');this.layout();this.draw();Ed.sfxTools()},
  move(e){if(!this.drag){const h=this.hit(e);this.c.style.cursor=h?((h.s+h._len)*this.colW-e.offsetX<9?'ew-resize':'grab'):'crosshair';return}const col=clamp(Math.floor(e.offsetX/this.colW),0,this.cols-1);if(this.drag.size){const ev=this.drag.ev,l=clamp(col-ev.s+1,1,this.cols-ev.s);ev.l=(!ev.type&&l===ev._nat)?undefined:l;Ed.dirty();this.layout();this.draw();Ed.sfxTools();return}this.drag.ev.s=clamp(col-this.drag.off,0,this.cols-1);Ed.dirty();this.layout();this.draw()},
  draw(){const g=this.c.getContext('2d'),W=this.cols*this.colW,H=this.h;g.clearRect(0,0,W,H);g.fillStyle='#06080a';g.fillRect(0,0,W,H);
    for(let c=0;c<=this.cols;c++){const bl=c%SPB()===0;g.fillStyle=bl?'rgba(80,194,255,.4)':isBeat(c)?'rgba(160,222,255,.1)':'rgba(160,222,255,.03)';g.fillRect(c*this.colW,0,bl?2:1,H);if(bl&&c<this.cols){g.fillStyle='#3cbbff';g.font='11px "CDN Text", "Arial Narrow", sans-serif';g.fillText('BAR '+(c/SPB()+1),c*this.colW+4,12)}}
    E.work.events.forEach(ev=>{const x=ev.s*this.colW,y=18+ev._lane*26,w=ev._len*this.colW,sel=E.selEv===ev;g.globalAlpha=.4+ev.g*.6;g.fillStyle=ev.type?(sel?'#4a9fd6':'#1f4a6a'):(sel?'#0097e8':'#1c3046');g.fillRect(x+1,y,w-2,22);g.globalAlpha=1;
      g.strokeStyle=sel?'#b8e6ff':'#000';g.strokeRect(x+1.5,y+.5,w-3,21);g.fillStyle='rgba(0,0,0,.45)';g.fillRect(x+w-5,y+4,2,14);if(!ev.type&&ev.l&&ev.l>ev._nat){g.fillStyle='rgba(184,230,255,.35)';for(let k=ev._nat;k<ev.l;k+=ev._nat)g.fillRect(x+k*this.colW,y+2,1,18)}
      if(!ev.type){const b=SFX.get(ev.id);if(b){const sx=60/Project.p.bpm/4,F=sfxFades(b,ev.l?ev.l*sx:0,ev),pf=this.colW/sx,a=Math.min(w-2,F[0]*pf),z=Math.min(w-2,F[1]*pf),L=x+1,R=x+w-1;
        const tri=(p)=>{g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[2],p[3]);g.lineTo(p[4],p[5]);g.closePath();g.fillStyle='rgba(0,0,0,.5)';g.fill();g.beginPath();g.moveTo(p[6],p[7]);g.lineTo(p[8],p[9]);g.strokeStyle='rgba(184,230,255,.8)';g.lineWidth=1.2;g.stroke();g.lineWidth=1};
        if(a>2)tri([L,y,L+a,y,L,y+22,L,y+22,L+a,y]);if(z>2)tri([R-z,y,R,y,R,y+22,R-z,y,R,y+22])}}
      g.fillStyle='#b8e6ff';g.font='12px "CDN Text", "Arial Narrow", sans-serif';g.save();g.beginPath();g.rect(x,y,w-4,22);g.clip();g.fillText(ev.type?GL.name(ev.type):SFX.name(ev.id),x+6,y+15);g.restore()});
    const pos=Engine.position();if(pos!=null&&E.previewing){g.fillStyle='#ffffff';g.fillRect(pos*this.colW,0,2,H)}}
};

/* MIDI keyboards: the studio owns MIDI and sends notes to whichever instrument is open in the editor */
const MIDI={p:null,orig:null,told:false,
  patch(){const n=navigator;if(!n.requestMIDIAccess||n.requestMIDIAccess.__cds)return;this.orig=n.requestMIDIAccess.bind(n);const f=()=>this.get();f.__cds=true;try{n.requestMIDIAccess=f}catch(e){}},
  get(){if(this.p)return this.p;if(!this.orig){this.p=Promise.reject(new Error('This browser has no MIDI support'));this.p.catch(()=>{});return this.p}
    const mute=(o,k)=>{try{Object.defineProperty(o,k,{configurable:true,get(){return null},set(){}})}catch(e){}};
    this.p=this.orig().then(acc=>{const hook=i=>{if(i.__cds)return;i.__cds=true;mute(i,'onmidimessage');i.addEventListener('midimessage',e=>this.msg(e))};
      acc.inputs.forEach(hook);acc.addEventListener('statechange',e=>{if(e.port&&e.port.type==='input'&&e.port.state==='connected'){hook(e.port);toast('MIDI keyboard connected: '+(e.port.name||'device'))}});mute(acc,'onstatechange');
      if(acc.inputs.size&&!this.told){this.told=true;toast('MIDI keyboard ready: '+[...acc.inputs.values()].map(i=>i.name).join(', '))}return acc});this.p.catch(()=>{});return this.p},
  msg(e){const d=e.data;if(!d||d.length<2)return;const c=d[0]&0xf0,a=d[1],b=d[2]||0;
    if(c===0x90&&b>0)Ed.midi('on',a,b/127);else if(c===0x80||(c===0x90&&b===0))Ed.midi('off',a,0);else if(c===0xB0&&(a===120||a===123))Ed.midi('panic')}
};
/* ------------------------------ Editor ------------------------------- */
const KB='awsedftgyhujkolp;'.split('');
const Ed={
  async open(role,{isNew=false,before=null,bar=null}={}){MIDI.get();const tr=Project.track(role);if(!tr)return;const r=roleOf(role);const mod=await Modules.load(tr.moduleId);
    Engine.stop(true);Object.keys(E).forEach(k=>delete E[k]);
    Object.assign(E,{role,r,tr,mod,isNew,before,work:{moduleId:tr.moduleId,params:clone(tr.params),notes:clone(tr.notes),events:clone(tr.events||[]),barPat:clone(tr.barPat||[])},sel:null,selEv:null,curLen:role==='melody'?2:4,
      ext:!!mod.manifest.external,lock:true,stepIn:false,cursor:0,ghostOn:role!=='melody',kbBase:r.kb||60,perc:mod.manifest.kind==='perc',sfx:['sfx','glitch'].includes(mod.manifest.kind),glitch:mod.manifest.kind==='glitch',isDirty:false,previewing:false,withMix:mod.manifest.kind==='glitch',sfxSel:null});
    const m=Project.track('melody');E.ghost=m&&role!=='melody'&&!E.perc?m.notes:null;PR.rowH=E.perc?32:15;
    $('#edRole').textContent=r.num+' · '+r.label;E.player=tr.player&&PLAYERS[tr.player]&&mod.manifest.external?tr.player:null;$('#edTitle').textContent=E.player?Modules.manifest(E.player).name+' · '+((tr.patch&&tr.patch.name)||''):mod.manifest.name;$('#edOv').classList.add('open');
    if(E.ext){if(E.player)BRIDGE.hide();else BRIDGE.show(mod.manifest.id);try{const ih=document.querySelector('.cds-inst[data-instrument="'+mod.manifest.id+'"] '+(mod.manifest.host||'*'));const sr=ih&&ih.shadowRoot;if(sr&&!sr.getElementById('cds-fit')){const st=document.createElement('style');st.id='cds-fit';st.textContent='main.app{max-width:none!important;margin-left:0!important;margin-right:0!important;width:auto!important}.dock .inner{max-width:none!important}.kb .wk{position:relative}.cds-dot{position:absolute;left:50%;transform:translateX(-50%);bottom:30px;width:9px;height:9px;border-radius:50%;background:#2bb5ff;box-shadow:0 0 6px #2bb5ff;pointer-events:none;z-index:3}.bk .cds-dot{bottom:10px}.cds-dot.tn{width:13px;height:13px;background:#1a98ff;box-shadow:0 0 10px #1a98ff,0 0 0 2px rgba(184,230,255,.75)}.kb .cds-out{filter:brightness(.42) saturate(.4)}';sr.appendChild(st)}}catch(x){}if(tr.patch)try{mod.api.setPatch(tr.patch)}catch(e){}mod.api.onNote=(t,n,v)=>Ed.capture(t,n,v);mod.api.map=n=>Ed.snapM(n);setTimeout(()=>Ed.markExt(),50)}else if(BRIDGE)BRIDGE.hide();
    this.renderSynth();this.renderTools();
    if(E.sfx){$('#prWrap').style.display='none';$('#sfxLayout').style.display='grid';await this.renderLib();SL.config(Project.p.bars*SPB());if(bar!=null)$('#sfxWrap').scrollLeft=Math.max(0,bar*SPB()*SL.colW-20)}
    else{$('#prWrap').style.display='';$('#sfxLayout').style.display='none';
      const rows=mod.rows?mod.rows.slice():(()=>{const a=[];for(let x=r.range[1];x>=r.range[0];x--)a.push(x);return a})();const cx=E.perc&&E.work.moduleId==='ossuary'?Perc.rows():null,hasC=!!(cx&&cx.keys.length);if(hasC)rows.unshift(...cx.keys);PR.groups=E.perc&&mod.groups?(hasC?[{name:'Shared',col:'#b48cff',keys:cx.keys}].concat(mod.groups):mod.groups):null;PR.config(rows,hasC?Object.assign({},mod.labels,cx.labels):mod.labels,Project.p.bars*SPB());
      const ns=E.work.notes.length?E.work.notes:(E.ghost||[]);const target=ns.length?Math.max(...ns.map(n=>n.m)):(r.kb+12);const ri=PR.rowOf(clamp(target,rows[rows.length-1],rows[0]));
      PR.wrap.scrollTop=Math.max(0,ri*PR.rowH-60);PR.wrap.scrollLeft=bar!=null?bar*SPB()*PR.colW:0;if(bar!=null){E.cursor=bar*SPB();PR.draw()}}
    this.hint();this.status();this.btns();UI.engine()},
  renderSynth(){const box=$('#edSynth'),man=E.player?Modules.manifest(E.player):E.mod.manifest,X=E.ext&&!E.player;box.style.display=X?'none':'';$('#edExt').style.display=X?'block':'none';$('#prWrap').classList.toggle('short',X);
    if(X){$('#edPresetWrap').style.display='none';const ps0=$('#edPreset');if(Ed._psOrig&&ps0)ps0.onchange=Ed._psOrig;return}box.innerHTML=`<div class="face"><h3>${man.name.toUpperCase()}</h3><div class="t">${man.tagline}</div><p>${man.learn}</p></div><div class="knobs"></div>`;
    const ks=$('.knobs',box);E.knobs={};
    if(E.glitch){ks.innerHTML='<p class="hint" style="max-width:640px;line-height:1.5">Pick a glitch on the left, then click the timeline to drop it where the music should break. Drag to move it, drag its right edge to set how long it lasts, double-click to delete. Glitches cut into the <b>whole mix</b>, so <b>With full mix</b> is on: press <b>Preview</b> to hear them.</p>'}else if(E.sfx){ks.innerHTML=`<p class="hint" style="max-width:640px;line-height:1.5">Pick a sound on the left, then click the timeline to place it. Drag to move, double-click to delete. Community sounds come from the <b>${SFX_REPO.repo}</b> GitHub repo — the same library Conjure uses.</p>`}
    else E.mod.params.forEach(pr=>{if(E.work.params&&E.work.params[pr.id]==null)E.work.params[pr.id]=pr.def;const k=makeKnob(pr,E.work.params[pr.id],v=>{E.work.params[pr.id]=v;$('#edPreset').value='';this.dirty()});E.knobs[pr.id]=k;ks.appendChild(k)});
    const ps=$('#edPreset');const names=Object.keys(E.mod.presets||{});$('#edPresetWrap').style.display=names.length?'':'none';
    ps.innerHTML='<option value="">— custom —</option>'+names.map(n=>`<option>${n}</option>`).join('');
    const cur=names.find(n=>Object.entries(E.mod.presets[n]).every(([k,v])=>Math.abs(E.work.params[k]-v)<1e-6));ps.value=cur||'';this.buildKb();this.playerLib()},
  async playerLib(){const ps=$('#edPreset');if(!ps)return;if(!Ed._psOrig)Ed._psOrig=ps.onchange;const wm=E.work&&E.work.moduleId,ah=$('#edAddHit');if(ah)ah.style.display='none';
    if(wm==='ossuary'&&!E.player){ps.onchange=Ed._psOrig;return this.percLib()}
    const pid=E.player||(PLAYERS[wm]?wm:null);if(!pid){ps.onchange=Ed._psOrig;return}
    const P=PLAYERS[pid],tok=(this._plTok=(this._plTok||0)+1);let ext=null;if(P.ext)try{ext=await Modules.load(P.ext)}catch(e){}const L=await PlayerLib.get(pid);if(tok!==this._plTok||!E.tr)return;
    const own=Object.keys(MODULE_CODE[pid].presets),fl=ext&&ext.api&&ext.api.factoryList?ext.api.factoryList():[];const o=(v,t)=>'<option value="'+escH(v)+'">'+escH(t)+'</option>',grp=(l,a)=>a.length?'<optgroup label="'+escH(l)+'">'+a.join('')+'</optgroup>':'',by=p=>(p.author?' · '+p.author:'')+' · '+SYNTHS[p.synth].name;
    let h='<option value="">— choose a sound —</option>'+grp(Modules.manifest(pid).name,own.map(n=>o('o:'+n,n)));fl.forEach(([g,ns])=>{h+=grp(P.synth+' factory'+(fl.length>1?' · '+g:''),ns.map(n=>o('f:'+n,n)))});
    for(const xs of P.also||[]){if(!Modules.manifest(xs))continue;let xe=null;try{xe=await Modules.load(xs)}catch(e){}if(tok!==this._plTok||!E.tr)return;const xl=xe&&xe.api&&xe.api.factoryList?xe.api.factoryList():[];xl.forEach(([g,ns])=>{h+=grp(SYNTHS[xs].name+' factory · '+g,ns.map(n=>o('g:'+xs+':'+n,n)))})}
    h+=grp('★ Factory picks',L.picks.map(p=>o('i:'+p.id,'★ '+p.name+by(p))))+grp('Community',L.community.map(p=>o('i:'+p.id,p.name+by(p))))+grp('My sounds',L.mine.map(p=>o('i:'+p.id,p.name+' · '+SYNTHS[p.synth].name+(p.status==='publish'?'':' · pending'))));
    ps.innerHTML=h;$('#edPresetWrap').style.display='';let cur='';if(E.player)cur=E.tr.sound||'';else{const pr=E.mod.presets||{},n=Object.keys(pr).find(k=>Object.entries(pr[k]).every(([a,v])=>Math.abs(E.work.params[a]-v)<1e-6));cur=n?'o:'+n:''}ps.value=cur;if(ps.value!==cur)ps.value='';
    ps.onchange=()=>{const v=ps.value;if(v)this.libPick(pid,v)};if(!E.player)return;
    const it=E.tr.sound&&E.tr.sound.startsWith('i:')?PlayerLib.find(+E.tr.sound.slice(2)):null,SN=(SYNTHS[E.tr.moduleId]||{name:P.synth}).name,ks=$('.knobs',$('#edSynth'));if(!ks)return;
    ks.innerHTML='<div class="pl-info"><div class="pl-nm">'+escH((E.tr.patch&&E.tr.patch.name)||'Sound')+'</div><div class="pl-by">'+(it?(escH(CATS[PlayerLib.catOf(it)])+' · made in '+SN+(it.author?' by '+escH(it.author):'')+(it.factory?' · ★ factory pick':it.status==='publish'?' · community':' · waiting for review')):(SN+' factory sound'))+'</div><div class="pl-acts"><button class="btn small" id="plEdit">Open in '+SN+' to edit</button><select id="plCat" style="display:none" title="Admins: move this sound to another category and player"></select><button class="btn small" id="plPromo" style="display:none"></button><button class="btn small" id="plDel" style="display:none">Delete my sound</button></div><p class="hint">Played by '+SN+'\'s engine. Pick any sound from the library menu above.</p></div>';
    $('#plEdit',ks).onclick=async()=>{E.tr.notes=E.work.notes;E.tr.player=null;E.tr.sound=null;Project.save();await this.open(E.role,{isNew:E.isNew,before:E.before});UI.all();toast('Now in '+SN+'. Press Share there to save your changes as a sound.',5000)};
    if(!it)return;let n=null;try{n=await Cloud.init()}catch(e){}if(!n)return;const R=SYNTHS[it.synth].rest,H={'Content-Type':'application/json','X-WP-Nonce':n};
    if(L.mine.some(x=>x.id===it.id)){const d=$('#plDel',ks);d.style.display='';d.onclick=async()=>{if(!await ask('Delete "'+it.name+'" from your sounds'+(it.status==='publish'?' and from the library':'')+'?'))return;const r=await fetch(R+'presets/'+it.id,{method:'DELETE',credentials:'same-origin',headers:H});if(r.ok){toast('Deleted "'+it.name+'"');await PlayerLib.load(true);this.playerLib()}else toast('Could not delete it')}}
    if(!await PlayerLib.canEdit())return;
    if(it.status==='publish'||it.factory){const b=$('#plPromo',ks);b.style.display='';b.textContent=it.factory?'Remove from factory':'Promote to factory';b.onclick=async()=>{const on=!it.factory;const r=await fetch(R+'presets/'+it.id+'/factory',{method:'POST',credentials:'same-origin',headers:H,body:JSON.stringify({on})});if(r.ok){toast(on?'"'+it.name+'" is now a factory pick for everyone':'"'+it.name+'" is back in Community',3500);await PlayerLib.load(true);this.playerLib()}else toast('Could not change it')}}
    const cs=$('#plCat',ks);cs.style.display='';cs.innerHTML=Object.entries(CATS).map(([c,l])=>'<option value="'+c+'">'+escH(l)+' → '+escH(Modules.manifest(CAT_PLAYER[c]).name)+'</option>').join('');cs.value=PlayerLib.catOf(it);
    cs.onchange=async()=>{const c=cs.value;const r=await fetch(R+'presets/'+it.id+'/cat',{method:'POST',credentials:'same-origin',headers:H,body:JSON.stringify({cat:c})});if(r.ok){toast('"'+it.name+'" is now '+CATS[c]+', in the '+Modules.manifest(CAT_PLAYER[c]).name+' library',4000);await PlayerLib.load(true);this.playerLib()}else{toast('Could not change it');cs.value=PlayerLib.catOf(it)}}},
  async percLib(){const ps=$('#edPreset');let sel=$('#edAddHit');if(!sel){sel=document.createElement('select');sel.id='edAddHit';sel.title='Add a percussion sound made in Heresy, Abyss or Exhume as a new drum row';ps.after(sel)}sel.style.display='';
    Perc.ready();const tok=(this._plTok=(this._plTok||0)+1);sel.innerHTML='<option value="">Loading shared sounds…</option>';const L=await PlayerLib.get('ossuary');if(tok!==this._plTok||!E.tr)return;
    const have=Perc.list(),o=(v,t)=>'<option value="'+escH(v)+'">'+escH(t)+'</option>',grp=(l,a)=>a.length?'<optgroup label="'+escH(l)+'">'+a.join('')+'</optgroup>':'',by=p=>(p.author?' · '+p.author:'')+' · '+SYNTHS[p.synth].name,rm=have.map((x,i)=>x?o('r:'+i,'✕ '+x.name):'').filter(Boolean);
    const any=L.picks.length+L.community.length+L.mine.length;
    sel.innerHTML='<option value="">'+(any||rm.length?'+ Add a shared percussion sound…':'No shared percussion sounds yet')+'</option>'+grp('★ Factory picks',L.picks.map(p=>o('a:'+p.id,'★ '+p.name+by(p))))+grp('Community',L.community.map(p=>o('a:'+p.id,p.name+by(p))))+grp('My sounds',L.mine.map(p=>o('a:'+p.id,p.name+' · '+SYNTHS[p.synth].name+(p.status==='publish'?'':' · pending'))))+grp('Remove a shared row',rm);
    sel.onchange=async()=>{const v=sel.value;sel.value='';if(!v)return;const tr=E.tr;tr.notes=E.work.notes;tr.events=E.work.events;tr.barPat=E.work.barPat;tr.params=E.work.params;
      if(v.startsWith('r:')){const i=+v.slice(2),x=have[i];if(!x||!await ask('Remove "'+x.name+'" from the kit? Its hits are removed too.'))return;have[i]=null;Project.p.tracks.forEach(t=>{if(t.moduleId==='ossuary'&&t.notes)t.notes=t.notes.filter(q=>q.m!==PERC_BASE+i)})}
      else{const it=PlayerLib.find(+v.slice(2));if(!it)return;if(have.some(x=>x&&x.synth===it.synth&&x.pid===it.id)){toast('"'+it.name+'" is already in the kit');return}if(have.filter(Boolean).length>=24){toast('The kit is full (24 shared rows)');return}
        const rec={pid:it.id,synth:it.synth,params:clone(it.params),name:it.name,author:it.author||''};toast('Rendering "'+it.name+'"…',20000);try{await Shots.ensure(rec,'perc')}catch(e){toast('Could not render that sound');return}
        const fi=have.indexOf(null);if(fi>=0)have[fi]=rec;else have.push(rec);toast('Added "'+it.name+'" as a drum row',2500)}
      Project.save();await this.open(E.role,{isNew:E.isNew,before:E.before});UI.all()}},
  async libPick(pid,v){const P=PLAYERS[pid],tr=E.tr;tr.notes=E.work.notes;tr.events=E.work.events;tr.barPat=E.work.barPat;
    try{if(v.startsWith('o:')){const n=v.slice(2),mod=await Modules.load(pid);tr.moduleId=pid;tr.player=null;tr.sound=null;tr.patch=null;tr.params=Modules.defaults(mod,n)}
      else{let patch=null,sid=P.ext;if(v.startsWith('f:')){const ext=await Modules.load(P.ext);patch=ext.api.presetPatch?ext.api.presetPatch(v.slice(2)):null}else if(v.startsWith('g:')){const gm=/^g:(\w+):([\s\S]*)$/.exec(v);if(gm&&SYNTHS[gm[1]]){sid=gm[1];const xe=await Modules.load(sid);patch=xe.api.presetPatch?xe.api.presetPatch(gm[2]):null}}else{const it=PlayerLib.find(+v.slice(2));if(it){sid=it.synth;await Modules.load(sid);patch={params:clone(it.params),name:it.name}}}
        if(!patch||!sid){toast('Could not load that sound');return}tr.moduleId=sid;tr.player=pid;tr.sound=v;tr.patch=patch;tr.params={}}
      Project.gc(tr.moduleId);Project.save();await this.open(E.role,{isNew:E.isNew,before:E.before});UI.all()}catch(e){toast(e.message)}},
  buildKb(){const box=$('#edSynth');if(!box||(E.ext&&!E.player)||E.sfx||E.perc)return;let kb=$('.ekb',box);
    if(!kb){kb=document.createElement('div');kb.className='ekb';
      kb.innerHTML='<div class="ekb-bar"><button class="btn small" id="kbDn">Oct −</button><span class="lcd" id="kbLbl"></span><button class="btn small" id="kbUp">Oct +</button><span class="hint">Play here or on your computer keys (A W S E D…, Z/X change octave). Press Record below to write what you play into the piano roll.</span></div><div class="ekb-keys"></div>';
      box.appendChild(kb);
      $('#kbDn',kb).onclick=()=>{E.kbBase=Math.max(24,E.kbBase-12);this.buildKb();this.status()};
      $('#kbUp',kb).onclick=()=>{E.kbBase=Math.min(96,E.kbBase+12);this.buildKb();this.status()};
      const keys=$('.ekb-keys',kb),held=new Map(),RT=kb.getRootNode();
      const at=(x,y)=>{const el=RT.elementFromPoint(x,y);return el&&keys.contains(el)&&el.dataset.m!=null?+el.dataset.m:null};
      const lit=(m,v)=>{const el=keys.querySelector('[data-m="'+m+'"]');if(el)el.classList.toggle('on',v)};
      const on=(id,m)=>{if(m==null)return;m=this.snapM(m);held.set(id,m);lit(m,true);this.audition(m);this.capture('on',m,.8)};
      const off=id=>{const m=held.get(id);if(m==null)return;held.delete(id);if(![...held.values()].includes(m))lit(m,false);this.capture('off',m)};
      keys.addEventListener('pointerdown',e=>{e.preventDefault();try{keys.setPointerCapture(e.pointerId)}catch(x){}on(e.pointerId,at(e.clientX,e.clientY))});
      keys.addEventListener('pointermove',e=>{if(!held.has(e.pointerId))return;const m=at(e.clientX,e.clientY);if(m!=null&&m!==held.get(e.pointerId)){off(e.pointerId);on(e.pointerId,m)}});
      ['pointerup','pointercancel','lostpointercapture'].forEach(t=>keys.addEventListener(t,e=>off(e.pointerId)))}
    const keys=$('.ekb-keys',kb),lo=E.kbBase-12,hi=E.kbBase+24,WH=[0,2,4,5,7,9,11],p=Project.p;let nw=0;for(let m=lo;m<=hi;m++)if(WH.includes(pcOf(m)))nw++;
    const bw=100/nw*.6;let h='',wi=0;
    for(let m=lo;m<=hi;m++){const pc=pcOf(m),cls=(Theory.inScale(p,m)?' sc':'')+(pc===p.key?' tn':'')+(E.lock&&!Theory.inScale(p,m)?' out':'');
      if(WH.includes(pc)){h+='<div class="wk'+cls+'" data-m="'+m+'" style="left:'+(wi*100/nw)+'%;width:'+(100/nw)+'%">'+(pc===0?'<b>'+nn(m)+'</b>':'')+'</div>';wi++}
      else h+='<div class="bk'+cls+'" data-m="'+m+'" style="left:'+(wi*100/nw-bw/2)+'%;width:'+bw+'%"></div>'}
    keys.innerHTML=h;const lb=$('#kbLbl',kb);lb.textContent=nn(lo)+' – '+nn(hi);lb.dataset.b=E.kbBase},
  renderTools(){const t=$('#edTools');if(E.sfx){this.sfxTools();return}
    const lens=[[1,'1/16'],[2,'1/8'],[4,'1/4'],[8,'1/2'],[SPB(),'1 bar']];
    t.innerHTML=`<label class="f">Note length<select id="tLen">${lens.map(([v,l])=>`<option value="${v}" ${v===E.curLen?'selected':''}>${l}</option>`).join('')}</select></label>
      ${E.perc?'':`<button class="btn ${E.lock?'on':''}" id="tLock"><span class="led"></span>Scale lock</button>`}
      <button class="btn ${E.stepIn?'on':''}" id="tStep"><span class="led green ${E.stepIn?'on':''}"></span>Step input</button>
      <button class="btn rec ${(E.recording||E.counting)?'on':''}" id="tRec"><span class="led ${(E.recording||E.counting)?'on':''}"></span>${E.counting?'Cancel count-in':E.recording?'Stop recording':'Record'}</button>
      <label class="f" style="flex-direction:row;align-items:center;gap:6px" title="Grid for recording and for the Quantize button">Grid<select id="tQ"><option value="1">1/16</option><option value="2">1/8</option><option value="4">1/4</option><option value="8">1/2</option><option value="0">Off</option></select></label>
      <button class="btn" id="tQnt" title="Snap the selected notes (or every note if none are selected) to the grid">⊞ Quantize</button><label class="f" style="flex-direction:row;align-items:center;gap:6px"><select id="tQm" title="What Quantize moves"><option value="s">Starts</option><option value="sl">Starts + lengths</option></select></label>
      <button class="btn ${E.selMode?'on':''}" id="tSel" title="Drag a box or tap notes to select several. On a computer you can also Shift-drag or Shift-click"><span class="led ${E.selMode?'on':''}"></span>Select</button><button class="btn" id="tAll" title="Select every note (Ctrl/⌘ A)">Select all</button><span id="tSelN" style="color:#7ed2ff;font-size:12px;align-self:center"></span>
      ${E.ghost?`<button class="btn ${E.ghostOn?'on':''}" id="tGhost"><span class="led"></span>Show melody</button>`:''}
      ${laneType(E.role)==='melody'?`<button class="btn" id="tSuggest">✦ Suggest a melody</button>`:''}
      <button class="btn" id="tUndo" title="Undo (Ctrl/⌘ Z)">↶ Undo</button><button class="btn" id="tRedo" title="Redo (Ctrl/⌘ Shift Z)">↷ Redo</button><button class="btn" id="tDel" title="Delete the selected notes (Delete key)">✕ Delete</button>
      <button class="btn" id="tClear">Clear</button>
      <span class="hint" style="margin-left:auto">${E.perc?'Each row is a different sound.':`Lit rows are in ${NOTE[Project.p.key]} ${MODES[Project.p.mode].name}. Gold = home (${NOTE[Project.p.key]}).`}</span>`;
    $('#tLen').onchange=e=>{E.curLen=+e.target.value;const a=PR.selNotes();if(a.length){this.snap();a.forEach(n=>n.l=Math.min(E.curLen,PR.cols-n.s));this.dirty();PR.draw()}};
    if($('#tLock'))$('#tLock').onclick=()=>{E.lock=!E.lock;this.renderTools();this.buildKb();this.markExt();toast(E.lock?'Scale lock on: every key plays a note from '+NOTE[Project.p.key]+' '+MODES[Project.p.mode].name:'Scale lock off: every key plays its own note')};
    $('#tStep').onclick=()=>{E.stepIn=!E.stepIn;this.renderTools();PR.draw();this.hint()};
    $('#tRec').onclick=()=>this.toggleRec();$('#tUndo').onclick=()=>this.undo();$('#tRedo').onclick=()=>this.redo();$('#tDel').onclick=()=>{if(!PR.removeSel())toast('Tap a note to select it (use Select or Shift-click for more), then press Delete')};this.histBtns();$('#tQ').value=String(E.quant==null?1:E.quant);$('#tQ').onchange=e=>{E.quant=+e.target.value};
    $('#tSel').onclick=()=>{E.selMode=!E.selMode;this.renderTools();PR.draw();toast(E.selMode?'Select mode: drag a box or tap notes to select them. Drag a selected note to move them all. Tap Select again to draw notes.':'Draw mode',3500)};
    $('#tAll').onclick=()=>{PR.setSel(E.work.notes.slice());PR.draw()};$('#tQm').value=E.qMode||'s';$('#tQm').onchange=e=>{E.qMode=e.target.value};$('#tQnt').onclick=()=>this.quantize();this.selInfo();
    if($('#tGhost'))$('#tGhost').onclick=()=>{E.ghostOn=!E.ghostOn;this.renderTools();PR.draw()};
    if($('#tSuggest'))$('#tSuggest').onclick=async()=>{const p=Project.p,S=SPB(),B=p.bars,rl=r=>r.b0===r.b1?'bar '+(r.b0+1):'bars '+(r.b0+1)+'–'+(r.b1+1);
      /* Which bars? Selected notes, else the bars the editor was opened for, else the bar under the cursor. */
      let pk=null;const sn=PR.selNotes();if(sn.length)pk={b0:Math.floor(Math.min(...sn.map(n=>n.s))/S),b1:Math.floor(Math.max(...sn.map(n=>n.s))/S)};else if(Arr.pick)pk={b0:Arr.pick.b0,b1:Arr.pick.b1};else if(E.cursor>0)pk={b0:Math.floor(E.cursor/S),b1:Math.floor(E.cursor/S)};
      if(pk){pk.b0=clamp(pk.b0,0,B-1);pk.b1=clamp(pk.b1,pk.b0,B-1)}
      const at=pk?pk.b0:Math.floor((E.cursor||0)/S),ss=(Array.isArray(p.sections)?p.sections:[]).filter(s=>s&&s.bar>=0&&s.bar<B).sort((a,b)=>a.bar-b.bar);let sec=null;
      for(let i=0;i<ss.length;i++)if(ss[i].bar<=at)sec={b0:ss[i].bar,b1:(i+1<ss.length?ss[i+1].bar:B)-1,name:String(ss[i].name||'This section')};
      const whole=r=>r.b0===0&&r.b1===B-1,opts=[{label:'Cancel',v:null}];
      if(pk&&!whole(pk))opts.push({label:'Only '+rl(pk),v:pk});
      if(sec&&!whole(sec)&&!(pk&&sec.b0===pk.b0&&sec.b1===pk.b1))opts.push({label:sec.name+' ('+rl(sec)+')',v:sec});
      opts.push({label:'Whole song',v:{b0:0,b1:B-1}});opts[1].primary=true;let R;
      if(opts.length===2){if(E.work.notes.length&&!await ask('Replace your notes with a suggested melody?'))return;R=opts[1].v}
      else{R=await choose('Suggest a melody','Write a new melody for just part of the song or for all of it. Notes outside that part stay as they are, and Undo brings back the old ones.',opts);if(!R)return}
      this.snap();const lo=R.b0*S,hi=(R.b1+1)*S;
      E.work.notes=E.work.notes.filter(n=>n.s<lo||n.s>=hi).map(n=>n.s<lo&&n.s+n.l>lo?Object.assign({},n,{l:lo-n.s}):n).concat(suggestMelody(p,rngFrom(Date.now()%100000),R.b0,R.b1)).sort((a,b)=>a.s-b.s);
      E.sel=null;E.ms=null;this.dirty();PR.draw();this.selInfo();toast((whole(R)?'A starting point':'New melody in '+rl(R))+' — move notes around to make it yours')};
    $('#tClear').onclick=async()=>{if(!E.work.notes.length||!await ask('Clear all notes in this part?'))return;this.snap();E.work.notes=[];E.sel=null;E.cursor=0;this.dirty();PR.draw()}},
  glitchTools(){const t=$('#edTools'),ev=E.selEv,T=ev&&(E.mod.types||{})[ev.type];
    t.innerHTML='<span class="hint">'+(ev&&T?'Selected: <b style="color:var(--bone)">'+T.name+'</b> at bar '+(Math.floor(ev.s/SPB())+1)+' · '+(ev.l||8)+' steps':'Pick a glitch on the left, then click the timeline')+'</span><div class="gk" style="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap"></div>'+(ev?'<button class="btn small" id="tDel">Delete</button>':'')+'<button class="btn" id="tClear" style="margin-left:auto">Clear all</button>';
    if(ev&&T){ev.p=Object.assign(GL.def(T),ev.p||{});const box=$('.gk',t);
      T.params.forEach(pr=>{if(pr.choices){const l=document.createElement('label');l.className='f';l.innerHTML=pr.label+'<select>'+pr.choices.map(c=>'<option value="'+c[0]+'">'+c[1]+'</option>').join('')+'</select>';const sl=$('select',l);sl.value=String(ev.p[pr.id]);sl.onchange=()=>{const v=sl.value;ev.p[pr.id]=isNaN(+v)?v:+v;this.dirty()};box.appendChild(l)}
        else box.appendChild(makeKnob(pr,ev.p[pr.id],v=>{ev.p[pr.id]=v;this.dirty()}))});
      $('#tDel').onclick=()=>{E.work.events=E.work.events.filter(x=>x!==ev);E.selEv=null;this.dirty();SL.layout();SL.draw();this.glitchTools()}}
    $('#tClear').onclick=async()=>{if(!E.work.events.length||!await ask('Remove all glitches?'))return;E.work.events=[];E.selEv=null;this.dirty();SL.draw();this.glitchTools()}},
  sfxTools(){if(E.glitch)return this.glitchTools();const t=$('#edTools'),ev=E.selEv,b=ev&&SFX.get(ev.id),sx=60/Project.p.bpm/4,F=b?sfxFades(b,ev.l?ev.l*sx:0,ev):null,mx=F?Math.max(.1,Math.min(10,Math.floor(F[2]*.95*20)/20)):1,fmt=v=>v.toFixed(v<1?2:1)+' s';
    t.innerHTML=`<span class="hint">${ev?`Selected: <b style="color:var(--bone)">${SFX.name(ev.id)}</b> at bar ${Math.floor(ev.s/SPB())+1}`:'Nothing selected'}</span>
      ${ev?`<label class="f" style="flex-direction:row;align-items:center;gap:6px">Level<input type="range" id="tLvl" min="0" max="1" step=".01" value="${ev.g}"></label>`+(F?`<label class="f sfxfade" title="How slowly the sound swells in at the start of the clip">Fade in<input type="range" id="tFi" min="0" max="${mx}" step=".05" value="${Math.min(mx,F[0])}"><span class="hint fv" id="tFiV">${fmt(F[0])}</span></label><label class="f sfxfade" title="How slowly the sound dies away at the end of the clip. Auto gives every sound a natural tail.">Fade out<input type="range" id="tFo" min="0" max="${mx}" step=".05" value="${Math.min(mx,F[1])}"><span class="hint fv" id="tFoV">${ev.fo==null?'auto · ':''}${fmt(F[1])}</span></label>`+(ev.fi!=null||ev.fo!=null?'<button class="btn small" id="tAuto" title="Back to the sound&#39;s own fades">Auto fades</button>':'')+'<button class="btn small" id="tHear" title="Play this clip with its length and fades">▶ Clip</button>':'')+`<button class="btn small" id="tDel">Delete</button>`:''}${ev&&ev.l?'<button class="btn small" id="tFull" title="Back to the sound&#39;s natural length">Full length</button>':''}
      <button class="btn" id="tClear" style="margin-left:auto">Clear all</button>`;if(ev&&ev.l)$('#tFull').onclick=()=>{delete ev.l;this.dirty();SL.layout();SL.draw();this.sfxTools()};
    if(ev&&F){const upd=()=>{const G=sfxFades(b,ev.l?ev.l*sx:0,ev);$('#tFiV').textContent=fmt(G[0]);$('#tFoV').textContent=(ev.fo==null?'auto · ':'')+fmt(G[1]);SL.draw()};
      $('#tFi').oninput=e=>{ev.fi=+e.target.value;this.dirty();upd()};$('#tFo').oninput=e=>{ev.fo=+e.target.value;this.dirty();upd()};$('#tFi').onchange=$('#tFo').onchange=()=>this.sfxTools();
      if($('#tAuto'))$('#tAuto').onclick=()=>{delete ev.fi;delete ev.fo;this.dirty();SL.draw();this.sfxTools()};
      $('#tHear').onclick=async()=>{await Engine.resume();const mod=await Modules.load('graveyard');mod.play(Engine.ctx,Engine.chain(this.editTrack()).input,Engine.ctx.currentTime+.02,b,ev.g,ev.l?ev.l*sx:0,ev)}}
    if(ev){$('#tLvl').oninput=e=>{ev.g=+e.target.value;this.dirty();SL.draw()};$('#tDel').onclick=()=>{E.work.events=E.work.events.filter(x=>x!==ev);E.selEv=null;this.dirty();SL.layout();SL.draw();this.sfxTools()}}
    $('#tClear').onclick=async()=>{if(!E.work.events.length||!await ask('Remove all sound effects?'))return;E.work.events=[];E.selEv=null;this.dirty();SL.draw();this.sfxTools()}},
  async renderLib(){const lib=$('#sfxLib');if(E.glitch){const T=E.mod.types||{};lib.innerHTML='<h4>Glitches · '+E.mod.manifest.name+'</h4>'+Object.entries(T).map(([id,t])=>'<div class="sfx-item '+(E.sfxSel===id?'sel':'')+'" data-id="'+id+'"><span class="nm">'+t.name+'<br><small>'+t.desc+'</small></span></div>').join('');
      $$('.sfx-item',lib).forEach(el=>el.addEventListener('click',()=>{E.sfxSel=el.dataset.id;$$('.sfx-item',lib).forEach(x=>x.classList.toggle('sel',x===el))}));if(!E.sfxSel){E.sfxSel=Object.keys(T)[0];const f0=lib.querySelector('.sfx-item');if(f0)f0.classList.add('sel')}if(SL.cols&&E.work){SL.layout();SL.draw()}return}const item=(id,name,sub)=>`<div class="sfx-item ${E.sfxSel===id?'sel':''}" data-id="${id}"><button class="btn small" data-prev="${id}">▶</button><span class="nm">${name}${sub?`<br><small>${sub}</small>`:''}</span></div>`;
    const R=SFX.repo;let repoHtml='';
    if(R.status==='idle'||R.status==='loading')repoHtml=`<p class="hint" style="padding:0 6px">Loading ${SFX_REPO.repo}…</p>`;
    else if(R.status==='error')repoHtml=`<p class="hint" style="padding:0 6px">Couldn't reach ${SFX_REPO.owner}/${SFX_REPO.repo} (${R.error}). If the repo is private, it needs to be public (or served from the site) for the DAW to read it.</p><div style="padding:0 6px"><button class="btn small" id="sfxRetry">Retry</button></div>`;
    else if(!R.items.length)repoHtml=`<p class="hint" style="padding:0 6px">No audio files in ${SFX_REPO.repo} yet.</p>`;
    else repoHtml=R.items.map(x=>item(x.id,x.name,x.folder)).join('');
    let shared='';if(!PlayerLib.loaded)PlayerLib.load().then(()=>{if(E.sfx&&!E.glitch)this.renderLib()});else{const G=PlayerLib.list('graveyard'),seen=new Set(),all=[];G.picks.concat(G.community,G.mine).forEach(p=>{const k=p.synth+p.id;if(!seen.has(k)){seen.add(k);all.push(p)}});
      if(all.length)shared='<h4>Shared FX · made in the Full Synths</h4>'+all.map(p=>item('cs:'+p.synth+':'+p.id,escH((p.factory?'★ ':'')+p.name),escH((p.author||'')+' · '+SYNTHS[p.synth].name+(p.status&&p.status!=='publish'?' · pending':'')))).join('')}
    lib.innerHTML=`<h4>Built-in · Graveyard</h4>${BUILTIN_SFX.map(x=>item(x.id,x.name,x.isNew?'New':'')).join('')}${shared}<h4>Community · ${SFX_REPO.repo}</h4>${repoHtml}`;
    $$('.sfx-item',lib).forEach(el=>el.addEventListener('click',e=>{if(e.target.dataset.prev)return;E.sfxSel=el.dataset.id;$$('.sfx-item',lib).forEach(x=>x.classList.toggle('sel',x===el));SFX.ensure(el.dataset.id).catch(()=>toast('Could not load that sound'))}));
    $$('[data-prev]',lib).forEach(b=>b.addEventListener('click',()=>this.previewSfx(b.dataset.prev)));
    if($('#sfxRetry'))$('#sfxRetry').onclick=()=>{SFX.repo.status='idle';this.renderLib()};
    if(R.status==='idle'){SFX.listRepo().then(()=>{if(E.sfx)this.renderLib()})}
    {const used=new Set(((E.work&&E.work.events)||[]).map(e=>e.id));for(const x of BUILTIN_SFX)if(used.has(x.id))await SFX.ensure(x.id);if(SL.cols&&E.work){SL.layout();SL.draw()}
      for(const x of BUILTIN_SFX)if(!SFX.bufs.has(x.id)){await new Promise(r=>setTimeout(r,0));await SFX.ensure(x.id)}}if(SL.cols&&E.work){SL.layout();SL.draw()}},
  async previewSfx(id){await Engine.resume();try{const b=await SFX.ensure(id);const mod=await Modules.load('graveyard');const tr=this.editTrack();mod.play(Engine.ctx,Engine.chain(tr).input,Engine.ctx.currentTime+.01,b,.8)}catch(e){toast('Could not load that sound')}},
  editTrack(){return{id:E.tr.id+'~ed',__live:E.ext,patch:E.tr.patch,role:E.role,moduleId:E.work.moduleId,params:E.work.params,notes:E.work.notes,events:E.work.events,vol:E.tr.vol,pan:E.tr.pan,rev:E.tr.rev,fx:E.tr.fx,mute:false,solo:false}},
  async audition(m){await Engine.resume();Engine.audition(this.editTrack(),m)},
  snap(){E.hist=E.hist||[];E.hist.push(clone(E.work.notes));if(E.hist.length>80)E.hist.shift();E.fut=[]},
  histBtns(){if(E.sfx)return;const u=$('#tUndo'),r=$('#tRedo'),d=$('#tDel');if(u)u.disabled=!(E.hist&&E.hist.length);if(r)r.disabled=!(E.fut&&E.fut.length);if(d)d.disabled=!PR.selNotes().length},
  undo(){if(!E.hist||!E.hist.length){toast('Nothing to undo');return}(E.fut=E.fut||[]).push(clone(E.work.notes));E.work.notes=E.hist.pop();E.sel=null;E.ms=null;E.isDirty=true;this.status();PR.draw()},
  redo(){if(!E.fut||!E.fut.length){toast('Nothing to redo');return}(E.hist=E.hist||[]).push(clone(E.work.notes));E.work.notes=E.fut.pop();E.sel=null;E.ms=null;E.isDirty=true;this.status();PR.draw()},
  async toggleRec(){if(E.counting){E.counting.cancel=true;return}
    if(E.recording){this.closePending();E.recording=false;Engine.metro=false;if(E.previewing){Engine.stop();E.previewing=false}this.renderTools();this.btns();return}
    if(E.sfx)return;if(E.previewing){Engine.stop(true);E.previewing=false;this.btns()}
    await Engine.resume();const ctx=Engine.ctx,sx=60/Project.p.bpm/4,bts=MET().beats,beat=Math.max(2,bts.length>1?bts[1]-bts[0]:4)*sx,t0=ctx.currentTime+.15,cnt={cancel:false};E.counting=cnt;this.renderTools();
    const ov=document.createElement('div');ov.className='cds-count';$('#edOv').appendChild(ov);const wait=t=>new Promise(r=>setTimeout(r,Math.max(0,(t-ctx.currentTime)*1000)));
    const done=()=>{ov.remove();if(E.counting===cnt)E.counting=null};
    for(let i=0;i<4;i++){const t=t0+i*beat;await wait(t-.1);if(cnt.cancel||!$('#edOv').classList.contains('open')){done();this.renderTools();return}Engine.click(t,i===0);await wait(t);ov.innerHTML=(4-i)+'<small>count-in</small>';ov.classList.remove('pop');void ov.offsetWidth;ov.classList.add('pop')}
    await wait(t0+4*beat-.07);done();if(cnt.cancel||!$('#edOv').classList.contains('open')){this.renderTools();return}
    this.snap();E.recording=true;E.pending={};Engine.metro=true;await this.togglePreview();this.renderTools();
    toast('Recording — play the synth, your computer keys or a MIDI keyboard. New notes are added each time round the loop.',4000)},
  closePending(){const pos=Engine.position();Object.keys(E.pending||{}).forEach(m=>this.capture('off',+m,0,pos));E.pending={}},
  capture(type,m,v,posOverride){if(!E.work||E.sfx||!$('#edOv').classList.contains('open'))return;
    if(E.recording&&Engine.playing){const pos=posOverride!=null?posOverride:Engine.position();if(pos==null)return;const cols=PR.cols,q=E.quant==null?1:E.quant;
      if(type==='on'){E.pending=E.pending||{};E.pending[m]={start:pos,v:v==null?.85:v};return}
      const p=E.pending&&E.pending[m];if(!p)return;delete E.pending[m];let len=pos-p.start;if(len<0)len+=cols;
      let st=q?Math.round(p.start/q)*q:Math.floor(p.start);st=((st%cols)+cols)%cols;let l=q?Math.max(q,Math.round(len/q)*q):Math.max(1,Math.round(len));l=Math.min(l,cols-st);
      if(PR.rowOf(m)<0){toast('That note is outside this part\'s range');return}E.work.notes.push({s:st,l,m,v:p.v});E.isDirty=true;this.status();PR.draw();return}
    if(E.stepIn&&type==='on'){if(PR.rowOf(m)<0||E.cursor>=PR.cols)return;const now=performance.now();let st;
      if(now-(E.lastOnT||0)<70)st=E.lastS;else{this.snap();st=E.cursor;E.cursor=Math.min(PR.cols-1,E.cursor+E.curLen)}E.lastOnT=now;E.lastS=st;
      const n={s:st,l:Math.min(E.curLen,PR.cols-st),m,v:v==null?.8:v};E.work.notes.push(n);E.sel=n;this.dirty();PR.draw()}},
  quantize(){const q=E.quant==null?1:E.quant;if(!q){toast('Pick a grid first (1/16, 1/8, 1/4 or 1/2)');return}let a=PR.selNotes();const all=!a.length;if(all)a=E.work.notes.slice();if(!a.length){toast('No notes to quantize');return}
    this.snap();const cols=PR.cols,lens=E.qMode==='sl';let moved=0;
    a.forEach(n=>{const os=n.s,ol=n.l;let s=Math.round(n.s/q)*q;if(s>=cols)s=Math.floor((cols-1)/q)*q;let l=n.l;if(lens)l=Math.max(s+q,Math.round((n.s+n.l)/q)*q)-s;l=Math.max(1,Math.min(l,cols-s));n.s=s;n.l=l;if(s!==os||l!==ol)moved++});
    const seen=new Set();E.work.notes=E.work.notes.filter(n=>{const k=n.s+','+n.m;if(seen.has(k))return false;seen.add(k);return true});
    this.dirty();PR.draw();this.selInfo();toast((moved?'Quantized '+moved+' note'+(moved===1?'':'s'):'Already on the grid')+' to '+({1:'1/16',2:'1/8',4:'1/4',8:'1/2'}[q]||q)+(all?' (all notes)':''),2500)},
  selInfo(){const el=$('#tSelN');if(!el)return;const c=PR.selNotes().length;el.textContent=c>1?c+' selected':''},
  dirty(){E.isDirty=true;this.status()},
  snapM(m){return(E.lock&&!E.perc&&!E.sfx&&m!=null)?Theory.snap(Project.p,m):m},
  markExt(){if(!E.ext||!E.mod)return;try{const ih=document.querySelector('.cds-inst[data-instrument="'+E.mod.manifest.id+'"] '+(E.mod.manifest.host||'*'));const sr=ih&&ih.shadowRoot,kb=sr&&sr.getElementById('kb');if(!kb)return;
    const sp=kb.querySelector('span'),mt=sp&&/C(-?\d+)/.exec(sp.textContent);if(!mt)return;const base=(+mt[1]+1)*12,p=Project.p;
    kb.querySelectorAll('[data-off]').forEach(k=>{const m=base+ +k.dataset.off,inS=Theory.inScale(p,m);let d=k.querySelector('.cds-dot');if(inS){if(!d){d=document.createElement('i');d.className='cds-dot';k.appendChild(d)}d.classList.toggle('tn',pcOf(m)===p.key);d.title=pcOf(m)===p.key?'Root note ('+NOTE[p.key]+')':''}else if(d)d.remove();k.classList.toggle('cds-out',!!E.lock&&!inS)});
    if(!kb.__cdsObs){kb.__cdsObs=new MutationObserver(()=>{if(E.ext)Ed.markExt()});kb.__cdsObs.observe(sp,{childList:true,characterData:true,subtree:true})}}catch(e){}},
  midi(type,m,v){if(!E.work||E.sfx||!$('#edOv').classList.contains('open'))return;const api=E.ext&&E.mod&&E.mod.api;
    if(type==='panic'){if(api)try{api.allOff()}catch(e){}return}m=this.snapM(m);
    const lit=on=>{const el=$('.ekb-keys [data-m="'+m+'"]');if(el)el.classList.toggle('on',on)};
    if(type==='on'){if(api){try{api.noteOn(m,v)}catch(e){}}else{this.audition(m);lit(true)}this.capture('on',m,v)}
    else{if(api){try{api.noteOff(m)}catch(e){}}else lit(false);this.capture('off',m)}},
  hint(){$('#edHint').innerHTML=E.sfx?'Click timeline = place · Drag = move · Drag right edge = length '+(E.glitch?'(how long the glitch lasts)':'(shorter trims it, longer repeats it)')+' · Double-click = delete · <span class="kbd">Space</span> preview':
    `Click = add · Drag = move · Drag right edge = length · Double/right-click = delete · <span class="kbd">A W S E D…</span> play notes${E.stepIn?' (adds at the green line)':''} · <span class="kbd">Z</span>/<span class="kbd">X</span> octave · <span class="kbd">↑↓←→</span> move selected · <span class="kbd">Del</span> · <span class="kbd">Space</span> preview · <span class="kbd">⌘/Ctrl Z</span> undo · <span class="kbd">⇧⌘/Ctrl Shift Z</span> redo · touch: long-press a note to delete · MIDI keyboards play the open instrument${E.ext?' · play the synth to record':''}`},
  status(){const kl=$('#kbLbl');if(kl&&+kl.dataset.b!==E.kbBase)this.buildKb();const n=E.sfx?E.work.events.length+' sounds':E.work.notes.length+' notes';$('#edStatus').textContent=E.sfx?n:`${n} · keyboard octave ${Math.floor(E.kbBase/12)-1}`},
  async togglePreview(){if(E.previewing){if(E.recording){this.closePending();E.recording=false;Engine.metro=false;setTimeout(()=>this.renderTools(),0)}Engine.stop();E.previewing=false}else{const et=()=>{const me=this.editTrack();return E.withMix?Project.p.tracks.map(t=>t.id===E.tr.id?me:t):[me]};
      E.previewing=true;await Engine.play(et,{loop:true})}this.btns()},
  btns(){$('#edPlay').classList.toggle('on',E.previewing);$('#edPlay .led').classList.toggle('on',E.previewing);$('#edMix').classList.toggle('on',E.withMix);$('#edMix .led').classList.toggle('on',E.withMix)},
  save(){const tr=E.tr;if(E.ext){const np=E.mod.api.getPatch();if(JSON.stringify(np)!==JSON.stringify(tr.patch))E.isDirty=true;tr.patch=np}tr.params=E.work.params;tr.notes=E.work.notes;tr.barPat=E.work.barPat;tr.events=E.glitch?E.work.events.map(({s,l,type,p})=>({s,l:l||8,type,p})):E.work.events.map(({s,id,g,l})=>(l?{s,id,g,l}:{s,id,g}));if(E.isDirty)tr.auto=false;
    if(E.role==='melody'&&!tr.notes.length){toast('Add at least one note to the melody');return}
    const ext=E.ext;this.close();Project.save();UI.all();if(ext&&tr.notes.length)Engine.ensureRendered(tr).catch(e=>toast('Could not render: '+e.message,6000));if(E.role==='melody'&&!Project.p.tracks.some(t=>t.role!=='melody'))toast('Melody saved. Add lanes with + Lane, then press ✦ Fill lanes to write them for you.',6000)},
  async cancel(){if((E.isDirty||E.before)&&!await ask(E.before?'Discard your changes and go back to '+Modules.manifest(E.before.moduleId).name+'?':'Discard your changes?'))return;if(E.before){const t=E.tr;Object.keys(t).forEach(k=>delete t[k]);Object.assign(t,E.before);Project.save()}if(E.isNew&&!(E.tr.notes||[]).length&&!(E.tr.events||[]).length)Project.removeTrack(E.role);this.close();UI.all()},
  close(){if(E.mod&&E.mod.api){E.mod.api.onNote=null;E.mod.api.map=null}E.recording=false;Engine.metro=false;Engine.stop(true);E.previewing=false;$('#edOv').classList.remove('open');if(E.ext)try{E.mod.api.allOff()}catch(e){}if(BRIDGE)BRIDGE.hide();Project.gc();UI.transport()},
  key(e){const tg=(e.composedPath&&e.composedPath()[0])||e.target;if(tg.tagName==='INPUT'||tg.tagName==='SELECT'||tg.tagName==='TEXTAREA')return;const k=e.key.toLowerCase();if((e.metaKey||e.ctrlKey)&&(k==='z'||k==='y')){e.preventDefault();if(k==='y'||e.shiftKey)this.redo();else this.undo();return}
    if(e.key===' '){e.preventDefault();this.togglePreview();return}
    if(E.sfx){if((e.key==='Delete'||e.key==='Backspace')&&E.selEv){E.work.events=E.work.events.filter(x=>x!==E.selEv);E.selEv=null;this.dirty();SL.layout();SL.draw();this.sfxTools()}return}
    if(e.key==='Delete'||e.key==='Backspace'){if(PR.removeSel())e.preventDefault();return}
    if((e.metaKey||e.ctrlKey)&&k==='a'){e.preventDefault();PR.setSel(E.work.notes.slice());PR.draw();return}
    if(e.key==='Escape'&&PR.selNotes().length){PR.setSel([]);PR.draw();return}
    if(E.sel&&e.key.startsWith('Arrow')){e.preventDefault();const a=PR.selNotes();if(!a.length)return;this.snap();
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){const dd=e.key==='ArrowLeft'?-1:1;if(a.every(n=>n.s+dd>=0&&n.s+dd+n.l<=PR.cols))a.forEach(n=>n.s+=dd)}
      else{const dir=e.key==='ArrowUp'?1:-1;const nx=a.map(n=>{let i=PR.rowOf(n.m)-dir;if(!E.perc&&E.lock){while(i>=0&&i<PR.rows.length&&!Theory.inScale(Project.p,PR.rows[i]))i-=dir}return i});if(nx.every(i=>i>=0&&i<PR.rows.length)){a.forEach((n,j)=>n.m=PR.rows[nx[j]]);this.audition(E.sel.m)}}
      this.dirty();PR.draw();return}
    if(k==='z'){E.kbBase=Math.max(24,E.kbBase-12);this.status();return}if(k==='x'){E.kbBase=Math.min(96,E.kbBase+12);this.status();return}
    const idx=KB.indexOf(k);if(idx<0||e.repeat)return;if(E.ext)return;let m;
    if(E.perc){m=PR.rows[PR.rows.length-1-idx];if(m==null)return}else m=this.snapM(E.kbBase+idx);
    this.audition(m);this.capture('on',m,.8);E.heldKeys=E.heldKeys||{};E.heldKeys[k]=m;
    this.status()}
};
function suggestMelody(p,rng,b0,b1){
  /* 1.8.6 melody writer, following the Studio's own lessons: a short motif that comes back with variations (sequence, inversion, fragment),
     mostly stepwise motion with a few purposeful leaps that turn back, no repeated notes, chord tones on strong beats, a high point late in each
     phrase, and a cadence at the end (home, or left hanging on the 2nd / 5th). Horror colour: a half-step approach now and then.
     b0..b1: only write these bars (default: the whole song). */
  const st=Theory.steps(p),base=60+p.key-(p.key>6?12:0),notes=[],S=SPB(),beats=MET().beats,B=p.bars;if(b0==null)b0=0;if(b1==null)b1=B-1;
  const R=a=>a[Math.floor(rng()*a.length)],semi=d=>{const o=Math.floor(d/7);return st[((d%7)+7)%7]+o*12},pcD=d=>(((p.key+semi(d))%12)+12)%12;
  const chordAt=b=>{const c=p.chords&&p.chords.length===B&&p.chords[b];if(c&&c.o)return c.o;return Theory.triad(p,[0,5,3,4][b%4])};
  const tones=b=>chordAt(b).map(o=>(((p.key+o)%12)+12)%12);
  const toChord=(d,b,dir)=>{const T=tones(b);if(T.includes(pcD(d)))return d;for(const k of[1,-1,2,-2]){const x=d+k*(dir||1);if(T.includes(pcD(x))&&x>=-3&&x<=11)return x}return d};
  const triple=beats[1]===6||(beats.length===3);
  const RH=triple?[[4,2,6],[6,3,3],[2,2,2,6],[3,3,6],[6,2,4]]:[[4,2,2,8],[2,2,4,8],[6,2,8],[4,4,8],[3,3,2,8],[2,2,2,2,8],[4,2,2,4,4]];
  const STEP=[1,1,1,-1,-1,-1,2,-2,1,-1];
  // The motif: a rhythm and a contour (moves in scale steps) filling one bar. Leaps turn the line around.
  const mr=fitRhythm(R(RH),S),mc=[];let run=0,dir=R([1,-1]);for(let i=1;i<mr.length;i++){let mv;if(rng()<.22&&i<mr.length-1){mv=dir*R([3,4]);dir=-dir}else{if(rng()<.3)dir=-dir;mv=dir*R([1,1,1,2])}if(Math.abs(run+mv)>4){mv=-mv;dir=-dir}run+=mv;mc.push(mv)}
  const vars=[c=>c,c=>c,c=>c.map(x=>-x),c=>c.map((x,i)=>i===c.length-1?-x:x)];
  let deg=R([0,2,4]),prevM=null,lastMv=0;
  const push=(s,l,d,v)=>{let m=base+semi(d);if(prevM!=null&&m===prevM){d+=lastMv>=0?1:-1;m=base+semi(d)}lastMv=prevM==null?0:Math.sign(m-prevM);notes.push({s,l,m,v});prevM=m;return d};
  for(let b=b0;b<=b1;b++){const ph=(b-b0)%4,phEnd=ph===3||b===b1,s0=b*S,end=b===b1,pi=Math.floor((b-b0)/4);let rhythm=mr,cont=mc;
    if(ph===1)deg=deg+R([1,-1,2]);                                                   // sequence: the motif again, a step higher or lower
    else if(ph===2){cont=vars[(pi+1+Math.floor(rng()*2))%vars.length](mc);rhythm=rng()<.5?mr:fitRhythm(R(RH),S);deg=Math.max(deg,2)+1} // development, reaching for the high point
    else if(ph===3||end){rhythm=fitRhythm(triple?[4,2,6]:[4,4,8],S);cont=[R([-1,-2]),R([-1,1])]} // cadence
    else if(b>b0)deg=[0,2,4,-1][pi%4]+(pi%2?R([0,7]):0);                             // a new phrase answers the last one instead of copying it
    if(ph===0&&pi%2===1)cont=mc.map(x=>-x);
    let pos=s0;
    rhythm.forEach((len,i)=>{const at=(pos-s0)%S,strong=at===0||beats.indexOf(at)===Math.floor(beats.length/2);
      if(i>0)deg+=cont[(i-1)%Math.max(1,cont.length)]||R(STEP);
      if(deg>10)deg-=2;if(deg<-3)deg+=2;
      let d=strong?toChord(deg,b,Math.sign(cont[0]||1)):deg;
      const last=end&&i===rhythm.length-1,cad=phEnd&&i===rhythm.length-1,near=t=>t+7*Math.round((deg-t)/7); // cadence note in the nearest octave
      if(last)d=near(b===B-1?0:R([0,4,1]));else if(cad)d=near(R([0,4,1,0]));
      if(!last&&strong&&i>0&&rng()<.18&&notes.length){const t=base+semi(d),pv=notes[notes.length-1];if(pv.l>=2&&Math.abs(pv.m-t)>1){pv.l=Math.max(1,pv.l-1);notes.push({s:pos-1,l:1,m:t+(pv.m>t?1:-1),v:.6});prevM=t+(pv.m>t?1:-1)}}
      deg=push(pos,len,d,(strong?.82:.7)+rng()*.12);
      if(notes.length>1){const a=notes[notes.length-2].m,c=notes[notes.length-1].m;if(Math.abs(c-a)>=5&&cont[i])cont=cont.map((x,j)=>j===i?-Math.sign(c-a):x)} // after a leap, turn back
      pos+=len})}
  return notes}

/* -------------------------------- UI --------------------------------- */
const UI={
  init(){{const sp=$('#pSpace');sp.innerHTML=SPACES.map(([k,n])=>'<option value="'+k+'">'+n+'</option>').join('');sp.onchange=e=>{Project.p.space=e.target.value;Project.save();Engine.setSpace();toast('Everything now plays in the '+SPACES.find(x=>x[0]===e.target.value)[1].toLowerCase(),2500)};
      const sc=$('#pScene');sc.innerHTML='<option value="">Choose a scene…</option>'+SCENES.map(s=>'<option value="'+s.id+'">'+s.name+'</option>').join('');sc.onchange=e=>{const v=e.target.value;e.target.value='';if(v)Conjure.scene(v)}}{const mt=$('#pMeter');mt.innerHTML=Object.keys(METERS).map(k=>'<option value="'+k+'">'+k+' · '+METERS[k].label+'</option>').join('');mt.onchange=e=>this.setMeter(e.target.value)}const k=$('#pKey');k.innerHTML=NOTE.map((n,i)=>`<option value="${i}">${n}</option>`).join('');$('#pMode').innerHTML=Object.entries(MODES).map(([id,m])=>`<option value="${id}">${m.name}</option>`).join('');
    $('#vu').innerHTML='<i></i>'.repeat(12);$$('#vu i').forEach((x,i)=>{if(i>=9)x.classList.add('hot')});
    $('#pName').oninput=e=>{Project.p.name=e.target.value;Project.save()};
    $('#pKey').onchange=e=>{const nk=+e.target.value;let d=nk-Project.p.key;if(d>6)d-=12;if(d<-6)d+=12;Project.p.key=nk;Project.p.tracks.forEach(t=>{if(t.role!=='pulse')t.notes.forEach(n=>n.m+=d)});Project.save();this.all();toast(`Transposed everything ${d>0?'up':'down'} ${Math.abs(d)} semitone${Math.abs(d)===1?'':'s'} to ${NOTE[nk]}`)};
    $('#pMode').onchange=e=>{Project.p.mode=e.target.value;if(Project.p.chords.length)Project.p.stale=true;Project.save();this.all()};
    $('#pBpm').onchange=e=>{Project.p.bpm=clamp(+e.target.value||84,40,200);e.target.value=Project.p.bpm;Project.save()};
    $('#pBars').onchange=e=>this.setBars(+e.target.value);$('#bBarsUp').onclick=()=>this.setBars(Project.p.bars+1);$('#bBarsDn').onclick=()=>this.setBars(Project.p.bars-1);
    $('#bPlay').onclick=()=>this.togglePlay();$('#bStop').onclick=()=>{Engine.stop();Engine.startStep=0;this.pos()};
    $('#bLoop').onclick=()=>{Engine.loop=!Engine.loop;this.loopPref=Engine.loop;$('#bLoop').classList.toggle('on',Engine.loop);$('#bLoop .led').classList.toggle('on',Engine.loop)};this.loopPref=true;
    {let mp={on:false,vol:.7};try{Object.assign(mp,JSON.parse(localStorage.getItem('cdstudio.metro')||'{}'))}catch(x){}Engine.userMetro=!!mp.on;Engine.metroVol=+mp.vol;const mb=$('#bMetro'),mv=$('#mVol'),sv=()=>{try{localStorage.setItem('cdstudio.metro',JSON.stringify({on:Engine.userMetro,vol:Engine.metroVol}))}catch(x){}},paint=()=>{mb.classList.toggle('on',Engine.userMetro);mb.querySelector('.led').classList.toggle('on',Engine.userMetro);mb.title=Engine.userMetro?'Metronome on — click to turn off':'Metronome off — click to turn on'};mv.value=Math.round(Engine.metroVol*100);paint();
      mb.onclick=()=>{Engine.userMetro=!Engine.userMetro;paint();sv()};mv.oninput=()=>{Engine.metroVol=mv.value/100;mv.title='Metronome volume '+mv.value+'%';sv()};mv.onchange=()=>{if(!Engine.playing)Engine.resume().then(()=>Engine.click(Engine.ctx.currentTime+.02,true)).catch(()=>{})}}
    $('#bConjure').onclick=()=>{const L=this.fillable();if(!L.length){toast('Add lanes with + Lane first, then press Fill lanes',4000);return}Conjure.run(L,0)};
    $('#bRemix').onclick=()=>{const L=this.fillable();if(!L.length){toast('Add lanes with + Lane first',3000);return}Conjure.run(L,1)};
    $('#bExport').onclick=()=>Exporter.open();
    $('#bFull').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else (document.documentElement.requestFullscreen?document.documentElement.requestFullscreen():Promise.reject()).catch(()=>toast('Full screen is not available in this browser'))};
    try{if(/[?&]fs=1(&|$)/.test(location.search)&&document.documentElement.requestFullscreen&&!document.fullscreenElement){const ov=document.createElement('div');ov.className='overlay open';ov.id='fsOv';ov.style.zIndex='2147483003';ov.innerHTML='<div class="panel" style="width:440px;max-width:92vw;padding:24px 26px;text-align:center"><span class="plate">Castle Danger Studio</span><p style="line-height:1.5;margin:14px 0 18px">The studio works best in full screen. Press Esc any time to leave it.</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn primary" id="fsGo">⛶ Enter full screen</button><button class="btn" id="fsNo">Stay in the window</button></div></div>';PSR.querySelector('.cds-portal').appendChild(ov);const done=()=>{ov.remove();try{const u=new URL(location.href);u.searchParams.delete('fs');history.replaceState(null,'',u.pathname+u.search+u.hash)}catch(e){}};ov.querySelector('#fsGo').onclick=()=>{document.documentElement.requestFullscreen().catch(()=>toast('Full screen is not available in this browser'));try{Engine.resume()}catch(e){}done()};ov.querySelector('#fsNo').onclick=done}}catch(e){}
    document.addEventListener('fullscreenchange',()=>{$('#bFull').textContent=document.fullscreenElement?'⤡ Exit full screen':'⛶ Full screen';setTimeout(()=>this.lanes(),120)});
    document.addEventListener('keyup',e=>{if(!$('#edOv').classList.contains('open')||!E.work||E.ext)return;const k=e.key.toLowerCase(),m=E.heldKeys&&E.heldKeys[k];if(m!=null){delete E.heldKeys[k];Ed.capture('off',m)}});
    $('#bSave').onclick=()=>this.saves('save');$('#bSave').title='Save to your account or download a file';
    $('#bOpen').onclick=()=>this.saves('open');$('#bOpen').title='Open one of your saves or a file';
    $('#fileIn').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const p=JSON.parse(await f.text());if(p.v!==1)throw 0;Cloud.setCur(null);await this.openProject(p)}catch(_){toast('That file is not a Castle Danger Studio project')}e.target.value=''};
    $('#bNew').onclick=async()=>{if(!await ask('Start a new project? Unsaved work in this one will be replaced.'))return;Engine.stop();Cloud.setCur(null);Project.p=Project.blank();Project.gc();Project.save();this.all();Hist.reset()};
    $('#bUndo').onclick=()=>Hist.go(-1);$('#bRedo').onclick=()=>Hist.go(1);
    $('#pkCancel').onclick=()=>$('#pickerOv').classList.remove('open');
    $('#edSave').onclick=()=>Ed.save();$('#edCancel').onclick=()=>Ed.cancel();$('#edPlay').onclick=()=>Ed.togglePreview();
    $('#edMix').onclick=()=>{E.withMix=!E.withMix;Ed.btns();if(E.previewing){E.previewing=false;Engine.stop(true);Ed.togglePreview()}};
    $('#edSwap').onclick=()=>{if(E.isDirty){E.tr.params=E.work.params;E.tr.notes=E.work.notes;E.tr.events=E.work.events;E.tr.auto=false}const role=E.role;this.swapFrom=E.isNew;Ed.close();Picker.open(role,true)};
    $('#edPreset').onchange=e=>{const pr=E.mod.presets[e.target.value];if(!pr)return;E.mod.params.forEach(x=>E.work.params[x.id]=x.def);Object.assign(E.work.params,pr);Object.entries(E.work.params).forEach(([k,v])=>E.knobs[k]&&E.knobs[k].setValue(v));Ed.dirty()};
    document.addEventListener('keydown',e=>{const path=e.composedPath?e.composedPath():[];if(path.some(n=>n.classList&&n.classList.contains('cds-inst')))return;if($('#askOv').classList.contains('open')||$('#exOv').classList.contains('open'))return;if($('#edOv').classList.contains('open'))return Ed.key(e);if($('#pickerOv').classList.contains('open')){if(e.key==='Escape')$('#pickerOv').classList.remove('open');return}
      const tg=path[0]||e.target;const hk=(e.key||'').toLowerCase();if((e.metaKey||e.ctrlKey)&&!e.altKey&&(hk==='z'||hk==='y')&&!['INPUT','SELECT','TEXTAREA'].includes(tg.tagName)&&!tg.isContentEditable&&(path.includes(HOST)||path.includes(PH)||tg===document.body)){e.preventDefault();Hist.go(hk==='y'||e.shiftKey?1:-1);return}
      if(e.key===' '&&!['INPUT','SELECT','BUTTON','TEXTAREA'].includes(tg.tagName)&&(path.includes(HOST)||path.includes(PH)||tg===document.body)){e.preventDefault();this.togglePlay()}});
    window.addEventListener('resize',()=>this.lanes());
    const loop=()=>{this.frame();requestAnimationFrame(loop)};requestAnimationFrame(loop);setInterval(()=>this.engine(),500)},
  async togglePlay(){if(Engine.playing&&!E.previewing){Engine.stop();return}if(!Project.p.tracks.length){toast('Add a melody first');return}Engine.loop=this.loopPref;await Engine.play(()=>Project.p.tracks,{loop:this.loopPref})},
  transport(){const on=Engine.playing&&!E.previewing;$('#bPlay').classList.toggle('on',on);$('#bPlay .led').classList.toggle('on',on);if(!Engine.playing)this.pos()},
  pos(step){const s=step!=null?step:Engine.startStep;$('#posLcd').textContent=`${Math.floor(s/SPB())+1} . ${Math.max(1,MET().beats.filter(b=>b<=s%SPB()).length)}`},
  frame(){const tl=$('#tl');const pos=Engine.position();
    if(pos!=null&&!E.previewing){tl.style.setProperty('--ph',(pos/(Project.p.bars*SPB())*100)+'%');tl.style.setProperty('--phop',1);this.pos(Math.floor(pos))}
    else{tl.style.setProperty('--ph',(Engine.startStep/(Project.p.bars*SPB())*100)+'%');tl.style.setProperty('--phop',Engine.startStep?.5:0)}
    if(E.previewing&&$('#edOv').classList.contains('open')){E.sfx?SL.draw():PR.draw()}
    const vu=$$('#vu i');if(Engine.analyser&&Engine.playing){const a=Engine.analyser,d=new Float32Array(a.fftSize);a.getFloatTimeDomainData(d);let pk=0;for(const v of d)pk=Math.max(pk,Math.abs(v));
      const db=20*Math.log10(pk+1e-6),lit=Math.round(clamp((db+40)/40,0,1)*12);vu.forEach((x,i)=>x.classList.toggle('on',i<lit))}else vu.forEach(x=>x.classList.remove('on'))},
  engine(){const cpu=Project.p?Project.cpu():0,lm=[...Modules.loaded.values()].map(m=>m.manifest.name);
    $('#engineLcd').innerHTML=`MODULES LOADED: ${lm.length?lm.join(', ').toUpperCase():'NONE'}<br>CPU ${cpu}/${Engine.CPU_BUDGET} · VOICES ${Engine.activeVoices()}/${Engine.MAX_VOICES}${Engine.dropped?` · DROPPED ${Engine.dropped}`:''} · ${Engine.ctx?Engine.ctx.state.toUpperCase():'IDLE'}`},
  async openProject(p,msg){Engine.stop();Project.p=p;await Promise.all(p.tracks.map(t=>Modules.load(t.moduleId)));Project.gc();Project.save();this.all();Hist.reset();toast(msg||('Opened '+p.name))},
  async saves(mode){let ov=$('#savesOv');if(!ov){ov=document.createElement('div');ov.className='overlay';ov.id='savesOv';ov.style.zIndex='2147483000';$('#askOv').parentNode.appendChild(ov);['keydown','keyup'].forEach(t=>ov.addEventListener(t,e=>e.stopPropagation()));ov.addEventListener('pointerdown',e=>{if(e.target===ov)ov.classList.remove('open')})}
    const p=Project.p,cur=Cloud.cur(),save=mode==='save',close=()=>ov.classList.remove('open');
    ov.innerHTML='<div class="panel sv-panel"><span class="plate">'+(save?'Save project':'Open project')+'</span><h2 class="sv-h">My saves</h2><p class="sub sv-sub" id="svSub">Checking your account…</p><div class="sv-list" id="svList"></div>'+
      (save?'<div class="sv-foot"><input class="sv-name" id="svName" maxlength="120" placeholder="Name this save" value="'+escH(p.name||'Untitled ritual')+'"><button class="btn primary" id="svNew" disabled>Save as new</button></div>':'')+
      '<div class="sv-foot sv-foot2">'+(save?'<button class="btn" id="svDl">⤓ Download file instead</button>':'<button class="btn" id="svFile">Open a file from your computer…</button>')+'<button class="btn" id="svX">Close</button></div></div>';
    ov.classList.add('open');$('#svX',ov).onclick=close;
    if(save)$('#svDl',ov).onclick=()=>{saveFile(fileBase()+'.cdstudio.json',new Blob([JSON.stringify(Project.p,null,1)],{type:'application/json'}));close()};else $('#svFile',ov).onclick=()=>{close();$('#fileIn').click()};
    const nm=()=>{const v=save?$('#svName',ov).value.trim():'';return v||p.name||'Untitled ritual'},snapP=()=>{const n=nm();if(Project.p.name!==n){Project.p.name=n;Project.save();$('#pName').value=n}return JSON.stringify(Project.p)},sub=$('#svSub',ov),list=$('#svList',ov);
    const done=(r,n)=>{Cloud.setCur({id:r.id,name:r.name});close();toast(n,3500)};
    let data;try{data=await Cloud.list()}catch(e){if(e.login){sub.innerHTML='Members can save up to '+(Cloud.cfg().limit||5)+' projects to their account. <a class="sv-login" href="'+escH(Cloud.cfg().login)+'">Log in</a> to use your saves.';list.innerHTML=''}else{sub.textContent='Could not load your saves: '+e.message}return}
    const full=data.limit&&data.used>=data.limit;
    sub.textContent=data.admin?'Admin — unlimited saves. '+data.used+' saved.':data.used+' of '+data.limit+' saves used.'+(full?(save?' Your saves are full — overwrite or delete one.':''):'');
    const fmt=s=>{try{return new Date(/Z$|[+-]\d\d:?\d\d$/.test(s)?s:s+'Z').toLocaleString([],{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'})}catch(e){return s}};
    list.innerHTML=data.items.length?data.items.map(it=>{const on=cur&&cur.id===it.id;return '<div class="sv-row'+(on?' cur':'')+'"><div class="sv-nm">'+escH(it.name)+'<small>Saved '+fmt(it.updated)+' · '+Math.max(1,Math.round(it.bytes/1024))+' KB'+(on?' · open now':'')+'</small></div>'+
      (save?'<button class="btn small'+(on?' primary':'')+'" data-ow="'+it.id+'">'+(on?'Save':'Overwrite')+'</button>':'<button class="btn small primary" data-op="'+it.id+'">Open</button>')+'<button class="btn small" data-del="'+it.id+'" title="Delete this save">✕</button></div>'}).join(''):'<div class="sv-empty">No saves yet.'+(save?' Name it below and press Save as new.':'')+'</div>';
    const item=id=>data.items.find(x=>x.id===+id);
    if(save){const nb=$('#svNew',ov);nb.disabled=!!full;if(full)nb.textContent='Saves full';nb.onclick=async()=>{nb.disabled=true;try{const d=snapP(),r=await Cloud.put({name:nm(),data:d});done(r,'Saved "'+r.name+'" to your account')}catch(e){nb.disabled=false;toast(e.message,5000)}};$('#svName',ov).onkeydown=e=>{if(e.key==='Enter'&&!nb.disabled)nb.click()}}
    list.querySelectorAll('[data-ow]').forEach(b=>b.onclick=async()=>{const it=item(b.dataset.ow),on=cur&&cur.id===it.id;if(!on&&!await ask('Replace the save "'+it.name+'" with this project?'))return;b.disabled=true;try{const d=snapP(),r=await Cloud.put({id:it.id,name:nm(),data:d});done(r,'Saved "'+r.name+'"')}catch(e){b.disabled=false;toast(e.message,5000)}});
    list.querySelectorAll('[data-op]').forEach(b=>b.onclick=async()=>{const it=item(b.dataset.op);if(!await ask('Open "'+it.name+'"? The project you have open now will be replaced, so save it first if you want to keep it.'))return;b.disabled=true;try{const r=await Cloud.get(it.id);const np=JSON.parse(r.data);if(!np||np.v!==1)throw new Error('That save is not a Castle Danger Studio project');Cloud.setCur({id:r.id,name:r.name});close();await this.openProject(np,'Opened "'+r.name+'" from your account')}catch(e){b.disabled=false;toast(e.message,5000)}});
    list.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{const it=item(b.dataset.del);if(!await ask('Delete the save "'+it.name+'" from your account? This can\'t be undone.'))return;try{await Cloud.del(it.id);const c=Cloud.cur();if(c&&c.id===it.id)Cloud.setCur(null);toast('Deleted "'+it.name+'"');this.saves(mode)}catch(e){toast(e.message,5000)}})},
  async setMeter(nm){const p=Project.p,old=p.meter||'4/4';if(nm===old||!METERS[nm])return;const os=METERS[old].spb,ns=METERS[nm].spb;
    const map=x=>{const b=Math.floor(x.s/os),o=x.s%os;return o<ns?b*ns+o:null};let lost=0;p.tracks.forEach(t=>{lost+=t.notes.filter(n=>map(n)==null).length+(t.events||[]).filter(e=>map(e)==null).length});
    if(lost&&!await ask('Switching to '+nm+' makes each bar shorter, so '+lost+' note'+(lost>1?'s':'')+' near the end of bars will be removed. Continue?')){$('#pMeter').value=old;return}
    const tot=p.bars*ns;p.tracks.forEach(t=>{t.notes=t.notes.map(n=>{const s2=map(n);if(s2==null)return null;const l=n.l>=os?Math.round(n.l/os*ns):n.l;return Object.assign({},n,{s:s2,l:Math.max(1,Math.min(l,tot-s2))})}).filter(Boolean);
      t.events=(t.events||[]).map(e=>{const s2=map(e);return s2==null?null:Object.assign({},e,{s:s2})}).filter(Boolean)});
    p.meter=nm;Engine.startStep=0;Project.save();this.all();toast('Time signature is now '+nm+'. Press ↻ Remix or ✦ Fill lanes to rebuild the auto-filled parts in the new feel.',6000)},
  async setBars(nb){const p=Project.p,old=p.bars;nb=clamp(Math.round(nb)||old,1,128);if(nb===old){$('#pBars').value=old;if(nb===128)toast('128 bars is the most a piece can have');return}const tot=nb*SPB();
    if(nb<old){const lost=p.tracks.reduce((a,t)=>a+t.notes.filter(n=>n.s>=tot).length+(t.events||[]).filter(ev=>ev.s>=tot).length,0);
      if(lost&&!await ask('Going down to '+nb+' bar'+(nb>1?'s':'')+' deletes '+lost+' note'+(lost>1?'s':'')+' and sound'+(lost>1?'s':'')+' after bar '+nb+'. Continue?')){$('#pBars').value=old;return}}
    p.bars=nb;p.tracks.forEach(t=>{t.notes=t.notes.filter(n=>n.s<tot).map(n=>({...n,l:Math.min(n.l,tot-n.s)}));t.events=(t.events||[]).filter(ev=>ev.s<tot)});
    if(nb<old)p.chords=p.chords.slice(0,nb);else if(p.chords.length){for(let b=p.chords.length;b<nb;b++)p.chords[b]=clone(p.chords[b%Math.max(1,old)])}
    if(Engine.startStep>=tot)Engine.startStep=0;Project.save();this.all();if(nb>old)toast('Added '+(nb-old)+' bar'+(nb-old>1?'s':'')+' — now '+nb+'. Fill them by dragging bars across, or press ↻ Remix.')},
  all(){const p=Project.p;$('#pName').value=p.name;$('#pKey').value=p.key;$('#pMode').value=p.mode;$('#pBpm').value=p.bpm;$('#pBars').value=p.bars;$('#pMeter').value=p.meter||'4/4';$('#pSpace').value=p.space||'hall';Engine.setSpace();
    const hm=Project.hasMelody();$('#bConjure').disabled=!hm;$('#bRemix').disabled=!hm||!p.tracks.some(t=>t.role!=='melody');
    this.screens();this.timeline();Rack.render();this.coach();this.engine();this.pos()},
  fillable(){return Project.lanes().filter(k=>{const ty=laneType(k);if(ty==='glitch')return false;if(ty==='melody'){const t=Project.track(k);return!!(t&&t.mode==='counter')}return true})},
  screens(){const wrap=$('#screens'),hm=Project.hasMelody(),LR=Project.lanesR();wrap.innerHTML='';wrap.style.gridTemplateColumns='repeat('+(LR.length+1)+',minmax(112px,1fr))';
    LR.forEach(r=>{const ty=laneType(r.id),tr=Project.track(r.id),man=tr&&Modules.manifest(tr.player||tr.moduleId),isMel=ty==='melody',counter=isMel&&!!tr&&tr.mode==='counter',locked=(!isMel||counter)&&!hm;const empty=!tr||(r.kind==='sfx'||r.kind==='glitch'?!(tr.events||[]).length:!tr.notes.length);
      const el=document.createElement('div');el.className=`panel screen ${ty} ${locked?'locked':''} ${empty?'empty':''}`;
      let msg='';if(isMel&&!counter&&empty)msg='<div class="msg pulse">+ ADD MELODY</div>';else if(locked)msg='<div class="msg">AWAITING<br>MELODY</div>';else if(empty)msg=r.kind==='glitch'?'<div class="msg">NO GLITCHES<br>— click to add —</div>':'<div class="msg">EMPTY<br>— fill or choose —</div>';
      el.innerHTML=`<span class="plate">${r.num} · ${r.label}${r.id!=='melody'?'<button class="lane-x" title="Remove this lane">✕</button>':''}</span><div class="lcd scr"><canvas></canvas>${msg}</div>
        <div class="mod"><span>${man?`<b>${man.name}</b>`:'<span>no instrument</span>'}</span>${tr&&!empty?`<span class="badge ${tr.auto?'':'edit'}">${tr.auto?(counter?'counter':'auto'):'yours'}</span>`:''}</div><div class="acts"></div>`;
      const acts=$('.acts',el),btn=(label,fn,cls='')=>{const b=document.createElement('button');b.className='btn small '+cls;b.innerHTML=label;b.disabled=locked;b.onclick=fn;acts.appendChild(b)};
      if(isMel&&!counter){if(!tr)btn('+ Add melody',()=>Picker.open(r.id),'primary');else{btn('Edit',()=>Ed.open(r.id),empty?'primary':'');btn('Instrument',()=>Picker.open(r.id,true))}}
      else{if(r.kind!=='glitch')btn('✦ Fill',async()=>{const t=Project.track(r.id);if(t&&!t.auto&&!await ask(`Replace your ${r.label} part with a new one?`))return;if(t)t.auto=true;Conjure.run([r.id],0)});
        if(tr)btn('Edit',()=>Ed.open(r.id));btn(tr?'Instrument':'Choose',()=>Picker.open(r.id,!!tr))}
      const x=$('.lane-x',el);if(x)x.onclick=async e=>{e.stopPropagation();if(!await ask('Remove the '+r.label+' lane and everything in it?'))return;Engine.stop();Project.removeLane(r.id);this.all()};
      $('.scr',el).onclick=()=>{if(locked||Arr.eat())return;if(!tr)Picker.open(r.id);else{Arr.pickFor(null);Ed.open(r.id)}};el.title=r.blurb;Arr.screen(el,r.id,locked);wrap.appendChild(el);
      requestAnimationFrame(()=>{const c=$('canvas',el);if(tr&&!empty)drawMini(c,tr,true)})});
    const add=document.createElement('div');add.className='panel screen addlane';add.innerHTML='<span class="plate">+ Lane</span><button class="lcd scr addbtn" title="Add a lane: melody, harmony, bass, choir, texture and more">+<small>ADD LANE</small></button><div class="mod"><span>Add as many as you like</span></div>';$('.addbtn',add).onclick=()=>this.addLaneMenu();wrap.appendChild(add)},
  addLaneMenu(){let ov=$('#laneOv');if(!ov){ov=document.createElement('div');ov.className='overlay';ov.id='laneOv';ov.style.zIndex='2147483000';$('#askOv').parentNode.appendChild(ov);ov.addEventListener('pointerdown',e=>{if(e.target===ov)ov.classList.remove('open')})}
    const hasG=Project.lanes().some(k=>laneType(k)==='glitch'),items=[];ROLES.forEach(r=>{if(r.id==='melody'){items.push(['melody','counter','Melody · counter-melody','A second melody that answers yours, written for you.']);items.push(['melody','blank','Melody · blank','An empty melody lane for you to write yourself.'])}else if(!(r.id==='glitch'&&hasG))items.push([r.id,'',r.label,r.blurb])});
    ov.innerHTML='<div class="panel sv-panel"><span class="plate">Add a lane</span><h2 class="sv-h">What do you want to add?</h2><p class="sub sv-sub">'+(Project.hasMelody()?'New lanes fill themselves to fit your song.':'Lanes fill themselves once you have a melody.')+' Add as many of each as you like.</p><div class="sv-list">'+items.map((it,i)=>'<div class="sv-row"><div class="sv-nm">'+escH(it[2])+'<small>'+escH(it[3])+'</small></div><button class="btn small primary" data-i="'+i+'">Add</button></div>').join('')+'</div><div class="sv-foot"><button class="btn" id="lnX">Cancel</button></div></div>';
    ov.classList.add('open');$('#lnX',ov).onclick=()=>ov.classList.remove('open');ov.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const it=items[+b.dataset.i];ov.classList.remove('open');this.addLane(it[0],it[1])})},
  async addLane(type,mode){const p=Project.p,r0=ROLES.find(r=>r.id===type);if(!r0)return;const L=Project.lanes();if(type==='glitch'&&L.some(k=>laneType(k)==='glitch')){toast('There is already a Glitch lane');return}
    if(Project.cpu()+modCost(r0.def)>Engine.CPU_BUDGET){toast('CPU budget full — remove a lane first',4000);return}
    let key=type,n=2;while(L.includes(key))key=type+(n++);L.push(key);const r=roleOf(key),hm=Project.hasMelody();
    const mk=async()=>{await Modules.load(r.def);const tr=await Project.makeTrack(key,r.def,type==='texture'&&r.def==='limbo'?freshTexture():r.preset);return tr};
    if(type==='melody'){const tr=await mk();tr.mode=mode;tr.auto=mode==='counter';Project.setTrack(tr);if(mode==='counter'&&hm){await Conjure.run([key],0);toast(r.label+': a counter-melody that answers yours',3500)}else{Project.save();this.all();toast(mode==='counter'?r.label+' will fill with a counter-melody once you write the main melody':r.label+' added. Click Edit to write it',4000)}return}
    if(type==='glitch'||!hm){const tr=await mk();Project.setTrack(tr);Project.save();this.all();toast(type==='glitch'?'Glitch lane added. Click it to place glitches':r.label+' added. Write a melody, then press ✦ Fill lanes',4000);return}
    await Conjure.run([key],0);toast(r.label+' added and filled to fit your song',3000)},
  timeline(){const tl=$('#tl'),p=Project.p;tl.innerHTML='';
    tl.insertAdjacentHTML('beforeend',`<div class="th mini"${HASSEC(p)?' style="flex-direction:column;line-height:1.35"':''}>${HASSEC(p)?'Bars<br>Sections':'Bars'}</div><div class="lane ruler${HASSEC(p)?' secs':''}" id="ruler"><canvas></canvas></div>`);
    tl.insertAdjacentHTML('beforeend',`<div class="th mini">Chords${p.stale?' · <span style="color:var(--amber)">stale</span>':''}</div><div class="lane chords" id="chordLane"><canvas></canvas></div>`);
    Project.lanesR().forEach(r=>{const tr=Project.track(r.id),man=tr&&Modules.manifest(tr.player||tr.moduleId);const th=document.createElement('div');th.className='th'+(tr&&!audible(tr,Project.p.tracks)?' dim':'');
      th.innerHTML=`<div class="nm"><span class="led ${tr&&!tr.mute?'on':''}"></span>${r.label}<small>${man?man.name:'—'}</small></div>`+(tr&&r.kind==='glitch'?'<div class="ctl"><div class="ms"><button class="btn mbtn '+(tr.mute?'on':'')+'" data-a="mute" title="Mute the glitches">M</button></div><span class="hint" style="font-size:10.5px;letter-spacing:.02em;text-transform:none">Breaks into the whole mix. Open it to place tape stops, stutters and more.</span></div>':tr?`<div class="ctl">
        <div class="ms"><button class="btn mbtn ${tr.mute?'on':''}" data-a="mute" title="Mute">M</button><button class="btn mbtn solo ${tr.solo?'on':''}" data-a="solo" title="Solo">S</button></div>
        <div class="sl"><label title="Volume">VOL<input type="range" min="0" max="1.2" step=".01" value="${tr.vol}" data-a="vol"></label><label title="Reverb amount">REV<input type="range" min="0" max="1" step=".01" value="${tr.rev}" data-a="rev"></label>
        <label class="panl" title="Pan: left ↔ right. Double-click to centre.">PAN<input type="range" min="-1" max="1" step=".01" value="${tr.pan||0}" data-a="pan"></label></div></div>`:`<div class="ctl">empty</div>`);
      $$('[data-a]',th).forEach(x=>{const a=x.dataset.a;if(a==='mute'||a==='solo')x.onclick=()=>{tr[a]=!tr[a];Project.save();Project.p.tracks.forEach(t=>{const c=Engine.chains.get(t.id);if(c)c.set(t)});this.timeline()};else x.oninput=()=>{tr[a]=+x.value;Project.save();const c=Engine.chains.get(tr.id);if(c)c.set(tr)}});{const pz=th.querySelector('[data-a=pan]');if(pz)pz.ondblclick=()=>{pz.value=0;pz.oninput()}}
      const lane=document.createElement('div');lane.className='lane';lane.dataset.role=r.id;lane.innerHTML='<canvas></canvas>';
      lane.onclick=ev=>{if(Arr.eat())return;if(laneType(r.id)!=='melody'&&!Project.hasMelody()){toast('Add a melody first');return}if(!tr)Picker.open(r.id);else Ed.open(r.id,{bar:Arr.pickFor(Arr.barAt(lane,ev.clientX))})};
      tl.appendChild(th);tl.appendChild(lane)});
    $('#ruler').onclick=e=>{if(Arr.eat())return;const rc=e.currentTarget.getBoundingClientRect();const bar=Math.floor((e.clientX-rc.left)/rc.width*p.bars);Engine.startStep=clamp(bar,0,p.bars-1)*SPB();this.pos();if(Engine.playing&&!E.previewing)this.togglePlay().then(()=>this.togglePlay())};
    Arr.bind(tl);requestAnimationFrame(()=>this.lanes())},
  lanes(){const p=Project.p;const fit=c=>{const r=c.parentElement.getBoundingClientRect(),dpr=window.devicePixelRatio||1;c.width=r.width*dpr;c.height=r.height*dpr;const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);return[g,r.width,r.height]};
    const rc=$('#ruler canvas');if(!rc)return;const hasSec=HASSEC(p);rc.parentElement.classList.toggle('secs',hasSec);let[g,W,H]=fit(rc);g.clearRect(0,0,W,H);/* Long songs (up to 128 bars): label every 2nd, 4th or 8th bar when the bars get narrow. */const bw=W/p.bars,ev=[1,2,4,8,16].find(k=>bw*k>=(p.bars>=100?28:22))||16;for(let b=0;b<p.bars;b++){const x=b/p.bars*W,lab=b%ev===0;g.fillStyle=lab?'rgba(80,194,255,.35)':'rgba(80,194,255,.16)';g.fillRect(x,lab?0:H*.55,1,H);if(lab){g.fillStyle='#3cbbff';g.font='12px "CDN Text", "Arial Narrow", sans-serif';g.fillText(b+1,x+(bw<14?2:5),16)}}
    if(hasSec){/* 1.8.5: section names and tempo changes under the bar numbers */const y0=21,hh=H-y0,mid=y0+hh/2+4;g.fillStyle='rgba(4,6,8,.82)';g.fillRect(0,y0,W,hh);g.fillStyle='rgba(0,100,183,.55)';g.fillRect(0,y0,W,1);
      const ss=(Array.isArray(p.sections)?p.sections:[]).filter(s=>s&&s.bar>=0&&s.bar<p.bars).sort((a,b)=>a.bar-b.bar),tm=(Array.isArray(p.tempo)?p.tempo:[]).filter(x=>x&&x.bar>=0&&x.bar<p.bars&&+x.bpm>=40&&+x.bpm<=200),tAt=b=>{const x=tm.find(t=>(t.bar|0)===b);return x?+x.bpm:(b===0&&tm.length?+p.bpm:0)},X=b=>b/p.bars*W;
      ss.forEach((s,i)=>{const x=X(s.bar),x2=i+1<ss.length?X(ss[i+1].bar):W;g.fillStyle='#0064b7';g.fillRect(x,y0,2,hh);g.save();g.beginPath();g.rect(x+3,y0,Math.max(0,x2-x-6),hh);g.clip();g.font='700 12px "CDN Text", "Arial Narrow", sans-serif';g.fillStyle='#c8cdd4';const nm=String(s.name||'').toUpperCase();g.fillText(nm,x+6,mid);const bt=tAt(s.bar|0);if(bt){const w=g.measureText(nm).width;g.font='12px "CDN Text", "Arial Narrow", sans-serif';g.fillStyle='#3cbbff';g.fillText('♩'+bt,x+(nm?12+w:6),mid)}g.restore()});
      tm.forEach(t=>{const b=t.bar|0;if(ss.some(s=>(s.bar|0)===b))return;const x=X(b);g.fillStyle='#3cbbff';g.fillRect(x,y0,1,hh);g.font='12px "CDN Text", "Arial Narrow", sans-serif';g.fillText('♩'+(+t.bpm),x+4,mid)})}
    const cc=$('#chordLane canvas');[g,W,H]=fit(cc);g.clearRect(0,0,W,H);let cEnd=-1;p.chords.forEach((c,b)=>{const x=b/p.bars*W,nm=Theory.chordName(p,c.o);g.font='bold 12px "CDN Text", "Arial Narrow", sans-serif';const nw=g.measureText(nm).width;if(x+3>cEnd){g.fillStyle=c.chrom?'#ffc23a':'#c0c6ce';g.fillText(nm,x+(bw<14?2:5),15);cEnd=x+(bw<14?2:5)+nw+4;g.font='11px "CDN Text", "Arial Narrow", sans-serif';if(bw>=nw+14+g.measureText(c.roman).width+8){g.fillStyle='#67788f';g.fillText(c.roman,x+5+nw+14,15);cEnd=x+bw}}g.fillStyle='rgba(80,194,255,.25)';g.fillRect(x,0,1,H)});
    $$('#tl .lane[data-role]').forEach(l=>{const tr=Project.track(l.dataset.role);const c=$('canvas',l);const[g,W,H]=fit(c);g.clearRect(0,0,W,H);for(let b=0;b<p.bars;b++){g.fillStyle=b%2?'rgba(160,222,255,.025)':'rgba(0,0,0,0)';g.fillRect(b/p.bars*W,0,W/p.bars,H);g.fillStyle='rgba(80,194,255,.18)';g.fillRect(b/p.bars*W,0,1,H)}
      if(tr)drawMini(c,tr,false,[W,H])})},
  coach(){const p=Project.p,m=MODES[p.mode],box=$('#coach');const hm=Project.hasMelody(),arranged=p.tracks.some(t=>t.role!=='melody');
    const next=!hm?'Click <b>+ Add melody</b>, pick an instrument and draw a few notes in the piano roll. Not sure where to start? Use <b>✦ Suggest a melody</b> inside the editor.':
      !arranged?'Add lanes with <b>+ Lane</b>: harmony, bass, pulse, choir, texture and more, as many of each as you like. Each one fills itself from your melody, and <b>✦ Fill lanes</b> rewrites them all. Every choice is explained below.':
      p.stale?`You changed the mode to ${m.name}. Press <b>↻ Remix</b> or <b>✦ Fill lanes</b> to rebuild the chords in the new mode.`:
      'Open any screen to edit its part or swap its instrument. Parts you edit are marked <b>yours</b> and Remix leaves them alone.';
    const ml=Conjure.analyzeMelody(p);
    box.innerHTML=`<span class="plate">The Coach</span>
      <section><h3>Next step</h3><p>${next}</p></section>
      <section><h3>${NOTE[p.key]} ${m.name}</h3><div class="scale">${(m.all?m.all.map(s=>(s+p.key)%12):Theory.pcs(p)).map((pc,i)=>`<span class="${i===0?'t':''}">${NOTE[pc]}<small style="color:var(--dim)"> ${Theory.degreeName(p,pc+60+(pc<p.key?12:0))||''}</small></span>`).join('')}</div><p>${m.mood}</p><p><b>Try:</b> ${m.tip}</p></section>
      ${ml.length?`<section><h3>Your melody</h3><ul>${ml.map(x=>`<li>${x}</li>`).join('')}</ul></section>`:''}
      ${p.lessons&&p.lessons.length?`<section><h3>What was conjured</h3><ul>${p.lessons.map(x=>`<li>${x}</li>`).join('')}</ul></section>`:''}`}
};
/* Arrangement: select bars and drag them (duplicate or move); drag a screen onto another to copy a whole part */
function choose(title,msg,opts){return new Promise(res=>{const ov=$('#askOv'),row=$('#askYes').parentElement,pl=ov.querySelector('.plate'),keep=[...row.children],pt=pl.textContent;row.innerHTML='';pl.textContent=title;$('#askMsg').textContent=msg;
  const done=v=>{ov.classList.remove('open');row.innerHTML='';keep.forEach(k=>row.appendChild(k));pl.textContent=pt;res(v)};
  opts.forEach(o=>{const b=document.createElement('button');b.className='btn'+(o.primary?' primary':'');b.textContent=o.label;b.onclick=()=>done(o.v);row.appendChild(b)});ov.classList.add('open')})}
const Arr={sel:null,drop:null,_eat:false,
  eat(){if(this._eat){this._eat=false;return true}this.last=this.sel;if(this.sel){this.sel=null;this.paint()}return false},
  /* Bars the editor was opened for: the bar selection if the click was inside it (or no bar was clicked), else the clicked bar. Used by Suggest a melody. */
  pickFor(bar){const L=this.last;this.last=null;this.pick=L&&(bar==null||(bar>=L.b0&&bar<=L.b1))?{b0:L.b0,b1:L.b1}:bar==null?null:{b0:bar,b1:bar};return bar},
  ate(){this._eat=true;setTimeout(()=>{this._eat=false},60)},
  barAt(el,x){const r=el.getBoundingClientRect();return clamp(Math.floor((x-r.left)/r.width*Project.p.bars),0,Project.p.bars-1)},
  laneAt(x,y){const tl=$('#tl');const el=tl.getRootNode().elementFromPoint(x,y);const l=el&&el.closest&&el.closest('.lane');return l&&tl.contains(l)?l:null},
  bind(tl){if(this.sel&&this.sel.b1>=Project.p.bars)this.sel=null;[$('#ruler'),...$$('#tl .lane[data-role]')].forEach(l=>{if(l)l.addEventListener('pointerdown',e=>this.down(e,l))});this.paint()},
  down(e,l){if(e.button!==0)return;const p=Project.p,role=l.id==='ruler'?'*':l.dataset.role,b=this.barAt(l,e.clientX),x0=e.clientX,y0=e.clientY,S=this.sel;
    const inSel=!!(S&&b>=S.b0&&b<=S.b1&&(S.role==='*'||S.role===role));let mode=null;
    const mv=ev=>{if(!mode){if(Math.abs(ev.clientX-x0)<6&&Math.abs(ev.clientY-y0)<6)return;if(!inSel&&role!=='*'&&!Project.track(role))return;mode=inSel?'drag':'select';try{l.setPointerCapture(ev.pointerId)}catch(x){}}
      if(mode==='select'){const b2=this.barAt(l,ev.clientX);this.sel={role,b0:Math.min(b,b2),b1:Math.max(b,b2)};this.drop=null}
      else{const n=S.b1-S.b0+1,tb=clamp(this.barAt(l,ev.clientX)-(b-S.b0),0,p.bars-n);let tr='*';if(S.role!=='*'){const tl=this.laneAt(ev.clientX,ev.clientY);tr=tl&&tl.dataset.role||null}this.drop=tr?{role:tr,b0:tb}:null}
      this.paint()};
    const up=async()=>{l.removeEventListener('pointermove',mv);l.removeEventListener('pointerup',up);l.removeEventListener('pointercancel',up);if(!mode)return;this.ate();
      const D=this.drop;if(mode==='drag'&&D)await this.bars(S,D);this.drop=null;this.paint()};
    l.addEventListener('pointermove',mv);l.addEventListener('pointerup',up);l.addEventListener('pointercancel',up)},
  paint(){const p=Project.p;$$('#tl .arr-hl').forEach(x=>x.remove());const S=this.sel,D=this.drop;if(!S)return;const n=S.b1-S.b0+1;
    const add=(l,b0,cls)=>{const d=document.createElement('div');d.className='arr-hl '+cls;d.style.left=(b0/p.bars*100)+'%';d.style.width=(n/p.bars*100)+'%';l.appendChild(d)};
    [$('#ruler'),...$$('#tl .lane[data-role]')].forEach(l=>{if(!l)return;const role=l.id==='ruler'?'*':l.dataset.role;if(S.role==='*'||S.role===role)add(l,S.b0,'sel');if(D&&(D.role==='*'||D.role===role))add(l,D.b0,'drop')})},
  fold(notes,r){if(r&&r.range)notes.forEach(n=>{while(n.m<r.range[0])n.m+=12;while(n.m>r.range[1])n.m-=12})},
  async target(id){let t=Project.track(id);if(!t){const r=roleOf(id);t=await Project.makeTrack(id,r.def,r.preset);Project.setTrack(t)}return t},
  async bars(S,D){const p=Project.p,n=S.b1-S.b0+1;if(D.role===S.role&&D.b0===S.b0)return;
    if(S.role!=='*'&&roleOf(S.role).kind!==roleOf(D.role).kind){toast(roleOf(S.role).label+' bars can’t go into '+roleOf(D.role).label+' — they hold different kinds of sounds');return}
    const rng=(b,k)=>k>1?'bars '+(b+1)+'–'+(b+k):'bar '+(b+1);const who=S.role==='*'?'All parts':roleOf(S.role).label;
    const msg=who+', '+rng(S.b0,n)+' → '+(S.role==='*'?'':roleOf(D.role).label+', ')+rng(D.b0,n)+'. Duplicate copies them and leaves the originals; Move takes them out of where they were. Anything already in the destination is replaced.';
    const c=await choose('Duplicate or move',msg,[{label:'Cancel',v:null},{label:'Move',v:'move'},{label:'Duplicate',v:'dup',primary:true}]);if(!c)return;
    const SB=SPB(),lo=S.b0*SB,hi=lo+n*SB,dlo=D.b0*SB,dhi=dlo+n*SB,off=dlo-lo,inR=(x,a,b)=>x.s>=a&&x.s<b;
    const ids=S.role==='*'?Project.lanes().filter(id=>Project.track(id)):[S.role];
    for(const id of ids){const src=Project.track(id),tid=S.role==='*'?id:D.role,key=['sfx','glitch'].includes(roleOf(id).kind)?'events':'notes';
      const copies=(src[key]||[]).filter(x=>inR(x,lo,hi)).map(x=>Object.assign(clone(x),{s:x.s+off}));
      if(key==='notes'){copies.forEach(x=>{x.l=Math.min(x.l,p.bars*SPB()-x.s)});if(tid!==id)this.fold(copies,roleOf(tid))}
      if(c==='move'){src[key]=(src[key]||[]).filter(x=>!inR(x,lo,hi));src.auto=false}
      const dst=await this.target(tid);dst[key]=(dst[key]||[]).filter(x=>!inR(x,dlo,dhi)).concat(copies).sort((a,b)=>a.s-b.s);dst.auto=false}
    if(S.role==='*'&&p.chords&&p.chords.length){const ch=p.chords.slice(S.b0,S.b1+1).map(clone);ch.forEach((x,i)=>{if(D.b0+i<p.bars)p.chords[D.b0+i]=x})}
    this.sel={role:D.role,b0:D.b0,b1:D.b0+n-1};Project.save();UI.all();toast(c==='move'?'Moved':'Duplicated')},
  screen(el,role,locked){el.dataset.role=role;if(locked)return;const scr=el.querySelector('.scr');
    scr.addEventListener('pointerdown',e=>{if(e.button!==0)return;const src=Project.track(role);if(!src)return;const x0=e.clientX,y0=e.clientY;let on=false,over=null;
      const clr=()=>$$('.screen.drop-target').forEach(x=>x.classList.remove('drop-target'));
      const mv=ev=>{if(!on){if(Math.hypot(ev.clientX-x0,ev.clientY-y0)<8)return;on=true;try{scr.setPointerCapture(ev.pointerId)}catch(x){}el.classList.add('dragging')}
        const t=el.getRootNode().elementFromPoint(ev.clientX,ev.clientY),sc=t&&t.closest&&t.closest('.screen');clr();over=null;if(sc&&sc!==el&&!sc.classList.contains('locked')){sc.classList.add('drop-target');over=sc.dataset.role}};
      const up=async()=>{scr.removeEventListener('pointermove',mv);scr.removeEventListener('pointerup',up);scr.removeEventListener('pointercancel',up);el.classList.remove('dragging');clr();if(!on)return;this.ate();if(over)await this.part(role,over)};
      scr.addEventListener('pointermove',mv);scr.addEventListener('pointerup',up);scr.addEventListener('pointercancel',up)})},
  async part(a,b){const A=roleOf(a),B=roleOf(b),src=Project.track(a);
    if(A.kind!==B.kind){toast(A.label+' can’t go into '+B.label+' — they hold different kinds of sounds');return}
    const key=['sfx','glitch'].includes(A.kind)?'events':'notes';if(!src||!(src[key]||[]).length){toast(A.label+' is empty — nothing to copy');return}
    const d0=Project.track(b),had=d0&&(d0[key]||[]).length;
    const msg='Copy the whole '+A.label+' part into '+B.label+'. Duplicate keeps '+A.label+' as it is'+(a==='melody'?'.':'; Move empties it.')+(had?' '+B.label+'’s current notes are replaced.':'')+' '+B.label+' keeps its own instrument.'+(a==='melody'?' The melody can only be duplicated — everything else is built from it.':'');
    const opts=[{label:'Cancel',v:null}];if(a!=='melody')opts.push({label:'Move',v:'move'});opts.push({label:'Duplicate',v:'dup',primary:true});
    const c=await choose('Duplicate or move',msg,opts);if(!c)return;
    const copies=clone(src[key]);if(key==='notes')this.fold(copies,B);const dst=await this.target(b);dst[key]=copies;dst.auto=false;
    if(c==='move'){src[key]=[];src.auto=false}Project.save();UI.all();toast((c==='move'?'Moved ':'Duplicated ')+A.label+' into '+B.label)}
};
/* ---------------------------- Effects rack ---------------------------- */
const FXR={_c:new Map(),_ir:new Map(),
  types:{
    filter:{name:'Crypt Filter',desc:'Cuts the highs or lows. Push Reso just short of screaming; a very slow Sweep makes drones and pads change without anyone noticing.',params:[{id:'mode',label:'Type',choices:[['lowpass','Low-pass'],['highpass','High-pass'],['bandpass','Band-pass']],def:'lowpass'},{id:'cut',label:'Cutoff',min:40,max:18000,def:1800,curve:'log',unit:'Hz'},{id:'q',label:'Reso',min:0,max:24,def:4},{id:'rate',label:'Sweep rate',min:.01,max:8,def:.06,curve:'log',unit:'Hz'},{id:'depth',label:'Sweep',min:0,max:1,def:.35}]},
    lofi:{name:'Claustrophobia',desc:'Strips away the clean highs and lows so the sound feels trapped in a small box: old radios, walls, the inside of a coffin.',params:[{id:'center',label:'Center',min:200,max:5000,def:1200,curve:'log',unit:'Hz'},{id:'width',label:'Width',min:.5,max:6,def:2,unit:'oct'},{id:'q',label:'Reso',min:.5,max:12,def:3}]},
    wraith:{name:'Wraith Chorus',desc:'Two detuned copies drifting in opposite directions. Slow and shallow for uneasy tension; deeper for seasick dread.',params:[{id:'depth',label:'Detune',min:0,max:1,def:.45},{id:'rate',label:'Rate',min:.02,max:3,def:.09,curve:'log',unit:'Hz'},{id:'spread',label:'Width',min:0,max:1,def:.8},{id:'mix',label:'Mix',min:0,max:1,def:.55}]},
    dissonance:{name:'Dissonance',desc:'Adds a shadow copy at a clashing interval. The minor 2nd grinds, the tritone is the devil\'s interval. Keep the mix low so it haunts rather than shouts.',params:[{id:'iv',label:'Interval',choices:[['1','Minor 2nd up'],['-1','Minor 2nd down'],['6','Tritone up'],['-6','Tritone down'],['11','Major 7th up'],['13','Minor 9th up'],['-13','Minor 9th down']],def:'6'},{id:'drift',label:'Drift',min:0,max:1,def:.25},{id:'tone',label:'Tone',min:400,max:14000,def:5000,curve:'log',unit:'Hz'},{id:'mix',label:'Mix',min:0,max:1,def:.3}]},
    breath:{name:'Grave Breath',desc:'Breath woven into the sound itself: every note gets air on its own pitch, like a flute or a whisper. Pink and White add plain noise instead.',params:[{id:'color',label:'Noise',choices:[['breath','Breath'],['pink','Pink'],['white','White']],def:'breath'},{id:'amt',label:'Amount',min:0,max:1,def:.3},{id:'tone',label:'Tone',min:300,max:14000,def:3500,curve:'log',unit:'Hz'}]},
    drive:{name:'Hellfire Drive',desc:'Distortion. Put it before a filter to roughen the source, after it for a torn, broken edge. Tape is warm, Hard clip is brutal, Fuzz is rotten.',params:[{id:'mode',label:'Type',choices:[['dist','Distortion'],['tape','Tape'],['hard','Hard clip'],['fuzz','Fuzz']],def:'dist'},{id:'drive',label:'Drive',min:0,max:1,def:.4},{id:'tone',label:'Tone',min:400,max:14000,def:4000,curve:'log',unit:'Hz'},{id:'mix',label:'Mix',min:0,max:1,def:1}]},
    crush:{name:'Bone Crusher',desc:'Bit crusher. Fewer bits = rougher, broken-radio sound.',params:[{id:'bits',label:'Bits',min:2,max:12,def:5,step:1},{id:'mix',label:'Mix',min:0,max:1,def:.8}]},
    ring:{name:'Ring of Teeth',desc:'Ring modulator: metallic, inhuman overtones. Turn up Wander and the tone slides slowly like a voice that is not quite human.',params:[{id:'freq',label:'Freq',min:20,max:2000,def:180,curve:'log',unit:'Hz'},{id:'wander',label:'Wander',min:0,max:1,def:0},{id:'wrate',label:'Wander rate',min:.02,max:2,def:.1,curve:'log',unit:'Hz'},{id:'mix',label:'Mix',min:0,max:1,def:.5}]},
    trem:{name:'Shiver',desc:'Tremolo: the volume pulses up and down.',params:[{id:'shape',label:'Shape',choices:[['sine','Smooth'],['triangle','Triangle'],['square','Chop']],def:'sine'},{id:'rate',label:'Rate',min:.2,max:20,def:5,curve:'log',unit:'Hz'},{id:'depth',label:'Depth',min:0,max:1,def:.7}]},
    warble:{name:'Haunted Tape',desc:'Wobbly pitch, like an old warped tape.',params:[{id:'rate',label:'Rate',min:.1,max:8,def:.7,curve:'log',unit:'Hz'},{id:'depth',label:'Depth',min:0,max:1,def:.4},{id:'mix',label:'Mix',min:0,max:1,def:.8}]},
    delay:{name:'Echo Chamber',desc:'Echoes that repeat and fade into the dark. Ping-pong throws them from side to side.',params:[{id:'stereo',label:'Mode',choices:[['mono','Mono'],['pp','Ping-pong']],def:'pp'},{id:'time',label:'Time',min:.03,max:1.5,def:.38,curve:'log',unit:'s'},{id:'fb',label:'Feedback',min:0,max:.92,def:.45},{id:'tone',label:'Tone',min:300,max:12000,def:2600,curve:'log',unit:'Hz'},{id:'mix',label:'Mix',min:0,max:1,def:.35}]},
    reverb:{name:'Catacomb Reverb',desc:'A big stone space around the sound. Long and dark washes everything into the distance; Reverse sucks the sound in.',params:[{id:'size',label:'Size',min:.6,max:20,def:6,curve:'log',unit:'s'},{id:'tone',label:'Tone',min:600,max:16000,def:4000,curve:'log',unit:'Hz'},{id:'rev',label:'Reverse',choices:[['off','Off'],['on','On']],def:'off'},{id:'mix',label:'Mix',min:0,max:1,def:.4}]}},
  recipes:[
    ['Uneasy drone','Detuned, slowly drifting filter, long dark reverb',[['wraith',{depth:.5,rate:.07,mix:.55}],['filter',{mode:'lowpass',cut:1400,q:9,rate:.03,depth:.55}],['reverb',{size:10,tone:2500,mix:.45}]]],
    ['Wrong harmony','A tritone shadow under a stone room',[['dissonance',{iv:'6',drift:.3,mix:.3}],['reverb',{size:5,tone:3500,mix:.35}]]],
    ['Breathing ghost','Air in the tone, boxed in, sucked backwards',[['breath',{color:'breath',amt:.45,tone:3000}],['lofi',{center:1100,width:2.2,q:3}],['reverb',{size:6,rev:'on',tone:5000,mix:.45}]]],
    ['Rusted metal','Ring mod slides, tape grit, ping-pong echoes',[['ring',{freq:230,wander:.4,wrate:.08,mix:.35}],['drive',{mode:'tape',drive:.5,tone:5000,mix:.9}],['delay',{stereo:'pp',time:.42,fb:.55,tone:2400,mix:.3}]]],
    ['Dead radio','Boxed-in, crushed and clipped',[['lofi',{center:1500,width:1.2,q:6}],['crush',{bits:6,mix:.5}],['drive',{mode:'hard',drive:.6,mix:.7}]]],
    ['Seasick choir','Wide wraith chorus, slow sweep, huge hall',[['wraith',{depth:.75,rate:.05,spread:1,mix:.6}],['filter',{mode:'bandpass',cut:1600,q:2,rate:.02,depth:.5}],['reverb',{size:14,tone:3000,mix:.5}]]]],
  defaults(type){const o={};this.types[type].params.forEach(p=>o[p.id]=p.def);return o},
  noise(ctx,color){const k=ctx.sampleRate+'|'+color;this._nz=this._nz||new Map();let b=this._nz.get(k);if(!b){const sr=ctx.sampleRate,n=sr*2;b=ctx.createBuffer(1,n,sr);const d=b.getChannelData(0);let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;if(color==='pink'){b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926}else d[i]=w*.5}this._nz.set(k,b)}return b},
  curve(mode,a){const k='c|'+mode+'|'+Math.round(a*50);this._cv=this._cv||new Map();let c=this._cv.get(k);if(c)return c;if(mode==='dist'){c=DSP.drive(a)}else{const n=2048;c=new Float32Array(n);const g=1+a*30;for(let i=0;i<n;i++){const x=i/(n-1)*2-1,y=x*g;c[i]=mode==='hard'?Math.max(-1,Math.min(1,y))*.9:mode==='tape'?Math.tanh(y*.6+.15*y*y*Math.sign(-y)*.2)/Math.tanh(g*.6):Math.sign(y)*(1-Math.exp(-Math.abs(y)*1.5))*(x>0?1:.75)}}this._cv.set(k,c);return c},
  crushCurve(bits){bits=Math.round(bits);let c=this._c.get(bits);if(!c){const st=Math.pow(2,bits-1);c=new Float32Array(4096);for(let i=0;i<4096;i++){const x=i/2047.5-1;c[i]=Math.round(x*st)/st}this._c.set(bits,c)}return c},
  ir(sr,size,rev){size=Math.round(size*4)/4;const k=sr+'|'+size+'|'+rev;let b=this._ir.get(k);if(!b){const len=Math.floor(sr*size);b=new AudioBuffer({length:len,sampleRate:sr,numberOfChannels:2});
    for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<len;i++){const n=i/len,t=i/sr;d[i]=(Math.random()*2-1)*Math.pow(1-n,2)*Math.exp(-t*3/size)*(t<.01?t/.01:1)}if(rev==='on')d.reverse()}this._ir.set(k,b)}return b},
  make(ctx,type,p0){const T=this.types[type],p=Object.assign(this.defaults(type),p0||{});const input=ctx.createGain(),output=ctx.createGain(),stop=[];const now=()=>ctx.currentTime;
    const wetdry=()=>{const dry=ctx.createGain(),wet=ctx.createGain();input.connect(dry).connect(output);wet.connect(output);return{dry,wet}};
    const mixTo=(w,m)=>{w.dry.gain.setTargetAtTime(Math.cos(m*Math.PI/2),now(),.02);w.wet.gain.setTargetAtTime(Math.sin(m*Math.PI/2),now(),.02)};
    const lfo=(type0,f)=>{const o=ctx.createOscillator();o.type=type0||'sine';o.frequency.value=f;o.start();stop.push(o);return o};
    let set;
    if(type==='filter'){const f=ctx.createBiquadFilter(),o=lfo('sine',p.rate),g=ctx.createGain();o.connect(g).connect(f.detune);input.connect(f).connect(output);
      set=q=>{f.type=q.mode;f.frequency.setTargetAtTime(q.cut,now(),.02);f.Q.setTargetAtTime(q.q,now(),.02);o.frequency.setTargetAtTime(q.rate,now(),.02);g.gain.setTargetAtTime(q.depth*2400,now(),.02)}}
    else if(type==='drive'){const w=wetdry(),ws=ctx.createWaveShaper(),tn=ctx.createBiquadFilter(),mk=ctx.createGain();ws.oversample='2x';tn.type='lowpass';input.connect(ws).connect(tn).connect(mk).connect(w.wet);let lastD=-1,lastM='';
      set=q=>{if(Math.abs(q.drive-lastD)>.02||q.mode!==lastM){ws.curve=this.curve(q.mode||'dist',q.drive);lastD=q.drive;lastM=q.mode}tn.frequency.setTargetAtTime(q.tone,now(),.02);mk.gain.setTargetAtTime(1/(1+q.drive*1.5),now(),.02);mixTo(w,q.mix)}}
    else if(type==='crush'){const w=wetdry(),ws=ctx.createWaveShaper();input.connect(ws).connect(w.wet);let lb=-1;set=q=>{const b=Math.round(q.bits);if(b!==lb){ws.curve=this.crushCurve(b);lb=b}mixTo(w,q.mix)}}
    else if(type==='delay'){const w=wetdry(),d=ctx.createDelay(2),d2=ctx.createDelay(2),fb=ctx.createGain(),fb2=ctx.createGain(),lp=ctx.createBiquadFilter(),lp2=ctx.createBiquadFilter(),pl=ctx.createStereoPanner(),pr=ctx.createStereoPanner();lp.type=lp2.type='lowpass';
      input.connect(d).connect(lp);lp.connect(fb).connect(d2);d2.connect(lp2);lp2.connect(fb2).connect(d);lp.connect(pl).connect(w.wet);lp2.connect(pr).connect(w.wet);
      set=q=>{const pp=q.stereo!=='mono';d.delayTime.setTargetAtTime(q.time,now(),.05);d2.delayTime.setTargetAtTime(q.time,now(),.05);fb.gain.setTargetAtTime(q.fb,now(),.02);fb2.gain.setTargetAtTime(q.fb,now(),.02);lp.frequency.setTargetAtTime(q.tone,now(),.02);lp2.frequency.setTargetAtTime(q.tone,now(),.02);pl.pan.setTargetAtTime(pp?-.85:0,now(),.02);pr.pan.setTargetAtTime(pp?.85:0,now(),.02);mixTo(w,q.mix)}}
    else if(type==='trem'){const g=ctx.createGain(),o=lfo(p.shape,p.rate),og=ctx.createGain();o.connect(og).connect(g.gain);input.connect(g).connect(output);
      set=q=>{o.type=q.shape;o.frequency.setTargetAtTime(q.rate,now(),.02);g.gain.setTargetAtTime(1-q.depth/2,now(),.02);og.gain.setTargetAtTime(q.depth/2,now(),.02)}}
    else if(type==='warble'){const w=wetdry(),d=ctx.createDelay(.1),o=lfo('sine',p.rate),og=ctx.createGain();d.delayTime.value=.015;o.connect(og).connect(d.delayTime);input.connect(d).connect(w.wet);
      set=q=>{o.frequency.setTargetAtTime(q.rate,now(),.02);og.gain.setTargetAtTime(q.depth*.008,now(),.02);mixTo(w,q.mix)}}
    else if(type==='ring'){const w=wetdry(),g=ctx.createGain(),o=lfo('sine',p.freq),wl=lfo('sine',p.wrate||.1),wg=ctx.createGain();g.gain.value=0;o.connect(g.gain);wl.connect(wg).connect(o.detune);input.connect(g).connect(w.wet);
      set=q=>{o.frequency.setTargetAtTime(q.freq,now(),.02);wl.frequency.setTargetAtTime(q.wrate,now(),.05);wg.gain.setTargetAtTime(q.wander*1200,now(),.05);mixTo(w,q.mix)}}
    else if(type==='reverb'){const w=wetdry(),cv=ctx.createConvolver(),dk=ctx.createBiquadFilter();dk.type='lowpass';dk.Q.value=.5;input.connect(cv).connect(dk).connect(w.wet);let lk='';
      set=q=>{const k=Math.round(q.size*4)/4+q.rev;if(k!==lk){cv.buffer=this.ir(ctx.sampleRate,q.size,q.rev);lk=k}dk.frequency.setTargetAtTime(q.tone,now(),.02);mixTo(w,q.mix)}}
    else if(type==='lofi'){const hp=ctx.createBiquadFilter(),lp=ctx.createBiquadFilter(),hp2=ctx.createBiquadFilter(),lp2=ctx.createBiquadFilter(),mk=ctx.createGain();hp.type=hp2.type='highpass';lp.type=lp2.type='lowpass';input.connect(hp).connect(hp2).connect(lp).connect(lp2).connect(mk).connect(output);
      set=q=>{const lo=Math.max(30,q.center/Math.pow(2,q.width/2)),hi=Math.min(ctx.sampleRate*.45,q.center*Math.pow(2,q.width/2));[hp,hp2].forEach(f=>f.frequency.setTargetAtTime(lo,now(),.02));[lp,lp2].forEach(f=>f.frequency.setTargetAtTime(hi,now(),.02));hp.Q.setTargetAtTime(q.q,now(),.02);lp.Q.setTargetAtTime(q.q,now(),.02);hp2.Q.value=lp2.Q.value=.7;mk.gain.setTargetAtTime(1.3+q.width*-.05,now(),.02)}}
    else if(type==='wraith'){const w=wetdry(),o=lfo('sine',p.rate),d1=ctx.createDelay(.1),d2=ctx.createDelay(.1),g1=ctx.createGain(),g2=ctx.createGain(),p1=ctx.createStereoPanner(),p2=ctx.createStereoPanner(),o2=lfo('sine',p.rate*1.37),h1=ctx.createGain(),h2=ctx.createGain();d1.delayTime.value=.022;d2.delayTime.value=.029;
      o.connect(g1).connect(d1.delayTime);o.connect(g2).connect(d2.delayTime);o2.connect(h1).connect(d1.delayTime);o2.connect(h2).connect(d2.delayTime);input.connect(d1).connect(p1).connect(w.wet);input.connect(d2).connect(p2).connect(w.wet);
      set=q=>{const dep=q.depth*.012;g1.gain.setTargetAtTime(dep,now(),.05);g2.gain.setTargetAtTime(-dep,now(),.05);h1.gain.setTargetAtTime(-dep*.3,now(),.05);h2.gain.setTargetAtTime(dep*.3,now(),.05);o.frequency.setTargetAtTime(q.rate,now(),.05);o2.frequency.setTargetAtTime(q.rate*1.37,now(),.05);p1.pan.setTargetAtTime(-q.spread,now(),.02);p2.pan.setTargetAtTime(q.spread,now(),.02);mixTo(w,q.mix)}}
    else if(type==='dissonance'){const w=wetdry(),W=.06,tn=ctx.createBiquadFilter(),sum=ctx.createGain(),dr=lfo('sine',.13),dg=ctx.createGain();tn.type='lowpass';sum.connect(tn).connect(w.wet);const V=[0,1].map(()=>{const d=ctx.createDelay(.2),o=ctx.createOscillator(),og=ctx.createGain(),sh=ctx.createWaveShaper(),vg=ctx.createGain();o.type='sawtooth';d.delayTime.value=W/2;const c=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1;c[i]=Math.cos(x*Math.PI/2)}sh.curve=c;vg.gain.value=0;o.connect(og).connect(d.delayTime);o.connect(sh).connect(vg.gain);dr.connect(dg).connect(o.detune);input.connect(d).connect(vg).connect(sum);stop.push(o);return{o,og}});let started=false;
      set=q=>{const s=+q.iv||6,r=Math.pow(2,s/12),f=Math.abs(r-1)/W;V.forEach(v=>{v.o.frequency.setValueAtTime(f,now());v.og.gain.setValueAtTime((r>1?-1:1)*W/2*.98,now())});if(!started){started=true;V[0].o.start(now());V[1].o.start(now()+.5/f)}dg.gain.setTargetAtTime(q.drift*35,now(),.05);tn.frequency.setTargetAtTime(q.tone,now(),.02);mixTo(w,q.mix)}}
    else if(type==='breath'){input.connect(output);const src=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),ng=ctx.createGain(),ab=ctx.createWaveShaper(),sm=ctx.createBiquadFilter(),eg=ctx.createGain();let lc='';src.loop=true;bp.type='bandpass';bp.Q.value=.6;
      const ac=new Float32Array(1025);for(let i=0;i<1025;i++)ac[i]=Math.abs(i/512-1);ab.curve=ac;sm.type='lowpass';sm.frequency.value=12;ng.gain.value=0;input.connect(ab).connect(sm).connect(eg).connect(ng.gain);src.connect(bp).connect(ng).connect(output);src.start();stop.push(src);
      const am=ctx.createGain();am.gain.value=0;const bz=ctx.createBufferSource();bz.buffer=this.noise(ctx,'white');bz.loop=true;const z1=ctx.createBiquadFilter(),z2=ctx.createBiquadFilter();z1.type=z2.type='lowpass';z1.frequency.value=z2.frequency.value=170;const zg=ctx.createGain();zg.gain.value=22;bz.connect(z1).connect(z2).connect(zg).connect(am.gain);const so=ctx.createBiquadFilter();so.type='lowpass';so.Q.value=.5;const bg=ctx.createGain();bg.gain.value=0;input.connect(am).connect(so).connect(bg).connect(output);bz.start();stop.push(bz);
      set=q=>{const pit=q.color==='breath'||q.color==='air';if(!pit&&q.color!==lc){src.buffer=this.noise(ctx,q.color);lc=q.color}bp.type='bandpass';bp.frequency.setTargetAtTime(q.tone,now(),.02);so.frequency.setTargetAtTime(q.tone,now(),.02);eg.gain.setTargetAtTime(pit?0:q.amt*6,now(),.05);bg.gain.setTargetAtTime(pit?q.amt*1.6:0,now(),.05)}}
    set(p);
    return{input,output,set:q=>set(Object.assign(this.defaults(type),q||{})),dispose(){stop.forEach(o=>{try{o.stop()}catch(e){}});setTimeout(()=>{try{input.disconnect();output.disconnect()}catch(e){}},60)}}}
};
function fxChain(ctx,from,to){let units=[],key=null;from.connect(to);
  return{apply(list){list=(list||[]).filter(x=>x&&FXR.types[x.type]);const so=list.some(x=>x.solo),act=x=>x.on!==false&&(!so||!!x.solo);const k=JSON.stringify(list.map(x=>[x.type,act(x)]));
    if(k===key){units.forEach(({i,u})=>u.set(list[i].p));return}key=k;
    try{from.disconnect()}catch(e){}units.forEach(({u})=>u.dispose());units=[];let cur=from;
    list.forEach((x,i)=>{if(!act(x))return;const u=FXR.make(ctx,x.type,x.p);cur.connect(u.input);cur=u.output;units.push({i,u})});cur.connect(to)}}}
const Rack={sel:'master',
  list(){if(this.sel==='master')return Project.p.masterFx=Project.p.masterFx||[];const t=Project.track(this.sel);return t.fx=t.fx||[]},
  changed(struct){Project.save();Engine.applyFx(this.sel);if(struct)this.render()},
  render(){const box=$('#rack');if(!box)return;const p=Project.p;if(this.sel!=='master'&&!Project.track(this.sel))this.sel='master';
    const cnt=l=>((l||[]).some(x=>x.solo)?' <small style="color:var(--amber)">S</small>':'')+((l||[]).length?' <small>'+(l||[]).length+'</small>':'');const anySoloTop=me=>me.list().some(x=>x.solo);
    let tabs='<button class="btn small'+(this.sel==='master'?' on':'')+'" data-t="master">Master'+cnt(p.masterFx)+'</button>';
    p.tracks.forEach(t=>{const r=roleOf(t.role);if(!r||r.kind==='glitch')return;tabs+='<button class="btn small'+(this.sel===t.role?' on':'')+'" data-t="'+t.role+'">'+r.label+cnt(t.fx)+'</button>'});
    box.innerHTML='<div class="rack-top"><span class="plate">Effects rack</span><div class="rack-tabs">'+tabs+'</div><span class="hint">'+(this.sel==='master'?'Master effects shape the whole mix.':'Effects on '+roleOf(this.sel).label+' only.')+' They run left to right.'+(anySoloTop(this)?' <b style="color:var(--amber)">Solo is on</b> — only soloed effects are heard. <button class="btn small" id="fxUnsolo">Clear solo</button>':'')+'</span></div><div class="rack-row"></div>';
    $$('[data-t]',box).forEach(b=>b.onclick=()=>{this.sel=b.dataset.t;this.render()});if($('#fxUnsolo',box))$('#fxUnsolo',box).onclick=()=>{this.list().forEach(x=>delete x.solo);this.changed(true)};
    const row=$('.rack-row',box),list=this.list(),anySolo=list.some(x=>x.solo);
    list.forEach((x,i)=>{const T=FXR.types[x.type];if(!T)return;x.p=Object.assign(FXR.defaults(x.type),x.p||{});const on=x.on!==false;
      const u=document.createElement('div');u.className='fxu'+(on?'':' off')+(x.solo?' solo':'')+(anySolo&&!x.solo&&on?' muted':'');
      u.innerHTML='<div class="fxh"><button class="btn mbtn fxpow'+(on?' on':'')+'" data-a="on" title="'+(on?'Bypass':'Turn on')+'">⏻</button><b>'+T.name+'</b><button class="btn mbtn solo'+(x.solo?' on':'')+'" data-a="s" title="Solo: hear only this effect in the chain">S</button><button class="btn mbtn" data-a="l" title="Move left">◀</button><button class="btn mbtn" data-a="r" title="Move right">▶</button><button class="btn mbtn" data-a="x" title="Remove">✕</button></div><div class="fxk"></div><div class="fxd">'+T.desc+'</div>';
      const k=$('.fxk',u);T.params.forEach(pr=>{if(pr.choices){const l=document.createElement('label');l.className='f fxsel';l.innerHTML=pr.label+'<select>'+pr.choices.map(c=>'<option value="'+c[0]+'">'+c[1]+'</option>').join('')+'</select>';const sl=$('select',l);sl.value=x.p[pr.id];sl.onchange=()=>{x.p[pr.id]=sl.value;this.changed(false)};k.appendChild(l)}
        else k.appendChild(makeKnob(pr,x.p[pr.id],v=>{x.p[pr.id]=v;this.changed(false)}))});
      $$('[data-a]',u).forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(a==='on')x.on=!on;else if(a==='s'){if(x.solo)delete x.solo;else{x.solo=true;x.on=true}}else if(a==='x')list.splice(i,1);else{const j=a==='l'?i-1:i+1;if(j<0||j>=list.length)return;[list[i],list[j]]=[list[j],list[i]]}this.changed(true)});
      row.appendChild(u)});
    if(list.length<6){const a=document.createElement('div');a.className='fxadd';a.innerHTML='<select><option value="">+ Add effect…</option><optgroup label="Effects">'+Object.entries(FXR.types).map(([id,t])=>'<option value="'+id+'">'+t.name+'</option>').join('')+'</optgroup><optgroup label="Horror recipes (adds a chain)">'+FXR.recipes.map((r,i)=>'<option value="r:'+i+'" title="'+escH(r[1])+'">'+escH(r[0])+' ('+r[2].length+')</option>').join('')+'</optgroup></select>';
      const sl=$('select',a);sl.onchange=()=>{const v=sl.value;if(!v)return;if(v.startsWith('r:')){const r=FXR.recipes[+v.slice(2)];if(list.length+r[2].length>6){toast('That recipe adds '+r[2].length+' effects; this rack only has room for '+(6-list.length)+'. Remove some first.',4000);sl.value='';return}r[2].forEach(([t,pp])=>list.push({type:t,on:true,p:Object.assign(FXR.defaults(t),pp)}));toast('Added '+r[0]+': '+r[1],3000)}else list.push({type:v,on:true,p:FXR.defaults(v)});this.changed(true)};row.appendChild(a)}}
};
/* ----------------------------- Glitch track ----------------------------- */
/* The Glitch Rig (its own plugin) supplies the glitch types and an AudioWorklet that sits on the master bus. */
const GL={types(){const m=[...Modules.loaded.values()].find(m=>m.manifest&&m.manifest.kind==='glitch');return m&&m.types||{}},
  name(t){const T=this.types()[t];return T?T.name:t},def(T){const o={};((T&&T.params)||[]).forEach(p=>o[p.id]=p.def);return o}};
function glHold(tracks,e,total,wrap){if(e.type!=='tapestop')return 0;const end=e.s+(e.l||8);let best=Infinity,first=Infinity;tracks.forEach(tr=>{if(!audible(tr,tracks))return;const mm=Modules.manifest(tr.moduleId);if(!mm||mm.kind==='glitch')return;const xs=mm.kind==='sfx'?(tr.events||[]):(tr.notes||[]);xs.forEach(n=>{const q=n.s;if(q==null)return;if(q>=end&&q<best)best=q;if(q<first)first=q})});if(best<Infinity)return best-end;if(wrap&&first<Infinity)return Math.max(0,total-end+first);return -1}
const glSec=(h,sx)=>h<0?-1:h*sx;
const GLITCH={_mods:new WeakMap(),
  async ensure(ctx,m,evs,tracks){const t=(tracks||[]).find(x=>(Modules.manifest(x.moduleId)||{}).kind==='glitch');if(!t||!ctx.audioWorklet)return null;
    let mod;try{mod=await Modules.load(t.moduleId)}catch(e){return null}if(!mod||!mod.worklet)return null;
    let p=this._mods.get(ctx);if(!p){p=ctx.audioWorklet.addModule(mod.worklet);this._mods.set(ctx,p)}try{await p}catch(e){this._mods.delete(ctx);toast('The Glitch Rig could not start: '+(e.message||e));return null}
    if(m.glitchNode&&!evs)return m.glitchNode;
    const node=new AudioWorkletNode(ctx,'cds-glitch',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],processorOptions:{events:evs||[]}});
    try{m.glitchIn.disconnect()}catch(e){}if(m.glitchNode)try{m.glitchNode.disconnect()}catch(e){}m.glitchIn.connect(node).connect(m.post||m.comp);m.glitchNode=node;return node}};
function drawMini(c,tr,lcd,size){let W,H;const g=c.getContext('2d');if(!size){const r=c.getBoundingClientRect(),dpr=window.devicePixelRatio||1;W=r.width;H=r.height;c.width=W*dpr;c.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0)}else[W,H]=size;
  const p=Project.p,tot=p.bars*SPB(),col=lcd?'#3cbbff':'#14adff';g.save();if(lcd&&size){g.shadowColor='#2bb5ff';g.shadowBlur=6}
  if((Modules.manifest(tr.moduleId)||{}).kind==='glitch'){(tr.events||[]).forEach((ev,i)=>{const x=ev.s/tot*W,w=Math.max(3,(ev.l||8)/tot*W);g.fillStyle=lcd?'#b48cff':'#7a5cc8';g.globalAlpha=.85;g.fillRect(x,6+(i%2)*((H-12)/2),w-1,(H-12)/2-3);g.globalAlpha=1;if(!lcd&&W>400){g.fillStyle='#e6f4ff';g.font='11px "CDN Text", "Arial Narrow", sans-serif';g.save();g.beginPath();g.rect(x,0,w-2,H);g.clip();g.fillText(GL.name(ev.type),x+3,6+(i%2)*((H-12)/2)+11);g.restore()}})}
  else if((Modules.manifest(tr.moduleId)||{}).kind==='sfx'){(tr.events||[]).forEach((ev,i)=>{const x=ev.s/tot*W;g.fillStyle=col;g.globalAlpha=.4+ev.g*.6;g.fillRect(x,6+(i%3)*((H-12)/3),Math.max(4,W/tot*12),(H-12)/3-3);g.globalAlpha=1;if(!lcd&&W>400){g.fillStyle='#b8e6ff';g.font='11px "CDN Text", "Arial Narrow", sans-serif';g.fillText(SFX.name(ev.id),x+3,6+(i%3)*((H-12)/3)+11)}})}
  else if(tr.notes.length){const ms=tr.notes.map(n=>n.m);let lo=Math.min(...ms)-1,hi=Math.max(...ms)+1;if(hi-lo<8){const mid=(hi+lo)/2;lo=mid-4;hi=mid+4}const rh=Math.max(2,Math.min(6,(H-8)/(hi-lo)));
    tr.notes.forEach(n=>{const x=n.s/tot*W,w=Math.max(2,n.l/tot*W-1),y=4+(hi-n.m)/(hi-lo)*(H-8-rh);g.globalAlpha=.5+n.v*.5;g.fillStyle=col;g.fillRect(x,y,w,rh)})}
  g.restore();if(lcd&&!size)ledDots(c,g,W,H)}
/* 1.8.8 gothic look: a lane screen becomes an amber LED dot matrix. Each 7px cell lights if the part drew anything in it. */
function ledDots(c,g,W,H){const cs=7,cols=Math.floor(W/cs),rows=Math.floor(H/cs);if(cols<2||rows<2||!c.width)return;const dpr=c.width/W,cw=c.width,ch=c.height,ox=(W-cols*cs)/2,oy=(H-rows*cs)/2,d=g.getImageData(0,0,cw,ch).data,st=dpr>=2?2:1;
  g.save();g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){let best=0,bi=0;const x0=Math.floor((ox+x*cs)*dpr),x1=Math.min(cw,Math.floor((ox+x*cs+cs)*dpr)),y0=Math.floor((oy+y*cs)*dpr),y1=Math.min(ch,Math.floor((oy+y*cs+cs)*dpr));
    for(let py=y0;py<y1;py+=st)for(let px=x0;px<x1;px+=st){const i=(py*cw+px)*4;if(d[i+3]>best){best=d[i+3];bi=i}}
    const cx=ox+x*cs+cs/2,cy=oy+y*cs+cs/2;g.beginPath();
    if(best>60){const gl=d[bi]>130;g.fillStyle=gl?'#c9a8ff':((x+y)%2?'#5fd0ff':'#27aaff');g.shadowColor=gl?'#8a5cff':'#0a8cff';g.shadowBlur=6;g.arc(cx,cy,2.6,0,7)}
    else{g.fillStyle='#0f161f';g.shadowBlur=0;g.arc(cx,cy,1.5,0,7)}g.fill()}
  g.restore()}

/* ------------------------------ Picker ------------------------------- */
/* Players: Shriek plays Heresy's library, Limbo plays Abyss's. Library sounds run on the full synth's engine. */
const SYNTHS={heresy:{rest:'/wp-json/heresy/v1/',name:'Heresy'},abyss:{rest:'/wp-json/abyss/v1/',name:'Abyss'},exhume:{rest:'/wp-json/exhume/v1/',name:'Exhume'}};
const CATS={strings:'Strings',brass:'Brass',choir:'Choir & Voices',basslead:'Bass & Leads',pads:'Pads & Textures',drone:'Drone',perc:'Percussion',fx:'FX'};
const CAT_PLAYER={strings:'shriek',brass:'shriek',choir:'requiem',basslead:'limbo',pads:'limbo',drone:'limbo',perc:'ossuary',fx:'graveyard'};
const PLAYERS={shriek:{ext:'heresy',synth:'Heresy'},limbo:{ext:'abyss',synth:'Abyss',also:['exhume']},requiem:{ext:null,synth:'Requiem'}},EXT_PLAYER={heresy:'shriek',abyss:'limbo',exhume:'limbo'};
/* every shared sound from both synths; its category decides which player lists it */
const PlayerLib={pub:[],mine:[],loaded:false,can:null,_p:null,
  load(force){if(this._p&&!force)return this._p;return this._p=(async()=>{const pub=[],mine=[];let n=null;try{n=await Cloud.init()}catch(e){}
    for(const [sid,S] of Object.entries(SYNTHS)){try{const r=await fetch(S.rest+'presets'+(force?'?x='+Date.now():''),{credentials:'omit'});if(r.ok){const j=await r.json();if(Array.isArray(j))j.forEach(p=>{if(p)pub.push(Object.assign(p,{synth:sid}))})}}catch(e){}
      if(n)try{const r=await fetch(S.rest+'presets?mine=1',{credentials:'same-origin',cache:'no-store',headers:{'X-WP-Nonce':n}});if(r.ok){const j=await r.json();if(Array.isArray(j))j.forEach(p=>{if(p)mine.push(Object.assign(p,{synth:sid}))})}}catch(e){}}
    const ok=p=>p.params&&typeof p.params==='object';this.pub=pub.filter(ok);this.mine=mine.filter(ok);this.loaded=true;return this})()},
  catOf(p){return p&&CATS[p.cat]?p.cat:(p&&p.synth==='abyss'?'pads':'strings')},
  list(pid){const f=p=>CAT_PLAYER[this.catOf(p)]===pid,pub=this.pub.filter(f);return{picks:pub.filter(p=>p.factory),community:pub.filter(p=>!p.factory),mine:this.mine.filter(f)}},
  async get(pid,force){await this.load(force);return this.list(pid)},
  find(id){return this.mine.concat(this.pub).find(p=>p.id===id)||null},
  async canEdit(){if(this.can!=null)return this.can;let n=null;try{n=await Cloud.init()}catch(e){}if(!n)return false;try{this.can=!!(await (await fetch(SYNTHS.heresy.rest+'me',{credentials:'same-origin',cache:'no-store',headers:{'X-WP-Nonce':n}})).json()).canPromote}catch(e){this.can=false}return this.can}};
/* shared sounds used as one-shots (Ossuary rows, Graveyard FX), rendered offline by the synth that made them */
const Shots={c:new Map(),b:new Map(),q:Promise.resolve(),
  key(r,kind){return kind+'|'+r.synth+'|'+JSON.stringify(r.params)},
  get(r,kind){return this.b.get(this.key(r,kind))||null},
  rec(id){const P=Project.p;P.shots=P.shots||{};if(P.shots[id])return P.shots[id];const it=PlayerLib.find(+String(id).split(':')[2]);if(!it)return null;return P.shots[id]={pid:it.id,synth:it.synth,params:clone(it.params),name:it.name,author:it.author||''}},
  ensure(r,kind){const k=this.key(r,kind);if(this.c.has(k))return this.c.get(k);
    const pr=this.q=this.q.catch(()=>{}).then(async()=>{const mod=await Modules.load(r.synth),api=mod.api;const prev=api.getPatch();let buf=null;
      try{api.setPatch({params:clone(r.params),name:r.name});buf=await api.render([{t:0,d:kind==='fx'?1.6:.3,m:60,v:.9}],kind==='fx'?7:4)}finally{try{api.setPatch(prev)}catch(e){}}
      buf=this.trim(buf);if(!buf)throw new Error('Nothing rendered');this.b.set(k,buf);return buf});
    this.c.set(k,pr);pr.catch(()=>this.c.delete(k));return pr},
  trim(b){if(!b||!b.length)return b;let end=0;for(let ch=0;ch<b.numberOfChannels;ch++){const d=b.getChannelData(ch);for(let i=d.length-1;i>end;i--)if(Math.abs(d[i])>2e-4){end=i;break}}
    const n=Math.min(b.length,end+Math.round(b.sampleRate*.05));if(n<64||n>=b.length)return b;const o=new AudioBuffer({length:n,numberOfChannels:b.numberOfChannels,sampleRate:b.sampleRate});
    for(let ch=0;ch<b.numberOfChannels;ch++){const od=o.getChannelData(ch);od.set(b.getChannelData(ch).subarray(0,n));const f=Math.min(n,Math.round(b.sampleRate*.04));for(let i=0;i<f;i++)od[n-1-i]*=i/f}return o}};
const PERC_BASE=70;
const Perc={list(){const P=Project.p;return P.perc||(P.perc=[])},rec(m){return this.list()[m-PERC_BASE]||null},
  rows(){const keys=[],labels={};this.list().forEach((x,i)=>{if(x){keys.push(PERC_BASE+i);labels[PERC_BASE+i]=x.name}});return{keys:keys.reverse(),labels}},
  ready(){return Promise.all(this.list().filter(Boolean).map(x=>Shots.ensure(x,'perc').catch(()=>null)))},
  voice(ctx,out,t,m,dur,vel,p){const rc=this.rec(m),b=rc&&Shots.get(rc,'perc');if(!b){if(rc)Shots.ensure(rc,'perc').catch(()=>{});return t+.05}
    const s=ctx.createBufferSource();s.buffer=b;const r=Math.pow(2,(p.tune||0)/12);s.playbackRate.value=r;const g=ctx.createGain();g.gain.value=vel;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=p.tone||14000;s.connect(g).connect(lp).connect(out);
    const full=b.duration/r,len=full*Math.min(1,p.decay||1);s.start(t);if(len<full){g.gain.setValueAtTime(vel,t+len*.7);g.gain.exponentialRampToValueAtTime(.0001,t+len)}s.stop(t+len+.02);return t+len+.02}};
const Picker={
  open(role,swap){const r=roleOf(role),tr=Project.track(role);const kind=r.kind;const list0=Modules.forKind(kind),list=list0.filter(m=>m.external).concat(list0.filter(m=>!m.external)),hasBoth=list.some(m=>m.external)&&list.some(m=>!m.external);
    $('#pkRole').textContent=r.num+' · '+r.label;$('#pkTitle').textContent=swap?`Change the ${r.label} instrument`:`Choose an instrument for ${r.label}`;
    $('#pkSub').innerHTML=`${r.blurb} Every instrument here is built by Castle Danger. Each one is its own module — it only loads when you pick it.`;
    const used=Project.cpu(role);const cost=m=>m.external?1:m.weight;
    $('#pkMods').innerHTML=list.map((m,i)=>{const over=used+cost(m)>Engine.CPU_BUDGET;return(hasBoth&&i===0&&m.external?'<div class="pk-h">Full Synths <small>Create and Share</small></div>':'')+(hasBoth&&!m.external&&(i===0||list[i-1].external)?'<div class="pk-h">Players <small>Play the sound libraries</small></div>':'')+`<div class="modcard ${over?'dis':''}" data-id="${m.id}">
      <div class="badges">${m.id===r.def?'<span class="badge">Recommended</span>':''}${m.external?'<span class="badge">Full synth</span>':''}${m.isNew?'<span class="badge edit">New</span>':''}${tr&&(tr.player||tr.moduleId)===m.id?'<span class="badge">Current</span>':''}</div>
      <h4>${m.name.toUpperCase()}</h4><div class="tl2">${m.tagline}</div><p>${m.description}</p>
      <div class="chips">${m.bestFor.map(b=>`<span>${b}</span>`).join('')}</div>
      <div class="cpu">CPU ${[1,2,3].map(i=>`<i class="${i<=cost(m)?'on':''}"></i>`).join('')}${over?' · over budget':''}</div></div>`}).join('');
    $('#pkBudget').textContent=`CPU budget: ${used} of ${Engine.CPU_BUDGET} used by other tracks. Heavier instruments cost more; the budget keeps the browser from choking.`;
    $$('#pkMods .modcard').forEach(el=>el.onclick=()=>{if(el.classList.contains('dis')){toast('Over the CPU budget — remove a track or choose a lighter instrument');return}this.choose(role,el.dataset.id)});
    $('#pickerOv').classList.add('open')},
  async choose(role,id){$('#pickerOv').classList.remove('open');toast('Loading '+Modules.manifest(id).name+'…',1200);const r=roleOf(role);let tr=Project.track(role);let isNew=false;const before=tr&&tr.moduleId!==id?clone(tr):null;
    try{const mod=await Modules.load(id);
      if(!tr){tr=await Project.makeTrack(role,id,id===r.def?r.preset:Object.keys(mod.presets)[0]);tr.player=null;Project.setTrack(tr);isNew=true}
      else if(tr.moduleId!==id||tr.player){tr.player=null;tr.sound=null;tr.moduleId=id;tr.params=Modules.defaults(mod,Object.keys(mod.presets)[0]);tr.patch=mod.external?mod.api.getPatch():null;
        if(mod.rows){const rows=mod.rows;tr.notes=tr.notes.filter(n=>rows.includes(n.m))}else if(Modules.manifest(id).kind!=='perc'&&r.range)tr.notes.forEach(n=>{while(n.m<r.range[0])n.m+=12;while(n.m>r.range[1])n.m-=12})}
      Project.gc();Project.save();UI.all();await Ed.open(role,{isNew:isNew||UI.swapFrom,before});UI.swapFrom=false}catch(e){toast(e.message)}}
};

/* ------------------------------- Boot -------------------------------- */
Project.p=Project.load()||Project.blank();
MIDI.patch();UI.init();PR.init();SL.init();Exporter.init();
Project.p.tracks=Project.p.tracks.filter(t=>roleOf(t.role));Project.p.tracks.forEach(t=>{if(!Modules.manifest(t.moduleId)){t.moduleId=(roleOf(t.role)||{}).def||'lullaby';t.params=null;t.patch=null}});
Promise.all(Project.p.tracks.map(async t=>{try{const m=await Modules.load(t.moduleId);if(!m.external&&(!t.params||!Object.keys(t.params).length))t.params=Modules.defaults(m)}catch(e){}})).then(()=>{UI.all();Hist.reset()});
UI.all();
/* Public hook: lets companion apps (e.g. the Horror Composer) hand a project to the Studio without a page reload. */
window.CDStudio.openProject=function(p,msg){if(!p||p.v!==1||!Array.isArray(p.tracks))return Promise.reject(new Error('Not a Castle Danger Studio project'));Cloud.setCur(null);return UI.openProject(p,msg)};
/* 1.8.10: let the Horror Composer play its previews on the Studio's own players.
   CDStudio.voices({tracks}) loads each track's player and returns
   { ctx, note(trackIndex, time, midi, seconds, velocity), stop() }. The tracks never join the project. */
window.CDStudio.voices=async function(p){await Engine.resume();const trs=(p&&Array.isArray(p.tracks)?p.tracks:[]).map((t,i)=>Object.assign({},t,{id:'hc'+i+'~'+Date.now().toString(36),mute:false,solo:false}));const mods=await Promise.all(trs.map(t=>Modules.load(t.moduleId).catch(()=>null)));const rd=trs.map((t,i)=>mods[i]&&mods[i].ready?Promise.resolve(mods[i].ready(t)).catch(()=>null):null).filter(Boolean);if(rd.length){const tm=setTimeout(()=>toast('Loading choir and string samples…',3000),600);await Promise.race([Promise.all(rd),new Promise(r=>setTimeout(r,12000))]);clearTimeout(tm)}let live=true;return{ctx:Engine.ctx,note(i,t,m,dur,v){const tr=trs[i],mod=mods[i];if(!live||!tr||!mod||!mod.voice)return;Engine.noteOn(tr,mod,t,{m,l:dur,v},1)},stop(){if(!live)return;live=false;const now=Engine.ctx.currentTime;trs.forEach(tr=>{const c=Engine.chains.get(tr.id);if(!c)return;try{c.input.gain.cancelScheduledValues(now);c.input.gain.setTargetAtTime(0,now,.03)}catch(e){}Engine.chains.delete(tr.id);Engine.perTrack.delete(tr.id);setTimeout(()=>{try{c.input.disconnect()}catch(e){}},400)})}}};

}
function init(){Array.prototype.forEach.call(document.querySelectorAll('.cdm-studio'),function(H){try{boot(H)}catch(e){console.error(e);H.textContent='Castle Danger Studio hit a problem while starting: '+(e&&e.message||e)}})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

