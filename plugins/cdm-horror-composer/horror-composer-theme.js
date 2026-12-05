/*
 * Horror Composer theme: the app's design layer plus the bridge that copies the site's
 * .cdm-app skin (Castle Danger Site plugin CSS) into each shadow root.
 */
(function () {
  'use strict';
  var HOSTS = '[data-cdm-app="horror-composer"]';

  var CSS = [
    ':host{--fg:#E9E2D0;--mut:#b3a893;--bone:#E9E2D0;--rust:#C1121F;--accent:#c8202a;--hl:#E8452C;',
    '--card:rgba(11,10,9,.72);--bd:rgba(233,226,208,.16);--paper:#E9E2D0;--ink:#0b0a09;--char:#16130f;',
    '--font-head:"Anton",Impact,sans-serif;--font-sans:"Oswald","Arial Narrow",sans-serif;',
    '--font-mono:"Courier Prime","Courier New",monospace;--font-stencil:"Black Ops One","Anton",sans-serif;',
    '--font-goth:"New Rocker","Pirata One",serif;--crimson:#8e1526;--silver-hi:#f2f2f0;--silver-lo:#6d6d6a;',
    '--tex-rust:url(/wp-content/uploads/2026/11/cdr-rust-texture.jpg);--tex-grime:url(/wp-content/uploads/2026/11/cdr-grime-lite.webp);',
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
    '@media (hover:hover){button:not(:disabled):hover{background:var(--accent);border-color:var(--accent)}button.play:hover{background:#e0333b}}',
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
    '.hc-seg.now{background:rgba(200,32,42,.35);color:var(--bone)}',
    '.hc-ph{position:absolute;top:-3px;bottom:-3px;width:2px;left:0;background:var(--hl);box-shadow:0 0 8px var(--hl);opacity:0;transition:opacity .2s}',
    '.hc-timeline.live .hc-ph{opacity:1}',
    /* Cards */
    '.hc-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px;margin:12px 0}',
    '.hc-card{display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;text-transform:none;letter-spacing:0;',
    'font-family:var(--font-sans);font-size:15px;line-height:1.4;padding:14px 14px 16px;min-height:120px;position:relative;',
    'background:var(--paper);color:#1c1712;border:1px solid #1c1712}',
    '.hc-card .hc-cname{font-family:var(--font-head);text-transform:uppercase;font-size:21px;line-height:1.05}',
    '.hc-card .hc-csub{font-family:var(--font-mono);font-weight:700;font-size:12px;letter-spacing:.06em;color:#6b5f4c}',
    '.hc-card .hc-ctext{color:#3a3128}',
    '.hc-card .hc-rec{font-family:var(--font-mono);font-weight:700;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);border:1px solid currentColor;padding:1px 6px;margin-bottom:2px}',
    '.hc-card[aria-pressed="true"]{background:var(--paper);color:#1c1712;border-color:var(--accent);box-shadow:0 0 0 3px var(--accent)}',
    '@media (hover:hover){.hc-card:not([aria-pressed="true"]):hover{background:#f3eddd;border-color:var(--hl);color:#1c1712}}',
    /* Paper (diagram) cards */
    '.hc-paper{background:var(--paper);color:#1c1712;padding:14px 16px;margin:14px 0;border:1px solid #1c1712}',
    '.hc-papertitle{font-family:var(--font-head);text-transform:uppercase;font-size:22px;line-height:1.1;margin-bottom:8px}',
    '.hc-papernote{font-family:var(--font-mono);font-size:13px;color:#4a4034;margin:8px 0 0}',
    '.hc-why > .hc-papernote{color:var(--mut)}',
    '.hc-why .hc-paper{margin:10px 0}',
    '.hc-kb{display:block;width:100%;min-width:320px;max-width:560px;height:auto}',
    '.hc-kb .w{fill:#f7f2e6;stroke:#1c1712;stroke-width:1}',
    '.hc-kb .b{fill:#1c1712;stroke:#1c1712}',
    '.hc-kb .w.on{fill:#e9a49a}.hc-kb .b.on{fill:#9b1c22}',
    '.hc-kb .w.root{fill:var(--accent)}.hc-kb .b.root{fill:#5c0a0f}',
    '.hc-kb .nm{font-family:var(--font-mono);font-size:10px;font-weight:700;text-anchor:middle;fill:#4a4034}',
    '.hc-kb .nm.root{fill:var(--accent)}',
    '.hc-chordrow{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}',
    '.hc-chord{display:flex;flex-direction:column;align-items:center;border:1px solid #1c1712;padding:8px 4px;background:#f7f2e6}',
    '.hc-chord b{font-family:var(--font-head);font-size:24px;font-weight:400}',
    '.hc-chord small{font-family:var(--font-mono);font-size:11px;color:#6b5f4c}',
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
    '.hc-score dt{font-family:var(--font-mono);font-weight:700;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#6b5f4c;padding-top:4px}',
    '.hc-score dd{margin:0;display:flex;justify-content:space-between;gap:10px;align-items:center;border-bottom:1px dashed rgba(28,23,18,.25);padding-bottom:4px}',
    '.hc-edit{min-height:32px;padding:4px 8px;font-size:11px;color:#1c1712;border-color:#1c1712;background:transparent}',
    '.hc-final{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}',
    '.hc-links{margin:6px 0 0;padding-left:18px}',
    '.hc-nav{display:flex;justify-content:space-between;gap:10px;margin:18px 0 8px}',
    /* Overlay on the Studio page */
    '.hc-launch{position:fixed;left:calc(16px + env(safe-area-inset-left));bottom:calc(16px + env(safe-area-inset-bottom));z-index:2147483646;box-shadow:0 6px 18px rgba(0,0,0,.6)}',
    '.hc-ov{display:none;position:fixed;inset:0;z-index:2147483647;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;',
    'background:radial-gradient(ellipse at 50% 0%,rgba(142,21,38,.22),transparent 60%),linear-gradient(rgba(8,6,5,.86),rgba(8,6,5,.93)),var(--tex-rust) center/520px,#0b0a09;',
    'padding:0 calc(16px + env(safe-area-inset-right)) calc(40px + env(safe-area-inset-bottom)) calc(16px + env(safe-area-inset-left))}',
    '.hc-ov.open{display:block}',
    /* Header bar in the Studio's own rusted-rack style, closed by battlements like the Studio header. */
    '.hc-ovbar{display:flex;align-items:center;gap:12px 18px;flex-wrap:wrap;position:relative;',
    'margin:0 calc(-16px - env(safe-area-inset-right)) 18px calc(-16px - env(safe-area-inset-left));',
    'padding:calc(12px + env(safe-area-inset-top)) max(calc(16px + env(safe-area-inset-right)),calc(50% - 550px)) 17px max(calc(16px + env(safe-area-inset-left)),calc(50% - 550px));',
    'background:radial-gradient(circle at 10px 10px,#a59380 0 2px,#3b2c22 2.6px,transparent 3.6px),radial-gradient(circle at calc(100% - 10px) 10px,#a59380 0 2px,#3b2c22 2.6px,transparent 3.6px),',
    'linear-gradient(165deg,rgba(20,12,8,.55),rgba(8,5,4,.78) 50%,rgba(20,10,6,.62)),var(--tex-rust) center/520px,#1b130f;',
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
    '.hc-card,.hc-card[aria-pressed="true"]{color:#1c1712;text-transform:none;letter-spacing:0;font-family:var(--font-sans);font-size:15px;text-align:left;transform:none}',
    '.hc-card .hc-cname{font-family:var(--font-head)}',
    '.hc-step{font-size:12px}',
    '.hc-edit{color:#1c1712;background:transparent;border-color:#1c1712;box-shadow:none}',
    /* The skin turns everything inside a pressed or hovered button bone: keep paper-card text dark. */
    '.hc-card .hc-cname,.hc-card[aria-pressed="true"] .hc-cname,.hc-card:hover .hc-cname{color:#1c1712}',
    '.hc-card .hc-csub,.hc-card[aria-pressed="true"] .hc-csub,.hc-card:hover .hc-csub{color:#6b5f4c}',
    '.hc-card .hc-ctext,.hc-card[aria-pressed="true"] .hc-ctext,.hc-card:hover .hc-ctext{color:#3a3128}',
    '.hc-card .hc-rec,.hc-card[aria-pressed="true"] .hc-rec,.hc-card:hover .hc-rec{color:var(--accent)}',
    '.hc-edit:hover,.hc-edit:hover *{color:var(--bone)}',
    /* The sticky transport must hide what scrolls under it. */
    '.hc-transport.panel{background:linear-gradient(160deg,rgba(30,18,12,.82),rgba(10,7,5,.9)),var(--tex-rust) center/420px;background-color:#16130f}',
    /* Gothic silver section headings to match the Studio; the skin keeps its torn red underline. */
    'h2{font-family:var(--font-goth);text-transform:none;letter-spacing:.01em;color:var(--silver-hi);text-shadow:2px 2px 0 var(--crimson),0 4px 8px #000}',
    '.panel .ttl{font-family:var(--font-goth);text-transform:none;letter-spacing:.01em}',
    /* Dropdowns: one silver arrow (the site skin adds an orange one on top of the native arrow), same height and frame as the buttons beside them. */
    'select{-webkit-appearance:none;-moz-appearance:none;appearance:none;box-sizing:border-box;height:44px;min-height:44px;padding:0 38px 0 12px;font-size:16px;line-height:42px;color:var(--bone);border:1px solid rgba(233,226,208,.55);border-radius:0;background:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%278%27 viewBox=%270 0 12 8%27%3E%3Cpath d=%27M1 1l5 5 5-5%27 fill=%27none%27 stroke=%27%23d9d9d6%27 stroke-width=%272%27/%3E%3C/svg%3E") right 14px center/12px 8px no-repeat,rgba(11,10,9,.45)}',
    'select::-ms-expand{display:none}',
    '@media (hover:hover){select:hover{border-color:var(--crimson)}}',
    '.hc-ctls .hc-scalebtn{height:44px;min-height:44px}',
    /* 0.3.12: one app with the Studio. The Studio's own rust field, crack layer and moss corners, its header,
       rusted buttons and red main actions, silver lane plaques for the steps, rusted screens for panels and its LCD readout. */
    ':host{--rust-field:var(--tex-rust) 0 0/640px fixed,var(--tex-rust) 211px 97px/1013px fixed;--tex-crack:url(/wp-content/uploads/2026/11/cdr-crack-texture-seamless.jpg);--silver:#b9b9b6;--blood:#c8202a;--ember:#E8452C}',
    '.hc-ov{background:linear-gradient(165deg,rgba(20,12,8,.55),rgba(8,5,4,.78) 50%,rgba(20,10,6,.62)),var(--rust-field),#1b130f;background-blend-mode:normal,overlay,normal}',
    '.hc-ov::after{content:"";position:fixed;inset:0;z-index:40;pointer-events:none;opacity:.07;background:var(--tex-crack) center/cover no-repeat;mix-blend-mode:screen}',
    '.hc-ov::before{content:"";position:fixed;inset:0;z-index:41;pointer-events:none;opacity:.75;background:url(/wp-content/uploads/2026/12/cdr-grime-corners.webp) 0 0/100% 100% no-repeat,radial-gradient(130% 110% at 50% 45%,transparent 60%,rgba(8,6,2,.45) 100%);-webkit-mask:radial-gradient(circle at 0 0,#000 0,transparent 26vmax),radial-gradient(circle at 100% 0,#000 0,transparent 26vmax),radial-gradient(circle at 0 100%,#000 0,transparent 26vmax),radial-gradient(circle at 100% 100%,#000 0,transparent 26vmax);mask:radial-gradient(circle at 0 0,#000 0,transparent 26vmax),radial-gradient(circle at 100% 0,#000 0,transparent 26vmax),radial-gradient(circle at 0 100%,#000 0,transparent 26vmax),radial-gradient(circle at 100% 100%,#000 0,transparent 26vmax)}',
    '.hc-ovbar{background:linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.2));box-shadow:none;border-bottom:0;padding-top:calc(10px + env(safe-area-inset-top));padding-bottom:18px;padding-left:max(calc(16px + env(safe-area-inset-left)),24px);padding-right:max(calc(16px + env(safe-area-inset-right)),24px)}',
    '.hc-ovtitle{display:grid;grid-template-columns:auto auto;align-items:center;column-gap:12px}',
    '.hc-raven{grid-row:1/3;width:92px;height:100px;margin:-10px 0 -14px}',
    '.hc-ovtitle span{font-size:42px;line-height:.95;align-self:end}',
    '.hc-ovtitle::after{content:"Guided horror songwriting \\00B7 Castle Danger Studio";grid-column:2;align-self:start;margin-top:6px;font-family:var(--font-mono);font-weight:700;font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:var(--silver)}',
    'button:not(.hc-card):not(.hc-edit):not(.hc-step){font-family:var(--font-stencil);font-size:12px;letter-spacing:.08em;color:var(--bone);background:linear-gradient(rgba(10,7,6,.74),rgba(5,3,2,.84)),var(--rust-field);background-blend-mode:normal,overlay,normal;border:1px solid rgba(185,185,182,.55);box-shadow:0 2px 0 #000;clip-path:none}',
    'button.play:not(.hc-card):not(.hc-edit):not(.hc-step),button.hc-cell[aria-pressed="true"]:not(.hc-card):not(.hc-step){background:linear-gradient(#d82a2f,#a3151c 60%,#6e0a10);border-color:#000;clip-path:polygon(2px 0,100% 2px,calc(100% - 2px) 100%,0 calc(100% - 1px))}',
    'button[aria-pressed="true"]:not(.hc-card):not(.hc-cell):not(.hc-step){background:rgba(200,32,42,.35);border-color:var(--blood)}',
    '@media (hover:hover){button:not(.hc-card):not(.hc-edit):not(.hc-step):not(:disabled):hover{background:var(--blood);border-color:var(--blood)}button.play:not(.hc-card):not(.hc-edit):not(.hc-step):not(:disabled):hover,button.hc-cell[aria-pressed="true"]:not(.hc-card):not(.hc-step):not(:disabled):hover{background:#e0333b}}',
    'button:active:not(:disabled){box-shadow:none}',
    '.hc-step{font-family:var(--font-stencil);font-size:11px;letter-spacing:.14em;color:#141210;text-shadow:0 1px 0 rgba(255,255,255,.4);background:linear-gradient(180deg,var(--silver-hi),var(--silver) 45%,var(--silver-lo) 55%,#a9a9a6);border:0;border-left:4px solid var(--crimson);box-shadow:inset 0 0 0 1px rgba(0,0,0,.55),0 2px 4px rgba(0,0,0,.7);min-height:36px;padding:6px 12px 6px 10px}',
    '.hc-step b{color:var(--crimson)}',
    '.hc-step:not(.past):not([aria-current="step"]){opacity:.72}',
    '.hc-step[aria-current="step"]{background:linear-gradient(#d82a2f,#a3151c 60%,#6e0a10);color:var(--bone);text-shadow:none;border-left-color:#000}',
    '.hc-step[aria-current="step"] b,.hc-step[aria-current="step"] *{color:var(--bone)}',
    '@media (hover:hover){.hc-step:not([aria-current="step"]):hover{opacity:1;filter:brightness(1.08)}.hc-step:not([aria-current="step"]):hover *{color:inherit}.hc-step:not([aria-current="step"]):hover b{color:var(--crimson)}}',
    '.panel,.hc-transport.panel,.hc-confirm{background:linear-gradient(rgba(10,6,5,.62),rgba(10,6,5,.78)),var(--rust-field);background-blend-mode:normal,overlay,normal;background-color:#16110d;border:1px solid #000;outline:1px solid rgba(142,21,38,.45);outline-offset:-1px;box-shadow:inset 0 0 40px rgba(0,0,0,.6),0 6px 16px rgba(0,0,0,.55)}',
    '.panel::before{display:none}',
    '.panel .ttl{font-family:var(--font-goth);font-size:24px;color:var(--silver-hi);filter:none;text-shadow:1px 1px 0 var(--crimson),0 3px 6px #000;margin-bottom:8px}',
    'h2{font-size:34px;line-height:1.05;margin:30px 0 8px}',
    'h2::after{height:2px;width:min(100%,460px);margin-top:10px;clip-path:none;transform:none;background:linear-gradient(90deg,var(--crimson),rgba(142,21,38,0))}',
    '.hc-readout{justify-self:end;padding:6px 12px;color:var(--ember);text-shadow:0 0 6px rgba(232,69,44,.55);background:repeating-linear-gradient(0deg,rgba(255,255,255,.03) 0 1px,transparent 1px 3px),radial-gradient(at 50% 40%,#1a0b0b,#050202);border:2px solid #000;box-shadow:inset 0 0 18px rgba(0,0,0,.95),0 0 0 1px rgba(142,21,38,.5)}',
    '.hc-timeline{background:rgba(0,0,0,.55);border-color:#000;box-shadow:inset 0 0 0 1px rgba(233,226,208,.12)}',
    '.ctl label,h3.hc-sub,.hc-grid th{font-size:10.5px;letter-spacing:.2em;color:var(--mut)}',
    '.hc-ov .app{max-width:1280px}',
    /* 0.3.13: Studio header order. All apps left, raven and title, then the autoplay switch and Back to Studio on the right where the Studio's Exit is; header buttons at the Studio's size. */
    '.hc-ovright{display:flex;flex-direction:column-reverse;align-items:flex-end;gap:8px;margin-left:auto}',
    '.hc-ovbar .hc-ovleft{flex:0 0 auto}',
    '.hc-ovtitle{margin-right:0}',
    '.hc-apps{display:inline-flex;align-items:center;min-height:30px;padding:6px 12px;font-family:var(--font-stencil);font-weight:400;font-size:11px;letter-spacing:.08em;color:var(--bone);background:linear-gradient(rgba(10,7,6,.74),rgba(5,3,2,.84)),var(--rust-field);background-blend-mode:normal,overlay,normal;border:1px solid rgba(185,185,182,.55);box-shadow:0 2px 0 #000}',
    '@media (hover:hover){.hc-apps:hover{color:var(--bone);background:var(--blood);border-color:var(--blood)}}',
    '.hc-ovbar .hc-ovright button.hc-close:not(.hc-card){min-height:30px;padding:6px 12px;font-size:11px}',
    '@container (max-width:600px){.hc-ovbar .hc-ovleft{flex:0 0 auto;order:1}.hc-ovright{display:contents}.hc-ovbar .hc-ovright button.hc-close:not(.hc-card){order:2;margin-left:auto;flex:0 0 auto;min-height:44px}.hc-apps{min-height:44px}.hc-ovtitle{order:3;flex:1 1 100%}.hc-ovbar .hc-auto{order:4}.hc-ovtitle span{font-size:22px}.hc-raven{width:46px;height:50px;margin:-6px 0 -8px}.hc-ovtitle::after{display:none}h2{font-size:28px}.hc-readout{justify-self:stretch}}',
    /* 0.3.18: titles in the site's app-bar style (Anton, worn bone, red offset shadow) and rusted step plates instead of chrome (Emil chose option A). */
    '.hc-ovtitle span{font-family:Anton,Impact,sans-serif;text-transform:uppercase;font-size:44px;letter-spacing:.01em;line-height:.95;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'260\' height=\'260\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.55\' numOctaves=\'2\' seed=\'3\'/%3E%3CfeColorMatrix values=\'0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 9 0 0 0 -5.6\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E"),linear-gradient(#E9E2D0,#E9E2D0) !important;-webkit-background-clip:text !important;background-clip:text !important;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;filter:drop-shadow(3px 2px 0 rgba(200,32,42,.85)) drop-shadow(0 2px 0 rgba(0,0,0,.6))}',
    'h2{font-family:Anton,Impact,sans-serif;text-transform:uppercase;letter-spacing:.01em;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'260\' height=\'260\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.55\' numOctaves=\'2\' seed=\'3\'/%3E%3CfeColorMatrix values=\'0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 9 0 0 0 -5.6\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E"),linear-gradient(#E9E2D0,#E9E2D0) !important;-webkit-background-clip:text !important;background-clip:text !important;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;filter:drop-shadow(2px 2px 0 rgba(200,32,42,.8))}',
    '.panel .ttl{font-family:Anton,Impact,sans-serif;text-transform:uppercase;color:#E9E2D0;-webkit-text-fill-color:#E9E2D0;filter:none;text-shadow:2px 2px 0 rgba(200,32,42,.7)}',
    '.hc-step{background:linear-gradient(rgba(40,20,12,.45),rgba(14,8,5,.78)),url(/wp-content/uploads/2026/11/cdr-rust-texture.jpg) center/360px;color:#E9E2D0;text-shadow:0 1px 0 #000;border:1px solid #000;border-left:4px solid #c8202a;box-shadow:inset 0 0 0 1px rgba(233,226,208,.14),0 3px 0 #000;opacity:1}.hc-step b{color:#E8452C}.hc-step:not(.past):not([aria-current="step"]){opacity:.8}',
    '.hc-step[aria-current="step"]{background:linear-gradient(#d82a2f,#a3151c 60%,#6e0a10);color:#E9E2D0;text-shadow:0 1px 0 #000;border:1px solid #000;border-left:4px solid #000}.hc-step[aria-current="step"] *{color:#E9E2D0}',
    '@media (hover:hover){.hc-step:not([aria-current="step"]):hover b{color:#E8452C}}',
    '@container (max-width:600px){.hc-ovtitle span{font-size:26px}h2{font-size:28px}}',
    /* 0.3.19: the gothic look from Emil's Castle Danger Gothic Studio Interface image, matching Studio 1.8.8: carved stone title, castle and raven art, riveted iron panels, parchment plates and steps, red current step. */
    ':host{--g-noise:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'220\' height=\'220\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.8\' numOctaves=\'3\' seed=\'7\'/%3E%3CfeColorMatrix values=\'0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.6 -.55\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E");--g-rivets:radial-gradient(circle at 7px 7px,#7a6650 0 2.2px,#0000 3px),radial-gradient(circle at calc(100% - 7px) 7px,#7a6650 0 2.2px,#0000 3px),radial-gradient(circle at 7px calc(100% - 7px),#7a6650 0 2.2px,#0000 3px),radial-gradient(circle at calc(100% - 7px) calc(100% - 7px),#7a6650 0 2.2px,#0000 3px);--g-parch:linear-gradient(rgba(242,228,192,.42),rgba(242,228,192,.42)),var(--g-noise),radial-gradient(120% 140% at 30% 20%,#f0e2bd,#cdb17c 70%,#9a7c4f);--g-red:var(--g-noise),linear-gradient(#d0242b,#8d0f15 60%,#5a080c)}',
    '.hc-ovbar{isolation:isolate}.hc-ovbar::after{content:"";position:absolute;z-index:-1;right:0;top:0;bottom:-20px;width:min(520px,60%);background:url(/wp-content/uploads/2026/12/cd-gothic-castle.webp) 60% 40%/cover no-repeat;-webkit-mask:radial-gradient(70% 85% at 62% 45%,#000 35%,#0000 78%);mask:radial-gradient(70% 85% at 62% 45%,#000 35%,#0000 78%);opacity:.8;pointer-events:none}',
    '.hc-raven{content:url(/wp-content/uploads/2026/12/cd-gothic-raven.webp);object-fit:cover;width:190px;height:114px;margin:-8px 0 -10px;-webkit-mask:radial-gradient(closest-side,#000 62%,#0000);mask:radial-gradient(closest-side,#000 62%,#0000);filter:none}',
    '.hc-ovtitle span{font-family:"Pirata One","New Rocker",serif;text-transform:none;font-weight:400;font-size:clamp(40px,calc(5vw - 6px),66px);line-height:.9;letter-spacing:.01em;background:var(--g-noise),linear-gradient(#f3ede2,#b7b0a4 45%,#77716a 60%,#c9c2b5) !important;-webkit-background-clip:text !important;background-clip:text !important;filter:drop-shadow(0 2px 0 #2c2621) drop-shadow(0 4px 0 #0c0907) drop-shadow(0 0 14px rgba(0,0,0,.9))}',
    '.hc-ovtitle::after{content:"Horror songwriting, step by step";font:700 14px/1.2 Cinzel,serif;letter-spacing:.16em;text-transform:uppercase;color:#c81b22;text-shadow:0 0 8px rgba(200,20,30,.45);margin-top:8px}',
    '.panel,.hc-transport.panel,.hc-confirm{background:var(--g-rivets),var(--g-noise),linear-gradient(#211915,#140f0d);background-color:#140f0d;border:2px solid #050302;border-radius:4px;outline:0;box-shadow:inset 0 0 0 1px rgba(201,180,138,.16),inset 0 0 22px rgba(0,0,0,.85),0 3px 0 #000}',
    '.hc-step{background:var(--g-parch);color:#140b04;text-shadow:none;border:2px solid #3a2a1a;border-left:2px solid #3a2a1a;box-shadow:inset 0 0 10px rgba(70,40,10,.6),0 2px 0 #000;font-family:"IM Fell English SC",Georgia,serif;font-size:16px;letter-spacing:.02em;text-transform:none;opacity:1}.hc-step b{color:#8d0f15;font-family:Oswald,sans-serif}.hc-step:not(.past):not([aria-current="step"]){opacity:.72}',
    '.hc-step[aria-current="step"]{background:var(--g-red);color:#f6eee0;border-color:#000;box-shadow:inset 0 0 0 1px rgba(255,180,150,.35),0 0 14px rgba(200,20,30,.5),0 2px 0 #000}.hc-step[aria-current="step"] *{color:#f6eee0}',
    '@media (hover:hover){.hc-step:not([aria-current="step"]):hover{opacity:1;filter:brightness(1.06)}.hc-step:not([aria-current="step"]):hover b{color:#8d0f15}}',
    '.panel .ttl{display:inline-block;background:var(--g-parch);color:#140b04;-webkit-text-fill-color:#140b04;text-shadow:none;border:2px solid #3a2a1a;box-shadow:inset 0 0 10px rgba(70,40,10,.6),0 2px 0 #000;font-family:"IM Fell English SC",Georgia,serif;font-size:20px;text-transform:none;padding:4px 14px}',
    'h2{font-family:"Pirata One",serif;text-transform:none;font-weight:400;letter-spacing:.01em;background:var(--g-noise),linear-gradient(#f3ede2,#a9a296 60%,#d6cfc2) !important;-webkit-background-clip:text !important;background-clip:text !important;filter:drop-shadow(0 2px 0 #0c0907) drop-shadow(2px 3px 0 rgba(179,20,28,.6))}',
    'button:not(.hc-card):not(.hc-edit):not(.hc-step){font-family:"IM Fell English SC",Georgia,serif;font-size:14px;letter-spacing:.04em;text-transform:none;color:#e9e2d0;background:var(--g-noise),linear-gradient(#3a2b22,#1b130f);border:2px solid #050302;border-radius:4px;box-shadow:inset 0 0 0 1px rgba(201,180,138,.22),inset 0 1px 0 rgba(255,255,255,.08),0 2px 0 #000;clip-path:none}',
    'button.play:not(.hc-card):not(.hc-edit):not(.hc-step),button.hc-cell[aria-pressed="true"]:not(.hc-card):not(.hc-step){background:var(--g-red);border-color:#000;color:#f6eee0;box-shadow:inset 0 0 0 1px rgba(255,180,150,.35),0 0 12px rgba(200,20,30,.45),0 2px 0 #000;clip-path:none}',
    '@media (hover:hover){button:not(.hc-card):not(.hc-edit):not(.hc-step):not(:disabled):hover{background:var(--g-red);border-color:#000}}',
    '.hc-apps{font-family:"IM Fell English SC",Georgia,serif;font-size:14px;letter-spacing:.04em;background:var(--g-noise),linear-gradient(#3a2b22,#1b130f);border:2px solid #050302;border-radius:4px;box-shadow:inset 0 0 0 1px rgba(201,180,138,.22),0 2px 0 #000}',
    '.hc-secpick{background:var(--g-parch) !important;color:#140b04 !important;border:2px solid #3a2a1a !important;box-shadow:inset 0 0 10px rgba(70,40,10,.6),0 2px 0 #000 !important;font-family:"IM Fell English SC",Georgia,serif !important;text-shadow:none !important}.hc-secpick *{color:#2a1a0c;text-shadow:none}.hc-secpick b,.hc-secpick strong{color:#140b04;font-family:"IM Fell English SC",Georgia,serif}',
    '.lead,.hint,.hc-lesson p{font-family:"IM Fell English",Georgia,serif;font-size:17px}',
    'button,.hc-apps,.panel,.hc-confirm,.hc-step,.hc-secpick{background-blend-mode:normal !important}',
    '@container (max-width:600px){.hc-raven{width:84px;height:62px;margin:-4px 0}.hc-ovtitle span{font-size:32px}.hc-ovtitle::after{display:none}.hc-ovbar::after{width:70%;opacity:.55}h2{font-size:30px}.hc-step{font-size:15px}}',
    /* 0.3.20: Emil's banner, with COMPOSER in place of STUDIO (Media 4823), is the header title. The title text stays for screen readers. */
    '.hc-ovbar::after{display:none}',
    '.hc-ovbar{row-gap:8px}.hc-ovtitle{display:block;order:-1;flex:0 0 calc(100% + 48px);min-width:0;height:min(calc(100vw / 2.83),max(32vh,170px));margin:-10px -24px 0;background:#0b0807 url(/wp-content/uploads/2026/12/cd-composer-banner.webp) center 38%/cover no-repeat;box-shadow:0 6px 16px rgba(0,0,0,.75)}',
    '.hc-ovtitle::after{display:none !important}',
    '.hc-ovtitle>*{position:absolute !important;width:1px !important;height:1px !important;overflow:hidden !important;clip:rect(0 0 0 0) !important;white-space:nowrap !important}',
    '@container (max-width:600px){.hc-ovtitle{order:-1;flex:0 0 calc(100% + 48px);width:auto;height:calc(100cqw / 2.83);aspect-ratio:auto;margin:-10px -24px 0}}'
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
