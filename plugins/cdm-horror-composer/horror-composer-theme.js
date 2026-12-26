/*
 * Horror Composer theme: the app's design layer plus the bridge that copies the site's
 * .cdm-app skin (Castle Danger Site plugin CSS) into each shadow root.
 */
(function () {
  'use strict';
  var HOSTS = '[data-cdm-app="horror-composer"]';

  var CSS = [
    ':host{--fg:#d8dce1;--mut:#97a1af;--bone:#d8dce1;--rust:#0082ec;--accent:#0080e8;--hl:#15adff;',
    '--card:rgba(11,10,9,.72);--bd:rgba(216,220,225,.16);--paper:#d8dce1;--ink:#0b0a09;--char:#0c0e12;',
    '--font-head:"Anton",Impact,sans-serif;--font-sans:"Oswald","Arial Narrow",sans-serif;',
    '--font-mono:"Courier Prime","Courier New",monospace;--font-stencil:"Black Ops One","Anton",sans-serif;',
    '--font-goth:"New Rocker","Pirata One",serif;--crimson:#0064b7;--silver-hi:#f2f2f0;--silver-lo:#6d6d6a;',
    '--tex-rust:none;--tex-grime:none;',
    'display:block;container-type:inline-size;color:var(--fg);font-family:var(--font-sans);font-size:17px;line-height:1.5}',
    '*{box-sizing:border-box}',
    '[hidden]{display:none}',
    '.app{max-width:1100px;margin:0 auto}',
    'h1{font-family:var(--font-head);text-transform:uppercase;font-size:56px;line-height:1;margin:0 0 8px;letter-spacing:.01em}',
    'h1 span{color:var(--accent)}',
    '.lead{color:var(--mut);margin:0 0 18px;max-width:60ch}',
    'h2{font-family:var(--font-head);text-transform:uppercase;font-size:40px;line-height:1.05;margin:8px 0 6px}',
    'h3.hc-sub{font-family:var(--font-mono);font-weight:700;text-transform:uppercase;letter-spacing:.2em;font-size:12px;color:var(--mut);margin:18px 0 8px}',
    /* Shared vocabulary fallbacks. The site skin (style#cdm-skin) comes later and wins. */
    'button{font-family:var(--font-stencil);font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:var(--bone);',
    'background:rgba(11,10,9,.6);border:1px solid var(--bone);border-radius:0;padding:10px 14px;cursor:pointer;min-height:44px;',
    'transition:background .15s,transform .05s;-webkit-tap-highlight-color:transparent}',
    'button:active{transform:translateY(1px)}',
    'button:disabled{opacity:.35;cursor:default}',
    'button.play,button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--bone)}',
    'button:focus-visible,select:focus-visible,input:focus-visible,a:focus-visible{outline:2px solid var(--hl);outline-offset:2px}',
    '@media (hover:hover){button:not(:disabled):hover{background:var(--accent);border-color:var(--accent)}button.play:hover{background:#1495ff}}',
    'select{font-family:var(--font-sans);font-size:17px;color:var(--bone);background:var(--ink);border:1px solid var(--bone);border-radius:0;padding:8px 10px;min-height:44px;width:100%}',
    '.ctl{display:flex;flex-direction:column;gap:4px;min-width:0}',
    '.ctl label{font-family:var(--font-mono);font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:.22em;color:var(--mut)}',
    '.panel{background:var(--card);border:1px solid var(--bd);padding:16px 18px;margin:14px 0}',
    '.panel .ttl{font-family:var(--font-head);text-transform:uppercase;font-size:22px;line-height:1.1;margin-bottom:6px}',
    '.hint{color:var(--mut);font-size:16px}',
    '.scroll-x{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%}',
    'a{color:var(--hl)}',
    /* Step strip */
    '.hc-stepsbox{margin:0 0 10px;padding-bottom:4px;scrollbar-width:thin}',
    /* All eleven steps show on wide screens (they wrap); phones scroll the strip sideways. */
    '.hc-steps{display:flex;flex-wrap:wrap;gap:6px}',
    '.hc-step{min-height:40px;padding:8px 10px;font-size:12px;white-space:nowrap;background:rgba(11,10,9,.5);border-color:var(--bd)}',
    '.hc-step b{font-family:var(--font-mono);color:var(--hl);margin-right:2px}',
    '.hc-step.past{border-color:var(--mut)}',
    '.hc-step[aria-current="step"]{background:var(--accent);border-color:var(--accent)}',
    '.hc-step[aria-current="step"] b{color:var(--bone)}',
    /* Transport */
    '.hc-transport{display:grid;grid-template-columns:auto 1fr;gap:10px 16px;align-items:center;position:sticky;top:0;z-index:3;margin-top:0}',
    '.hc-tbtns{display:flex;gap:8px 14px;flex-wrap:wrap;align-items:center}',
    '.hc-autoplay{margin-left:4px}',
    '.hc-readout{font-family:var(--font-mono);font-weight:700;text-transform:uppercase;letter-spacing:.14em;font-size:12px;color:var(--mut);text-align:right}',
    '.hc-timeline{grid-column:1/-1;display:flex;position:relative;height:26px;border:1px solid var(--bd);background:rgba(0,0,0,.35)}',
    '.hc-seg{display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.12em;color:var(--mut);border-right:1px solid var(--bd);overflow:hidden;white-space:nowrap}',
    '.hc-seg:last-of-type{border-right:0}',
    '.hc-seg.now{background:rgba(0,128,232,.35);color:var(--bone)}',
    '.hc-ph{position:absolute;top:-3px;bottom:-3px;width:2px;left:0;background:var(--hl);box-shadow:0 0 8px var(--hl);opacity:0;transition:opacity .2s}',
    '.hc-timeline.live .hc-ph{opacity:1}',
    /* Cards */
    '.hc-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px;margin:12px 0}',
    '.hc-card{display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;text-transform:none;letter-spacing:0;',
    'font-family:var(--font-sans);font-size:15px;line-height:1.4;padding:14px 14px 16px;min-height:120px;position:relative;',
    'background:var(--paper);color:#0e1216;border:1px solid #0e1216}',
    '.hc-card .hc-cname{font-family:var(--font-head);text-transform:uppercase;font-size:21px;line-height:1.05}',
    '.hc-card .hc-csub{font-family:var(--font-mono);font-weight:700;font-size:12px;letter-spacing:.06em;color:#4c596b}',
    '.hc-card .hc-ctext{color:#28303a}',
    '.hc-card .hc-rec{font-family:var(--font-mono);font-weight:700;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);border:1px solid currentColor;padding:1px 6px;margin-bottom:2px}',
    '.hc-card[aria-pressed="true"]{background:var(--paper);color:#0e1216;border-color:var(--accent);box-shadow:0 0 0 3px var(--accent)}',
    '@media (hover:hover){.hc-card:not([aria-pressed="true"]):hover{background:#e5e7eb;border-color:var(--hl);color:#0e1216}}',
    /* Paper (diagram) cards */
    '.hc-paper{background:var(--paper);color:#0e1216;padding:14px 16px;margin:14px 0;border:1px solid #0e1216}',
    '.hc-papertitle{font-family:var(--font-head);text-transform:uppercase;font-size:22px;line-height:1.1;margin-bottom:8px}',
    '.hc-papernote{font-family:var(--font-mono);font-size:13px;color:#343e4a;margin:8px 0 0}',
    '.hc-why > .hc-papernote{color:var(--mut)}',
    '.hc-why .hc-paper{margin:10px 0}',
    '.hc-kb{display:block;width:100%;min-width:320px;max-width:560px;height:auto}',
    '.hc-kb .w{fill:#eceef1;stroke:#0e1216;stroke-width:1}',
    '.hc-kb .b{fill:#0e1216;stroke:#0e1216}',
    '.hc-kb .w.on{fill:#bac0c9}.hc-kb .b.on{fill:#0071cd}',
    '.hc-kb .w.root{fill:var(--accent)}.hc-kb .b.root{fill:#003f72}',
    '.hc-kb .nm{font-family:var(--font-mono);font-size:10px;font-weight:700;text-anchor:middle;fill:#343e4a}',
    '.hc-kb .nm.root{fill:var(--accent)}',
    '.hc-chordrow{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}',
    '.hc-chord{display:flex;flex-direction:column;align-items:center;border:1px solid #0e1216;padding:8px 4px;background:#eceef1}',
    '.hc-chord b{font-family:var(--font-head);font-size:24px;font-weight:400}',
    '.hc-chord small{font-family:var(--font-mono);font-size:11px;color:#4c596b}',
    /* Controls */
    '.hc-ctls{display:grid;grid-template-columns:1fr 1fr auto;gap:12px;align-items:end;margin:16px 0}',
    '.hc-tempo{display:grid;grid-template-columns:1fr auto;gap:8px 16px;align-items:center}',
    '.hc-tempo .ctl{grid-column:1/-1}',
    '.hc-tempo input[type=range]{width:100%;accent-color:var(--accent);height:32px}',
    '.hc-bpm{font-family:var(--font-head);font-size:40px;line-height:1}',
    '.hc-tword{font-family:var(--font-mono);font-weight:700;text-transform:uppercase;letter-spacing:.14em;font-size:12px;color:var(--mut)}',
    '.hc-tempo button{grid-column:1/-1;justify-self:start}',
    '.hc-learn{margin:10px 0 0;font-family:var(--font-mono);font-weight:700;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--mut)}',
    '.hc-learn a{color:var(--hl);text-decoration:none}',
    '@media (hover:hover){.hc-learn a:hover{text-decoration:underline}}',
    /* Arrange grid */
    '.hc-gridbox{margin:12px 0}',
    '.hc-grid{border-collapse:collapse;min-width:520px;width:100%}',
    '.hc-grid th{font-family:var(--font-mono);font-weight:700;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--mut);padding:6px;text-align:center}',
    '.hc-grid tbody th{text-align:left;white-space:nowrap}',
    '.hc-grid td{padding:3px;text-align:center}',
    '.hc-cell{width:100%;min-width:56px;font-size:18px;padding:6px}',
    /* Sections step and the section-by-part arranger */
    '.hc-meter{font-family:var(--font-mono);font-size:12px;letter-spacing:.06em;color:var(--mut);margin:4px 0 12px}',
    '.hc-meter b{color:var(--bone)}',
    '.hc-seclist{list-style:none;margin:0 0 8px;padding:0;display:grid;gap:6px}',
    '.hc-secrow{display:flex;align-items:stretch;gap:6px}',
    '.hc-secpick{flex:1 1 auto;display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;min-height:48px;padding:8px 12px;text-transform:none}',
    '.hc-secpick b{font-family:var(--font-head);font-weight:400;font-size:17px;letter-spacing:.03em;text-transform:uppercase}',
    '.hc-secpick span{font-family:var(--font-mono);font-size:11px;letter-spacing:.04em;opacity:.8}',
    '.hc-secrow.on .hc-secpick{border-color:var(--blood)}',
    '.hc-tools{display:inline-flex;gap:4px;align-items:center;flex:0 0 auto}',
    '.hc-tool{min-width:38px;min-height:38px;padding:4px;font-size:15px;line-height:1}',
    '.hc-tool:disabled{opacity:.35;cursor:default}',
    '.hc-secedit{padding:4px 0 10px}',
    '.hc-editbox{border-left:3px solid var(--blood);padding:4px 0 4px 12px}',
    '.hc-barpick{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}',
    '.hc-barlbl{font-family:var(--font-mono);font-weight:700;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--mut);margin-right:4px}',
    '.hc-card:disabled{opacity:.45;cursor:not-allowed}',
    '.hc-grid2{min-width:560px}',
    '.hc-grid2 tbody th{display:flex;flex-direction:column;gap:3px;align-items:flex-start;padding:6px 8px 6px 0}',
    '.hc-grid2 tbody th b{font-family:var(--font-head);font-weight:400;font-size:15px;letter-spacing:.03em;color:var(--bone)}',
    '.hc-grid2 tbody th small{font-size:10px;letter-spacing:.06em;text-transform:none}',
    '.hc-grid2 .hc-tool{min-width:32px;min-height:32px;font-size:13px}',
    '.hc-secs p{margin:6px 0}',
    '.hc-secs b{font-family:var(--font-head);font-weight:400;text-transform:uppercase;letter-spacing:.02em}',
    /* Summary */
    '.hc-score dl{display:grid;grid-template-columns:max-content 1fr;gap:6px 14px;margin:12px 0 0}',
    '.hc-score dt{font-family:var(--font-mono);font-weight:700;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#4c596b;padding-top:4px}',
    '.hc-score dd{margin:0;display:flex;justify-content:space-between;gap:10px;align-items:center;border-bottom:1px dashed rgba(14,18,22,.25);padding-bottom:4px}',
    '.hc-edit{min-height:32px;padding:4px 8px;font-size:11px;color:#0e1216;border-color:#0e1216;background:transparent}',
    '.hc-final{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}',
    '.hc-links{margin:6px 0 0;padding-left:18px}',
    '.hc-nav{display:flex;justify-content:space-between;gap:10px;margin:18px 0 8px}',
    /* Overlay on the Studio page */
    '.hc-launch{position:fixed;left:calc(16px + env(safe-area-inset-left));bottom:calc(16px + env(safe-area-inset-bottom));z-index:2147483646;box-shadow:0 6px 18px rgba(0,0,0,.6)}',
    '.hc-ov{display:none;position:fixed;inset:0;z-index:2147483647;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;',
    'background:radial-gradient(ellipse at 50% 0%,rgba(0,100,183,.22),transparent 60%),linear-gradient(rgba(8,6,5,.86),rgba(8,6,5,.93)),var(--tex-rust) center/520px,#0b0a09;',
    'padding:0 calc(16px + env(safe-area-inset-right)) calc(40px + env(safe-area-inset-bottom)) calc(16px + env(safe-area-inset-left))}',
    '.hc-ov.open{display:block}',
    /* Header bar in the Studio's own rusted-rack style, closed by battlements like the Studio header. */
    '.hc-ovbar{display:flex;align-items:center;gap:12px 18px;flex-wrap:wrap;position:relative;',
    'margin:0 calc(-16px - env(safe-area-inset-right)) 18px calc(-16px - env(safe-area-inset-left));',
    'padding:calc(12px + env(safe-area-inset-top)) max(calc(16px + env(safe-area-inset-right)),calc(50% - 550px)) 17px max(calc(16px + env(safe-area-inset-left)),calc(50% - 550px));',
    'background:radial-gradient(circle at 10px 10px,#8490a1 0 2px,#252d38 2.6px,transparent 3.6px),radial-gradient(circle at calc(100% - 10px) 10px,#8490a1 0 2px,#252d38 2.6px,transparent 3.6px),',
    'linear-gradient(165deg,rgba(7,11,15,.55),rgba(3,5,6,.78) 50%,rgba(7,10,14,.62)),var(--tex-rust) center/520px,#0c1016;',
    'border-bottom:2px solid #000;box-shadow:inset 0 0 60px rgba(0,0,0,.7),0 6px 18px rgba(0,0,0,.6)}',
    /* Castle battlements over a crimson line, from the raven logo. */
    '.hc-ovbar::after{content:"";position:absolute;left:0;right:0;bottom:-2px;height:12px;pointer-events:none;',
    'background:linear-gradient(var(--crimson),var(--crimson)) bottom/100% 2px no-repeat,repeating-linear-gradient(90deg,#050302 0 22px,transparent 22px 36px) bottom 2px left 0/100% 10px no-repeat}',
    '.hc-ovtitle{display:flex;align-items:center;gap:10px;margin-right:auto}',
    '.hc-raven{width:55px;height:60px;object-fit:contain;margin:-8px 0 -10px;filter:drop-shadow(0 4px 8px rgba(0,0,0,.8))}',
    '.hc-ovtitle span{font-family:var(--font-goth);font-size:34px;line-height:1;letter-spacing:.01em;',
    'background:linear-gradient(180deg,var(--silver-hi) 0%,#d7d7d4 42%,var(--silver-lo) 52%,#cfcfcc 70%,#8b8b88 100%);-webkit-background-clip:text;background-clip:text;color:transparent;',
    'filter:drop-shadow(1px 0 0 var(--crimson)) drop-shadow(-1px 0 0 var(--crimson)) drop-shadow(0 1px 0 var(--crimson)) drop-shadow(0 -1px 0 var(--crimson)) drop-shadow(0 3px 5px #000)}',
    '.hc-raven[src=""]{display:none}',
    '.hc-auto{display:flex;align-items:center;gap:8px;font-family:var(--font-mono);font-weight:700;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--mut);cursor:pointer}',
    '.hc-auto input{width:20px;height:20px;accent-color:var(--accent)}',
    '.hc-ovleft{display:flex;align-items:center;gap:10px 18px;flex-wrap:wrap}',
    '.hc-apps,.hc-appslink a{font-family:var(--font-mono);font-weight:700;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--mut);text-decoration:none}',
    '.hc-apps:hover,.hc-appslink a:hover{color:var(--accent)}',
    '.hc-appslink{margin:0 0 10px}',
    '.hc-confirm{background:var(--card);border:1px solid var(--accent);padding:12px 16px;margin:12px 0}',
    '.hc-confirm p{margin:0 0 6px}',
    '.hc-map{margin:6px 0 8px;padding-left:18px}',
    '.hc-map li{margin:4px 0}',
    '.hc-map b{font-family:var(--font-head);font-weight:400;text-transform:uppercase;letter-spacing:.02em}',
    /* Phone layout */
    '@container (max-width:600px){',
    'h1{font-size:40px}h2{font-size:32px}',
    '.hc-transport{grid-template-columns:1fr;padding:10px 12px}',
    '.hc-tbtns button{flex:1 1 0}',
    '.hc-autoplay{flex:1 1 100%;margin-left:0}',
    '.hc-readout{text-align:left}',
    '.hc-cards{grid-template-columns:1fr;gap:10px}',
    '.hc-card{min-height:0}',
    '.hc-ctls{grid-template-columns:1fr 1fr}',
    '.hc-ctlbtn{grid-column:1/-1}',
    '.hc-ctlbtn button{width:100%}',
    '.hc-chordrow{grid-template-columns:repeat(2,1fr)}',
    '.hc-score dl{grid-template-columns:1fr}',
    '.hc-score dt{padding-top:8px}',
    '.hc-nav button{flex:1 1 0}',
    '.hc-final button{flex:1 1 100%}',
    '.hc-steps{flex-wrap:nowrap;width:max-content}',
    '.hc-ovbar{gap:10px;padding-top:calc(10px + env(safe-area-inset-top));padding-bottom:15px}',
    '.hc-ovtitle span{font-size:26px}',
    '.hc-raven{width:42px;height:46px}',
    '.hc-ovbar .hc-ovleft{flex:1 1 100%}',
    '.hc-secrow{flex-wrap:wrap}',
    '.hc-secrow .hc-tools{flex:1 1 100%;justify-content:flex-end}',
    '.hc-grid2{min-width:0}',
    '.hc-grid2 .hc-cell{min-width:40px}',
    '.hc-ovbar .hc-close{flex:1 1 auto}',
    '.panel{padding:12px 14px}',
    '}',
    '@media (prefers-reduced-motion:reduce){*{transition:none}}'
  ].join('\n');

  /* Fixes applied after the site skin, where its generic rules would clash with app parts. */
  var AFTER = [
    '.hc-card,.hc-card[aria-pressed="true"]{color:#0e1216;text-transform:none;letter-spacing:0;font-family:var(--font-sans);font-size:15px;text-align:left;transform:none}',
    '.hc-card .hc-cname{font-family:var(--font-head)}',
    '.hc-step{font-size:12px}',
    '.hc-edit{color:#0e1216;background:transparent;border-color:#0e1216;box-shadow:none}',
    /* The skin turns everything inside a pressed or hovered button bone: keep paper-card text dark. */
    '.hc-card .hc-cname,.hc-card[aria-pressed="true"] .hc-cname,.hc-card:hover .hc-cname{color:#0e1216}',
    '.hc-card .hc-csub,.hc-card[aria-pressed="true"] .hc-csub,.hc-card:hover .hc-csub{color:#4c596b}',
    '.hc-card .hc-ctext,.hc-card[aria-pressed="true"] .hc-ctext,.hc-card:hover .hc-ctext{color:#28303a}',
    '.hc-card .hc-rec,.hc-card[aria-pressed="true"] .hc-rec,.hc-card:hover .hc-rec{color:var(--accent)}',
    '.hc-edit:hover,.hc-edit:hover *{color:var(--bone)}',
    /* The sticky transport must hide what scrolls under it. */
    '.hc-transport.panel{background:linear-gradient(160deg,rgba(11,16,23,.82),rgba(4,6,8,.9)),var(--tex-rust) center/420px;background-color:#0c0e12}',
    /* Gothic silver section headings to match the Studio; the skin keeps its torn red underline. */
    'h2{font-family:var(--font-goth);text-transform:none;letter-spacing:.01em;color:var(--silver-hi);text-shadow:2px 2px 0 var(--crimson),0 4px 8px #000}',
    '.panel .ttl{font-family:var(--font-goth);text-transform:none;letter-spacing:.01em}',
    /* Dropdowns: one silver arrow (the site skin adds an orange one on top of the native arrow), same height and frame as the buttons beside them. */
    'select{-webkit-appearance:none;-moz-appearance:none;appearance:none;box-sizing:border-box;height:44px;min-height:44px;padding:0 38px 0 12px;font-size:16px;line-height:42px;color:var(--bone);border:1px solid rgba(216,220,225,.55);border-radius:0;background:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%278%27 viewBox=%270 0 12 8%27%3E%3Cpath d=%27M1 1l5 5 5-5%27 fill=%27none%27 stroke=%27%23d9d9d6%27 stroke-width=%272%27/%3E%3C/svg%3E") right 14px center/12px 8px no-repeat,rgba(11,10,9,.45)}',
    'select::-ms-expand{display:none}',
    '@media (hover:hover){select:hover{border-color:var(--crimson)}}',
    '.hc-ctls .hc-scalebtn{height:44px;min-height:44px}',
    /* 0.3.12: one app with the Studio. The Studio's own rust field, crack layer and moss corners, its header,
       rusted buttons and red main actions, silver lane plaques for the steps, rusted screens for panels and its LCD readout. */
    ':host{--rust-field:var(--tex-rust) 0 0/640px fixed,var(--tex-rust) 211px 97px/1013px fixed;--tex-crack:none;--silver:#b9b9b6;--blood:#0080e8;--ember:#15adff}',
    '.hc-ov{background:linear-gradient(165deg,rgba(7,11,15,.55),rgba(3,5,6,.78) 50%,rgba(7,10,14,.62)),var(--rust-field),#0c1016;background-blend-mode:normal,overlay,normal}',
    '.hc-ov::after{content:"";position:fixed;inset:0;z-index:40;pointer-events:none;opacity:.07;background:var(--tex-crack) center/cover no-repeat;mix-blend-mode:screen}',
    '.hc-ov::before{content:"";position:fixed;inset:0;z-index:41;pointer-events:none;opacity:.75;background:none 0 0/100% 100% no-repeat,radial-gradient(130% 110% at 50% 45%,transparent 60%,rgba(3,4,5,.45) 100%);-webkit-mask:radial-gradient(circle at 0 0,#000 0,transparent 26vmax),radial-gradient(circle at 100% 0,#000 0,transparent 26vmax),radial-gradient(circle at 0 100%,#000 0,transparent 26vmax),radial-gradient(circle at 100% 100%,#000 0,transparent 26vmax);mask:radial-gradient(circle at 0 0,#000 0,transparent 26vmax),radial-gradient(circle at 100% 0,#000 0,transparent 26vmax),radial-gradient(circle at 0 100%,#000 0,transparent 26vmax),radial-gradient(circle at 100% 100%,#000 0,transparent 26vmax)}',
    '.hc-ovbar{background:linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.2));box-shadow:none;border-bottom:0;padding-top:calc(10px + env(safe-area-inset-top));padding-bottom:18px;padding-left:max(calc(16px + env(safe-area-inset-left)),24px);padding-right:max(calc(16px + env(safe-area-inset-right)),24px)}',
    '.hc-ovtitle{display:grid;grid-template-columns:auto auto;align-items:center;column-gap:12px}',
    '.hc-raven{grid-row:1/3;width:92px;height:100px;margin:-10px 0 -14px}',
    '.hc-ovtitle span{font-size:42px;line-height:.95;align-self:end}',
    '.hc-ovtitle::after{content:"Guided horror songwriting \\00B7 Castle Danger Studio";grid-column:2;align-self:start;margin-top:6px;font-family:var(--font-mono);font-weight:700;font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:var(--silver)}',
    'button:not(.hc-card):not(.hc-edit):not(.hc-step){font-family:var(--font-stencil);font-size:12px;letter-spacing:.08em;color:var(--bone);background:linear-gradient(rgba(5,6,8,.74),rgba(5,3,2,.84)),var(--rust-field);background-blend-mode:normal,overlay,normal;border:1px solid rgba(185,185,182,.55);box-shadow:0 2px 0 #000;clip-path:none}',
    'button.play:not(.hc-card):not(.hc-edit):not(.hc-step),button.hc-cell[aria-pressed="true"]:not(.hc-card):not(.hc-step){background:linear-gradient(#038eff,#0071ce 60%,#004a86);border-color:#000;clip-path:polygon(2px 0,100% 2px,calc(100% - 2px) 100%,0 calc(100% - 1px))}',
    'button[aria-pressed="true"]:not(.hc-card):not(.hc-cell):not(.hc-step){background:rgba(0,128,232,.35);border-color:var(--blood)}',
    '@media (hover:hover){button:not(.hc-card):not(.hc-edit):not(.hc-step):not(:disabled):hover{background:var(--blood);border-color:var(--blood)}button.play:not(.hc-card):not(.hc-edit):not(.hc-step):not(:disabled):hover,button.hc-cell[aria-pressed="true"]:not(.hc-card):not(.hc-step):not(:disabled):hover{background:#1495ff}}',
    'button:active:not(:disabled){box-shadow:none}',
    '.hc-step{font-family:var(--font-stencil);font-size:11px;letter-spacing:.14em;color:#0d0e10;text-shadow:0 1px 0 rgba(255,255,255,.4);background:linear-gradient(180deg,var(--silver-hi),var(--silver) 45%,var(--silver-lo) 55%,#a9a9a6);border:0;border-left:4px solid var(--crimson);box-shadow:inset 0 0 0 1px rgba(0,0,0,.55),0 2px 4px rgba(0,0,0,.7);min-height:36px;padding:6px 12px 6px 10px}',
    '.hc-step b{color:var(--crimson)}',
    '.hc-step:not(.past):not([aria-current="step"]){opacity:.72}',
    '.hc-step[aria-current="step"]{background:linear-gradient(#038eff,#0071ce 60%,#004a86);color:var(--bone);text-shadow:none;border-left-color:#000}',
    '.hc-step[aria-current="step"] b,.hc-step[aria-current="step"] *{color:var(--bone)}',
    '@media (hover:hover){.hc-step:not([aria-current="step"]):hover{opacity:1;filter:brightness(1.08)}.hc-step:not([aria-current="step"]):hover *{color:inherit}.hc-step:not([aria-current="step"]):hover b{color:var(--crimson)}}',
    '.panel,.hc-transport.panel,.hc-confirm{background:linear-gradient(rgba(4,6,8,.62),rgba(4,6,8,.78)),var(--rust-field);background-blend-mode:normal,overlay,normal;background-color:#0a0e12;border:1px solid #000;outline:1px solid rgba(0,100,183,.45);outline-offset:-1px;box-shadow:inset 0 0 40px rgba(0,0,0,.6),0 6px 16px rgba(0,0,0,.55)}',
    '.panel::before{display:none}',
    '.panel .ttl{font-family:var(--font-goth);font-size:24px;color:var(--silver-hi);filter:none;text-shadow:1px 1px 0 var(--crimson),0 3px 6px #000;margin-bottom:8px}',
    'h2{font-size:34px;line-height:1.05;margin:30px 0 8px}',
    'h2::after{height:2px;width:min(100%,460px);margin-top:10px;clip-path:none;transform:none;background:linear-gradient(90deg,var(--crimson),rgba(0,100,183,0))}',
    '.hc-readout{justify-self:end;padding:6px 12px;color:var(--ember);text-shadow:0 0 6px rgba(21,173,255,.55);background:repeating-linear-gradient(0deg,rgba(255,255,255,.03) 0 1px,transparent 1px 3px),radial-gradient(at 50% 40%,#0a0e14,#050202);border:2px solid #000;box-shadow:inset 0 0 18px rgba(0,0,0,.95),0 0 0 1px rgba(0,100,183,.5)}',
    '.hc-timeline{background:rgba(0,0,0,.55);border-color:#000;box-shadow:inset 0 0 0 1px rgba(216,220,225,.12)}',
    '.ctl label,h3.hc-sub,.hc-grid th{font-size:10.5px;letter-spacing:.2em;color:var(--mut)}',
    '.hc-ov .app{max-width:1280px}',
    /* 0.3.13: Studio header order. All apps left, raven and title, then the autoplay switch and Back to Studio on the right where the Studio's Exit is; header buttons at the Studio's size. */
    '.hc-ovright{display:flex;flex-direction:column-reverse;align-items:flex-end;gap:8px;margin-left:auto}',
    '.hc-ovbar .hc-ovleft{flex:0 0 auto}',
    '.hc-ovtitle{margin-right:0}',
    '.hc-apps{display:inline-flex;align-items:center;min-height:30px;padding:6px 12px;font-family:var(--font-stencil);font-weight:400;font-size:11px;letter-spacing:.08em;color:var(--bone);background:linear-gradient(rgba(5,6,8,.74),rgba(5,3,2,.84)),var(--rust-field);background-blend-mode:normal,overlay,normal;border:1px solid rgba(185,185,182,.55);box-shadow:0 2px 0 #000}',
    '@media (hover:hover){.hc-apps:hover{color:var(--bone);background:var(--blood);border-color:var(--blood)}}',
    '.hc-ovbar .hc-ovright button.hc-close:not(.hc-card){min-height:30px;padding:6px 12px;font-size:11px}',
    '@container (max-width:600px){.hc-ovbar .hc-ovleft{flex:0 0 auto;order:1}.hc-ovright{display:contents}.hc-ovbar .hc-ovright button.hc-close:not(.hc-card){order:2;margin-left:auto;flex:0 0 auto;min-height:44px}.hc-apps{min-height:44px}.hc-ovtitle{order:3;flex:1 1 100%}.hc-ovbar .hc-auto{order:4}.hc-ovtitle span{font-size:22px}.hc-raven{width:46px;height:50px;margin:-6px 0 -8px}.hc-ovtitle::after{display:none}h2{font-size:28px}.hc-readout{justify-self:stretch}}',
    /* 0.3.18: titles in the site's app-bar style (Anton, worn bone, red offset shadow) and rusted step plates instead of chrome (Emil chose option A). */
    '.hc-ovtitle span{font-family:Anton,Impact,sans-serif;text-transform:uppercase;font-size:44px;letter-spacing:.01em;line-height:.95;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'260\' height=\'260\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.55\' numOctaves=\'2\' seed=\'3\'/%3E%3CfeColorMatrix values=\'0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 9 0 0 0 -5.6\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E"),linear-gradient(#d8dce1,#d8dce1) !important;-webkit-background-clip:text !important;background-clip:text !important;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;filter:drop-shadow(3px 2px 0 rgba(0,128,232,.85)) drop-shadow(0 2px 0 rgba(0,0,0,.6))}',
    'h2{font-family:Anton,Impact,sans-serif;text-transform:uppercase;letter-spacing:.01em;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'260\' height=\'260\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.55\' numOctaves=\'2\' seed=\'3\'/%3E%3CfeColorMatrix values=\'0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 9 0 0 0 -5.6\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E"),linear-gradient(#d8dce1,#d8dce1) !important;-webkit-background-clip:text !important;background-clip:text !important;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;filter:drop-shadow(2px 2px 0 rgba(0,128,232,.8))}',
    '.panel .ttl{font-family:Anton,Impact,sans-serif;text-transform:uppercase;color:#d8dce1;-webkit-text-fill-color:#d8dce1;filter:none;text-shadow:2px 2px 0 rgba(0,128,232,.7)}',
    '.hc-step{background:linear-gradient(rgba(14,20,28,.45),rgba(5,7,10,.78)),none center/360px;color:#d8dce1;text-shadow:0 1px 0 #000;border:1px solid #000;border-left:4px solid #0080e8;box-shadow:inset 0 0 0 1px rgba(216,220,225,.14),0 3px 0 #000;opacity:1}.hc-step b{color:#15adff}.hc-step:not(.past):not([aria-current="step"]){opacity:.8}',
    '.hc-step[aria-current="step"]{background:linear-gradient(#038eff,#0071ce 60%,#004a86);color:#d8dce1;text-shadow:0 1px 0 #000;border:1px solid #000;border-left:4px solid #000}.hc-step[aria-current="step"] *{color:#d8dce1}',
    '@media (hover:hover){.hc-step:not([aria-current="step"]):hover b{color:#15adff}}',
    '@container (max-width:600px){.hc-ovtitle span{font-size:26px}h2{font-size:28px}}',
    /* 0.3.19: the gothic look from Emil's Castle Danger Gothic Studio Interface image, matching Studio 1.8.8: carved stone title, castle and raven art, riveted iron panels, parchment plates and steps, red current step. */
    ':host{--g-noise:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'220\' height=\'220\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.8\' numOctaves=\'3\' seed=\'7\'/%3E%3CfeColorMatrix values=\'0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.6 -.55\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E");--g-rivets:radial-gradient(circle at 7px 7px,#516279 0 2.2px,#0000 3px),radial-gradient(circle at calc(100% - 7px) 7px,#516279 0 2.2px,#0000 3px),radial-gradient(circle at 7px calc(100% - 7px),#516279 0 2.2px,#0000 3px),radial-gradient(circle at calc(100% - 7px) calc(100% - 7px),#516279 0 2.2px,#0000 3px);--g-parch:linear-gradient(rgba(212,216,222,.42),rgba(212,216,222,.42)),var(--g-noise),radial-gradient(120% 140% at 30% 20%,#d1d5dc,#99a2b0 70%,#5d718c);--g-red:var(--g-noise),linear-gradient(#0086f4,#0060af 60%,#003c6e)}',
    /* 0.3.23: header back on the 0.3.18 raven emblem and worn title (Emil, Dec 9); the gothic header rules were removed here. */
    '.panel,.hc-transport.panel,.hc-confirm{background:var(--g-rivets),var(--g-noise),linear-gradient(#11151a,#0a0d10);background-color:#0a0d10;border:2px solid #050302;border-radius:4px;outline:0;box-shadow:inset 0 0 0 1px rgba(158,167,181,.16),inset 0 0 22px rgba(0,0,0,.85),0 3px 0 #000}',
    '.hc-step{background:var(--g-parch);color:#06090d;text-shadow:none;border:2px solid #111d2a;border-left:2px solid #111d2a;box-shadow:inset 0 0 10px rgba(0,58,90,.6),0 2px 0 #000;font-family:"IM Fell English SC",Georgia,serif;font-size:16px;letter-spacing:.02em;text-transform:none;opacity:1}.hc-step b{color:#0060af;font-family:Oswald,sans-serif}.hc-step:not(.past):not([aria-current="step"]){opacity:.72}',
    '.hc-step[aria-current="step"]{background:var(--g-red);color:#e8eaee;border-color:#000;box-shadow:inset 0 0 0 1px rgba(150,218,255,.35),0 0 14px rgba(0,136,246,.5),0 2px 0 #000}.hc-step[aria-current="step"] *{color:#e8eaee}',
    '@media (hover:hover){.hc-step:not([aria-current="step"]):hover{opacity:1;filter:brightness(1.06)}.hc-step:not([aria-current="step"]):hover b{color:#0060af}}',
    '.panel .ttl{display:inline-block;background:var(--g-parch);color:#06090d;-webkit-text-fill-color:#06090d;text-shadow:none;border:2px solid #111d2a;box-shadow:inset 0 0 10px rgba(0,58,90,.6),0 2px 0 #000;font-family:"IM Fell English SC",Georgia,serif;font-size:20px;text-transform:none;padding:4px 14px}',
    'h2{font-family:"Pirata One",serif;text-transform:none;font-weight:400;letter-spacing:.01em;background:var(--g-noise),linear-gradient(#e8eaed,#939dac 60%,#c5cbd3) !important;-webkit-background-clip:text !important;background-clip:text !important;filter:drop-shadow(0 2px 0 #06070a) drop-shadow(2px 3px 0 rgba(0,123,223,.6))}',
    'button:not(.hc-card):not(.hc-edit):not(.hc-step){font-family:"IM Fell English SC",Georgia,serif;font-size:14px;letter-spacing:.04em;text-transform:none;color:#d8dce1;background:var(--g-noise),linear-gradient(#252d37,#0c1016);border:2px solid #050302;border-radius:4px;box-shadow:inset 0 0 0 1px rgba(158,167,181,.22),inset 0 1px 0 rgba(255,255,255,.08),0 2px 0 #000;clip-path:none}',
    'button.play:not(.hc-card):not(.hc-edit):not(.hc-step),button.hc-cell[aria-pressed="true"]:not(.hc-card):not(.hc-step){background:var(--g-red);border-color:#000;color:#e8eaee;box-shadow:inset 0 0 0 1px rgba(150,218,255,.35),0 0 12px rgba(0,136,246,.45),0 2px 0 #000;clip-path:none}',
    '@media (hover:hover){button:not(.hc-card):not(.hc-edit):not(.hc-step):not(:disabled):hover{background:var(--g-red);border-color:#000}}',
    '.hc-apps{font-family:"IM Fell English SC",Georgia,serif;font-size:14px;letter-spacing:.04em;background:var(--g-noise),linear-gradient(#252d37,#0c1016);border:2px solid #050302;border-radius:4px;box-shadow:inset 0 0 0 1px rgba(158,167,181,.22),0 2px 0 #000}',
    '.hc-secpick{background:var(--g-parch) !important;color:#06090d !important;border:2px solid #111d2a !important;box-shadow:inset 0 0 10px rgba(0,58,90,.6),0 2px 0 #000 !important;font-family:"IM Fell English SC",Georgia,serif !important;text-shadow:none !important}.hc-secpick *{color:#0e151d;text-shadow:none}.hc-secpick b,.hc-secpick strong{color:#06090d;font-family:"IM Fell English SC",Georgia,serif}',
    '.lead,.hint,.hc-lesson p{font-family:"IM Fell English",Georgia,serif;font-size:17px}',
    'button,.hc-apps,.panel,.hc-confirm,.hc-step,.hc-secpick{background-blend-mode:normal !important}',
    '@container (max-width:600px){h2{font-size:30px}.hc-step{font-size:15px}}',
    "/* 0.3.30 neon: matches Studio 2.1.1 and the site's Castle Danger Neon theme. */",
    ":host{--panel:url(/wp-content/plugins/castle-danger-studio/assets/neon/panel.webp);--nightimg:url(/wp-content/plugins/castle-danger-studio/assets/neon/night.webp);--g-steel:url(/wp-content/plugins/castle-danger-studio/assets/neon/steel.webp);--g-blue:url(/wp-content/plugins/castle-danger-studio/assets/neon/blue.webp);--bebas:\"CDN Bebas\",\"Bebas Neue\",Impact,sans-serif;--text:\"CDN Text\",\"Barlow Condensed\",\"Arial Narrow\",sans-serif;--font-head:var(--bebas);--font-stencil:var(--bebas);--font-goth:var(--bebas);--font-sans:var(--text);--font-mono:var(--text);--fg:#e6e9ef;--bone:#e6e9ef;--mut:#a4aebb;--accent:#0c98ff;--blood:#0c98ff;--crimson:#1a8fe6;--hl:#2fb4ff;--ember:#19b4ff}",
    ".hc-ov{background:radial-gradient(60% 46% at 88% 0,rgba(0,98,214,.26),transparent 70%),radial-gradient(50% 50% at 0 100%,rgba(0,80,190,.2),transparent 70%),var(--nightimg) 0 0/800px,#020408;}",
    ".hc-ov::before,.hc-ov::after{display:none}",
    ".hc-ovbar{background:linear-gradient(#020408,rgba(2,4,8,.2))}",
    ".hc-ovbar::after{bottom:0;height:2px;background:linear-gradient(90deg,#1473c4,#2aa6ff 30%,#2aa6ff 70%,#1473c4);box-shadow:0 0 9px rgba(0,140,255,.7)}",
    ".hc-raven{width:84px;height:92px;margin:-8px 0;filter:none;content:url(/wp-content/plugins/castle-danger-studio/assets/neon/raven.webp);background:radial-gradient(closest-side,rgba(0,132,255,.42),transparent)}",
    ".hc-ovtitle span{font-family:var(--bebas);font-size:56px;line-height:.9;letter-spacing:.006em;padding-top:.06em;filter:none;background:var(--g-steel) 0 0/300px !important;!important;-webkit-background-clip:text !important;background-clip:text !important}",
    ".hc-ovtitle span b{font-weight:400;color:transparent;-webkit-text-fill-color:transparent;background:var(--g-blue) 60px 90px/300px;-webkit-background-clip:text;background-clip:text;-webkit-text-stroke:.018em #0c8ff2}",
    ".hc-ovtitle::after{font-family:var(--bebas);font-weight:400;font-size:15px;letter-spacing:.12em;color:#a4aebb;margin-top:2px}",
    ".hc-auto{font-family:var(--text);font-weight:500;font-size:15px;letter-spacing:.01em;text-transform:none;color:#a4aebb}",
    ".hc-auto input,.hc-autoplay input{accent-color:#0c98ff}",
    "h2{font-family:var(--bebas);text-transform:uppercase;font-size:54px;line-height:1;letter-spacing:.005em;padding-top:.05em;filter:none;background:var(--g-steel) 0 0/300px !important;!important;-webkit-background-clip:text !important;background-clip:text !important}",
    "h2::after{background:linear-gradient(90deg,#2aa6ff,#1a8fe6 45%,transparent) !important}",
    "button:not(.hc-card):not(.hc-edit):not(.hc-step),.hc-apps,.hc-ovbar .hc-ovright button.hc-close:not(.hc-card){font-family:var(--bebas);font-weight:400;font-size:19px;line-height:1;letter-spacing:.03em;text-transform:uppercase;color:#e6e9ef;text-shadow:none;background:rgba(14,18,25,.82);border:1.5px solid rgba(174,179,188,.62);border-radius:8px;box-shadow:none}",
    ".hc-apps,.hc-ovbar .hc-ovright button.hc-close:not(.hc-card){font-size:17px;min-height:34px}",
    "button.play:not(.hc-card):not(.hc-edit):not(.hc-step){color:#07101c;background:linear-gradient(#eef4fb,#a9b7c8);border-color:#fff;box-shadow:0 0 4px #fff,0 0 14px rgba(190,220,255,.45)}",
    "button[aria-pressed=\"true\"]:not(.hc-card):not(.hc-step),button.hc-cell[aria-pressed=\"true\"]:not(.hc-card):not(.hc-step){color:#5fd0ff;background:rgba(0,60,130,.35);border-color:#5fd0ff;box-shadow:0 0 4px #1fa8ff,0 0 12px rgba(0,132,255,.5)}",
    "@media (hover:hover){button:not(.hc-card):not(.hc-edit):not(.hc-step):not(:disabled):hover,.hc-apps:hover{color:#fff;background:rgba(0,90,190,.35);border-color:#8adcff;box-shadow:0 0 14px rgba(0,132,255,.7)}button.play:not(.hc-card):not(.hc-edit):not(.hc-step):not(:disabled):hover{color:#07101c;background:linear-gradient(#fff,#eef4fb);border-color:#fff;box-shadow:0 0 5px #fff,0 0 24px rgba(190,220,255,.8)}}",
    ".hc-step{font-family:var(--bebas);font-size:19px;letter-spacing:.03em;text-transform:uppercase;color:#d9dce2;background:rgba(10,14,20,.8);border:1.5px solid #4a525e;border-left:1.5px solid #4a525e;border-radius:8px;box-shadow:none}",
    ".hc-step b,.hc-step:not([aria-current=\"step\"]):hover b{font-family:var(--bebas);font-weight:400;color:#2fb4ff}",
    ".hc-step.past{border-color:#1a6fb4}",
    ".hc-step[aria-current=\"step\"]{color:#fff;background:rgba(0,80,170,.45);border-color:#5fd0ff;box-shadow:0 0 5px #1fa8ff,0 0 16px rgba(0,132,255,.75),inset 0 0 12px rgba(0,132,255,.4)}",
    ".hc-step[aria-current=\"step\"] *{color:#fff}",
    "@media (hover:hover){.hc-step:not([aria-current=\"step\"]):hover{border-color:#5fd0ff;filter:none}}",
    ".panel,.hc-transport.panel,.hc-confirm{background:var(--panel) center/640px,#070b11 !important;!important;border:1.5px solid rgba(140,150,165,.42) !important;border-radius:10px;box-shadow:inset 0 0 16px rgba(0,60,140,.22) !important}",
    ".panel .ttl{font-family:var(--bebas);font-size:30px;line-height:1;letter-spacing:.02em;text-transform:uppercase;color:#eceff4;-webkit-text-fill-color:#eceff4;background:none;border:0;box-shadow:none;padding:0;transform:none}",
    ".hc-readout{font-family:var(--text);font-weight:700;font-size:16px;letter-spacing:.03em;text-transform:none;color:#5fd0ff;text-shadow:0 0 10px rgba(0,150,255,.85);background:radial-gradient(at 50% 40%,#061a30,#02060c);border:1px solid rgba(34,135,216,.6);border-radius:7px;box-shadow:inset 0 0 14px rgba(0,70,170,.4)}",
    ".hc-timeline{height:30px;background:#02060c;border:1px solid rgba(34,135,216,.5);border-radius:6px;overflow:hidden}",
    ".hc-seg{font-family:var(--bebas);font-weight:400;font-size:16px;letter-spacing:.06em}",
    ".hc-seg.now{background:rgba(0,120,255,.35);color:#fff}",
    ".hc-ph{background:#fff;box-shadow:0 0 5px #fff,0 0 14px #1fa8ff}",
    ".hc-card,.hc-card[aria-pressed=\"true\"]{color:#d3d8e0;background:var(--panel) center/520px,#070b11;border:1.5px solid #4a525e;border-radius:10px;box-shadow:inset 0 0 16px rgba(0,60,140,.22);font-family:var(--text);font-size:17px;transform:none;rotate:none;clip-path:none;padding:18px 18px 18px}",
    ".hc-card[aria-pressed=\"true\"]{border-color:#5fd0ff;box-shadow:0 0 5px #1fa8ff,0 0 18px rgba(0,132,255,.75),inset 0 0 22px rgba(0,110,255,.4)}",
    "@media (hover:hover){.hc-card:not([aria-pressed=\"true\"]):not(:disabled):hover{color:#d3d8e0;background:var(--panel) center/520px,#0a1420;border-color:#5fd0ff;box-shadow:0 0 14px rgba(0,132,255,.6)}}",
    ".hc-card .hc-cname,.hc-card[aria-pressed=\"true\"] .hc-cname,.hc-card:hover .hc-cname{font-family:var(--text);font-weight:700;font-size:25px;line-height:1.05;text-transform:none;color:#eceff4}",
    ".hc-card .hc-csub,.hc-card[aria-pressed=\"true\"] .hc-csub,.hc-card:hover .hc-csub{font-size:16px;font-weight:700;letter-spacing:.01em;color:#5fb8f5}",
    ".hc-card .hc-ctext,.hc-card[aria-pressed=\"true\"] .hc-ctext,.hc-card:hover .hc-ctext{color:#c9d0da}",
    ".hc-card .hc-rec,.hc-card[aria-pressed=\"true\"] .hc-rec,.hc-card:hover .hc-rec{font-family:var(--bebas);font-weight:400;font-size:14px;letter-spacing:.08em;color:#07101c;background:linear-gradient(#eef4fb,#a9b7c8);border:0;border-radius:5px;padding:3px 7px 2px}",
    ".lead,.hint,.hc-lesson p{font-family:var(--text);font-size:18px;color:#c3cad4}",
    ".hc-secpick{background:rgba(10,14,20,.85) !important;color:#eceff4 !important;border:1.5px solid #4a525e !important;border-radius:8px;box-shadow:none !important;font-family:var(--text) !important}",
    ".hc-secpick *{color:#b3bdca}.hc-secpick b,.hc-secpick strong{font-family:var(--bebas);font-size:20px;color:#eceff4}",
    ".hc-secrow.on .hc-secpick{border-color:#5fd0ff !important;box-shadow:0 0 12px rgba(0,132,255,.5) !important}",
    ".hc-editbox{border-left-color:#1a9bf5}",
    ".ctl label,h3.hc-sub,.hc-grid th,.hc-barlbl,.hc-tword{font-family:var(--bebas);font-weight:400;font-size:16px;letter-spacing:.08em;color:#8e9aa9}",
    ".hc-learn{font-family:var(--text);font-weight:500;font-size:16px;letter-spacing:.01em;text-transform:none}",
    ".hc-meter,.hc-secpick span,.hc-grid2 tbody th small{font-size:15px;letter-spacing:.01em}",
    ".hc-grid2 tbody th b{font-size:20px}",
    "select{font-family:var(--text);font-size:17px;font-weight:500;background-color:#070b11;border:1px solid rgba(140,150,165,.55);border-radius:7px}",
    ".hc-paper{border-radius:8px}.hc-papernote,.hc-chord small{font-size:15px}.hc-papertitle{font-family:var(--bebas);font-size:28px}",
    ".hc-chord b{font-family:var(--text);font-weight:700}.hc-score dt{font-size:14px;letter-spacing:.04em}",
    ".hc-edit{font-family:var(--bebas);font-size:16px;border-radius:6px}",
    "button:focus-visible,select:focus-visible,input:focus-visible,a:focus-visible{outline:2px solid #9be3ff;outline-offset:2px}",
    "@media (max-width:1180px){.hc-ovtitle span{font-size:42px}.hc-raven{width:66px;height:72px}}",
    "@container (max-width:600px){.hc-ovtitle span{font-size:31px}.hc-raven{width:46px;height:50px}h2{font-size:42px}.hc-step{font-size:18px}}",
    "",
    ".hc-card{transform:none !important;rotate:none !important}",
    ".hc-step[aria-current=\"step\"]{border-left:1.5px solid #5fd0ff !important}",
    ".hc-secpick,.hc-secpick span{text-transform:none !important}",
    "/* 0.3.30: nothing for Safari to blend while it scrolls; the textures are baked images. */",
    ".hc-ov,.hc-ov *,.hc-ov::before,.hc-ov::after{background-blend-mode:normal !important;mix-blend-mode:normal !important}"
  ].join('\n');

  /* Copy every .cdm-app rule from the page's stylesheets, rewritten for a shadow root. */
  function rewrite(sel) {
    return sel.split(',').map(function (part) {
      var p = part.trim();
      if (p.indexOf('.cdm-app') < 0) return null;
      if (p === '.cdm-app') return ':host';
      var m = /^\.cdm-app((?:\[[^\]]*\]|:[\w-]+(?:\([^)]*\))?)*)\s+(.*)$/.exec(p);
      if (m) return m[1] ? ':host(' + m[1] + ') ' + m[2] : m[2];
      if (p.indexOf('.cdm-app') === 0) return ':host(' + p.slice(8) + ')';
      return null;
    }).filter(Boolean).join(',');
  }

  function collect(rules, out) {
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (r.type === 1 && r.selectorText && r.selectorText.indexOf('.cdm-app') >= 0) {
        var sel = rewrite(r.selectorText);
        if (sel) out.push(sel + '{' + r.style.cssText + '}');
      } else if (r.type === 4 && r.cssRules) {
        var inner = [];
        collect(r.cssRules, inner);
        if (inner.length) out.push('@media ' + r.conditionText + '{' + inner.join('\n') + '}');
      }
    }
  }

  function themeRules() {
    var out = [];
    for (var i = 0; i < document.styleSheets.length; i++) {
      var sh = document.styleSheets[i], rules;
      try { rules = sh.cssRules; } catch (e) { continue; } // cross-origin sheet
      if (rules) collect(rules, out);
    }
    return out.join('\n');
  }

  function styleTag(root, id) {
    var s = root.querySelector('style#' + id);
    if (!s) { s = document.createElement('style'); s.id = id; }
    return s;
  }

  function apply() {
    var skin = themeRules();
    var hosts = document.querySelectorAll(HOSTS);
    for (var i = 0; i < hosts.length; i++) {
      var root = hosts[i].shadowRoot;
      if (!root) continue;
      var base = styleTag(root, 'cdm-base'); base.textContent = CSS;
      root.insertBefore(base, root.firstChild);
      var sk = styleTag(root, 'cdm-skin'); sk.textContent = skin; root.appendChild(sk);
      var af = styleTag(root, 'cdm-after'); af.textContent = AFTER; root.appendChild(af);
    }
  }

  apply();
  window.addEventListener('load', apply);
  window.CDMHorrorTheme = { apply: apply, rewrite: rewrite };
})();
