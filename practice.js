/* BowlingDB Practice (PRAC-1) -- v30.271. Design: claude/DESIGN_spare_practice.md (rev 2.3+).
   Open Bowling > Practice tab: dashboard (top-7 chart, lane with four points, scroll wheels), a log form for
   spare and strike practice, drills, history. Practice entries live in localStorage 'bowlingdb_practice'
   (in Full Snapshots, separate in Test mode) and never enter series / games / frames / attempts, so no stat,
   average, award or export sees them. The only write outside that key is "Save" / "Store markers", which
   updates the leave's spare alignment ('bowlingdb_spare_alignments') after a confirm.
   Loaded by index.html as practice.js?v=APP_VERSION on first use of the tab. */
(function (root) {
'use strict';
var PRACTICE_VERSION = 'v30.277';
   // v30.277: pins on the bowlers' 5-board convention (10:5, 6:10, 3/9:15, 1/5:20, 2/8:25, 4:30, 7:35); 'between two pins' highlight when entry splits two standing pins one pin position apart
   // v30.276: pin deck drawn with stretched row spacing (true boards and pin width, rows spread so pins never overlap), pin numbers, aligned-pin strip when entry is on a pin's centre; 0 deg button renamed; angle row wraps
   // v30.275: glow filter fixed for straight lines, true pin size/spacing, colour shows what is being moved, Default / Straight buttons, drift estimate + likely stance marker, every leave in the picker and chart
   // v30.274: setups (several lines per leave / strike zone, with records), Compare setups, Breakpoint ladder, Spare pressure round + personal best, routine trends, full-rack mode for the single-pin tour
   // v30.273: prebuilt routines (every-arrow strike, hit your mark, speed ladder, corner pins, single-pin tour, 3-6-9, make 10 in a row)   // v30.272: dashboard + Log / Resume and the zone list call PR.* (were undefined globals)
var PR_CSS = ".prx{--tint:color-mix(in srgb,var(--teal) 15%,transparent);--tint2:color-mix(in srgb,var(--teal) 35%,transparent)}\n.prx .hdr-act{font-size:13px;font-weight:700;color:var(--teal);padding:6px 10px;border-radius:10px;border:1px solid var(--tint2);cursor:pointer}\n.prx .sec-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}\n.prx .sec-title{font-size:22px;font-weight:900;letter-spacing:-0.8px}\n.prx .card{background:var(--bg2);border-radius:16px;border:1px solid var(--border1);border-left:3px solid var(--teal);padding:14px;margin-bottom:10px}\n.prx .card.plain{border-left:1px solid var(--border1)}\n.prx .card-tap{cursor:pointer}\n.prx .card-tap:active{transform:scale(0.985);background:var(--bg3)}\n.prx .btn{display:flex;align-items:center;justify-content:center;width:100%;padding:14px 18px;border-radius:14px;border:none;font-size:15px;font-weight:700;cursor:pointer;gap:6px;font-family:inherit}\n.prx .btn:active{transform:scale(0.97);opacity:0.85}\n.prx .btn+.btn{margin-top:8px}\n.prx .btn-primary{background:linear-gradient(135deg,color-mix(in srgb,var(--teal) 70%,#000),var(--teal));color:#fff;box-shadow:var(--glow-teal)}\n.prx .btn-primary[disabled]{opacity:0.35;box-shadow:none}\n.prx .btn-secondary{background:var(--bg2);color:var(--t1);border:1px solid var(--border2)}\n.prx .btn-ghost{background:transparent;color:var(--teal);border:1.5px solid var(--tint2)}\n.prx .btn-danger{background:color-mix(in srgb,var(--red) 12%,transparent);color:var(--red);border:1px solid color-mix(in srgb,var(--red) 35%,transparent)}\n.prx .btn-sm{width:auto;padding:8px 12px;font-size:13px;border-radius:10px}\n.prx .btn-pill{display:inline-flex;align-items:center;gap:5px;padding:7px 12px;border-radius:20px;font-size:12px;font-weight:600;cursor:pointer;background:var(--bg2);border:1px solid var(--border2);color:var(--t2);white-space:nowrap}\n.prx .btn-pill:active{transform:scale(0.96)}\n.prx .btn-pill-sel{background:color-mix(in srgb,var(--purple) 18%,transparent);border-color:var(--purple);color:var(--purple);font-weight:700}\n.prx .flabel{display:block;font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:var(--t3);margin-bottom:6px}\n.prx .finput{width:100%;background:var(--bg0);border:1.5px solid var(--border2);border-radius:12px;padding:11px 12px;color:var(--t1);font-size:16px;outline:none;-webkit-appearance:none;font-family:inherit;user-select:text;-webkit-user-select:text}\n.prx .finput:focus{border-color:var(--teal)}\n.prx textarea.finput{resize:none;min-height:64px}\n.prx select.finput{padding:9px 32px 9px 10px;font-size:15px;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%238e4af5' stroke-width='1.5' fill='none'/%3E%3C/svg%3E\");background-repeat:no-repeat;background-position:right 10px center}\n.prx .pill{display:inline-flex;align-items:center;padding:2px 8px;border-radius:20px;font-size:10px;font-weight:800;letter-spacing:0.4px;white-space:nowrap}\n.prx .pill-teal{background:var(--tint);color:var(--teal);border:1px solid var(--tint2)}\n.prx .pill-gold{background:color-mix(in srgb,var(--gold) 12%,transparent);color:var(--gold);border:1px solid color-mix(in srgb,var(--gold) 30%,transparent)}\n.prx .pill-red{background:color-mix(in srgb,var(--red) 10%,transparent);color:var(--red);border:1px solid color-mix(in srgb,var(--red) 28%,transparent)}\n.prx .pill-dim{background:var(--bg3);color:var(--t2);border:1px solid var(--border2)}\n.prx .divider{height:1px;background:var(--border1);margin:12px 0}\n.prx .muted{color:var(--t2);font-size:12px}\n.prx .tiny{color:var(--t3);font-size:11px}\n.prx .row{display:flex;align-items:center;gap:8px}\n.prx .sp{flex:1}\n.prx .empty{text-align:center;padding:26px 16px;color:var(--t3);font-size:13px}\n.prx .seg{display:flex;background:var(--bg0);border:1px solid var(--border2);border-radius:11px;padding:3px;gap:3px}\n.prx .seg>div{flex:1;text-align:center;padding:8px 4px;border-radius:8px;font-size:13px;font-weight:700;color:var(--t2);cursor:pointer;white-space:nowrap}\n.prx .seg>div.sel{background:var(--tint);color:var(--teal);box-shadow:inset 0 0 0 1px var(--tint2)}\n.prx .seg>div.sel.good{background:color-mix(in srgb,var(--green) 26%,transparent);color:#fff;box-shadow:inset 0 0 0 1px var(--green)}\n.prx .seg>div.sel.bad{background:color-mix(in srgb,var(--red) 16%,transparent);color:var(--red);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--red) 50%,transparent)}\n.prx .seg.big>div{padding:12px 4px;font-size:15px}\n.prx .seg.sm>div{padding:6px 2px;font-size:12px}\n.prx .strip{display:flex;background:var(--bg2);border:1px solid var(--border1);border-radius:14px;padding:8px 4px;margin-bottom:10px}\n.prx .strip>div{flex:1;text-align:center}\n.prx .strip .v{font-size:19px;font-weight:900;color:var(--teal);line-height:1.1}\n.prx .strip .k{font-size:9px;font-weight:700;color:var(--t3);letter-spacing:1px;text-transform:uppercase}\n.prx .pin-stage{display:flex;flex-direction:column;align-items:center;gap:7px;padding:4px 0}\n.prx .pin-row{display:flex;gap:9px;justify-content:center}\n.prx .pin-btn{width:50px;height:50px;border-radius:50%;border:1.5px solid var(--pin-border-base);background:var(--pin-base);color:var(--bg4);font-size:16px;font-weight:800;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:inset 0 2px 5px rgba(0,0,0,0.5);font-family:inherit}\n.prx .pin-btn.L{border-color:var(--gold);background:color-mix(in srgb,var(--gold) 13%,transparent);color:var(--gold);box-shadow:0 0 16px color-mix(in srgb,var(--gold) 28%,transparent)}\n.prx .pin-btn.S{border-color:var(--pin-border-stand);background:rgba(255,255,255,0.08);color:var(--t1)}\n.prx .pin-btn.B{opacity:0.22;cursor:default}\n.prx .pin-btn:not(.B):active{transform:scale(0.86)}\n.prx .pin-stage.sm .pin-btn{width:34px;height:34px;font-size:12px}\n.prx .pin-stage.sm .pin-row{gap:7px}\n.prx .pin-stage.sm{gap:5px}\n.prx .mini{display:inline-flex;flex-direction:column;gap:2px;vertical-align:middle;flex-shrink:0}\n.prx .mini span{display:flex;gap:2px;justify-content:center}\n.prx .mini i{width:6px;height:6px;border-radius:50%;background:var(--bg4);display:block}\n.prx .mini i.on{background:var(--gold);box-shadow:0 0 4px var(--gold)}\n.prx .mini.lg i{width:10px;height:10px}\n.prx .mini.lg,.prx .mini.lg span{gap:3px}\n.prx .bars{display:flex;flex-direction:column;gap:4px}\n.prx .bar{display:grid;grid-template-columns:84px 1fr 60px;align-items:center;gap:8px;padding:7px 6px;border-radius:10px;cursor:pointer;border:1px solid transparent}\n.prx .bar:active{background:var(--bg3)}\n.prx .bar.sel{background:var(--tint);border-color:var(--tint2)}\n.prx .bar .nm{display:flex;align-items:center;gap:5px;font-size:12px;font-weight:800;min-width:0;white-space:nowrap;overflow:hidden}\n.prx .bar .tr{height:14px;background:var(--bg0);border-radius:7px;overflow:hidden;position:relative}\n.prx .bar .fl{height:100%;border-radius:7px;background:linear-gradient(90deg,color-mix(in srgb,var(--teal) 55%,#000),var(--teal));transition:width 0.5s ease}\n.prx .bar .vol{position:absolute;right:0;top:0;bottom:0;background:color-mix(in srgb,var(--gold) 55%,transparent);width:3px}\n.prx .bar .pc{text-align:right;line-height:1.05}\n.prx .bar .pc b{font-size:15px;font-weight:900;color:var(--teal)}\n.prx .bar .pc small{display:block;font-size:10px;color:var(--t3);font-weight:600}\n.prx .acts{display:flex;gap:8px;margin-bottom:10px}\n.prx .acts .btn{padding:12px 6px;font-size:14px}\n.prx .lanesec{display:flex;gap:8px;align-items:flex-start}\n.prx .lanecol{flex:0 0 47%;position:relative;border-radius:12px;overflow:hidden;background:#0a0b0d;border:1px solid var(--border1)}\n.prx .lanecol svg{display:block;width:100%;height:auto;touch-action:pan-y}\n.prx .panel{flex:1;min-width:0;display:flex;flex-direction:column;gap:7px}\n.prx .tile{background:var(--bg0);border:1px solid var(--border2);border-radius:12px;padding:8px 9px}\n.prx .tile .tl{display:flex;align-items:center;gap:6px;font-size:10px;font-weight:800;letter-spacing:1px;color:var(--t3);text-transform:uppercase}\n.prx .tile .tl i{width:9px;height:9px;border-radius:50%;display:inline-block}\n.prx .tile .tv{display:flex;align-items:center;justify-content:space-between;margin-top:3px}\n.prx .tile .tv span{font-size:24px;font-weight:900;letter-spacing:-0.6px;line-height:1}\n.prx .tile .tv span small{font-size:11px;color:var(--t3);font-weight:700;letter-spacing:0}\n.prx .tile .tv b{width:30px;height:30px;border-radius:9px;display:flex;align-items:center;justify-content:center;background:var(--bg2);color:var(--teal);font-size:18px;cursor:pointer;border:1px solid var(--border2);flex-shrink:0}\n.prx .tile .tv b:active{background:var(--tint)}\n.prx .tile .sub{font-size:10px;color:var(--t3);margin-top:3px}\n.prx .leave-tile{display:flex;align-items:center;gap:9px;cursor:pointer}\n.prx .leave-tile .nm{font-size:22px;font-weight:900;letter-spacing:-0.6px;line-height:1}\n.prx .angles{display:flex;gap:6px}\n.prx .angles>div{flex:1;background:var(--bg0);border:1px solid var(--border2);border-radius:10px;padding:6px 4px;text-align:center}\n.prx .angles .v{font-size:16px;font-weight:900;color:var(--gold)}\n.prx .angles .k{font-size:9px;color:var(--t3);font-weight:700;letter-spacing:0.8px;text-transform:uppercase}\n.prx .chips{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:none}\n.prx .chips::-webkit-scrollbar{display:none}\n.prx .chip{flex-shrink:0;padding:7px 10px;border-radius:10px;background:var(--bg2);border:1px solid var(--border2);font-size:13px;font-weight:800;color:var(--t2);cursor:pointer;display:flex;gap:6px;align-items:center}\n.prx .chip.cur{border-color:var(--teal);color:var(--teal);background:var(--tint)}\n.prx .chip small{font-size:10px;color:var(--t3);font-weight:600}\n.prx .kv{display:grid;grid-template-columns:84px 1fr;gap:9px 10px;align-items:center}\n.prx .kv>*{min-width:0}\n.prx .kv>label{font-size:10px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;color:var(--t3)}\n.prx .step{display:flex;align-items:center;background:var(--bg0);border:1px solid var(--border2);border-radius:10px;overflow:hidden;margin-top:6px}\n.prx .step b{width:40px;height:34px;display:flex;align-items:center;justify-content:center;font-size:19px;color:var(--teal);cursor:pointer;font-weight:500;flex-shrink:0}\n.prx .step span{flex:1;text-align:center;font-size:15px;font-weight:800;white-space:nowrap}\n.prx .step span small{font-size:10px;color:var(--t3);margin-left:3px}\n.prx .thumbs{display:flex;gap:8px}\n.prx .thumbs>div{flex:1;text-align:center;padding:10px 0;border-radius:12px;background:var(--bg0);border:1.5px solid var(--border2);font-size:24px;cursor:pointer;filter:grayscale(1);opacity:0.6}\n.prx .thumbs>div.sel{filter:none;opacity:1;border-color:var(--teal);background:var(--tint)}\n.prx .thumbs>div.sel.dn{border-color:var(--red);background:color-mix(in srgb,var(--red) 12%,transparent)}\n.prx .big2{display:flex;gap:8px}\n.prx .big2 .btn{padding:15px 8px;font-size:16px}\n.prx .made{background:var(--bg0);border:1.5px solid var(--border2);color:var(--t2)}\n.prx .made.sel{background:color-mix(in srgb,var(--green) 30%,transparent);border-color:var(--green);color:#fff;box-shadow:0 0 16px color-mix(in srgb,var(--green) 40%,transparent)}\n.prx .miss{background:var(--bg0);border:1.5px solid var(--border2);color:var(--t2)}\n.prx .miss.sel{background:color-mix(in srgb,var(--red) 16%,transparent);border-color:var(--red);color:var(--red)}\n.prx .res{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}\n.prx .res>div{text-align:center;padding:10px 2px;border-radius:10px;background:var(--bg0);border:1.5px solid var(--border2);font-size:13px;font-weight:800;color:var(--t2);cursor:pointer}\n.prx .res>div.sel{border-color:var(--teal);color:var(--teal);background:var(--tint)}\n.prx .res>div.sel.x{border-color:var(--green);color:#fff;background:color-mix(in srgb,var(--green) 30%,transparent)}\n.prx .drill{background:color-mix(in srgb,var(--gold) 8%,transparent);border:1px solid color-mix(in srgb,var(--gold) 28%,transparent);border-radius:12px;padding:10px 12px;margin-bottom:10px}\n.prx .drill .pb{height:6px;background:var(--bg0);border-radius:3px;overflow:hidden;margin-top:7px}\n.prx .drill .pb i{display:block;height:100%;background:var(--gold)}\n.prx .ent{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--border1);cursor:pointer}\n.prx .ent:last-child{border-bottom:none}\n.prx .dot{width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;flex-shrink:0}\n.prx .dot.y{background:color-mix(in srgb,var(--green) 32%,transparent);color:#fff;border:1px solid var(--green)}\n.prx .dot.n{background:color-mix(in srgb,var(--red) 14%,transparent);color:var(--red);border:1px solid color-mix(in srgb,var(--red) 45%,transparent)}\n.prx table.t{width:100%;border-collapse:collapse;font-size:13px}\n.prx table.t th{font-size:9px;letter-spacing:1px;text-transform:uppercase;color:var(--t3);text-align:right;padding:4px;font-weight:700}\n.prx table.t th:first-child,.prx table.t td:first-child{text-align:left}\n.prx table.t td{padding:7px 4px;text-align:right;border-top:1px solid var(--border1)}\n.prx .warn{font-size:11px;color:var(--red);line-height:1.35}\n.prx .tg{font-style:normal;font-size:8px;font-weight:800;letter-spacing:0.4px;padding:1px 4px;border-radius:4px;margin-left:4px;vertical-align:1px}\n.prx .tg.inf{background:color-mix(in srgb,var(--gold) 16%,transparent);color:var(--gold)}\n.prx .mt.isinf .mv{color:var(--gold)}\n.prx .srow{display:flex;gap:4px;align-items:center}\n.prx .srow .stp{flex:1}\n.prx .srow .stp>div{padding:5px 0}\n.prx .shb{flex:0 0 34px;height:30px;border-radius:9px;display:flex;align-items:center;justify-content:center;background:var(--bg0);border:1px solid var(--tint2);color:var(--teal);font-size:13px;cursor:pointer}\n.prx .shb:active{background:var(--tint)}\n.prx .mgrid{display:grid;grid-template-columns:1fr 1fr;gap:5px}\n.prx .mt{background:var(--bg0);border:1px solid var(--border2);border-radius:10px;padding:4px 4px 4px;min-width:0;overflow:hidden}\n.prx .ml{font-size:9px;font-weight:800;letter-spacing:0.8px;color:var(--t3);text-transform:uppercase;white-space:nowrap}\n.prx .mv{font-size:18px;font-weight:900;letter-spacing:-0.4px;line-height:1.1;white-space:nowrap}\n.prx .mv small{font-size:10px;color:var(--t3);font-weight:700;margin-left:2px}\n.prx .mb{display:flex;gap:3px;margin-top:2px;align-items:center}\n.prx .mb .mv{flex:1;min-width:0;text-align:center;font-size:14px;letter-spacing:-0.6px;font-variant-numeric:tabular-nums;white-space:nowrap}\n.prx .mb b{flex:0 0 19px;height:24px;border-radius:6px;display:flex;align-items:center;justify-content:center;background:var(--bg2);color:var(--teal);font-size:15px;cursor:pointer;border:1px solid var(--border2)}\n.prx .mb b:active{background:var(--tint)}\n.prx .lt{display:flex;align-items:center;gap:7px;background:var(--bg0);border:1px solid var(--border2);border-radius:10px;padding:7px 8px;cursor:pointer}\n.prx .lt b{font-size:17px;font-weight:900;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.prx .angrow{cursor:pointer;font-size:10px;padding:6px 5px}\n.prx .angrow b{font-size:12px !important}\n.prx .relrow,.prx .angrow{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 8px;font-size:11px;color:var(--t2);background:var(--bg0);border:1px solid var(--border2);border-radius:10px;padding:6px 7px}\n.prx .angrow span{white-space:nowrap}\n.prx .relrow{cursor:pointer}\n.prx .relrow b,.prx .angrow b{color:var(--gold);font-size:13px}\n.prx .relrow span:last-child{color:var(--t3);font-size:10px;align-self:center}\n.prx .btn-pill.sm{padding:5px 10px;font-size:11px}\n.prx .logbar{display:flex;align-items:center;gap:10px;font-size:12px;color:var(--t2);padding:2px 2px 8px}\n.prx .logbar b{color:var(--teal);font-size:14px}\n.prx .logbar .lk{color:var(--teal);font-weight:700;cursor:pointer}\n.prx .drill{padding:7px 10px;margin-bottom:8px}\n.prx .drill .pb{margin-top:5px}\n.prx .ehead{font-size:11px;font-weight:800;letter-spacing:1px;color:var(--t3);text-transform:uppercase;margin-top:2px}\n.prx .b2{display:flex;gap:5px}\n.prx .b2>*{flex:1;min-width:0}\n.prx .mm{text-align:center;padding:9px 0;border-radius:10px;background:var(--bg0);border:1.5px solid var(--border2);font-size:13px;font-weight:800;color:var(--t2);cursor:pointer}\n.prx .mm.y{background:color-mix(in srgb,var(--green) 32%,transparent);border-color:var(--green);color:#fff}\n.prx .mm.n{background:color-mix(in srgb,var(--red) 16%,transparent);border-color:var(--red);color:var(--red)}\n.prx .th{text-align:center;padding:3px 0;border-radius:10px;background:var(--bg0);border:1.5px solid var(--border2);font-size:19px;cursor:pointer;filter:grayscale(1);opacity:0.55}\n.prx .th.sel{filter:none;opacity:1;border-color:var(--teal);background:var(--tint)}\n.prx .th.sel.dn{border-color:var(--red);background:color-mix(in srgb,var(--red) 12%,transparent)}\n.prx .res3{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}\n.prx .res3>div{text-align:center;padding:7px 0;border-radius:8px;background:var(--bg0);border:1.5px solid var(--border2);font-size:11px;font-weight:800;color:var(--t2);cursor:pointer}\n.prx .res3>div.sel{border-color:var(--teal);color:var(--teal);background:var(--tint)}\n.prx .res3>div.sel.x{border-color:var(--green);color:#fff;background:color-mix(in srgb,var(--green) 32%,transparent)}\n.prx .meter .mh,.prx .mslider .mh{display:flex;justify-content:space-between;align-items:center;font-size:9px;font-weight:800;color:var(--t3);letter-spacing:0.6px;text-transform:uppercase;margin-bottom:3px}\n.prx .meter .ml2,.prx .mslider .ml2{color:var(--t2)}\n.prx .mslider .mh b{font-size:12px;color:var(--gold);text-transform:none;letter-spacing:0}\n.prx .mrow{display:flex;gap:2px}\n.prx .mc{flex:1;text-align:center;padding:7px 0;border-radius:6px;background:var(--bg0);border:1px solid var(--border2);font-size:10px;font-weight:800;color:var(--t2);cursor:pointer;min-width:0}\n.prx .mc:first-child,.prx .mc:last-child{color:color-mix(in srgb,var(--red) 70%,var(--t2))}\n.prx .mc.sel{border-color:var(--gold);color:var(--gold);background:color-mix(in srgb,var(--gold) 14%,transparent)}\n.prx .mc.sel.oob{border-color:var(--red);color:var(--red);background:color-mix(in srgb,var(--red) 14%,transparent)}\n.prx .mc.on.sel{border-color:var(--green);color:#fff;background:color-mix(in srgb,var(--green) 30%,transparent)}\n.prx .mdiv{width:3px;background:var(--border2);border-radius:2px;margin:0 1px}\n.prx .rng{width:100%;-webkit-appearance:none;appearance:none;height:24px;background:transparent;margin:0}\n.prx .rng::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(90deg,var(--bg4),var(--tint2),var(--bg4))}\n.prx .rng::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;border-radius:50%;background:var(--teal);margin-top:-9px;border:3px solid var(--bg1);box-shadow:var(--glow-teal)}\n.prx .rng::-moz-range-track{height:6px;border-radius:3px;background:var(--bg4)}\n.prx .rng::-moz-range-thumb{width:20px;height:20px;border-radius:50%;background:var(--teal);border:3px solid var(--bg1)}\n.prx .mtick{display:flex;justify-content:space-between;font-size:9px;color:var(--t3);margin-top:-3px;padding:0 4px}\n.prx .finput.sm{padding:7px 8px;font-size:15px;border-radius:9px}\n.prx .more{text-align:center;padding:10px 0;border-radius:10px;background:var(--bg0);border:1px solid var(--border2);font-size:13px;font-weight:700;color:var(--t2);cursor:pointer;flex:0 0 38% !important}\n.prx .logb{padding:10px 0 !important;font-size:15px !important;border-radius:10px !important}\n.prx #entry-col{display:flex;flex-direction:column;gap:6px;margin-top:2px}\n.prx .panel{gap:5px}\n.prx .whw{position:relative;height:48px;margin-top:2px;border-radius:8px;background:var(--bg2);overflow:hidden}\n.prx .whw::before{content:'';position:absolute;left:0;right:0;top:12px;height:24px;border-top:1px solid var(--tint2);border-bottom:1px solid var(--tint2);background:var(--tint);pointer-events:none}\n.prx .whw::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,var(--bg2) 0%,transparent 30%,transparent 70%,var(--bg2) 100%)}\n.prx .wh{height:48px;overflow-y:scroll;scroll-snap-type:y mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none;overscroll-behavior:contain;touch-action:pan-y}\n.prx .wh::-webkit-scrollbar{display:none}\n.prx .whp{height:12px}\n.prx .whi{height:24px;line-height:24px;text-align:center;font-size:17px;font-weight:900;letter-spacing:-0.4px;scroll-snap-align:center;font-variant-numeric:tabular-nums;color:var(--t1)}\n.prx .mt.isinf .whi{color:var(--gold)}\n.prx .mt .tg{display:none}\n.prx .mt.isinf .tg{display:inline}\n.prx .mt{padding:4px 4px 4px}\n.prx .srow .stp>div{font-size:12px;padding:6px 0}\n#s-prlog .prx .lanecol svg{max-height:calc(100dvh - 255px);margin:0 auto}\n#s-prlog .prx .lanecol{display:flex;justify-content:center}\n";
var DATA = null;

/* ================= store ================= */
var KEY = 'bowlingdb_practice', S = null;   /* bowlingdb_ prefix: in Full Snapshots and Test mode */
function load() {
  try { var r = localStorage.getItem(KEY); if (r) S = JSON.parse(r); } catch (e) {}
  if (!S || !S.sessions) {
    var lr = DATA.laneRef;
    S = { sessions: [], ids: { session: 1, entry: 1, zone: 3 },
      zones: [
        { id: 1, name: 'Odd lane ref', ft: lr.odd.sb + (lr.odd.sbHalf ? 0.5 : 0), ac: lr.odd.tb + (lr.odd.tbHalf ? 0.5 : 0), bp: null, bpd: 40, en: 17.5 },
        { id: 2, name: 'Even lane ref', ft: lr.even.sb + (lr.even.sbHalf ? 0.5 : 0), ac: lr.even.tb + (lr.even.tbHalf ? 0.5 : 0), bp: null, bpd: 40, en: 17.5 }
      ], mode: 'spare', src: 'games', sort: 'count', hand: DATA.hand || 'right' };
  }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* ================= lookups ================= */
var LV = {}, LVM = {};
var BALL = {};
var PIN_RH = { 1: 20, 2: 25, 3: 15, 4: 30, 5: 20, 6: 10, 7: 35, 8: 25, 9: 15, 10: 5 };  // RH boards, from the right: the 5-board convention bowlers target by (physical centres are 3.1 / 8.7 / 14.4 / 20 / 25.6 / 31.3 / 36.9)
var PIN_ROW = { 1: 0, 2: 1, 3: 1, 4: 2, 5: 2, 6: 2, 7: 3, 8: 3, 9: 3, 10: 3 };
var COMMON_IDS = [10, 7, 6, 3, 52, 67, 80, 51, 44, 46, 2, 4], COMMON = [];
function pinBoard(p) { return S.hand === 'right' ? PIN_RH[p] : 40 - PIN_RH[p]; }   // boards counted from the bowler's own side
function pinsOf(m) { var a = []; for (var i = 1; i <= 10; i++) if (m & (1 << (i - 1))) a.push(i); return a; }
function leaveName(l) { return l ? (l.sn || l.dn.replace(/,/g, '-')) : '?'; }
function keyPin(m) { var p = pinsOf(m); p.sort(function (a, b) { return PIN_ROW[a] - PIN_ROW[b] || a - b; }); return p[0]; }
function aimBoard(m) { var p = pinsOf(m), front = PIN_ROW[keyPin(m)], f = p.filter(function (x) { return PIN_ROW[x] === front; }); return half(f.reduce(function (s, x) { return s + pinBoard(x); }, 0) / f.length); }
function pct(m, o) { return o ? Math.floor(m * 100 / o) : null; }   // Math.floor, project rule
function half(v) { return Math.round(v * 2) / 2; }
function fmtB(v) { return v == null ? '\u2014' : String(half(v)); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function toast(m) { var t = document.getElementById('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, 2300); }
function miniHTML(mask, lg) {
  var rows = [[7, 8, 9, 10], [4, 5, 6], [2, 3], [1]];
  return '<span class="mini' + (lg ? ' lg' : '') + '">' + rows.map(function (r) { return '<span>' + r.map(function (p) { return '<i class="' + (mask & (1 << (p - 1)) ? 'on' : '') + '"></i>'; }).join('') + '</span>'; }).join('') + '</span>';
}
function ballsOfStyle(st) { return DATA.balls.filter(function (b) { return !st || b[3] === st; }).map(function (b) { return BALL[b[0]]; }); }
function lastStyle(id) { var h = DATA.hist[id]; if (!h) return 'straight'; var s = h[2].straight ? h[2].straight[0] : 0, k = h[2].hook ? h[2].hook[0] : 0; return k > s ? 'hook' : 'straight'; }
function saRows() { try { return root.getSpareAlignments(); } catch (e) { return []; } }
function savedAlign(id, style) { var rows = saRows(); return rows.filter(function (a) { return a.leaveID === id && a.style === style; })[0] || rows.filter(function (a) { return a.leaveID === id && !a.style; })[0] || null; }
function hasStored(id) { return saRows().some(function (a) { return a.leaveID === id; }); }
function dirSign(dir) { return (dir === 'L') ? 1 : -1; }   // boards are counted from the bowler's side, so "left" is +boards for a RH bowler...
function sideSign(dir) { return S.hand === 'right' ? dirSign(dir) : -dirSign(dir); } // ...and -boards for a LH bowler

/* ================= lane geometry =================
   Board space: boards 0.5-39.5 counted from the bowler's own side (RH: from the right).
   Distance d in feet from the foul line (stance is behind it, negative).
   Four points: Ft (stance), Ac (target at the arrows), Bp (breakpoint), En (entry at the pins).
   The path only ever turns one way (toward the pocket side): straight launch Ft->Ac,
   then one curve. Straight style: one straight line, no Bp. */
var PIN_R = 2.24 * 10, PIN_ROW_U = 34, ALIGN_TOL = 0.5, BALL_OFFSET = 7, FT_D = -13, EN_D = 60, BMIN = 0.5, BMAX = 39.5;
function arrowFt(b) { return 16 - Math.abs(Math.max(5, Math.min(35, b)) - 20) / 5; }
function clampB(b) { return Math.max(BMIN, Math.min(BMAX, b)); }
function geo(L) {
  // Stance (Ft) is the bowler's own input and does not drive the ball line.
  // The release board is inferred from target + breakpoint (hook) or target + entry (straight),
  // unless the bowler sets it (then the breakpoint / entry is the inferred one).
  var acD = arrowFt(L.ac), g = { acD: acD, warn: null, inf: {} }, rel, s;
  if (L.style === 'straight') {
    if (L.rel == null) { var en0 = clampB(L.en); s = (en0 - L.ac) / (EN_D - acD); rel = L.ac - s * acD; g.inf.rel = true; }
    else { rel = L.rel; s = (L.ac - rel) / acD; g.inf.en = true; }
    var en = L.ac + s * (EN_D - acD), endD = EN_D;
    if (en < BMIN || en > BMAX) { var edge = en < BMIN ? BMIN : BMAX; endD = acD + (edge - L.ac) / s; g.warn = 'Off the lane at ' + Math.round(endD) + ' ft'; en = edge; }
    g.rel = rel; g.s = s; g.en = en; g.endD = endD; g.segs = endD > acD ? [['L', [rel, 0], [L.ac, acD]], ['L', [L.ac, acD], [en, endD]]] : [['L', [rel, 0], [en, endD]]]; g.launch = s; g.entry = s;
  } else {
    var bpd = Math.max(acD + 6, Math.min(56, L.bpd)), bp, c1, tan = 0;
    if (L.rel == null) {
      bp = Math.min(clampB(L.bp == null ? Math.min(L.ac - 3, L.en - 0.5) : L.bp), L.ac);           // single curve: breakpoint can't be inside the target
      s = 2 * (bp - L.ac) / (bpd - acD); rel = L.ac - s * acD; g.inf.rel = true;  // natural curve: Bp is the vertex
      c1 = [bp, (acD + bpd) / 2];
    } else {
      rel = L.rel; s = (L.ac - rel) / acD; g.inf.bp = true;
      if (s <= 0) { bp = Math.max(BMIN, L.ac + s * (bpd - acD) / 2); c1 = [bp, acD + (bp - L.ac) / (s || -1e-9)]; if (bp === BMIN) g.warn = 'Reaches the lane edge'; }
      else { bp = clampB(L.ac + s * (bpd - acD)); c1 = null; tan = s; }
    }
    var bT = bp + tan * (EN_D - bpd), en = Math.min(Math.max(L.en, Math.max(bT, BMIN)), BMAX);
    var c2 = [clampB(bp + tan * (EN_D - bpd) * 0.5), bpd + (EN_D - bpd) * 0.5];
    g.rel = rel; g.s = s; g.bp = bp; g.bpd = bpd; g.en = en;
    g.segs = [['L', [rel, 0], [L.ac, acD]], c1 ? ['Q', [L.ac, acD], c1, [bp, bpd]] : ['L', [L.ac, acD], [bp, bpd]], ['Q', [bp, bpd], c2, [en, EN_D]]];
    g.launch = s; g.entry = (en - c2[0]) / (EN_D - c2[1]);
  }
  if (g.rel < BMIN || g.rel > BMAX) g.warn = 'Release works out off the lane (' + fmtB(g.rel) + ')';
  g.gap = L.ft - g.rel;   // stance -> release, inferred (drift + ball offset together)
  g.slide = g.rel + BALL_OFFSET;   // slide foot: about 7 boards to the non-ball side of the release (inferred)
  g.drift = L.ft - g.slide;        // stance -> slide (inferred)
  return g;
}
function deg(slope) { return Math.atan(slope * 1.0667 / 12) * 180 / Math.PI; }   // board 1.0667 in, foot 12 in

/* lane drawing */
var BW = 10, X0 = 10, Y60 = 170, FTU = 20, FOULY = Y60 + 60 * FTU, VBW = 410, VBH = FOULY + 15 * FTU + 30;
function bx(b) { return S.hand === 'right' ? X0 + (39.5 - b) * BW : X0 + (b - 0.5) * BW; }
function xb(x) { return S.hand === 'right' ? 39.5 - (x - X0) / BW : (x - X0) / BW + 0.5; }
function dy(d) { return FOULY - d * FTU; }
function yd(y) { return (FOULY - y) / FTU; }
function P(pt) { return bx(pt[0]).toFixed(1) + ',' + dy(pt[1]).toFixed(1); }
function pathD(g) {
  var d = '';
  g.segs.forEach(function (sg, i) {
    if (i === 0) d += 'M' + P(sg[1]);
    d += sg[0] === 'L' ? ' L' + P(sg[2]) : ' Q' + P(sg[2]) + ' ' + P(sg[3]);
  });
  return d;
}
var LANES = {};   // key -> lane state {style, ft, ac, bp, bpd, en, mask|null, kind:'spare'|'strike', src, ghost, actual}
function laneHTML(key) {
  return '<div class="lanesec"><div class="lanecol"><svg id="svg-' + key + '" data-lane="' + key + '" viewBox="0 0 ' + VBW + ' ' + VBH + '" xmlns="http://www.w3.org/2000/svg"><g id="dyn-' + key + '"></g><rect x="0" y="0" width="' + VBW + '" height="' + VBH + '" fill="transparent"/></svg></div><div class="panel" id="panel-' + key + '"></div></div>';
}
function drawLane(key) {
  var el = document.getElementById('dyn-' + key); if (!el) return;
  var L = LANES[key], g = geo(L), h = '', LX0 = X0, LX1 = X0 + 39 * BW;
  L._g = g;
  h += '<defs><linearGradient id="wd-' + key + '" x1="0" x2="1"><stop offset="0" stop-color="#2a2218"/><stop offset="0.5" stop-color="#33291c"/><stop offset="1" stop-color="#2a2218"/></linearGradient>' +
    '<filter id="gl-' + key + '" filterUnits="userSpaceOnUse" x="0" y="0" width="' + VBW + '" height="' + VBH + '"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
  h += '<rect x="0" y="0" width="' + VBW + '" height="' + VBH + '" fill="#0a0b0d"/>';
  h += '<rect x="' + LX0 + '" y="0" width="' + (39 * BW) + '" height="' + FOULY + '" fill="url(#wd-' + key + ')"/>';
  h += '<rect x="' + LX0 + '" y="' + FOULY + '" width="' + (39 * BW) + '" height="' + (VBH - FOULY) + '" fill="#211b14"/>';
  for (var b = 1; b < 39; b++) { var x = LX0 + b * BW; h += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + VBH + '" stroke="rgba(0,0,0,' + (b % 5 === 0 ? 0.35 : 0.18) + ')" stroke-width="1"/>'; }
  h += '<line x1="' + LX0 + '" y1="' + Y60 + '" x2="' + LX1 + '" y2="' + Y60 + '" stroke="rgba(255,255,255,0.08)"/>';
  [10, 30].forEach(function (rb) { h += '<rect x="' + (bx(rb) - 3) + '" y="' + dy(43) + '" width="6" height="' + (9 * FTU) + '" rx="3" fill="rgba(0,0,0,0.45)"/>'; });
  [5, 10, 15, 20, 25, 30, 35].forEach(function (ab) { var x = bx(ab), y = dy(arrowFt(ab)); h += '<path d="M' + (x - 7) + ',' + (y + 16) + ' L' + x + ',' + (y - 6) + ' L' + (x + 7) + ',' + (y + 16) + ' Z" fill="rgba(0,0,0,0.5)"/>'; });
  [3, 5, 8, 11, 14, 26, 29, 32, 35, 37].forEach(function (db) { h += '<circle cx="' + bx(db) + '" cy="' + dy(7) + '" r="3.2" fill="rgba(0,0,0,0.5)"/>'; });
  h += '<line x1="0" y1="' + FOULY + '" x2="' + VBW + '" y2="' + FOULY + '" stroke="rgba(255,255,255,0.85)" stroke-width="3"/>';
  [3, 5, 10, 15, 20, 25, 30, 35, 37].forEach(function (db) { [3, 12, 15].forEach(function (f) { h += '<circle cx="' + bx(db) + '" cy="' + (FOULY + f * FTU) + '" r="3" fill="rgba(0,0,0,0.5)"/>'; }); });
  [10, 20, 30, 40, 50].forEach(function (f) { h += '<text x="' + (LX0 + 4) + '" y="' + (dy(f) + 4) + '" font-size="13" fill="rgba(255,255,255,0.28)" font-family="-apple-system,sans-serif" font-weight="700">' + f + '</text>'; });
  // pin deck: board positions and pin width are true; the rows are spread (true gap 10.4 in would draw them on top of each other on this compressed lane)
  var ds = deckState(L, g), aligned = ds ? ds.pins : [], dcol = ds && ds.type === 'between' ? '#5EEAD4' : '#FFD54A', dfill = ds && ds.type === 'between' ? 'rgba(94,234,212,0.16)' : 'rgba(255,213,74,0.20)';
  if (ds && ds.type === 'on') { var ax = bx(ds.boards[0]); h += '<rect x="' + (ax - BW / 2) + '" y="0" width="' + BW + '" height="' + FOULY + '" fill="' + dfill + '"/><line x1="' + ax + '" y1="0" x2="' + ax + '" y2="' + FOULY + '" stroke="rgba(255,213,74,0.55)" stroke-width="1.5" stroke-dasharray="6 6"/>'; }
  if (ds && ds.type === 'between') { var x1 = bx(ds.boards[0]), x2 = bx(ds.boards[1]), xl = Math.min(x1, x2), xr = Math.max(x1, x2); h += '<rect x="' + xl + '" y="0" width="' + (xr - xl) + '" height="' + FOULY + '" fill="' + dfill + '"/>' + [xl, xr].map(function (x) { return '<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + FOULY + '" stroke="rgba(94,234,212,0.55)" stroke-width="1.5" stroke-dasharray="6 6"/>'; }).join(''); }
  h += '<rect x="' + LX0 + '" y="' + (Y60 - 3 * PIN_ROW_U - PIN_R - 10) + '" width="' + (39 * BW) + '" height="' + (3 * PIN_ROW_U + 2 * PIN_R + 20) + '" fill="rgba(255,255,255,0.03)"/>';
  for (var p = 1; p <= 10; p++) {
    var px = bx(pinBoard(p)), py = Y60 - PIN_ROW[p] * PIN_ROW_U, on = L.mask == null || (L.mask & (1 << (p - 1))), al = aligned.indexOf(p) >= 0;
    if (al) h += '<circle cx="' + px + '" cy="' + py + '" r="' + (PIN_R + 6) + '" fill="none" stroke="' + dcol + '" stroke-width="4" filter="url(#gl-' + key + ')"/>';
    h += on ? '<circle cx="' + px + '" cy="' + py + '" r="' + PIN_R + '" fill="#F3EBD3" stroke="' + (L.mask != null ? 'var(--gold)' : 'rgba(0,0,0,0.35)') + '" stroke-width="' + (L.mask != null ? 3 : 1.5) + '"/><text x="' + px + '" y="' + (py + 6) + '" font-size="17" font-weight="800" fill="#6b5a3a" text-anchor="middle" font-family="-apple-system,sans-serif">' + p + '</text>'
      : '<circle cx="' + px + '" cy="' + py + '" r="' + (PIN_R - 2) + '" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="2" stroke-dasharray="3 3"/>';
  }
  if (ds) { var ord = aligned.slice().sort(function (p, q) { return p - q; }), tb = ds.type === 'on' ? ds.boards[0] : (ds.boards[0] + ds.boards[1]) / 2, tx = bx(tb), left = tx > VBW / 2, lab = ds.type === 'on' ? 'On ' + ord.join('-') + ' pin' : 'Between ' + ord.join('-'); h += '<text x="' + (tx + (left ? -PIN_R - 10 : PIN_R + 10) * (ds.type === 'on' ? 1 : 0)) + '" y="' + (Y60 - 3 * PIN_ROW_U - PIN_R - 14) + '" font-size="19" font-weight="800" fill="' + dcol + '" text-anchor="' + (ds.type === 'on' ? (left ? 'end' : 'start') : 'middle') + '" font-family="-apple-system,sans-serif" stroke="#0b0c0e" stroke-width="4" paint-order="stroke">' + lab + '</text>'; }
  if (L.ghost) h += '<path d="' + pathD(geo(L.ghost)) + '" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="3" stroke-dasharray="10 8"/>';
  if (L.actual) h += '<path d="' + pathD(geo(L.actual)) + '" fill="none" stroke="' + (L.actual.ok ? '#3DDC84' : 'var(--red)') + '" stroke-width="4" stroke-dasharray="12 8" opacity="0.9"/>';
  // walk: stance -> slide foot, then the ball offset to the release point
  var sx = bx(L.ft), rx = bx(g.rel), slx = bx(clampB(g.slide)), RH = S.hand === 'right';
  var txt = function (x, y, t, anc, sz, col) { return '<text x="' + x + '" y="' + y + '" font-size="' + (sz || 20) + '" font-weight="800" fill="' + (col || '#fff') + '" text-anchor="' + anc + '" font-family="-apple-system,sans-serif" stroke="#0b0c0e" stroke-width="4" paint-order="stroke">' + t + '</text>'; };
  h += '<line x1="' + sx + '" y1="' + dy(FT_D) + '" x2="' + slx + '" y2="' + (FOULY + 4) + '" stroke="' + (L._hl === 'stance' ? HL_COL.stance : 'rgba(255,255,255,0.45)') + '" stroke-width="' + (L._hl === 'stance' ? 5 : 3) + '" stroke-dasharray="8 8"/>';
  var es = estStance(g);
  if (es != null) { var ex = bx(es), ey = dy(FT_D); h += '<circle cx="' + ex + '" cy="' + ey + '" r="15" fill="none" stroke="' + HL_COL.stance + '" stroke-width="4" stroke-dasharray="6 5"/>' + txt(ex + ((S.hand === 'right') === (ex > VBW / 2) ? -22 : 22), ey + 44, '\u2248St ' + fmtB(es), (S.hand === 'right') === (ex > VBW / 2) ? 'end' : 'start', 19, HL_COL.stance); }
  h += '<rect x="' + (slx - 8) + '" y="' + (FOULY + 4) + '" width="16" height="30" rx="8" fill="none" stroke="rgba(255,255,255,0.8)" stroke-width="3" stroke-dasharray="5 4"/>';
  h += '<line x1="' + slx + '" y1="' + (FOULY + 18) + '" x2="' + rx + '" y2="' + (FOULY + 18) + '" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>';
  var hc = L._hl && L._hl !== 'stance' ? HL_COL[L._hl] : null;
  h += '<path id="plan-' + key + '" d="' + pathD(g) + '" fill="none" stroke="' + (L._hl === 'all' ? hc : '#4BE08A') + '" stroke-width="6" stroke-linecap="round" filter="url(#gl-' + key + ')"/>';
  if (L._hl === 'launch') h += '<path d="' + segPath(g.segs.slice(0, 1)) + '" fill="none" stroke="' + hc + '" stroke-width="8" stroke-linecap="round"/>';
  if (L._hl === 'down' && g.segs.length > 1) h += '<path d="' + segPath(g.segs.slice(1)) + '" fill="none" stroke="' + hc + '" stroke-width="8" stroke-linecap="round"/>';
  h += '<circle cx="' + rx + '" cy="' + FOULY + '" r="11" fill="' + (g.inf.rel ? '#0b0c0e' : '#4BE08A') + '" stroke="#4BE08A" stroke-width="4" stroke-dasharray="' + (g.inf.rel ? '5 4' : 'none') + '"/>';
  var relRight = (rx < slx);   /* label the release on the far side from the slide foot */
  h += txt(rx + (relRight ? -16 : 16), FOULY + 58, 'Rel ' + fmtB(g.rel), relRight ? 'end' : 'start', 19, 'var(--gold)');
  h += txt(slx + (relRight ? 14 : -14), FOULY + 58, 'Sl ' + fmtB(g.slide), relRight ? 'start' : 'end', 19, 'rgba(255,255,255,0.8)');
  L.handles = [];
  var pt = function (name, b, d, lbl, hollow) {
    var x = bx(b), y = dy(d); L.handles.push({ name: name, x: x, y: y });
    var right = S.hand === 'right' ? !(x > VBW - 150) : (x < 150);
    var lx = right ? x + 20 : x - 20, anc = right ? 'start' : 'end';
    return '<circle cx="' + x + '" cy="' + y + '" r="13" fill="' + (hollow ? '#0b0c0e' : '#4BE08A') + '" stroke="' + (hollow ? '#4BE08A' : '#0b0c0e') + '" stroke-width="' + (hollow ? 5 : 4) + '"/><text x="' + lx + '" y="' + (y + 8) + '" font-size="22" font-weight="800" fill="#fff" text-anchor="' + anc + '" font-family="-apple-system,sans-serif" stroke="#0b0c0e" stroke-width="5" paint-order="stroke">' + lbl + '</text>';
  };
  h += pt('ft', L.ft, FT_D, 'Ft ' + fmtB(L.ft), true);
  h += pt('ac', L.ac, g.acD, 'Ac ' + fmtB(L.ac));
  if (L.style !== 'straight') h += pt('bp', g.bp, g.bpd, 'Bp ' + fmtB(g.bp) + ' @' + Math.round(g.bpd));
  h += pt('en', g.en, L.style === 'straight' ? g.endD : EN_D, 'En ' + fmtB(g.en));
  el.innerHTML = h;
}
function laneSync(key) {
  var L = LANES[key], g = L._g || geo(L);
  if (L.style !== 'straight') { if (!g.inf.bp) L.bp = half(g.bp); L.bpd = Math.round(g.bpd); L.en = half(g.en); }
  else if (!g.inf.en) L.en = half(g.en);
}
function renderPanel(key) {
  var L = LANES[key], g = geo(L), el = document.getElementById('panel-' + key); if (!el) return;
  var h = '';
  if (key === 'prv') {
    if (L.kind === 'spare') { var l = LV[L.leaveId]; h += '<div class="lt" onclick="PR.openPicker(\'' + key + '\')">' + miniHTML(l.mask) + '<b>' + esc(leaveName(l)) + '</b><span class="tiny">change</span></div>'; }
    else { var z = L.zoneId ? zoneById(L.zoneId) : null; h += '<div class="lt" onclick="PR.openZones(\'' + key + '\')">\u{1F3B3}<b style="font-size:13px">' + esc(z ? z.name : 'Custom line') + '</b></div>'; }
  }
  h += '<div class="srow"><div class="seg sm stp"><div class="' + (L.style === 'straight' ? 'sel' : '') + '" onclick="PR.laneStyle(\'' + key + '\',\'straight\')">Straight</div><div class="' + (L.style !== 'straight' ? 'sel' : '') + '" onclick="PR.laneStyle(\'' + key + '\',\'hook\')">Hook</div></div>' +
    '<b class="shb" onclick="PR.laneShift(\'' + key + '\',1)" title="Move the line 1 board left">\u25C0</b><b class="shb" onclick="PR.laneShift(\'' + key + '\',-1)" title="Move the line 1 board right">\u25B6</b></div>' +
    '<div class="srow" style="gap:5px"><span class="btn-pill sm" style="flex:1 1 0;min-width:0;padding:6px 2px;font-size:12px;white-space:nowrap;justify-content:center" onclick="PR.laneDefault(\'' + key + '\')">\u21BA Default</span><span class="btn-pill sm" style="flex:1 1 0;min-width:0;padding:6px 2px;font-size:12px;white-space:nowrap;justify-content:center" onclick="PR.laneStraighten(\'' + key + '\')">0\u00b0 line</span><span class="btn-pill sm" style="flex:1 1 0;min-width:0;padding:6px 2px;font-size:12px;white-space:nowrap;justify-content:center;color:' + HL_COL.stance + '" onclick="PR.openDrift(\'' + key + '\')">Drift</span></div>';
  h += '<div class="mgrid">' + wheelHTML(key, 'ft', 'Stance') + wheelHTML(key, 'ac', 'Target') +
    (L.style !== 'straight' ? wheelHTML(key, 'bp', 'Bkpt') + wheelHTML(key, 'bpd', 'Bkpt ft') : '') +
    wheelHTML(key, 'en', 'Entry') + wheelHTML(key, 'rel', 'Release') + '</div>';
  h += '<div class="angrow" id="ang-' + key + '" onclick="PR.openInferInfo(\'' + key + '\')"></div>';
  h += '<div class="warn" id="warn-' + key + '"></div>';
  if (key === 'prv') {
    var srcTxt = L.src === 'stored' ? '<span class="pill pill-teal">Stored</span>' : L.src === 'edited' ? '<span class="pill pill-gold">Edited</span>' : '<span class="pill pill-dim">None stored</span>';
    h += '<div class="row" style="gap:6px;flex-wrap:wrap" id="src-' + key + '">' + srcTxt + (L.src === 'edited' && L.ghost ? '<span class="btn-pill sm" onclick="PR.laneReset(\'' + key + '\')">Stored</span>' : '') + '<span class="btn-pill sm" onclick="PR.laneSave(\'' + key + '\')">Save</span><span class="btn-pill sm" onclick="PR.openSetups(\'' + key + '\')">Setups' + (setupsOf(L.kind, L.leaveId).length ? ' \u00b7 ' + setupsOf(L.kind, L.leaveId).length : '') + '</span></div>' + (curSetupId(L) && setupById(L.kind, curSetupId(L)) ? '<div class="tiny">Setup: <b style="color:var(--t1)">' + esc(setupById(L.kind, curSetupId(L)).name) + '</b>' + (L.src === 'edited' ? ' (edited)' : '') + '</div>' : '');
  }
  el.innerHTML = h + (key === 'prl' ? '<div id="pr-entry-col"></div>' : '');
  wheelsInit(key);
  panelLive(key, null);
  if (key === 'prl') renderEntry();
}
/* ---- scroll wheels (like the board drums in Focus Mode) ---- */
var WH_H = 24, WH_BOARDS = [], WH_FT = [];
(function () { for (var b = 0.5; b <= 39.5; b += 0.5) WH_BOARDS.push(b); for (var f = 20; f <= 56; f++) WH_FT.push(f); })();
function wheelVals(f) { return f === 'bpd' ? WH_FT : WH_BOARDS; }
function wheelHTML(key, f, label) {
  var vals = wheelVals(f);
  return '<div class="mt" id="mt-' + key + '-' + f + '"><div class="ml">' + label + '<i class="tg inf">INF</i></div><div class="whw"><div class="wh" id="wh-' + key + '-' + f + '" data-key="' + key + '" data-f="' + f + '"><div class="whp"></div>' +
    vals.map(function (v) { return '<div class="whi">' + (f === 'bpd' ? v : fmtB(v)) + '</div>'; }).join('') + '<div class="whp"></div></div></div></div>';
}
function wheelCur(key, f) {
  var L = LANES[key], g = L._g || geo(L);
  return f === 'ft' ? L.ft : f === 'ac' ? L.ac : f === 'bp' ? g.bp : f === 'bpd' ? Math.round(g.bpd) : f === 'en' ? g.en : g.rel;
}
function wheelIdx(f, v) { var vals = wheelVals(f), best = 0, bd = 1e9; vals.forEach(function (x, i) { var d = Math.abs(x - v); if (d < bd) { bd = d; best = i; } }); return best; }
function wheelSet(el, f, v) {
  var i = wheelIdx(f, v); if (el._i === i) return;
  el._i = i; el._prog = true; el.scrollTop = i * WH_H;
  clearTimeout(el._pt); el._pt = setTimeout(function () { el._prog = false; }, 120);
}
function wheelsInit(key) {
  ['ft', 'ac', 'bp', 'bpd', 'en', 'rel'].forEach(function (f) {
    var el = document.getElementById('wh-' + key + '-' + f); if (!el) return;
    el._i = -1; wheelSet(el, f, wheelCur(key, f));
    el.addEventListener('scroll', function () {
      if (el._prog) return;
      if (el._raf) return;
      el._raf = requestAnimationFrame(function () {
        el._raf = 0;
        var i = Math.max(0, Math.min(wheelVals(f).length - 1, Math.round(el.scrollTop / WH_H)));
        if (i === el._i) return;
        el._i = i; setField(key, f, wheelVals(f)[i]);
        LANES[key]._hl = hlFor(f); hlFlash(key, hlFor(f)); laneSync(key); panelLive(key, f);
      });
    }, { passive: true });
  });
}
function setField(key, f, v) {
  var L = LANES[key];
  if (f === 'ft' || f === 'ac') L[f] = v;
  else if (f === 'bp') { L.bp = v; L.rel = null; }
  else if (f === 'bpd') L.bpd = v;
  else if (f === 'en') { L.en = v; if (L.style === 'straight') L.rel = null; }
  else if (f === 'rel') L.rel = v;
  L.src = 'edited';
}
/* refresh the readouts without rebuilding the panel (so a wheel being scrolled is never replaced) */
function panelLive(key, skip) {
  var L = LANES[key], g = L._g || geo(L);
  ['ft', 'ac', 'bp', 'bpd', 'en', 'rel'].forEach(function (f) {
    var el = document.getElementById('wh-' + key + '-' + f); if (!el) return;
    if (f !== skip) wheelSet(el, f, wheelCur(key, f));
    var inf = (f === 'rel' && g.inf.rel) || (f === 'bp' && g.inf.bp) || (f === 'en' && g.inf.en);
    var mt = document.getElementById('mt-' + key + '-' + f); if (mt) mt.classList.toggle('isinf', !!inf);
  });
  var a = document.getElementById('ang-' + key);
  var es = estStance(g);
  if (a) a.innerHTML = '<span>Launch <b>' + Math.abs(deg(g.launch)).toFixed(1) + '\u00b0</b></span><span>Entry <b>' + Math.abs(deg(g.entry)).toFixed(1) + '\u00b0</b></span>' + (es != null ? '<span style="color:' + HL_COL.stance + '">\u2248St <b style="color:' + HL_COL.stance + '">' + fmtB(es) + '</b></span>' : '<span>Drift <b>' + fmtB(Math.abs(g.drift)) + '</b></span>');
  var w = document.getElementById('warn-' + key); if (w) { w.textContent = g.warn || ''; w.style.display = g.warn ? '' : 'none'; }
  var sr = document.getElementById('src-' + key);
  if (sr && L.src === 'edited' && !sr._ed) { sr._ed = 1; sr.firstChild.outerHTML = '<span class="pill pill-gold">Edited</span>'; }
}

function laneRender(key) { drawLane(key); laneSync(key); renderPanel(key); if (LANES[key].onChange) LANES[key].onChange(); }
function laneEdited(key) { var L = LANES[key]; L.src = 'edited'; laneRender(key); }
function laneAdj(key, f, d) {
  var L = LANES[key], g = L._g || geo(L);
  if (f === 'bpd') L.bpd = Math.max(20, Math.min(56, g.bpd + d));
  else if (f === 'rel') L.rel = half(clampB(g.rel) + d);                         // bowler sets the release; Bp (or En) becomes inferred
  else if (f === 'bp') { L.bp = clampB(g.bp + d); L.rel = null; }                // bowler sets the breakpoint; release inferred again
  else if (f === 'en') { L.en = clampB(g.en + d); if (L.style === 'straight') L.rel = null; }
  else L[f] = clampB(L[f] + d);
  laneEdited(key);
}
function laneShift(key, d) {   // move the whole line left/right as one unit (d > 0 = left for the bowler's hand)
  var L = LANES[key], g = L._g || geo(L);
  var dd = S.hand === 'right' ? d : -d;   // board numbers run from the bowler's own side
  var pts = [L.ft, L.ac, g.en, g.rel].concat(L.style !== 'straight' ? [g.bp] : []);
  var lo = Math.min.apply(null, pts), hi = Math.max.apply(null, pts);
  dd = Math.max(BMIN - lo, Math.min(BMAX - hi, dd));
  if (!dd) { toast('At the lane edge'); return; }
  shiftBy(L, g, dd); laneEdited(key); hlFlash(key, 'all');
}
function shiftBy(L, g, dd) {
  L.ft = half(L.ft + dd); L.ac = half(L.ac + dd); L.en = half(g.en + dd);
  if (L.style !== 'straight') { L.bp = g.inf.bp ? null : half(g.bp + dd); L.bpd = g.bpd; }
  if (L.rel != null) L.rel = half(L.rel + dd);
}
function laneStyle(key, st) {
  var L = LANES[key]; if (L.style === st) return;
  if (L.kind === 'spare') { setSpareLane(key, L.leaveId, st); return; }
  L.style = st; laneRender(key);
}
/* spare lane from stored markers */
function spareMarkers(leaveId, style) {
  var a = savedAlign(leaveId, style), m = LV[leaveId].mask, aim = aimBoard(m);
  if (a) return { ft: a.sb, ac: a.tb, bp: a.bp == null ? null : a.bp, bpd: a.bpd || 40, en: a.en == null ? aim : a.en, rel: a.rel == null ? null : a.rel, src: 'stored' };
  var lr = DATA.laneRef.odd;
  return { ft: lr.sb + (lr.sbHalf ? 0.5 : 0), ac: lr.tb + (lr.tbHalf ? 0.5 : 0), bp: null, bpd: 40, en: aim, src: 'none' };
}
function setSpareLane(key, leaveId, style) {
  var old = LANES[key] || {};
  style = style || 'straight';   // spare setups default to straight targeting
  var m = spareMarkers(leaveId, style);
  var L = { kind: 'spare', leaveId: leaveId, mask: LV[leaveId].mask, style: style, ft: m.ft, ac: m.ac, bp: m.bp, bpd: m.bpd, en: m.en, rel: m.rel == null ? null : m.rel, src: m.src, onChange: old.onChange, actual: null };
  L.ghost = m.src === 'stored' ? { style: style, ft: m.ft, ac: m.ac, bp: m.bp, bpd: m.bpd, en: m.en, rel: m.rel } : null;
  LANES[key] = L;
  if (document.getElementById('dyn-' + key)) laneRender(key);
}
function setStrikeLane(key, zone, style) {
  var old = LANES[key] || {};
  var L = { kind: 'strike', zoneId: zone ? zone.id : null, mask: null, style: style || 'hook', ft: zone.ft, ac: zone.ac, bp: zone.bp, bpd: zone.bpd || 40, en: zone.en || 17.5, src: zone.id ? 'stored' : 'edited', onChange: old.onChange, actual: null };
  L.ghost = zone.id ? { style: L.style, ft: zone.ft, ac: zone.ac, bp: zone.bp, bpd: zone.bpd || 40, en: zone.en || 17.5 } : null;
  LANES[key] = L;
  if (document.getElementById('dyn-' + key)) laneRender(key);
}
function laneReset(key) { var L = LANES[key]; if (L.kind === 'spare') setSpareLane(key, L.leaveId, L.style); else { var z = S.zones.filter(function (x) { return x.id === L.zoneId; })[0]; if (z) setStrikeLane(key, z, L.style); } toast('Back to stored markers'); }
function laneSave(key) {
  var L = LANES[key];
  if (L.kind === 'spare') {
    var l = LV[L.leaveId], old = savedAlign(L.leaveId, L.style);
    openModal('<div class="modal-title">Store markers for ' + esc(leaveName(l)) + ' (' + L.style + ')?</div><div class="muted" style="margin-bottom:10px;line-height:1.45">These load whenever this leave is picked, here and in games (Leave Library alignment).</div>' +
      '<table class="t"><tr><th></th><th>Stored</th><th>New</th></tr>' + [['Foot', old && old.sb, L.ft], ['Target', old && old.tb, L.ac], ['Breakpoint', old && old.bp, L.style === 'straight' ? null : L.bp], ['Bp ft', old && old.bpd, L.style === 'straight' ? null : L.bpd], ['Entry', old && old.en, L.en]].map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + fmtB(r[1]) + '</td><td style="color:var(--teal);font-weight:800">' + fmtB(r[2]) + '</td></tr>'; }).join('') + '</table>' +
      '<div style="margin-top:12px"><button class="btn btn-primary" onclick="PR.doSaveSpare(\'' + key + '\')">Store markers</button><button class="btn btn-secondary" onclick="PR.closeModal()">Cancel</button></div>');
  } else {
    openModal('<div class="modal-title">Save this strike line as a setup</div><label class="flabel">Setup name</label><input class="finput" id="zn" value="' + esc(fmtB(L.ft) + ' / ' + fmtB(L.ac)) + '"><div style="margin-top:12px"><button class="btn btn-primary" onclick="PR.doSaveZone(\'' + key + '\',document.getElementById(\'zn\').value)">Save setup</button>' + (L.zoneId ? '<button class="btn btn-secondary" onclick="PR.doSaveZone(\'' + key + '\',null)">Update current setup</button>' : '') + '<button class="btn btn-secondary" onclick="PR.closeModal()">Cancel</button></div>');
  }
}
function storeSpare(leaveId, style, v) {   /* writes the app's spare alignment for this leave + style (Leave Library) */
  var rows = saRows(), rec = rows.filter(function (a) { return a.leaveID === leaveId && a.style === style; })[0];
  if (!rec) { rec = { leaveID: leaveId, style: style, focalTarget: null, ballID: null, notes: '' }; rows.push(rec); }
  rec.sb = v.ft; rec.tb = v.ac; rec.rel = v.rel == null ? null : v.rel; rec.bp = style === 'straight' || v.rel != null ? null : v.bp; rec.bpd = style === 'straight' ? null : v.bpd; rec.en = v.en; rec.updatedAt = new Date().toISOString();
  if (style === 'straight' && v.ballID) rec.ballID = v.ballID;
  try { localStorage.setItem('bowlingdb_spare_alignments', JSON.stringify(rows)); } catch (e) { toast('Could not save the alignment'); }
}
function doSaveSpare(key) { var L = LANES[key]; storeSpare(L.leaveId, L.style, L); closeModal(); setSpareLane(key, L.leaveId, L.style); toast('Markers stored'); }
function doSaveZone(key, name) {
  var L = LANES[key], z;
  if (name == null) { z = S.zones.filter(function (x) { return x.id === L.zoneId; })[0]; }
  else { z = { id: S.ids.zone++, name: name || 'Zone' }; S.zones.push(z); }
  var v = lineOf(L); Object.keys(v).forEach(function (k) { z[k] = v[k]; }); save(); closeModal(); loadSetup(key, z.id); if (key === 'prv') renderDash(); toast('Setup saved');
}

/* ---- dragging the four points (one static hit layer per svg; nothing under the finger is rebuilt) ---- */
var DRAG = null;
function svgPt(svg, cx, cy) { var p = svg.createSVGPoint(); p.x = cx; p.y = cy; var r = p.matrixTransform(svg.getScreenCTM().inverse()); return [r.x, r.y]; }
function laneOf(t) { var svg = t && t.closest ? t.closest('svg[data-lane]') : null; return svg; }
function hit(key, p) {
  var L = LANES[key], best = null, bd = 46; (L.handles || []).forEach(function (h) { var d = Math.hypot(h.x - p[0], h.y - p[1]); if (d < bd) { bd = d; best = h.name; } });
  if (best) return best;
  var el = document.getElementById('plan-' + key); if (!el || !el.getTotalLength) return null;
  var len = el.getTotalLength();
  for (var i = 0; i <= len; i += 10) { var q = el.getPointAtLength(i); if (Math.hypot(q.x - p[0], q.y - p[1]) < 26) return 'line'; }
  return null;
}
document.addEventListener('touchstart', function (e) {
  var svg = laneOf(e.target); if (!svg || e.touches.length > 1) return;
  var t = e.touches[0]; if (hit(svg.getAttribute('data-lane'), svgPt(svg, t.clientX, t.clientY))) e.preventDefault();
}, { passive: false });
document.addEventListener('pointerdown', function (e) {
  var svg = laneOf(e.target); if (!svg) return;
  var key = svg.getAttribute('data-lane'), p = svgPt(svg, e.clientX, e.clientY), h = hit(key, p);
  if (!h) return;
  e.preventDefault(); LANES[key]._hl = hlFor(h); DRAG = { key: key, h: h, svg: svg, x0: p[0], L0: JSON.parse(JSON.stringify(LANES[key], function (k, v) { return k === '_g' || k === 'onChange' || k === 'ghost' || k === 'actual' ? undefined : v; })), g0: LANES[key]._g };
  try { svg.lastElementChild.setPointerCapture(e.pointerId); } catch (x) {}
}, { passive: false });
document.addEventListener('pointermove', function (e) {
  if (!DRAG) return; e.preventDefault();
  var L = LANES[DRAG.key], p = svgPt(DRAG.svg, e.clientX, e.clientY), b = half(clampB(xb(p[0])));
  if (DRAG.h === 'line') {
    var a = DRAG.L0, g0 = DRAG.g0, pts = [a.ft, a.ac, g0.en, g0.rel].concat(a.style !== 'straight' ? [g0.bp] : []);
    var dd = half(xb(p[0]) - xb(DRAG.x0));
    dd = Math.max(BMIN - Math.min.apply(null, pts), Math.min(BMAX - Math.max.apply(null, pts), dd));
    L.ft = a.ft; L.ac = a.ac; L.en = a.en; L.bp = a.bp; L.bpd = a.bpd; L.rel = a.rel;
    shiftBy(L, g0, dd);
  }
  else if (DRAG.h === 'ft') L.ft = b;
  else if (DRAG.h === 'ac') L.ac = b;
  else if (DRAG.h === 'bp') { L.bp = b; L.rel = null; L.bpd = Math.max(20, Math.min(56, Math.round(yd(p[1])))); }
  else if (DRAG.h === 'en') {
    L.en = b; if (L.style === 'straight') L.rel = null;
  }
  L.src = 'edited'; drawLane(DRAG.key); laneSync(DRAG.key); panelLive(DRAG.key, null);
}, { passive: false });
function endDrag() { if (!DRAG) return; var k = DRAG.key; DRAG = null; laneRender(k); hlFlash(k, LANES[k]._hl); }
document.addEventListener('pointerup', endDrag); document.addEventListener('pointercancel', endDrag);

/* ================= navigation & modal (the app's) ================= */
var SCR = { 's-log': 's-prlog', 's-hist': 's-prhist', 's-det': 's-prdet' };
function navTo(id) {
  if (id === 's-dash') { root._openTab = 'pr'; root.navTo('s-open'); return; }
  root.navTo(SCR[id] || id);
}
function navBack() { root.navBack(); }
function onScreen(id) { return root.getCurrentScreen() === (SCR[id] || id); }
function openModal(h) { root.openModal('<div class="prx">' + h + '</div>'); }
function closeModal() { root.closeModal(); }
function toast(m) { root.toast(m); }

/* ================= stats ================= */
function practiceSpareStats() {
  var by = {};
  S.sessions.forEach(function (s) { if (s.Type !== 'spare') return; s.Entries.forEach(function (e) { var b = by[e.LeaveID] || (by[e.LeaveID] = [0, 0]); b[0]++; if (e.Made) b[1]++; }); });
  return by;
}
function practiceStrikeStats() {
  var by = {};
  S.sessions.forEach(function (s) { if (s.Type !== 'strike') return; s.Entries.forEach(function (e) { var k = fmtB(e.Ft) + ' / ' + fmtB(e.Ac); var b = by[k] || (by[k] = { ft: e.Ft, ac: e.Ac, n: 0, x: 0 }); b.n++; if (e.Result === 'strike') b.x++; }); });
  return by;
}
function topRows() {
  var rows = [];
  if (S.mode === 'spare') {
    if (S.src === 'games') Object.keys(DATA.hist).forEach(function (k) { var h = DATA.hist[k]; rows.push({ id: +k, n: h[0], m: h[1] }); });
    else { var p = practiceSpareStats(); Object.keys(p).forEach(function (k) { rows.push({ id: +k, n: p[k][0], m: p[k][1] }); }); }
  } else {
    if (S.src === 'games') DATA.strikeZones.forEach(function (z) { rows.push({ ft: z[0], ac: z[1], n: z[2], m: z[3] }); });
    else { var q = practiceStrikeStats(); Object.keys(q).forEach(function (k) { rows.push({ ft: q[k].ft, ac: q[k].ac, n: q[k].n, m: q[k].x }); }); }
  }
  rows.sort(function (a, b) { return S.sort === 'low' ? (a.m / a.n - b.m / b.n) || b.n - a.n : b.n - a.n; });
  if (S.sort === 'low') rows = rows.filter(function (r) { return r.n >= 5; });
  return S.chartAll ? rows : rows.slice(0, 7);
}

/* ================= DASHBOARD ================= */
var DSEL = null;
function setMode(m) { S.mode = m; DSEL = null; save(); initDashLane(); renderDash(); }
function initDashLane() {
  LANES.prv = LANES.prv || {};
  if (S.mode === 'spare') setSpareLane('prv', 10); else setStrikeLane('prv', S.zones[0]);
}
function renderDash() {
  var rows = topRows(), maxN = rows.reduce(function (a, r) { return Math.max(a, r.n); }, 1);
  var h = '<div class="row" style="margin-bottom:10px;gap:8px"><div class="seg big" style="flex:1"><div class="' + (S.mode === 'spare' ? 'sel' : '') + '" onclick="PR.setMode(\'spare\')">\u{1F3AF} Spares</div><div class="' + (S.mode === 'strike' ? 'sel' : '') + '" onclick="PR.setMode(\'strike\')">\u{1F3B3} Strikes</div></div><span class="btn-pill" onclick="PR.S.hand=PR.S.hand===\'right\'?\'left\':\'right\';PR.save();PR.initDashLane();PR.renderDash()">' + (S.hand === 'right' ? 'RH' : 'LH') + '</span></div>';
  // chart
  h += '<div class="card plain"><div class="row" style="margin-bottom:8px"><span style="font-size:15px;font-weight:800">' + (S.chartAll ? (S.mode === 'spare' ? 'All leaves' : 'All lineups') : (S.mode === 'spare' ? 'Top 7 leaves' : 'Top 7 lineups')) + '</span><span class="sp"></span>' +
    '<div class="seg sm" style="width:150px"><div class="' + (S.src === 'games' ? 'sel' : '') + '" onclick="PR.S.src=\'games\';PR.DSEL=null;PR.save();PR.renderDash()">Games</div><div class="' + (S.src === 'practice' ? 'sel' : '') + '" onclick="PR.S.src=\'practice\';PR.DSEL=null;PR.save();PR.renderDash()">Practice</div></div></div>' +
    '<div class="row" style="margin-bottom:6px;gap:6px"><span class="btn-pill' + (S.sort !== 'low' ? ' btn-pill-sel' : '') + '" onclick="PR.S.sort=\'count\';PR.save();PR.renderDash()">Most seen</span><span class="btn-pill' + (S.sort === 'low' ? ' btn-pill-sel' : '') + '" onclick="PR.S.sort=\'low\';PR.save();PR.renderDash()">Lowest %</span><span class="btn-pill' + (S.chartAll ? ' btn-pill-sel' : '') + '" onclick="PR.S.chartAll=!PR.S.chartAll;PR.DSEL=null;PR.save();PR.renderDash()">All</span><span class="sp"></span><span class="tiny">' + (S.mode === 'spare' ? 'conversion' : 'strike %') + '</span></div>';
  if (!rows.length) h += '<div class="empty">' + (S.src === 'practice' ? 'No practice logged yet. Tap + Log.' : 'No data') + '</div>';
  else h += '<div class="bars">' + rows.map(function (r, i) {
    var p = pct(r.m, r.n), nm = S.mode === 'spare' ? miniHTML(LV[r.id].mask) + esc(leaveName(LV[r.id])) : esc(fmtB(r.ft) + '/' + fmtB(r.ac));
    return '<div class="bar' + (DSEL === i ? ' sel' : '') + '" onclick="PR.pickBar(' + i + ')"><div class="nm">' + nm + '</div><div class="tr"><div class="fl" style="width:' + p + '%"></div></div><div class="pc"><b>' + p + '%</b><small>' + r.m + '/' + r.n + '</small></div></div>';
  }).join('') + '</div>';
  if (DSEL != null && rows[DSEL]) {
    var r = rows[DSEL];
    if (S.mode === 'spare') {
      var hs = DATA.hist[r.id], st = hs ? Object.keys(hs[2]).map(function (k) { return k + ' ' + hs[2][k][1] + '/' + hs[2][k][0] + ' (' + pct(hs[2][k][1], hs[2][k][0]) + '%)'; }).join(' \u00b7 ') : '';
      h += '<div class="divider"></div><div class="row"><div style="flex:1;min-width:0"><div style="font-weight:800">' + esc(leaveName(LV[r.id])) + (hasStored(r.id) ? ' <span class="pill pill-teal">STORED</span>' : '') + '</div><div class="tiny" style="margin-top:2px">' + esc(st || 'Practice only') + '</div></div><button class="btn btn-primary btn-sm" onclick="PR.startLog(\'spare\',' + r.id + ')">Practice</button></div>';
    } else {
      h += '<div class="divider"></div><div class="row"><div style="flex:1"><div style="font-weight:800">Feet ' + fmtB(r.ft) + ' \u00b7 target ' + fmtB(r.ac) + '</div><div class="tiny">Shown on the lane below</div></div><button class="btn btn-primary btn-sm" onclick="PR.startLog(\'strike\')">Practice</button></div>';
    }
  }
  h += '<div class="tiny" style="margin-top:8px">' + (S.src === 'games' ? (S.mode === 'spare' ? 'Games: fresh-rack leaves, no-tap excluded.' : 'Games: first balls where you set the boards yourself.') : 'Practice never counts in game stats.') + ' Tap a bar to load it on the lane.</div></div>';
  // actions
  var live = S.sessions.filter(function (s) { return s.Status === 'open'; })[0];
  h += '<div class="acts"><button class="btn btn-primary" onclick="' + (live ? 'PR.resumeLog(' + live.SessionID + ')' : 'PR.startLog(PR.S.mode)') + '">' + (live ? '\u25b6 Resume log' : '+ Log') + '</button><button class="btn btn-secondary" onclick="PR.openDrill()">Routines</button><button class="btn btn-secondary" onclick="PR.navTo(\'s-hist\');PR.renderHist()">History</button></div>';
  h += trendsHTML();
  // lane
  h += '<div class="card plain" style="padding:10px"><div class="row" style="margin-bottom:8px"><span style="font-size:15px;font-weight:800">Lane</span><span class="sp"></span>' + legendHTML() + '</div>';
  if (S.mode === 'spare') h += '<div class="chips">' + COMMON.map(function (id) { return '<span class="chip' + (LANES.prv.leaveId === id ? ' cur' : '') + '" onclick="PR.setSpareLane(\'prv\',' + id + ');PR.renderDash()">' + miniHTML(LV[id].mask) + esc(leaveName(LV[id])) + (hasStored(id) ? '<small>\u25cf</small>' : '') + '</span>'; }).join('') + '<span class="chip" onclick="PR.openPicker(\'prv\')">All leaves\u2026</span></div>';
  else h += '<div class="chips">' + S.zones.map(function (z) { return '<span class="chip' + (LANES.prv.zoneId === z.id ? ' cur' : '') + '" onclick="PR.loadSetup(\'prv\',' + z.id + ');PR.renderDash()">' + esc(z.name) + '</span>'; }).join('') + '</div>';
  h += laneHTML('prv') + '</div>';
  document.getElementById('pr-dash-root').innerHTML = h;
  laneRender('prv');
}
function pickBar(i) {
  var rows = topRows(); DSEL = DSEL === i ? null : i;
  if (DSEL != null) {
    var r = rows[i];
    if (S.mode === 'spare') setSpareLane('prv', r.id);
    else setStrikeLane('prv', { id: null, ft: r.ft, ac: r.ac, bp: null, bpd: 40, en: 17.5 });
  }
  renderDash();
}

/* ================= LEAVE PICKER ================= */
var PK = null;
function openPicker(key, after) { PK = { key: key, mask: LANES[key] && LANES[key].mask ? LANES[key].mask : 0, after: after }; renderPicker(); }
function renderPicker() {
  var l = LVM[PK.mask];
  var row = function (ps) { return '<div class="pin-row">' + ps.map(function (p) { return '<button class="pin-btn ' + (PK.mask & (1 << (p - 1)) ? 'L' : '') + '" onclick="PR.PK.mask^=' + (1 << (p - 1)) + ';PR.renderPicker()">' + p + '</button>'; }).join('') + '</div>'; };
  var chips = function (ids) { return ids.filter(function (id) { return LV[id]; }).map(function (id) { return '<span class="chip' + (PK.mask === LV[id].mask ? ' cur' : '') + '" onclick="PR.PK.mask=' + PR.LV[id].mask + ';PR.renderPicker()">' + miniHTML(LV[id].mask) + esc(leaveName(LV[id])) + '</span>'; }).join(''); };
  var stored = []; saRows().forEach(function (a) { if (stored.indexOf(a.leaveID) < 0) stored.push(a.leaveID); });
  var hs = l ? DATA.hist[l.id] : null;
  openModal('<div class="modal-title">Pick a leave</div>' +
    (l ? '<div class="row"><span style="font-size:24px;font-weight:900">' + esc(leaveName(l)) + '</span>' + (l.split ? '<span class="pill pill-red">SPLIT</span>' : '') + (hasStored(l.id) ? '<span class="pill pill-teal">STORED MARKERS</span>' : '') + '</div><div class="muted" style="margin-top:2px">' + (hs ? 'Games ' + hs[1] + '/' + hs[0] + ' (' + pct(hs[1], hs[0]) + '%)' : 'No game history') + '</div>' : '<div class="muted" style="font-weight:700">Tap the pins left standing</div>') +
    '<div class="seg sm" style="margin:10px 0 4px"><div class="' + (PK.tab !== 'list' ? 'sel' : '') + '" onclick="PR.PK.tab=\'pins\';PR.renderPicker()">Pins</div><div class="' + (PK.tab === 'list' ? 'sel' : '') + '" onclick="PR.PK.tab=\'list\';PR.renderPicker()">Every leave</div></div>' +
    (PK.tab === 'list' ? leaveListHTML() :
    '<div class="pin-stage" style="margin:12px 0">' + row([7, 8, 9, 10]) + row([4, 5, 6]) + row([2, 3]) + row([1]) + '</div>' +
    '<div class="row" style="justify-content:center;margin:-4px 0 8px"><span class="tiny" style="color:var(--teal);cursor:pointer" onclick="PR.PK.mask=0;PR.renderPicker()">Clear pins</span></div>' +
    '<label class="flabel">Common</label><div class="chips">' + chips(COMMON) + '</div>' +
    '<label class="flabel">Stored markers</label><div class="chips">' + chips(stored) + '</div>') +
    '<button class="btn btn-primary" style="margin-top:8px" ' + (l ? '' : 'disabled') + ' onclick="PR.pickerUse()">Use ' + (l ? esc(leaveName(l)) : 'leave') + '</button><button class="btn btn-secondary" onclick="PR.closeModal()">Cancel</button>');
}
function leaveListHTML() {
  var rows = allLeaveRows(), q = (PK.q || '').toLowerCase().replace(/[^0-9]/g, '');
  if (q) rows = rows.filter(function (r) { return leaveName(LV[r.id]).replace(/[^0-9]/g, '').indexOf(q) >= 0; });
  return '<input class="finput" style="margin:6px 0 8px" inputmode="numeric" placeholder="Filter by pin numbers, e.g. 3610" value="' + esc(PK.q || '') + '" oninput="PR.PK.q=this.value;PR.renderPickerList()">' +
    '<div id="pr-pk-list" style="max-height:46vh;overflow-y:auto">' + leaveRowsHTML(rows) + '</div>';
}
function leaveRowsHTML(rows) {
  if (!rows.length) return '<div class="empty">No leaves match. Use the Pins tab for any combination.</div>';
  return rows.slice(0, 200).map(function (r) { var l = LV[r.id]; return '<div class="ent" onclick="PR.PK.mask=' + l.mask + ';PR.PK.tab=\'pins\';PR.renderPicker()">' + miniHTML(l.mask) + '<div style="flex:1;min-width:0"><b style="font-size:14px">' + esc(leaveName(l)) + '</b>' + (l.split ? ' <span class="pill pill-red">SPLIT</span>' : '') + (hasStored(l.id) ? ' <span class="pill pill-teal">STORED</span>' : '') + '</div><div style="text-align:right"><div style="font-weight:800;color:var(--teal);font-size:14px">' + (r.n ? pct(r.m, r.n) + '%' : '\u2014') + '</div><div class="tiny">' + (r.n ? r.m + '/' + r.n + ' games' : '') + (r.p ? (r.n ? ' \u00b7 ' : '') + r.p + ' practice' : '') + '</div></div></div>'; }).join('');
}
function renderPickerList() {
  var el = document.getElementById('pr-pk-list'); if (!el) return;
  var rows = allLeaveRows(), q = (PK.q || '').replace(/[^0-9]/g, '');
  if (q) rows = rows.filter(function (r) { return leaveName(LV[r.id]).replace(/[^0-9]/g, '').indexOf(q) >= 0; });
  el.innerHTML = leaveRowsHTML(rows);
}
function pickerUse() {
  var l = LVM[PK.mask]; if (!l) return; closeModal();
  if (PK.after) { PK.after(l.id); return; }
  setSpareLane(PK.key, l.id);
  if (PK.key === 'prv') renderDash(); else logLeaveChanged();
}
function openZones(key) {
  openModal('<div class="modal-title">Strike zones</div><div class="muted" style="margin-bottom:10px">Saved lineups. Try different zones to find the pocket.</div>' +
    S.zones.map(function (z) { return '<div class="ent" onclick="PR.closeModal();PR.setStrikeLane(\'' + key + '\',PR.S.zones.filter(function(x){return x.id===' + z.id + '})[0]);' + (key === 'prv' ? 'PR.renderDash()' : 'PR.logLeaveChanged()') + '"><div style="flex:1"><div style="font-weight:800">' + esc(z.name) + '</div><div class="tiny">Feet ' + fmtB(z.ft) + ' \u00b7 target ' + fmtB(z.ac) + (z.bp != null ? ' \u00b7 bp ' + fmtB(z.bp) + ' @ ' + z.bpd : '') + '</div></div><span class="tiny">\u203a</span></div>'; }).join('') +
    '<button class="btn btn-secondary" style="margin-top:10px" onclick="PR.closeModal()">Close</button>');
}

/* ================= DRILLS ================= */
var DR = null;
function openCustomDrill() {
  DR = S.mode === 'spare' ? { kind: 'spare', leaves: [10, 7], per: 5, perGame: 2 } : { kind: 'strike', zones: S.zones.slice(0, 2).map(function (z) { return z.id; }), per: 5, ladder: true };
  renderDrill();
}
function renderDrill() {
  var stepper = function (f, lbl, min, max) { return '<div class="step"><b onclick="PR.DR.' + f + '=Math.max(' + min + ',PR.DR.' + f + '-1);PR.renderDrill()">\u2212</b><span>' + DR[f] + '<small>' + lbl + '</small></span><b onclick="PR.DR.' + f + '=Math.min(' + max + ',PR.DR.' + f + '+1);PR.renderDrill()">+</b></div>'; };
  var h = '<div class="modal-title">' + (DR.kind === 'spare' ? 'Spare drill' : 'Zone ladder') + '</div>';
  if (DR.kind === 'spare') {
    h += '<div class="muted" style="margin-bottom:10px;line-height:1.45">Work each leave several shots in a row, then move to the next. Leaves are split across games.</div>' +
      '<label class="flabel">Leaves, in order</label><div class="chips" style="flex-wrap:wrap">' + DR.leaves.map(function (id, i) { return '<span class="chip cur">' + miniHTML(LV[id].mask) + esc(leaveName(LV[id])) + ' <span onclick="PR.DR.leaves.splice(' + i + ',1);PR.renderDrill()" style="color:var(--t3);padding-left:4px">\u2715</span></span>'; }).join('') + '<span class="chip" onclick="PR.openPicker(\'drill\',function(id){PR.DR.leaves.push(id);PR.renderDrill()})">+ Add</span></div>' +
      '<div class="row" style="gap:8px"><div style="flex:1"><label class="flabel">Shots each</label>' + stepper('per', 'shots', 1, 20) + '</div><div style="flex:1"><label class="flabel">Leaves per game</label>' + stepper('perGame', 'per game', 1, 6) + '</div></div>';
    var games = []; DR.leaves.forEach(function (id, i) { var g = Math.floor(i / DR.perGame); (games[g] = games[g] || []).push(leaveName(LV[id]) + ' \u00d7' + DR.per); });
    h += '<div class="card plain" style="margin-top:12px;padding:10px">' + games.map(function (g, i) { return '<div class="row" style="padding:3px 0"><span class="tiny" style="width:54px">GAME ' + (i + 1) + '</span><span style="font-size:13px;font-weight:700">' + esc(g.join(' \u2192 ')) + '</span></div>'; }).join('') + '<div class="tiny" style="margin-top:4px">' + DR.leaves.length * DR.per + ' shots</div></div>';
  } else {
    h += '<div class="muted" style="margin-bottom:10px;line-height:1.45">Throw each zone a few times to see which line finds the pocket. Add moves from your current line or pick saved zones.</div>' +
      '<label class="flabel">Zones, in order</label>' + DR.zones.map(function (zid, i) { var z = zoneById(zid); return '<div class="row" style="padding:6px 0;border-top:1px solid var(--border1)"><span style="flex:1;font-weight:700;font-size:14px">' + esc(z.name) + ' <span class="tiny">' + fmtB(z.ft) + '/' + fmtB(z.ac) + '</span></span><span onclick="PR.DR.zones.splice(' + i + ',1);PR.renderDrill()" style="color:var(--t3);padding:4px 8px">\u2715</span></div>'; }).join('') +
      '<div class="chips" style="margin-top:6px">' + S.zones.filter(function (z) { return DR.zones.indexOf(z.id) < 0; }).map(function (z) { return '<span class="chip" onclick="PR.DR.zones.push(' + z.id + ');PR.renderDrill()">+ ' + esc(z.name) + '</span>'; }).join('') + '<span class="chip" onclick="PR.ladderAdd(2,1)">+ 2&1 left</span><span class="chip" onclick="PR.ladderAdd(4,2)">+ 4&2 left</span><span class="chip" onclick="PR.ladderAdd(-2,-1)">+ 2&1 right</span></div>' +
      '<label class="flabel" style="margin-top:8px">Shots each</label>' + stepper('per', 'shots', 1, 20);
  }
  var n = DR.kind === 'spare' ? DR.leaves.length : DR.zones.length;
  h += '<button class="btn btn-primary" style="margin-top:14px" ' + (n ? '' : 'disabled') + ' onclick="PR.startDrill()">Start drill</button><button class="btn btn-secondary" onclick="PR.openDrill()">Back</button>';
  openModal(h);
}
function zoneById(id) { return S.zones.filter(function (z) { return z.id === id; })[0]; }
function ladderAdd(f, t) {
  var base = zoneById(DR.zones[0]) || S.zones[0];
  var z = { id: S.ids.zone++, name: (f > 0 ? f + '&' + t + ' left' : (-f) + '&' + (-t) + ' right') + ' of ' + base.name, ft: clampB(base.ft + f * (S.hand === 'right' ? 1 : -1)), ac: clampB(base.ac + t * (S.hand === 'right' ? 1 : -1)), bp: null, bpd: base.bpd || 40, en: 17.5, temp: true };
  S.zones.push(z); DR.zones.push(z.id); save(); renderDrill();
}
function startDrill() {
  var steps = DR.kind === 'spare' ? DR.leaves.map(function (id, i) { return { leaveId: id, n: DR.per, game: Math.floor(i / DR.perGame) + 1, done: 0 }; }) : DR.zones.map(function (zid, i) { return { zoneId: zid, n: DR.per, game: i + 1, done: 0 }; });
  closeModal(); startLog(DR.kind, DR.kind === 'spare' ? steps[0].leaveId : null, { routine: 'custom', name: DR.kind === 'spare' ? 'Spare drill' : 'Zone ladder', steps: steps, i: 0 });
}

/* ================= ROUTINES (v30.273): prebuilt drills ================= */
/* A routine is a Drill whose steps may carry their own lane (strike) or stance (spare),
   a goal (strike / target / make), and a rule for moving on (after n shots, on the first hit,
   or after a run of makes). Entries stay ordinary practice entries. */
var ROUTINES = [
  { id: 'arrows', kind: 'strike', name: 'Every-arrow strike', icon: '\u{1F3F9}',
    desc: 'Get to the pocket from each arrow in turn. You have to change your stance, target and speed so the ball has time to turn in from every angle.',
    cfg: { per: 5, adv: true, arrows: [5, 10, 15, 20, 25] } },
  { id: 'mark', kind: 'strike', name: 'Hit your mark', icon: '\u{1F3AF}',
    desc: 'Same line, repeated. The score is how often the ball crosses your target within one board. Builds a repeatable swing and alignment.',
    cfg: { per: 10 } },
  { id: 'speed', kind: 'strike', name: 'Speed ladder', icon: '\u23f1',
    desc: 'Same line at three speeds: slower, normal, faster. Shows how speed moves your breakpoint and entry. Log mph if you know it.',
    cfg: { per: 3 } },
  { id: 'bpladder', kind: 'strike', name: 'Breakpoint ladder', icon: '\u{1FA9C}',
    desc: 'Same target, breakpoint at 35, 40 and 45 ft. Learn how far down the lane you can push the ball and still get back to the pocket.',
    cfg: { per: 3 } },
  { id: 'compare', kind: 'strike', name: 'Compare setups', icon: '\u2696',
    desc: 'Throw two or more of your saved strike setups back to back and see which one strikes and feels best.',
    cfg: { per: 5, ids: [] } },
  { id: 'corners', kind: 'spare', name: 'Corner pins', icon: '\u{1F4CD}',
    desc: 'The two spares that cost the most pins: the 10 and the 7, straight ball, several in a row each.',
    cfg: { per: 5 } },
  { id: 'tour', kind: 'spare', name: 'Single-pin tour', icon: '\u{1F504}',
    desc: 'Every single pin across the deck, one at a time. Make it to move on (three tries each). Teaches cross-lane angles to every board.',
    cfg: { tries: 3, full: false } },
  { id: 'sys369', kind: 'spare', name: '3-6-9 system', icon: '\u{1F4D0}',
    desc: 'Spares on your ball side from your strike line: keep the target, move your feet 3, 6 and 9 boards. One system for half the deck.',
    cfg: { per: 3 } },
  { id: 'pressure', kind: 'spare', name: 'Pressure round', icon: '\u{1F3C6}',
    desc: 'Ten different spares, one shot each, scored out of 10 against your personal best. Like the tenth frame, every shot counts.',
    cfg: {} },
  { id: 'scompare', kind: 'spare', name: 'Compare setups', icon: '\u2696',
    desc: 'Pick a leave and two or more of its saved setups. Shoot each a few times and keep the line you trust.',
    cfg: { per: 5, ids: [] } },
  { id: 'streak', kind: 'spare', name: 'Make 10 in a row', icon: '\u{1F525}',
    desc: 'Pick a leave and make it ten times in a row. A miss resets the count. Accuracy through repetition.',
    cfg: { need: 10 } }
];
var RC = null;   /* routine being set up */
function routineById(id) { return ROUTINES.filter(function (r) { return r.id === id; })[0]; }
function openDrill() {
  var list = ROUTINES.filter(function (r) { return r.kind === S.mode; });
  var h = '<div class="modal-title">' + (S.mode === 'spare' ? 'Spare' : 'Strike') + ' routines</div>' +
    '<div class="muted" style="margin-bottom:10px">Prebuilt drills. Each one runs in the log form and is saved like any practice.</div>' +
    list.map(function (r) { return '<div class="ent" onclick="PR.openRoutine(\'' + r.id + '\')"><div style="font-size:24px;width:32px;text-align:center">' + r.icon + '</div><div style="flex:1;min-width:0"><div style="font-weight:800;font-size:15px">' + esc(r.name) + '</div><div class="tiny" style="line-height:1.35">' + esc(r.desc) + '</div></div><span class="tiny">\u203a</span></div>'; }).join('') +
    '<div class="ent" onclick="PR.openCustomDrill()"><div style="font-size:24px;width:32px;text-align:center">\u{1F6E0}</div><div style="flex:1"><div style="font-weight:800;font-size:15px">Build your own</div><div class="tiny">' + (S.mode === 'spare' ? 'Your leaves, shots each, leaves per game' : 'Your zones in order, shots each (zone ladder)') + '</div></div><span class="tiny">\u203a</span></div>' +
    '<button class="btn btn-secondary" style="margin-top:12px" onclick="PR.closeModal()">Close</button>';
  openModal(h);
}
function openRoutine(id) {
  var r = routineById(id); RC = JSON.parse(JSON.stringify(r.cfg)); RC.id = id;
  if (id === 'streak' || id === 'scompare') RC.leaveId = (LANES.prv && LANES.prv.kind === 'spare') ? LANES.prv.leaveId : 10;
  if (id === 'compare') RC.ids = S.zones.slice(0, 2).map(function (z) { return z.id; });
  if (id === 'scompare') RC.ids = setupsOf('spare', RC.leaveId).slice(0, 3).map(function (z) { return z.id; });
  renderRoutine();
}
function renderRoutine() {
  var r = routineById(RC.id), steps = routineSteps(RC);
  var stepper = function (f, lbl, min, max) { return '<div class="step"><b onclick="PR.RC.' + f + '=Math.max(' + min + ',PR.RC.' + f + '-1);PR.renderRoutine()">\u2212</b><span>' + RC[f] + '<small>' + lbl + '</small></span><b onclick="PR.RC.' + f + '=Math.min(' + max + ',PR.RC.' + f + '+1);PR.renderRoutine()">+</b></div>'; };
  var h = '<div class="modal-title">' + r.icon + ' ' + esc(r.name) + '</div><div class="muted" style="line-height:1.45;margin-bottom:12px">' + esc(r.desc) + '</div>';
  if (RC.id === 'arrows') {
    h += '<label class="flabel">Arrows (boards from your side)</label><div class="chips" style="flex-wrap:wrap">' + [5, 10, 15, 20, 25, 30, 35].map(function (b, i) { var on = RC.arrows.indexOf(b) >= 0; return '<span class="chip' + (on ? ' cur' : '') + '" onclick="PR.rcArrow(' + b + ')">' + (i + 1) + ' \u00b7 ' + b + '</span>'; }).join('') + '</div>' +
      '<label class="flabel">Shots per arrow (most)</label>' + stepper('per', 'shots', 1, 10) +
      '<div class="row" style="margin-top:10px"><span style="flex:1;font-size:13px">Move on after a strike</span><span class="btn-pill' + (RC.adv ? ' btn-pill-sel' : '') + '" onclick="PR.RC.adv=!PR.RC.adv;PR.renderRoutine()">' + (RC.adv ? '\u2713 Yes' : 'No') + '</span></div>';
  } else if (RC.id === 'mark' || RC.id === 'speed' || RC.id === 'corners' || RC.id === 'sys369') {
    h += '<label class="flabel">' + (RC.id === 'mark' ? 'Shots' : 'Shots each') + '</label>' + stepper('per', 'shots', 1, 20);
    if (RC.id === 'mark' || RC.id === 'speed') h += '<div class="tiny" style="margin-top:8px">Uses the line now on the dashboard lane' + (LANES.prv && LANES.prv.kind === 'strike' ? ' (stance ' + fmtB(LANES.prv.ft) + ', target ' + fmtB(LANES.prv.ac) + ')' : '') + '. Set it there first if you want a different one.</div>';
  } else if (RC.id === 'tour') {
    h += '<label class="flabel">Tries per pin</label>' + stepper('tries', 'tries', 1, 5) +
      '<div class="row" style="margin-top:10px"><span style="flex:1;font-size:13px">Full rack (this center can\'t set single pins)</span><span class="btn-pill' + (RC.full ? ' btn-pill-sel' : '') + '" onclick="PR.RC.full=!PR.RC.full;PR.renderRoutine()">' + (RC.full ? '\u2713 On' : 'Off') + '</span></div>' +
      '<div class="tiny" style="margin-top:6px;line-height:1.45">' + FULL_RACK_NOTE + '</div>';
  } else if (RC.id === 'bpladder') {
    h += '<label class="flabel">Shots at each distance</label>' + stepper('per', 'shots', 1, 10) + '<div class="tiny" style="margin-top:8px">Uses the line on the dashboard lane (target ' + fmtB(currentStrikeLine().ac) + '). Your stance is suggested again for each distance.</div>';
  } else if (RC.id === 'pressure') {
    var pb = routineBest('pressure'); h += '<div class="card plain" style="padding:10px;font-size:13px">' + (pb ? 'Personal best: <b>' + pb.txt + '</b>' : 'No pressure round yet: this one sets your personal best.') + '</div>';
  } else if (RC.id === 'compare' || RC.id === 'scompare') {
    var kindS = RC.id === 'compare' ? 'strike' : 'spare', lst = setupsOf(kindS, RC.leaveId);
    if (kindS === 'spare') { var lv = LV[RC.leaveId]; h += '<label class="flabel">Leave</label><div class="lt" onclick="PR.openPicker(\'rc\',function(id){PR.RC.leaveId=id;PR.RC.ids=PR.setupsOf(\'spare\',id).slice(0,3).map(function(z){return z.id});PR.renderRoutine()})">' + miniHTML(lv.mask) + '<b>' + esc(leaveName(lv)) + '</b><span class="tiny">change</span></div>'; }
    h += '<label class="flabel" style="margin-top:10px">Setups to compare (pick 2 or more)</label>' + (lst.length ? lst.map(function (x) { var on = RC.ids.indexOf(x.id) >= 0; return '<div class="ent" onclick="PR.rcSetup(' + x.id + ')"><span class="pill ' + (on ? 'pill-teal' : 'pill-dim') + '">' + (on ? '\u2713' : '+') + '</span><div style="flex:1;min-width:0"><div style="font-weight:800;font-size:13px">' + esc(x.name) + '</div><div class="tiny">' + esc(setupLine(x)) + '</div></div></div>'; }).join('') : '<div class="tiny">No setups saved for this ' + (kindS === 'spare' ? 'leave' : 'mode') + ' yet. Save lines from the lane (Setups) first.</div>') +
      '<label class="flabel" style="margin-top:10px">Shots each</label>' + stepper('per', 'shots', 1, 15);
  } else if (RC.id === 'streak') {
    var l = LV[RC.leaveId];
    h += '<label class="flabel">Leave</label><div class="lt" onclick="PR.openPicker(\'rc\',function(id){PR.RC.leaveId=id;PR.renderRoutine()})">' + miniHTML(l.mask) + '<b>' + esc(leaveName(l)) + '</b><span class="tiny">change</span></div>' +
      '<label class="flabel" style="margin-top:10px">Makes in a row</label>' + stepper('need', 'in a row', 3, 25);
  }
  h += '<div class="card plain" style="margin-top:12px;padding:10px">' + steps.map(function (st, i) { return '<div class="row" style="padding:3px 0;font-size:13px"><span class="tiny" style="width:22px">' + (i + 1) + '</span><span style="flex:1;font-weight:700">' + esc(st.label) + '</span><span class="tiny">' + stepRule(st) + '</span></div>'; }).join('') + '</div>';
  var minSteps = (RC.id === 'compare' || RC.id === 'scompare') ? 2 : 1;
  h += '<button class="btn btn-primary" style="margin-top:12px" ' + (steps.length >= minSteps ? '' : 'disabled') + ' onclick="PR.startRoutine()">Start</button><button class="btn btn-secondary" onclick="PR.openDrill()">Back</button>';
  openModal(h);
}
function rcSetup(id) { var i = RC.ids.indexOf(id); if (i >= 0) RC.ids.splice(i, 1); else RC.ids.push(id); renderRoutine(); }
var FULL_RACK_NOTE = 'No single-pin setting? Throw at the full rack and aim for the pin. Log by how the ball meets the lead pin: hit near its center = it would carry (Made); hit on its left or right side = it likely would not (Miss, and mark the side).';
function rcArrow(b) { var i = RC.arrows.indexOf(b); if (i >= 0) RC.arrows.splice(i, 1); else { RC.arrows.push(b); RC.arrows.sort(function (x, y) { return x - y; }); } renderRoutine(); }
function stepRule(st) {
  if (st.until === 'streak') return st.need + ' in a row';
  if (st.until === 'hit') return 'until ' + (st.goal === 'strike' ? 'a strike' : 'made') + ' \u00b7 max ' + st.n;
  return st.n + ' shot' + (st.n === 1 ? '' : 's') + (st.goal === 'target' ? ' \u00b7 score: on target' : '');
}
/* typical stance-to-release gap from your entries, else 7 (the ball offset, no drift) */
function usualGap() { var g = gapStats(); return g ? g.v : BALL_OFFSET; }
/* strike line for one arrow: breakpoint a bit outside the target, entry in the pocket; stance suggested from the inferred release */
function arrowLane(T) {
  var bp = half(Math.max(1, Math.min(T - 1.5, 0.55 * T + 0.5))), bpd = T >= 20 ? 45 : 40;
  return { style: 'hook', ac: T, bp: bp, bpd: bpd, en: 17.5 };
}
function currentStrikeLine() {
  var v = LANES.prv;
  if (v && v.kind === 'strike') return { style: v.style, ft: v.ft, ac: v.ac, bp: v.bp, bpd: v.bpd, en: v.en, rel: v.rel };
  var z = S.zones[0]; return { style: 'hook', ft: z.ft, ac: z.ac, bp: z.bp, bpd: z.bpd || 40, en: z.en || 17.5, rel: null };
}
function routineSteps(c) {
  var out = [];
  if (c.id === 'arrows') c.arrows.forEach(function (T, i) { out.push({ label: 'Arrow ' + ([5, 10, 15, 20, 25, 30, 35].indexOf(T) + 1) + ' (board ' + T + ')', lane: arrowLane(T), stanceAuto: true, n: c.per, until: c.adv ? 'hit' : 'n', goal: 'strike', game: i + 1, tip: 'Find the pocket from board ' + T + ' at the arrows. Move your feet to get there; change speed if the ball hooks too early or too late.' }); });
  else if (c.id === 'mark') { var ln = currentStrikeLine(); out.push({ label: 'Target ' + fmtB(ln.ac) + ' (\u00b11 board)', lane: ln, n: c.per, until: 'n', goal: 'target', game: 1, tip: 'Same stance, same target, every shot. Mark Target: On or 0-1 when you hit it.' }); }
  else if (c.id === 'speed') { var sl = currentStrikeLine(); [['Slower', 'a touch slower than normal'], ['Normal', 'your usual speed'], ['Faster', 'a touch faster than normal']].forEach(function (s, i) { out.push({ label: s[0] + ' \u00b7 ' + fmtB(sl.ft) + '/' + fmtB(sl.ac), lane: sl, n: c.per, until: 'n', goal: 'strike', speedTag: s[0], game: i + 1, tip: 'Throw ' + s[1] + '. Log mph if you can, and watch where the ball breaks and enters.' }); }); }
  else if (c.id === 'corners') { [10, 7].forEach(function (id, i) { if (LV[id]) out.push({ label: leaveName(LV[id]) + ' pin', leaveId: id, style: 'straight', n: c.per, until: 'n', goal: 'make', game: i + 1 }); }); }
  else if (c.id === 'tour') { (S.hand === 'right' ? [7, 4, 2, 8, 1, 5, 3, 9, 6, 10] : [10, 6, 3, 9, 1, 5, 2, 8, 4, 7]).forEach(function (p, i) { var l = LVM[1 << (p - 1)]; if (l) out.push({ label: leaveName(l) + ' pin' + (c.full ? ' (full rack)' : ''), leaveId: l.id, style: 'straight', n: c.tries, until: 'hit', goal: 'make', full: !!c.full, game: Math.floor(i / 5) + 1, tip: c.full ? 'Full rack: aim for the ' + leaveName(l) + ' pin. Made = you hit it near its center; Miss = you caught its left or right side.' : null }); }); }
  else if (c.id === 'bpladder') { var bl = currentStrikeLine(); [35, 40, 45].forEach(function (d, i) { out.push({ label: 'Breakpoint @ ' + d + ' ft \u00b7 target ' + fmtB(bl.ac), lane: { style: 'hook', ac: bl.ac, bp: bl.bp, bpd: d, en: bl.en || 17.5 }, stanceAuto: true, n: c.per, until: 'n', goal: 'strike', game: i + 1, tip: 'Same target. Get the ball to break around ' + d + ' ft: speed and launch change, the stance shown is a starting point.' }); }); }
  else if (c.id === 'pressure') { PRESSURE_SET().forEach(function (l, i) { out.push({ label: leaveName(l), leaveId: l.id, style: 'straight', n: 1, until: 'n', goal: 'make', game: 1 }); }); }
  else if (c.id === 'compare') { c.ids.forEach(function (id, i) { var z = zoneById(id); if (z) out.push({ label: z.name, zoneId: id, n: c.per, until: 'n', goal: 'strike', game: i + 1 }); }); }
  else if (c.id === 'scompare') { c.ids.forEach(function (id, i) { var x = setupById('spare', id); if (x) out.push({ label: x.name, leaveId: x.leaveId, setupId: id, style: x.style, n: c.per, until: 'n', goal: 'make', game: i + 1 }); }); }
  else if (c.id === 'sys369') {
    var base = strikeBase(), pins = S.hand === 'right' ? [[2, 3], [4, 6], [7, 9]] : [[3, 3], [6, 6], [10, 9]];
    out.push({ label: 'Head pin (strike line)', leaveId: (LVM[1] || {}).id, style: 'hook', ft: base.ft, ac: base.ac, n: c.per, until: 'n', goal: 'make', game: 1, tip: 'Your strike stance and target.' });
    pins.forEach(function (pp) { var l = LVM[1 << (pp[0] - 1)]; if (l) out.push({ label: leaveName(l) + ' pin \u00b7 feet ' + pp[1] + ' ' + (S.hand === 'right' ? 'right' : 'left'), leaveId: l.id, style: 'hook', ft: clampB(base.ft - pp[1]), ac: base.ac, n: c.per, until: 'n', goal: 'make', game: 1, tip: 'Same target (' + fmtB(base.ac) + '), feet ' + pp[1] + ' boards toward your ball side.' }); });
    out = out.filter(function (s) { return s.leaveId; });
  }
  else if (c.id === 'streak') out.push({ label: leaveName(LV[c.leaveId]) + ' \u00d7' + c.need + ' in a row', leaveId: c.leaveId, n: c.need * 4, until: 'streak', need: c.need, goal: 'make', game: 1, tip: 'A miss starts the count again. Stops after ' + c.need * 4 + ' shots.' });
  out.forEach(function (s) { s.done = 0; s.hits = 0; s.run = 0; s.best = 0; });
  return out;
}
function PRESSURE_SET() {   /* ten spares: corners, singles, and the common combinations */
  var pins = S.hand === 'right' ? [[10], [7], [6], [4], [3], [2], [3, 6, 10], [2, 4, 5, 8], [6, 10], [2, 8]] : [[7], [10], [4], [6], [2], [3], [2, 4, 7], [3, 5, 6, 9], [4, 7], [3, 9]];
  return pins.map(function (ps) { return LVM[ps.reduce(function (m, p) { return m | (1 << (p - 1)); }, 0)]; }).filter(Boolean);
}
function strikeBase() {
  var lr = DATA.laneRef.odd || { sb: 17, tb: 10 };
  return { ft: lr.sb + (lr.sbHalf ? 0.5 : 0), ac: lr.tb + (lr.tbHalf ? 0.5 : 0) };
}
function startRoutine() {
  var r = routineById(RC.id), steps = routineSteps(RC); if (!steps.length) return;
  closeModal();
  startLog(r.kind, steps[0].leaveId || null, { routine: r.id, name: r.name, steps: steps, i: 0 });
}
/* load the lane for a drill step */
function stepLoad(s, ds) {
  if (!ds) return;
  if (s.Type === 'spare' && ds.setupId && setupById('spare', ds.setupId)) { LANES.prl = LANES.prl || { kind: 'spare', leaveId: ds.leaveId }; if (LANES.prl.kind !== 'spare') setSpareLane('prl', ds.leaveId); loadSetup('prl', ds.setupId); }
  else if (s.Type === 'spare') {
    setSpareLane('prl', ds.leaveId, ds.style || 'straight');
    var L = LANES.prl;
    if (ds.ft != null) { L.ft = ds.ft; L.ac = ds.ac; L.src = 'edited'; }
  } else if (ds.lane) {
    setStrikeLane('prl', { id: null, ft: ds.lane.ft == null ? 20 : ds.lane.ft, ac: ds.lane.ac, bp: ds.lane.bp, bpd: ds.lane.bpd, en: ds.lane.en }, ds.lane.style || 'hook');
    var K = LANES.prl; K.rel = ds.lane.rel == null ? null : ds.lane.rel;
    if (ds.stanceAuto) { var g = geo(K); K.ft = half(clampB(g.rel + usualGap())); }
    K.src = 'edited'; K.ghost = null;
  } else { var zz = zoneById(ds.zoneId); if (zz) { setStrikeLane('prl', zz, zz.style || 'hook'); LANES.prl.rel = zz.rel == null ? null : zz.rel; } }
  if (document.getElementById('dyn-prl')) laneRender('prl');
}
function stepName(s, ds) { return ds.label || (s.Type === 'spare' ? leaveName(LV[ds.leaveId]) : (zoneById(ds.zoneId) || {}).name || 'Zone'); }
function stepMatch(s, ds, x) { return s.Type === 'spare' ? ds.leaveId === x.LeaveID : (ds.lane ? true : ds.zoneId === x.ZoneID); }
function stepHit(ds, x, s) {
  if (ds.goal === 'target') return x.TargetMissDir === 'on' || x.TargetMissBand === '0-1';
  return s.Type === 'spare' ? !!x.Made : x.Result === 'strike';
}
/* count an entry against the step; true when the step is finished */
function stepCount(s, ds, x) {
  var hit = stepHit(ds, x, s);
  ds.done++; if (hit) { ds.hits++; ds.run++; ds.best = Math.max(ds.best || 0, ds.run); } else ds.run = 0;
  x.DrillStep = s.Drill.i; if (ds.speedTag) x.SpeedTag = ds.speedTag; if (ds.goal === 'target') x.TargetHit = hit;
  if (ds.until === 'hit' && hit) return true;
  if (ds.until === 'streak' && ds.run >= ds.need) return true;
  return ds.done >= ds.n;
}
function routineTable(s) {
  if (!s.Drill || !s.Drill.steps) return '';
  var rows = s.Drill.steps.map(function (st) {
    var sp = s.Entries.filter(function (x) { return x.DrillStep === s.Drill.steps.indexOf(st) && x.SpeedMph; });
    var mph = sp.length ? (Math.floor(sp.reduce(function (a, x) { return a + x.SpeedMph; }, 0) * 10 / sp.length) / 10) : null;
    var res = st.until === 'streak' ? ('best ' + (st.best || 0) + '/' + st.need) : (st.hits + '/' + st.done);
    var done = st.until === 'streak' ? (st.best || 0) >= st.need : st.until === 'hit' ? st.hits > 0 : st.done >= st.n;
    var up = s.Entries.filter(function (x) { return x.DrillStep === s.Drill.steps.indexOf(st) && x.SetupOK === true; }).length;
    return '<tr><td>' + esc(st.label) + '</td><td>' + res + '</td><td>' + (st.done ? pct(st.hits, st.done) + '%' : '\u2014') + '</td><td>' + up + '</td><td>' + (mph != null ? mph : '\u2014') + '</td><td>' + (done ? '\u2713' : (st.done ? '\u2026' : '')) + '</td></tr>';
  }).join('');
  var sc = routineScore(s), pb = s.Drill.routine && s.Drill.routine !== 'custom' ? routineBest(s.Drill.routine, s.SessionID) : null;
  var head = sc ? '<div class="row" style="margin:2px 0 6px;font-size:13px"><span>Score <b style="color:var(--teal);font-size:16px">' + esc(sc.txt) + '</b></span><span class="sp"></span>' + (pb ? (sc.pct > pb.pct || (sc.pct === pb.pct && sc.v > pb.v) ? '<span class="pill pill-gold">NEW BEST</span>' : '<span class="tiny">best ' + esc(pb.txt) + '</span>') : (s.Drill.routine !== 'custom' ? '<span class="pill pill-gold">FIRST</span>' : '')) + '</div>' : '';
  return '<div style="font-weight:800;font-size:14px;margin:4px 0 2px">' + esc(s.Drill.name || 'Drill') + '</div>' + head + '<table class="t"><tr><th>Step</th><th>' + (s.Type === 'spare' ? 'Made' : 'Hits') + '</th><th>%</th><th>\u{1F44D}</th><th>mph</th><th></th></tr>' + rows + '</table><div class="divider"></div>';
}

/* ================= SETUPS (v30.274): several named lines per leave (spares) or zone (strikes) ================= */
/* Spare setups live in S.setups {id, leaveId, style, name, ft, ac, bp, bpd, en, rel, notes, at}.
   Strike setups are the zones (S.zones), which now also keep style / rel / notes.
   Loading a setup tags the entries logged with it (SetupID for spares, ZoneID for strikes),
   so each setup builds its own record. "Make default": spare -> the leave's stored markers
   (spare alignment, used in games too); strike -> first in the list (the dashboard opens on it). */
function setupsOf(kind, leaveId) {
  if (kind === 'strike') return S.zones;
  return (S.setups || []).filter(function (x) { return x.leaveId === leaveId; });
}
function setupById(kind, id) { return kind === 'strike' ? zoneById(id) : (S.setups || []).filter(function (x) { return x.id === id; })[0]; }
function setupRecord(kind, id) {
  var n = 0, ok = 0, up = 0, oob = 0;
  S.sessions.forEach(function (s) { if (s.Type !== kind) return; s.Entries.forEach(function (x) {
    if ((kind === 'spare' ? x.SetupID : x.ZoneID) !== id) return;
    n++; if (kind === 'spare' ? x.Made : x.Result === 'strike') ok++; if (x.SetupOK === true) up++; if (x.OutOfBounds) oob++;
  }); });
  return { n: n, ok: ok, up: up, oob: oob };
}
function setupLine(x) { return (x.style === 'straight' ? 'Straight' : 'Hook') + ' \u00b7 St ' + fmtB(x.ft) + ' \u00b7 Ac ' + fmtB(x.ac) + (x.style !== 'straight' && x.bp != null ? ' \u00b7 Bp ' + fmtB(x.bp) + '@' + (x.bpd || 40) : '') + ' \u00b7 En ' + fmtB(x.en) + (x.rel != null ? ' \u00b7 Rel ' + fmtB(x.rel) : ''); }
function curSetupId(L) { return L.kind === 'strike' ? L.zoneId : L.setupId; }
function openSetups(key) {
  var L = LANES[key], kind = L.kind, list = setupsOf(kind, L.leaveId), cur = curSetupId(L), cs = cur ? setupById(kind, cur) : null;
  var title = kind === 'spare' ? 'Setups \u00b7 ' + esc(leaveName(LV[L.leaveId])) : 'Strike setups';
  var h = '<div class="modal-title">' + title + '</div><div class="muted" style="margin-bottom:10px;line-height:1.45">' + (kind === 'spare' ? 'Different lines for this leave. Practice them side by side (Routines \u203a Compare setups) to find the one you trust.' : 'Your lines for different zones, patterns or tests. Each builds its own strike record.') + '</div>';
  if (!list.length) h += '<div class="empty">No setups yet. Save the line on the lane as the first one.</div>';
  h += list.map(function (x, i) {
    var r = setupRecord(kind, x.id), isDef = kind === 'strike' ? i === 0 : isDefaultSpare(x);
    return '<div class="ent" style="align-items:flex-start"><div style="flex:1;min-width:0" onclick="PR.loadSetup(\'' + key + '\',' + x.id + ');PR.closeModal();PR.afterSetup(\'' + key + '\')"><div class="row" style="gap:6px"><b style="font-size:14px">' + esc(x.name) + '</b>' + (x.id === cur ? '<span class="pill pill-teal">ON LANE</span>' : '') + (isDef ? '<span class="pill pill-gold">DEFAULT</span>' : '') + '</div>' +
      '<div class="tiny" style="margin-top:2px">' + esc(setupLine(x)) + '</div>' +
      '<div class="tiny" style="margin-top:2px">' + (r.n ? (kind === 'spare' ? 'Made ' : 'Strikes ') + r.ok + '/' + r.n + ' (' + pct(r.ok, r.n) + '%) \u00b7 \u{1F44D} ' + r.up + (r.oob ? ' \u00b7 OOB ' + r.oob : '') : 'Not practiced yet') + (x.notes ? ' \u2014 ' + esc(x.notes) : '') + '</div></div>' +
      '<span class="btn-pill sm" onclick="PR.setupMenu(\'' + key + '\',' + x.id + ')">\u22EF</span></div>';
  }).join('');
  h += '<label class="flabel" style="margin-top:14px">Save the line on the lane</label><input class="finput" id="pr-su-name" placeholder="Name, e.g. ' + (kind === 'spare' ? 'Cross from 35' : 'Fresh, 3rd arrow') + '" value="">' +
    '<button class="btn btn-primary" style="margin-top:8px" onclick="PR.saveNewSetup(\'' + key + '\',document.getElementById(\'pr-su-name\').value)">Save as new setup</button>' +
    (cs ? '<button class="btn btn-secondary" onclick="PR.updateSetup(\'' + key + '\')">Update \u201c' + esc(cs.name) + '\u201d with this line</button>' : '') +
    '<button class="btn btn-secondary" onclick="PR.closeModal()">Close</button>';
  openModal(h);
}
function isDefaultSpare(x) { var a = savedAlign(x.leaveId, x.style); return !!a && a.style === x.style && a.sb === x.ft && a.tb === x.ac; }
function afterSetup(key) { if (key === 'prv') renderDash(); else logLeaveChanged(); }
function loadSetup(key, id) {
  var L0 = LANES[key], kind = L0.kind, x = setupById(kind, id); if (!x) return;
  if (kind === 'strike') { setStrikeLane(key, x, x.style || 'hook'); var Z = LANES[key]; Z.rel = x.rel == null ? null : x.rel; if (Z.ghost) Z.ghost.rel = Z.rel; }
  else {
    setSpareLane(key, x.leaveId, x.style);
    var L = LANES[key]; L.ft = x.ft; L.ac = x.ac; L.bp = x.bp; L.bpd = x.bpd || 40; L.en = x.en; L.rel = x.rel == null ? null : x.rel;
    L.setupId = x.id; L.src = 'stored'; L.ghost = { style: x.style, ft: x.ft, ac: x.ac, bp: x.bp, bpd: x.bpd || 40, en: x.en, rel: L.rel };
  }
  if (document.getElementById('dyn-' + key)) laneRender(key);
}
function lineOf(L) { var g = L._g || geo(L); return { style: L.style, ft: L.ft, ac: L.ac, bp: L.style === 'straight' || g.inf.bp ? (L.style === 'straight' ? null : half(g.bp)) : L.bp, bpd: L.style === 'straight' ? null : Math.round(g.bpd), en: half(g.en), rel: L.rel == null ? null : L.rel }; }
function saveNewSetup(key, name) {
  var L = LANES[key], v = lineOf(L), x;
  name = (name || '').trim() || (fmtB(v.ft) + ' / ' + fmtB(v.ac));
  if (L.kind === 'strike') { x = { id: S.ids.zone++, name: name }; S.zones.push(x); }
  else { S.setups = S.setups || []; S.ids.setup = S.ids.setup || 1; x = { id: S.ids.setup++, leaveId: L.leaveId, name: name, at: new Date().toISOString() }; S.setups.push(x); }
  Object.keys(v).forEach(function (k) { x[k] = v[k]; });
  save(); loadSetup(key, x.id); closeModal(); afterSetup(key); toast('Setup saved: ' + name);
}
function updateSetup(key) {
  var L = LANES[key], x = setupById(L.kind, curSetupId(L)); if (!x) return;
  var v = lineOf(L); Object.keys(v).forEach(function (k) { x[k] = v[k]; });
  save(); loadSetup(key, x.id); closeModal(); afterSetup(key); toast('Setup updated');
}
function setupMenu(key, id) {
  var kind = LANES[key].kind, x = setupById(kind, id);
  openModal('<div class="modal-title">' + esc(x.name) + '</div><div class="tiny" style="margin-bottom:10px">' + esc(setupLine(x)) + '</div>' +
    '<label class="flabel">Name</label><input class="finput" id="pr-su-rn" value="' + esc(x.name) + '">' +
    '<label class="flabel" style="margin-top:10px">Notes</label><textarea class="finput" id="pr-su-nt" placeholder="When to use it, how it felt">' + esc(x.notes || '') + '</textarea>' +
    '<button class="btn btn-primary" style="margin-top:10px" onclick="PR.setupRename(\'' + key + '\',' + id + ')">Save</button>' +
    '<button class="btn btn-secondary" onclick="PR.setupDefault(\'' + key + '\',' + id + ')">' + (kind === 'spare' ? 'Make default (stored markers for games too)' : 'Make default (first in the list)') + '</button>' +
    '<button class="btn btn-danger" onclick="PR.setupDelete(\'' + key + '\',' + id + ')">Delete setup</button>' +
    '<button class="btn btn-secondary" onclick="PR.openSetups(\'' + key + '\')">Back</button>');
}
function setupRename(key, id) { var x = setupById(LANES[key].kind, id); x.name = document.getElementById('pr-su-rn').value.trim() || x.name; x.notes = document.getElementById('pr-su-nt').value.trim() || null; save(); openSetups(key); }
function setupDefault(key, id) {
  var kind = LANES[key].kind, x = setupById(kind, id);
  if (kind === 'spare') { storeSpare(x.leaveId, x.style, x); toast('Stored markers for ' + leaveName(LV[x.leaveId]) + ' set from \u201c' + x.name + '\u201d'); }
  else { S.zones = [x].concat(S.zones.filter(function (z) { return z !== x; })); save(); toast('\u201c' + x.name + '\u201d is the default'); }
  openSetups(key);
}
function setupDelete(key, id) {
  var kind = LANES[key].kind, x = setupById(kind, id);
  if (kind === 'strike' && S.zones.length < 2) { toast('Keep at least one strike setup'); return; }
  if (!confirm('Delete \u201c' + x.name + '\u201d? Entries logged with it keep their numbers.')) return;
  if (kind === 'strike') S.zones = S.zones.filter(function (z) { return z !== x; }); else S.setups = S.setups.filter(function (z) { return z !== x; });
  var L = LANES[key]; if (curSetupId(L) === id) { if (kind === 'strike') L.zoneId = null; else L.setupId = null; }
  save(); openSetups(key);
}
/* ---- routine scores, personal bests and trends ---- */
function routineScore(s) {
  var d = s.Drill; if (!d || !d.steps) return null;
  if (d.routine === 'streak') { var st = d.steps[0]; return { v: st.best || 0, of: st.need, pct: pct(Math.min(st.best || 0, st.need), st.need), txt: 'best run ' + (st.best || 0) + '/' + st.need }; }
  var hits = 0, done = 0; d.steps.forEach(function (st) { hits += st.hits || 0; done += st.done || 0; });
  if (d.routine === 'pressure') return { v: hits, of: d.steps.length, pct: pct(hits, d.steps.length), txt: hits + '/' + d.steps.length };
  if (d.routine === 'arrows') { var got = d.steps.filter(function (st) { return st.hits > 0; }).length; return { v: got, of: d.steps.length, pct: pct(got, d.steps.length), txt: got + '/' + d.steps.length + ' arrows' }; }
  return done ? { v: hits, of: done, pct: pct(hits, done), txt: hits + '/' + done } : null;
}
function routineBest(id, exceptId) {
  var best = null;
  S.sessions.forEach(function (s) { if (!s.Drill || s.Drill.routine !== id || s.SessionID === exceptId || s.Status !== 'done') return; var r = routineScore(s); if (r && (!best || r.pct > best.pct || (r.pct === best.pct && r.v > best.v))) best = r; });
  return best;
}
function trendsHTML() {
  var by = {};
  S.sessions.slice().sort(function (a, b) { return a.Started.localeCompare(b.Started); }).forEach(function (s) {
    if (!s.Drill || !s.Drill.routine || s.Drill.routine === 'custom' || s.Type !== S.mode) return;
    var r = routineScore(s); if (!r) return;
    (by[s.Drill.routine] = by[s.Drill.routine] || []).push({ r: r, at: s.Started });
  });
  var ids = Object.keys(by); if (!ids.length) return '';
  return '<div class="card plain"><div style="font-size:15px;font-weight:800;margin-bottom:6px">Routine trends</div>' + ids.map(function (id) {
    var rt = routineById(id) || { name: id, icon: '' }, list = by[id], last = list[list.length - 1].r, best = list.reduce(function (m, x) { return x.r.pct > m.pct ? x.r : m; }, list[0].r);
    var pts = list.slice(-8), W = 84, H = 24, bw = W / 8;
    var spark = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">' + pts.map(function (p, i) { var hh = Math.max(2, Math.round(p.r.pct * (H - 2) / 100)); return '<rect x="' + (i * bw + 1) + '" y="' + (H - hh) + '" width="' + (bw - 2) + '" height="' + hh + '" rx="2" fill="' + (i === pts.length - 1 ? 'var(--teal)' : 'color-mix(in srgb,var(--teal) 40%,transparent)') + '"/>'; }).join('') + '</svg>';
    return '<div class="ent" onclick="PR.openRoutine(\'' + id + '\')"><div style="font-size:20px;width:26px;text-align:center">' + rt.icon + '</div><div style="flex:1;min-width:0"><div style="font-weight:800;font-size:13px">' + esc(rt.name) + '</div><div class="tiny">Last ' + esc(last.txt) + ' \u00b7 best ' + esc(best.txt) + ' \u00b7 ' + list.length + ' session' + (list.length === 1 ? '' : 's') + '</div></div>' + spark + '</div>';
  }).join('') + '</div>';
}
/* ---- v30.275: highlight what is being moved, default / straighten, drift estimate, all leaves ---- */
var HL_COL = { all: '#FFD54A', launch: '#4FC3F7', down: '#F06292', stance: '#B39DDB' };
function hlFor(f) { return f === 'line' ? 'all' : f === 'ft' ? 'stance' : (f === 'ac' || f === 'rel') ? 'launch' : (f === 'bp' || f === 'bpd' || f === 'en') ? 'down' : null; }
function hlFlash(key, which) {
  var L = LANES[key]; if (!L) return;
  L._hl = which; drawLane(key);
  clearTimeout(L._hlT); L._hlT = setTimeout(function () { if (LANES[key] === L && !DRAG) { L._hl = null; drawLane(key); } }, 800);
}
function segPath(segs) {
  var d = '';
  segs.forEach(function (sg, i) { if (i === 0) d += 'M' + P(sg[1]); d += sg[0] === 'L' ? ' L' + P(sg[2]) : ' Q' + P(sg[2]) + ' ' + P(sg[3]); });
  return d;
}
function legendHTML() {
  return '<span class="tiny" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + HL_COL.all + '"></i> whole</span><span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + HL_COL.launch + '"></i> arrows</span><span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + HL_COL.down + '"></i> pins</span></span>';
}
/* Default: the stored markers (or the loaded setup); Straight: straight down the target board, 0 degrees */
/* what the entry lines up with: 'on' a standing pin's board, or 'between' two standing pin boards one pin position (5 boards) apart */
var SPLIT_SPAN = 5;
function deckState(L, g) {
  if (g.en == null) return null;
  var on = alignedPins(L, g); if (on.length) return { type: 'on', pins: on, boards: [pinBoard(on[0])] };
  var std = []; for (var p = 1; p <= 10; p++) if (L.mask == null || (L.mask & (1 << (p - 1)))) std.push(p);
  var lo = null, hi = null;
  std.forEach(function (p) { var b = pinBoard(p); if (b < g.en && (lo == null || b > lo)) lo = b; if (b > g.en && (hi == null || b < hi)) hi = b; });
  if (lo == null || hi == null || hi - lo > SPLIT_SPAN + 0.01) return null;
  var pins = std.filter(function (p) { var b = pinBoard(p); return b === lo || b === hi; });
  return { type: 'between', pins: pins, boards: [lo, hi] };
}
/* standing pins whose centre the entry board is on (within half a board) */
function alignedPins(L, g) {
  var out = []; if (g.en == null) return out;
  for (var p = 1; p <= 10; p++) { var on = L.mask == null || (L.mask & (1 << (p - 1))); if (on && Math.abs(g.en - pinBoard(p)) <= ALIGN_TOL) out.push(p); }
  return out;
}
function laneDefault(key) {
  var L = LANES[key];
  if (L.kind === 'spare') { if (L.setupId && setupById('spare', L.setupId)) loadSetup(key, L.setupId); else setSpareLane(key, L.leaveId, L.style); }
  else { var z = (L.zoneId && zoneById(L.zoneId)) || S.zones[0]; loadSetup(key, z.id); }
  if (key === 'prv') renderDash(); else logLeaveChanged();
  toast(L.kind === 'spare' && !(L.setupId) && !hasStored(L.leaveId) ? 'Back to the default line' : 'Back to the stored line');
}
function laneStraighten(key) {
  var L = LANES[key];
  L.rel = null; L.en = L.ac; if (L.style !== 'straight') { L.bp = L.ac; }
  L.src = 'edited'; laneRender(key); hlFlash(key, 'all');
  toast('Straight down board ' + fmtB(L.ac) + ' (0\u00b0)');
}
/* Drift estimate: where you would likely stand for this line.
   Positive = toward your ball side (right for a RH bowler). Stance = slide + drift, boards from your side. */
function driftEst() { return (S.driftEst == null || S.driftEst === '') ? null : +S.driftEst; }
function estStance(g) { var d = driftEst(); return d == null ? null : clampB(half(g.slide + d)); }
function driftLabel(v) { if (v == null) return 'off'; if (!v) return '0 (walks straight)'; var ball = v > 0; var side = (S.hand === 'right') === ball ? 'R' : 'L'; return Math.abs(v) + ' ' + side; }
function openDrift(key) {
  var d = driftEst(), L = LANES[key], g = geo(L), es = estStance(g);
  openModal('<div class="modal-title">Your drift (estimate)</div>' +
    '<div class="muted" style="line-height:1.5;margin-bottom:12px">How many boards you usually drift from stance to slide. The lane then shows <b>\u2248St</b>, where you would likely line up for the line on the lane (slide ' + fmtB(g.slide) + ' + drift).</div>' +
    '<div class="row"><span class="flabel" style="margin:0">Drift</span><span class="sp"></span><b id="pr-dr-v" style="color:var(--gold)">' + esc(driftLabel(d)) + '</b></div>' +
    '<input type="range" class="rng" min="-15" max="15" step="0.5" value="' + (d == null ? 0 : (S.hand === 'right' ? d : -d)) + '" oninput="var v=+this.value; if (PR.S.hand!==\'right\') v=-v; PR.S.driftEst=v; document.getElementById(\'pr-dr-v\').textContent=PR.driftLabel(v); PR.save(); PR.drawLane(\'' + key + '\'); PR.panelLive(\'' + key + '\',null)">' +
    '<div class="mtick" style="display:flex;justify-content:space-between;font-size:10px;color:var(--t3)"><span>15 L</span><span>0</span><span>15 R</span></div>' +
    (gapStats() ? '<div class="tiny" style="margin-top:8px">From your entries: stance\u2192release gap ' + fmtB(gapStats().v) + ', i.e. drift \u2248 ' + driftLabel(half(gapStats().v - BALL_OFFSET)) + ' (inferred).</div>' : '') +
    '<button class="btn btn-primary" style="margin-top:14px" onclick="PR.useEstStance(\'' + key + '\')">Set stance to \u2248St' + (es != null ? ' ' + fmtB(es) : '') + '</button>' +
    '<button class="btn btn-secondary" onclick="PR.S.driftEst=null;PR.save();PR.closeModal();PR.laneRender(\'' + key + '\')">Turn off</button>' +
    '<button class="btn btn-secondary" onclick="PR.closeModal();PR.laneRender(\'' + key + '\')">Done</button>');
}
function useEstStance(key) { var L = LANES[key], es = estStance(geo(L)); if (es == null) { toast('Set a drift first'); return; } L.ft = es; L.src = 'edited'; closeModal(); laneRender(key); hlFlash(key, 'stance'); toast('Stance ' + fmtB(es)); }
/* every leave: from games and practice, most seen first */
function allLeaveRows() {
  var by = {};
  Object.keys(DATA.hist).forEach(function (k) { var h = DATA.hist[k]; by[k] = { id: +k, n: h[0], m: h[1], p: 0 }; });
  var pr = practiceSpareStats(); Object.keys(pr).forEach(function (k) { (by[k] = by[k] || { id: +k, n: 0, m: 0, p: 0 }).p = pr[k][0]; });
  return Object.keys(by).map(function (k) { return by[k]; }).filter(function (r) { return LV[r.id]; }).sort(function (a, b) { return (b.n + b.p) - (a.n + a.p); });
}
/* ================= LOG FORM ================= */
var CUR = { id: null, e: null };
function curSess() { return S.sessions.filter(function (s) { return s.SessionID === CUR.id; })[0]; }
function startLog(type, leaveId, drill) {
  var live = S.sessions.filter(function (s) { return s.Status === 'open'; })[0];
  if (live) { if (live.Type === type && !drill) { resumeLog(live.SessionID); return; } toast('Finish the open log first'); resumeLog(live.SessionID); return; }
  var s = { SessionID: S.ids.session++, Type: type, Started: new Date().toISOString(), Ended: null, Status: 'open', Drill: drill || null, Entries: [], Notes: null, Feel: null, Hand: S.hand };
  S.sessions.push(s); save(); CUR.id = s.SessionID;
  if (drill) stepLoad(s, drill.steps[0]);
  else if (type === 'spare') setSpareLane('prl', leaveId || (LANES.prv && LANES.prv.kind === 'spare' ? LANES.prv.leaveId : 10));
  else { var v = LANES.prv; setStrikeLane('prl', v && v.kind === 'strike' ? (v.zoneId ? zoneById(v.zoneId) : { id: null, ft: v.ft, ac: v.ac, bp: v.bp, bpd: v.bpd, en: v.en }) : S.zones[0]); }
  CUR.e = newEntry(); navTo('s-log'); renderLog();
}
function resumeLog(id) {
  CUR.id = id; var s = curSess();
  if (!LANES.prl || LANES.prl.kind !== s.Type) { if (s.Type === 'spare') setSpareLane('prl', s.Entries.length ? s.Entries[s.Entries.length - 1].LeaveID : 10); else setStrikeLane('prl', S.zones[0]); }
  CUR.e = newEntry(); if (!onScreen('s-log')) navTo('s-log'); renderLog();
}
function newEntry() { var p = CUR.e || {}; return { Made: null, Result: null, PinsLeft: 0, SetupOK: null, Miss: null, Tgt: null, Bpm: null, AdjFeet: 0, AdjTgt: 0, EntryBoard: null, BallID: p.BallID || null, SpeedMph: p.SpeedMph || '', Revs: p.Revs || '', Notes: '' }; }
function logLeaveChanged() { CUR.e = newEntry(); renderLog(); }
function drillStep(s) { return s.Drill && s.Drill.i < s.Drill.steps.length ? s.Drill.steps[s.Drill.i] : null; }
function renderLog() {
  var s = curSess(); if (!s) return;
  var L = LANES.prl, n = s.Entries.length, good = s.Entries.filter(function (e) { return s.Type === 'spare' ? e.Made : e.Result === 'strike'; }).length, up = s.Entries.filter(function (e) { return e.SetupOK === true; }).length;
  var h = '<div class="logbar"><span><b>' + n + '</b> entries</span><span><b>' + (n ? pct(good, n) + '%' : '\u2014') + '</b> ' + (s.Type === 'spare' ? 'made' : 'strikes') + '</span><span>\u{1F44D} <b>' + up + '</b></span><span class="sp"></span><span class="lk" onclick="PR.openEnts()">Entries \u203a</span><span class="btn-pill sm" style="color:var(--teal);border-color:var(--tint2)" onclick="PR.openFinish()">Finish</span></div>';
  var ds = drillStep(s);
  if (ds) {
    var tot = s.Drill.steps.reduce(function (a, x) { return a + x.n; }, 0), dn = s.Drill.steps.reduce(function (a, x) { return a + x.done; }, 0);
    var prog = ds.until === 'streak' ? ('run ' + ds.run + '/' + ds.need) : ds.until === 'hit' ? ('try ' + (ds.done + 1) + '/' + ds.n) : (ds.done + '/' + ds.n);
    h += '<div class="drill"><div class="row"><span class="pill pill-gold">' + (s.Drill.steps.length > 1 ? (s.Drill.i + 1) + '/' + s.Drill.steps.length : 'G' + ds.game) + '</span><span style="font-weight:800;font-size:13px;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(stepName(s, ds)) + '</span><span style="font-size:12px;font-weight:800;color:var(--gold)">' + prog + '</span><span class="tiny" onclick="PR.drillSkip()" style="color:var(--teal);padding-left:6px">skip</span></div><div class="pb"><i style="width:' + Math.floor(s.Drill.i * 100 / s.Drill.steps.length + (ds.n ? Math.min(ds.done, ds.n) * 100 / s.Drill.steps.length / ds.n : 0)) + '%"></i></div>' + (ds.tip && !ds.done ? '<div class="tiny" style="margin-top:5px;line-height:1.35">' + esc(ds.tip) + '</div>' : '') + '</div>';
  }
  if (s.Type === 'spare') h += '<div class="chips">' + COMMON.map(function (id) { return '<span class="chip' + (L.leaveId === id ? ' cur' : '') + '" onclick="PR.setSpareLane(\'prl\',' + id + ');PR.logLeaveChanged()">' + miniHTML(LV[id].mask) + esc(leaveName(LV[id])) + '</span>'; }).join('') + '<span class="chip" onclick="PR.openPicker(\'prl\')">Other\u2026</span><span class="chip" onclick="PR.openSetups(\'prl\')">Setups' + (setupsOf('spare', L.leaveId).length ? ' \u00b7 ' + setupsOf('spare', L.leaveId).length : '') + '</span></div>' + (L.setupId && setupById('spare', L.setupId) ? '<div class="tiny" style="margin:-4px 0 6px">Setup: <b style="color:var(--t1)">' + esc(setupById('spare', L.setupId).name) + '</b></div>' : '');
  else h += '<div class="chips">' + S.zones.map(function (z) { return '<span class="chip' + (L.zoneId === z.id ? ' cur' : '') + '" onclick="PR.loadSetup(\'prl\',' + z.id + ');PR.logLeaveChanged()">' + esc(z.name) + '</span>'; }).join('') + '<span class="chip" onclick="PR.openSetups(\'prl\')">Setups\u2026</span></div>';
  h += laneHTML('prl');
  document.getElementById('pr-log-root').innerHTML = h;
  LANES.prl.onChange = null; laneRender('prl');
}
/* miss meter: L 2+ | L 1-2 | L 0-1 | R 0-1 | R 1-2 | R 2+ ; 2+ = out of bounds */
var BANDS = ['0-1', '1-2', '2+'];
function eSet(f, v) { var e = CUR.e; e[f] = (e[f] === v) ? (f === 'Made' || f === 'Result' ? v : null) : v; if (f === 'Made' && v) { e.Miss = null; e.PinsLeft = 0; } if (f === 'Result' && v === 'strike') e.PinsLeft = 0; renderEntry(); }
function eNum(f, d) { CUR.e[f] = Math.max(1, Math.min(15, CUR.e[f] + d)); renderEntry(); }
function ePin(p) { CUR.e.PinsLeft ^= (1 << (p - 1)); renderEntry(); }
function renderEntry() {
  var s = curSess(), e = CUR.e, el = document.getElementById('pr-entry-col'); if (!el || !s) return;
  var h = '';
  var dsF = drillStep(s), full = !!(dsF && dsF.full);
  if (s.Type === 'spare') {
    h += '<div class="b2"><div class="mm' + (e.Made === true ? ' y' : '') + '" onclick="PR.eSet(\'Made\',true)">' + (full ? '\u2713 Center' : '\u2713 Made') + '</div><div class="mm' + (e.Made === false ? ' n' : '') + '" onclick="PR.eSet(\'Made\',false)">' + (full ? '\u2717 Side' : '\u2717 Miss') + '</div></div>';
  } else {
    h += '<div class="res3">' + [['strike', 'X'], ['pocket', 'Pocket'], ['light', 'Light'], ['high', 'High'], ['brooklyn', 'Brklyn'], ['miss', 'Miss']].map(function (o) { return '<div class="' + (e.Result === o[0] ? 'sel' + (o[0] === 'strike' ? ' x' : '') : '') + '" onclick="PR.eSet(\'Result\',\'' + o[0] + '\')">' + o[1] + '</div>'; }).join('') + '</div>';
  }
  h += '<div class="b2"><div class="th' + (e.SetupOK === true ? ' sel' : '') + '" onclick="PR.eSet(\'SetupOK\',true)">\u{1F44D}</div><div class="th' + (e.SetupOK === false ? ' sel dn' : '') + '" onclick="PR.eSet(\'SetupOK\',false)">\u{1F44E}</div></div>';
  if (s.Type === 'spare') h += meter('Miss', full ? 'Hit the pin\'s side' : 'Missed by', false);
  else { h += meter('Tgt', 'Target', true); h += meter('Bpm', 'Breakpoint', true); }
  h += moveSlider('AdjFeet', 'Move feet') + moveSlider('AdjTgt', 'Move target');
  h += '<div class="b2"><input class="finput sm" inputmode="decimal" placeholder="mph" value="' + esc(e.SpeedMph) + '" oninput="PR.CUR.e.SpeedMph=this.value"><input class="finput sm" inputmode="numeric" placeholder="rpm" value="' + esc(e.Revs) + '" oninput="PR.CUR.e.Revs=this.value"></div>';
  var moreN = (e.BallID ? 1 : 0) + (e.Notes ? 1 : 0) + (e.PinsLeft ? 1 : 0) + (e.EntryBoard != null ? 1 : 0);
  var ready = s.Type === 'spare' ? e.Made != null : e.Result != null;
  h += '<div class="b2"><div class="more" onclick="PR.openMore()">More' + (moreN ? ' \u00b7' + moreN : '') + '</div><button class="btn btn-primary logb" ' + (ready ? '' : 'disabled') + ' onclick="PR.logEntry()">Log</button></div>';
  el.innerHTML = h;
}
function logEntry() {
  var s = curSess(), e = CUR.e, L = LANES.prl, g = geo(L);
  var x = { EntryID: S.ids.entry++, At: new Date().toISOString(), Style: L.style, BallID: e.BallID || null,
    Ft: L.ft, Release: half(g.rel), ReleaseSource: g.inf.rel ? 'inferred' : 'user', StanceToRelease: half(g.gap), Slide: half(g.slide), SlideSource: 'inferred', Drift: half(g.drift), BpSource: L.style === 'straight' ? null : (g.inf.bp ? 'inferred' : 'user'), EnSource: g.inf.en ? 'inferred' : 'user',
    Ac: L.ac, Bp: L.style === 'straight' ? null : g.bp, BpFt: L.style === 'straight' ? null : Math.round(g.bpd), En: half(g.en),
    LaunchDeg: Math.round(Math.abs(deg(g.launch)) * 10) / 10, EntryDeg: Math.round(Math.abs(deg(g.entry)) * 10) / 10, MarkerSource: L.src,
    SetupOK: e.SetupOK, MoveFeet: e.AdjFeet || 0, MoveTarget: e.AdjTgt || 0,
    SpeedMph: e.SpeedMph ? +e.SpeedMph : null, RevsRpm: e.Revs ? +e.Revs : null, Notes: e.Notes || null };
  var ds = drillStep(s), m;
  if (s.Type === 'spare') {
    m = splitMiss(e.Made ? null : e.Miss);
    x.LeaveID = L.leaveId; x.Made = e.Made; if (L.setupId) { x.SetupID = L.setupId; var su = setupById('spare', L.setupId); if (su) x.SetupName = su.name; } if (ds && ds.full) x.FullRack = true; x.PinsLeft = !e.Made && e.PinsLeft ? pinsOf(e.PinsLeft) : null;
    x.MissDirection = m.dir; x.MissBand = m.band; x.OutOfBounds = m.band === '2+';
  } else {
    var t = splitMiss(e.Tgt), b = splitMiss(e.Bpm);
    x.ZoneID = L.zoneId; x.Result = e.Result; x.PinsLeft = e.Result !== 'strike' && e.PinsLeft ? pinsOf(e.PinsLeft) : null;
    x.TargetMissDir = t.dir; x.TargetMissBand = t.band; x.BpMissDir = b.dir; x.BpMissBand = b.band; x.OutOfBounds = t.band === '2+' || b.band === '2+'; x.EntryBoard = e.EntryBoard;
  }
  var stepDone = false;
  if (ds && stepMatch(s, ds, x)) stepDone = stepCount(s, ds, x);
  s.Entries.push(x);
  var ok = s.Type === 'spare' ? x.Made : x.Result === 'strike';
  var sh = function (dir, band) { return (dir === 'L' || dir === 'R') ? sideSign(dir) * bandMid(band) : 0; };
  var act = { style: L.style, ft: L.ft, rel: L.rel, ac: L.ac + sh(x.TargetMissDir, x.TargetMissBand), bp: L.style === 'straight' ? null : g.bp + sh(x.BpMissDir, x.BpMissBand), bpd: g.bpd, en: x.EntryBoard != null ? x.EntryBoard : g.en + sh(x.MissDirection, x.MissBand), ok: ok };
  var moved = false;
  if (x.MoveFeet) { L.ft = clampB(L.ft + (S.hand === 'right' ? 1 : -1) * x.MoveFeet); if (L.rel != null) L.rel = clampB(L.rel + (S.hand === 'right' ? 1 : -1) * x.MoveFeet); moved = true; }
  if (x.MoveTarget) { L.ac = clampB(L.ac + (S.hand === 'right' ? 1 : -1) * x.MoveTarget); moved = true; }
  if (moved) L.src = 'edited';
  var msg = (ok ? '\u2713 ' : '\u2717 ') + 'Entry ' + s.Entries.length + (x.OutOfBounds ? ' \u00b7 out of bounds' : '') + (moved ? ' \u00b7 lane moved' : '');
  if (ds && stepDone) {
    s.Drill.i++; var nx = drillStep(s);
    if (nx) { stepLoad(s, nx); msg = (ds.until === 'streak' ? 'Done: ' + ds.need + ' in a row' : ds.until === 'hit' && ds.hits ? '\u2713 Got it' : 'Step done') + ' \u00b7 next: ' + stepName(s, nx) + (nx.game !== ds.game && s.Drill.routine === 'custom' ? ' (game ' + nx.game + ')' : ''); act = null; }
    else msg = (s.Drill.name || 'Drill') + ' complete';
  }
  save(); CUR.e = newEntry(); LANES.prl.actual = act; renderLog(); toast(msg);
}
function drillSkip() { var s = curSess(); s.Drill.i++; var nx = drillStep(s); if (nx) stepLoad(s, nx); save(); logLeaveChanged(); }
function entRow(x, type) {
  var ok = type === 'spare' ? x.Made : x.Result === 'strike';
  var nm = type === 'spare' ? miniHTML(LV[x.LeaveID].mask) + ' <b>' + esc(leaveName(LV[x.LeaveID])) + '</b>' : '<b>' + esc({ strike: 'Strike', pocket: 'Pocket', light: 'Light', high: 'High', brooklyn: 'Brooklyn', miss: 'Missed' }[x.Result]) + '</b>';
  var bits = ['st ' + fmtB(x.Ft) + ' \u00b7 rel ' + fmtB(x.Release) + (x.ReleaseSource === 'inferred' ? '~' : '') + ' \u2192 ' + fmtB(x.Ac) + (x.Bp != null ? '\u2192' + fmtB(x.Bp) : '') + '\u2192' + fmtB(x.En)];
  if (x.MissDirection && x.MissBand) bits.push('miss ' + x.MissDirection + ' ' + x.MissBand);
  if (x.TargetMissBand) bits.push('tgt ' + x.TargetMissDir + ' ' + x.TargetMissBand);
  if (x.BpMissBand) bits.push('bp ' + x.BpMissDir + ' ' + x.BpMissBand);
  if (x.MoveFeet || x.MoveTarget) bits.push('move ' + (x.MoveFeet ? 'ft ' + Math.abs(x.MoveFeet) + (x.MoveFeet > 0 ? 'L' : 'R') : '') + (x.MoveTarget ? ' tgt ' + Math.abs(x.MoveTarget) + (x.MoveTarget > 0 ? 'L' : 'R') : ''));
  if (x.SpeedMph) bits.push(x.SpeedMph + ' mph'); if (x.RevsRpm) bits.push(x.RevsRpm + ' rpm');
  return '<div class="ent" onclick="PR.entEdit(' + x.EntryID + ')"><div class="dot ' + (ok ? 'y' : 'n') + '">' + (ok ? '\u2713' : '\u2717') + '</div><div style="flex:1;min-width:0;font-size:13px"><div class="row" style="gap:6px">' + nm + (x.SetupOK === true ? ' \u{1F44D}' : x.SetupOK === false ? ' \u{1F44E}' : '') + (x.OutOfBounds ? ' <span class="pill pill-red">OOB</span>' : '') + '</div><div class="tiny" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(bits.join(' \u00b7 ') + (x.Notes ? ' \u2014 ' + x.Notes : '')) + '</div></div></div>';
}
function renderEnts() {
  var s = curSess(), el = document.getElementById('ents-card'); if (!el) return;
  el.innerHTML = s.Entries.length ? '<div style="font-size:15px;font-weight:800;margin-bottom:2px">Entries</div>' + s.Entries.slice().reverse().map(function (x) { return entRow(x, s.Type); }).join('') : '<div class="tiny">Logged entries show here. Tap one to edit or delete.</div>';
}
function findEnt(id) { var r = null; S.sessions.forEach(function (s) { s.Entries.forEach(function (x) { if (x.EntryID === id) r = { s: s, x: x }; }); }); return r; }
function entEdit(id) {
  var r = findEnt(id); if (!r) return;
  openModal('<div class="modal-title">Entry</div><div class="muted" style="margin-bottom:10px">Ft ' + fmtB(r.x.Ft) + ' \u00b7 Ac ' + fmtB(r.x.Ac) + (r.x.Bp != null ? ' \u00b7 Bp ' + fmtB(r.x.Bp) + ' @ ' + r.x.BpFt + ' ft' : '') + ' \u00b7 En ' + fmtB(r.x.En) + ' \u00b7 launch ' + r.x.LaunchDeg + '\u00b0 \u00b7 entry ' + r.x.EntryDeg + '\u00b0</div>' +
    '<label class="flabel">Note</label><textarea class="finput" id="en-note">' + esc(r.x.Notes || '') + '</textarea>' +
    '<div style="margin-top:12px"><button class="btn btn-primary" onclick="var r=PR.findEnt(' + id + ');r.x.Notes=document.getElementById(\'en-note\').value||null;PR.save();PR.closeModal();PR.refresh()">Save</button>' +
    '<button class="btn btn-danger" onclick="var r=PR.findEnt(' + id + ');r.s.Entries=r.s.Entries.filter(function(x){return x.EntryID!==' + id + '});PR.save();PR.closeModal();PR.refresh()">Delete entry</button></div>');
}
function refresh() { if (onScreen('s-log')) renderLog(); else if (onScreen('s-det')) renderDet(); }

/* ================= FINISH ================= */
var FIN = null;
function openFinish() { var s = curSess(); FIN = { notes: s.Notes || '', feel: s.Feel, store: false }; renderFinish(); }
function renderFinish() {
  var s = curSess(), L = LANES.prl, st = sessGroups(s);
  var canStore = L.src === 'edited';
  openModal('<div class="modal-title">Finish ' + (s.Type === 'spare' ? 'spare' : 'strike') + ' log</div>' + routineTable(s) + groupsTable(s, st) +
    (canStore ? '<div class="row" style="margin-top:12px;padding:10px;border:1px solid var(--border2);border-radius:12px"><div style="flex:1;font-size:13px"><b>' + (s.Type === 'spare' ? 'Store the current markers for ' + esc(leaveName(LV[L.leaveId])) : 'Save the current line as a zone') + '</b><div class="tiny">Ft ' + fmtB(L.ft) + ' \u00b7 Ac ' + fmtB(L.ac) + (L.style !== 'straight' ? ' \u00b7 Bp ' + fmtB(L.bp) + ' @ ' + L.bpd : '') + ' \u00b7 En ' + fmtB(L.en) + '</div></div><span class="btn-pill' + (FIN.store ? ' btn-pill-sel' : '') + '" onclick="PR.FIN.store=!PR.FIN.store;PR.renderFinish()">' + (FIN.store ? '\u2713 Yes' : 'No') + '</span></div>' : '') +
    '<label class="flabel" style="margin-top:14px">How did it go?</label><div class="seg">' + [1, 2, 3, 4, 5].map(function (n) { return '<div class="' + (FIN.feel === n ? 'sel' : '') + '" onclick="PR.FIN.feel=' + n + ';PR.renderFinish()">' + n + '</div>'; }).join('') + '</div>' +
    '<label class="flabel" style="margin-top:12px">Session notes</label><textarea class="finput" style="min-height:100px" placeholder="What worked, what to work on" oninput="PR.FIN.notes=this.value">' + esc(FIN.notes) + '</textarea>' +
    '<div style="margin-top:12px"><button class="btn btn-primary" onclick="PR.finishLog()">Finish</button><button class="btn btn-secondary" onclick="PR.closeModal()">Keep logging</button></div>');
}
function finishLog() {
  var s = curSess(), L = LANES.prl;
  if (FIN.store) { if (s.Type === 'spare') storeSpare(L.leaveId, L.style, L); else { var z = { id: S.ids.zone++, name: fmtB(L.ft) + ' / ' + fmtB(L.ac), ft: L.ft, ac: L.ac, bp: L.bp, bpd: L.bpd, en: L.en }; S.zones.push(z); } }
  s.Notes = FIN.notes || null; s.Feel = FIN.feel || null; s.Status = 'done'; s.Ended = new Date().toISOString();
  save(); closeModal(); CUR.det = s.SessionID; CUR.id = null;
  /* replace the log screen with the session page: Back then returns to Practice */
  try { var GG = (typeof G !== 'undefined') ? G : root.G; if (GG && GG.screenHistory) { var hh = GG.screenHistory; if (hh[hh.length - 1] === 's-open') hh.pop(); } } catch (e) {}
  root._openTab = 'pr';
  Promise.resolve(root.navTo('s-open', { back: true })).then(function () { navTo('s-det'); renderDet(); toast('Log saved'); });
}
function sessGroups(s) {
  var by = {}, order = [];
  s.Entries.forEach(function (x) {
    var k = s.Type === 'spare' ? 'L' + x.LeaveID : 'Z' + fmtB(x.Ft) + '/' + fmtB(x.Ac);
    if (!by[k]) { by[k] = { name: s.Type === 'spare' ? leaveName(LV[x.LeaveID]) : fmtB(x.Ft) + ' / ' + fmtB(x.Ac), n: 0, ok: 0, up: 0, dn: 0, l: 0, r: 0, oob: 0 }; order.push(k); }
    var b = by[k]; b.n++; if (s.Type === 'spare' ? x.Made : x.Result === 'strike') b.ok++;
    if (x.SetupOK === true) b.up++; if (x.SetupOK === false) b.dn++;
    var md = x.MissDirection || x.TargetMissDir; if (md === 'L') b.l++; if (md === 'R') b.r++;
    if (x.OutOfBounds) b.oob++;
  });
  return order.map(function (k) { return by[k]; });
}
function groupsTable(s, st) {
  if (!st.length) return '<div class="tiny">No entries.</div>';
  return '<table class="t"><tr><th>' + (s.Type === 'spare' ? 'Leave' : 'Lineup') + '</th><th>' + (s.Type === 'spare' ? 'Made' : 'X') + '</th><th>%</th><th>\u{1F44D}/\u{1F44E}</th><th>L/R</th><th>OOB</th></tr>' + st.map(function (b) { return '<tr><td>' + esc(b.name) + '</td><td>' + b.ok + '/' + b.n + '</td><td style="color:var(--teal);font-weight:800">' + pct(b.ok, b.n) + '%</td><td>' + b.up + '/' + b.dn + '</td><td>' + b.l + '/' + b.r + '</td><td>' + b.oob + '</td></tr>'; }).join('') + '</table>';
}
/* ================= HISTORY ================= */
var HF = 'all';
function renderHist() {
  var ss = S.sessions.filter(function (s) { return HF === 'all' || s.Type === HF; }).sort(function (a, b) { return b.Started.localeCompare(a.Started); });
  var h = '<div class="seg" style="margin-bottom:10px">' + [['all', 'All'], ['spare', 'Spares'], ['strike', 'Strikes']].map(function (o) { return '<div class="' + (HF === o[0] ? 'sel' : '') + '" onclick="PR.HF=\'' + o[0] + '\';PR.renderHist()">' + o[1] + '</div>'; }).join('') + '</div>';
  if (!ss.length) h += '<div class="empty">No practice logged yet.</div>';
  ss.forEach(function (s) {
    var n = s.Entries.length, ok = s.Entries.filter(function (x) { return s.Type === 'spare' ? x.Made : x.Result === 'strike'; }).length, st = sessGroups(s);
    h += '<div class="card card-tap" style="border-left-color:' + (s.Type === 'spare' ? 'var(--teal)' : 'var(--gold)') + '" onclick="PR.CUR.det=' + s.SessionID + ';PR.navTo(\'s-det\');PR.renderDet()"><div class="row"><div style="flex:1;min-width:0"><div class="row" style="gap:6px"><span style="font-weight:800">' + new Date(s.Started).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + '</span><span class="pill ' + (s.Type === 'spare' ? 'pill-teal' : 'pill-gold') + '">' + s.Type.toUpperCase() + '</span>' + (s.Drill ? '<span class="pill pill-dim">' + esc((s.Drill.name || 'Drill').toUpperCase()) + '</span>' : '') + (s.Status === 'open' ? '<span class="pill pill-red">OPEN</span>' : '') + '</div><div class="tiny" style="margin-top:4px">' + esc(st.slice(0, 4).map(function (b) { return b.name + ' ' + b.ok + '/' + b.n; }).join(' \u00b7 ')) + '</div></div><div style="text-align:right"><div style="font-size:22px;font-weight:900;color:var(--teal)">' + (n ? pct(ok, n) + '%' : '\u2014') + '</div><div class="tiny">' + ok + '/' + n + '</div></div></div></div>';
  });
  document.getElementById('pr-hist-root').innerHTML = h;
}
function renderDet() {
  var s = S.sessions.filter(function (x) { return x.SessionID === CUR.det; })[0]; if (!s) return;
  var h = '<div class="card" style="border-left-color:' + (s.Type === 'spare' ? 'var(--teal)' : 'var(--gold)') + '"><div style="font-size:18px;font-weight:900">' + new Date(s.Started).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) + '</div><div class="muted">' + (s.Type === 'spare' ? 'Spare' : 'Strike') + ' practice' + (s.Drill ? ' \u00b7 ' + esc(s.Drill.name || 'drill') : '') + (s.Feel ? ' \u00b7 felt ' + s.Feel + '/5' : '') + '</div></div>';
  h += '<div class="card plain">' + routineTable(s) + groupsTable(s, sessGroups(s)) + '</div>';
  if (s.Notes) h += '<div class="card plain"><label class="flabel">Session notes</label><div style="font-size:14px;line-height:1.5;white-space:pre-wrap;user-select:text;-webkit-user-select:text">' + esc(s.Notes) + '</div></div>';
  h += '<div class="card plain"><div style="font-size:15px;font-weight:800">Entries</div>' + (s.Entries.length ? s.Entries.slice().reverse().map(function (x) { return entRow(x, s.Type); }).join('') : '<div class="tiny">None</div>') + '</div>';
  h += (s.Status === 'open' ? '<button class="btn btn-primary" onclick="PR.resumeLog(' + s.SessionID + ')">Resume log</button>' : '') +
    '<button class="btn btn-secondary" onclick="PR.showJSON(' + s.SessionID + ')">Show stored record</button><button class="btn btn-danger" onclick="PR.delSess(' + s.SessionID + ')">Delete</button>';
  document.getElementById('pr-det-root').innerHTML = h;
}
function delSess(id) { openModal('<div class="modal-title">Delete this log?</div><div class="muted" style="margin-bottom:12px">Entries and notes are removed. Stored markers and zones stay.</div><button class="btn btn-danger" onclick="PR.S.sessions=PR.S.sessions.filter(function(x){return x.SessionID!==' + id + '});PR.save();PR.closeModal();PR.navBack()">Delete</button><button class="btn btn-secondary" onclick="PR.closeModal()">Cancel</button>'); }
function showJSON(id) { var s = S.sessions.filter(function (x) { return x.SessionID === id; })[0]; openModal('<div class="modal-title">Stored record</div><pre style="font-size:10px;line-height:1.35;white-space:pre-wrap;word-break:break-all;background:var(--bg0);padding:10px;border-radius:10px;user-select:text;-webkit-user-select:text;max-height:60vh;overflow:auto">' + esc(JSON.stringify(s, null, 1)) + '</pre><button class="btn btn-secondary" onclick="PR.closeModal()">Close</button>'); }

/* ---- log form ---- */
function meter(f, label, center) {
  var e = CUR.e, v = e[f];
  var c = function (dir, band) { var k = dir + band, sel = v === k; return '<div class="mc' + (sel ? ' sel' + (band === '2+' ? ' oob' : '') : '') + '" onclick="PR.eSet(\'' + f + '\',\'' + k + '\')">' + band + '</div>'; };
  return '<div class="meter"><div class="mh"><span>\u2190 L</span><span class="ml2">' + label + '</span><span>R \u2192</span></div><div class="mrow">' + c('L', '2+') + c('L', '1-2') + c('L', '0-1') + (center ? '<div class="mc on' + (v === 'on' ? ' sel' : '') + '" onclick="PR.eSet(\'' + f + '\',\'on\')">On</div>' : '<div class="mdiv"></div>') + c('R', '0-1') + c('R', '1-2') + c('R', '2+') + '</div></div>';
}
function moveSlider(f, label) {
  var v = CUR.e[f], txt = v === 0 ? 'stay' : Math.abs(v) + ' ' + (v > 0 ? 'L' : 'R');
  return '<div class="mslider"><div class="mh"><span>\u2190 L</span><span class="ml2">' + label + ' <b id="ms-' + f + '">' + txt + '</b></span><span>R \u2192</span></div>' +
    '<input type="range" class="rng" min="-6" max="6" step="0.5" value="' + (-v) + '" oninput="var v=-(+this.value);PR.CUR.e.' + f + '=v;document.getElementById(\'ms-' + f + '\').textContent=v===0?\'stay\':Math.abs(v)+\' \'+(v>0?\'L\':\'R\')"></div>';
}
function openMore() {
  var s = curSess(), e = CUR.e, L = LANES.prl;
  var mask = s.Type === 'spare' ? L.mask : 1023;
  var row = function (ps) { return '<div class="pin-row">' + ps.map(function (p) { var inL = mask & (1 << (p - 1)); return '<button class="pin-btn ' + (!inL ? 'B' : (e.PinsLeft & (1 << (p - 1)) ? 'L' : '')) + '" ' + (inL ? 'onclick="PR.CUR.e.PinsLeft^=' + (1 << (p - 1)) + ';PR.openMore()"' : '') + '>' + p + '</button>'; }).join('') + '</div>'; };
  var balls = ballsOfStyle(s.Type === 'spare' ? L.style : null);
  openModal('<div class="modal-title">More for this entry</div>' +
    '<label class="flabel">Ball</label><select class="finput" onchange="PR.CUR.e.BallID=+this.value||null"><option value="">\u2014</option>' + balls.map(function (b) { return '<option value="' + b.id + '"' + (e.BallID === b.id ? ' selected' : '') + '>' + esc(b.name) + '</option>'; }).join('') + '</select>' +
    ((s.Type === 'spare' ? (e.Made === false && pinsOf(L.mask).length > 1) : (e.Result && e.Result !== 'strike')) ? '<label class="flabel" style="margin-top:14px">Pins left</label><div class="pin-stage sm">' + row([7, 8, 9, 10]) + row([4, 5, 6]) + row([2, 3]) + row([1]) + '</div>' : '') +
    (s.Type === 'strike' ? '<label class="flabel" style="margin-top:14px">Entry board seen</label><div class="step"><b onclick="PR.CUR.e.EntryBoard=PR.half(PR.clampB((PR.CUR.e.EntryBoard==null?PR.LANES.prl.en:PR.CUR.e.EntryBoard)-0.5));PR.openMore()">\u2212</b><span>' + (e.EntryBoard == null ? fmtB(L.en) + '<small>plan</small>' : fmtB(e.EntryBoard)) + '</span><b onclick="PR.CUR.e.EntryBoard=PR.half(PR.clampB((PR.CUR.e.EntryBoard==null?PR.LANES.prl.en:PR.CUR.e.EntryBoard)+0.5));PR.openMore()">+</b></div>' : '') +
    '<label class="flabel" style="margin-top:14px">Note</label><textarea class="finput" oninput="PR.CUR.e.Notes=this.value" placeholder="What did you see or feel?">' + esc(e.Notes) + '</textarea>' +
    '<button class="btn btn-primary" style="margin-top:12px" onclick="PR.closeModal();PR.renderEntry()">Done</button>');
}
function bandMid(b) { return b === '0-1' ? 0.5 : b === '1-2' ? 1.5 : 3; }
function splitMiss(v) { return (!v || v === 'on') ? { dir: v === 'on' ? 'on' : null, band: null } : { dir: v[0], band: v.slice(1) }; }
function openEnts() {
  var s = curSess();
  openModal('<div class="modal-title">Entries</div>' + (s.Entries.length ? s.Entries.slice().reverse().map(function (x) { return entRow(x, s.Type); }).join('') : '<div class="tiny">None yet.</div>') + '<button class="btn btn-secondary" style="margin-top:10px" onclick="PR.closeModal()">Close</button>');
}

function openInferInfo(key) {
  var L = LANES[key], g = geo(L), st = gapStats();
  openModal('<div class="modal-title">How the line is built</div>' +
    '<div style="font-size:14px;line-height:1.55;color:var(--t1)">' +
    '<p style="margin-bottom:10px"><b>Stance</b> is what you set up on. It is recorded as you enter it and does not move the ball line.</p>' +
    '<p style="margin-bottom:10px"><b>Release</b> is where the ball leaves your hand. You usually can\'t see it, so it is <span class="tg inf">inferred</span> from your target and breakpoint (hook) or target and entry (straight).</p>' +
    '<p style="margin-bottom:10px">If you do know it (video, a coach), set Release with \u2212/+ and the breakpoint' + (L.style === 'straight' ? ' / entry' : '') + ' becomes the inferred value instead. Moving the breakpoint again goes back to an inferred release.</p>' +
    '<p><b>Slide</b> (your finish foot) is put 7 boards to the slide side of the release, and <b>drift</b> = stance \u2212 slide. Both are saved with every entry, marked inferred.</p></div>' +
    (st ? '<div class="card plain" style="margin-top:12px;padding:10px;font-size:13px">Your typical stance\u2192release gap: <b>' + fmtB(st.v) + '</b> boards (' + st.n + ' entries, inferred)</div>' : '') +
    (g.inf.rel ? '' : '<button class="btn btn-ghost" style="margin-top:12px" onclick="PR.LANES[\'' + key + '\'].rel=null;PR.laneEdited(\'' + key + '\');PR.closeModal()">Infer the release again</button>') +
    '<button class="btn btn-secondary" style="margin-top:8px" onclick="PR.closeModal()">Close</button>');
}
function gapStats() {
  var a = []; S.sessions.forEach(function (s) { s.Entries.forEach(function (x) { if (x.StanceToRelease != null) a.push(x.StanceToRelease); }); });
  return a.length ? { n: a.length, v: half(a.reduce(function (t, x) { return t + x; }, 0) / a.length) } : null;
}

/* ================= boot ================= */


/* ---------------- data from the app (read live; nothing here writes scoring data) ---------------- */
function buildData() {
  var prefs = {}; try { prefs = root.getPrefs() || {}; } catch (e) {}
  var lr = null; try { lr = root.getLaneRef(); } catch (e) {}
  if (!lr || !lr.odd) lr = { odd: { sb: 17, tb: 10 }, even: { sb: 17, tb: 10 } };
  var d = (typeof db !== 'undefined' ? db : root.db) || {}, leaves = [], lvById = {};
  (d.leaves || []).forEach(function (l) {
    if (typeof l.LeaveID !== 'number') return;
    var m = 0; for (var i = 1; i <= 10; i++) if (l['Pin' + i]) m |= (1 << (i - 1));
    if (!m) return;
    leaves.push([l.LeaveID, l.DisplayName || '', l.ShortName || null, l.IsSplit ? 1 : 0, m]); lvById[l.LeaveID] = l;
  });
  var ballStyle = {};
  var balls = (d.balls || []).filter(function (b) { return b.Active !== false && !b.Archived; }).map(function (b) {
    var st = (b.Coverstock === 'Plastic' || b.HookRating === 0) ? 'straight' : 'hook'; ballStyle[b.BallID] = st;
    return [b.BallID, b.BallName, b.Coverstock || '', st];
  });
  (d.balls || []).forEach(function (b) { if (!(b.BallID in ballStyle)) ballStyle[b.BallID] = (b.Coverstock === 'Plastic' || b.HookRating === 0) ? 'straight' : 'hook'; });
  /* game history per leave: fresh racks (frames 1-9 ball 1, 10th ball 1, 10th ball 2 after a strike credited
     only when made), no-tap games left out. Strike lineups: first balls whose boards you set (source 'user'). */
  var notap = {}, byFrame = {}, hist = {}, zones = {};
  (d.frames || []).forEach(function (f) { if (f.NoTapFrameScore != null) notap[f.GameID] = 1; });
  (d.attempts || []).forEach(function (a) { (byFrame[a.FrameID] = byFrame[a.FrameID] || []).push(a); });
  var add = function (lid, made, bid) { var h = hist[lid] || (hist[lid] = [0, 0, {}]); h[0]++; h[1] += made; var st = ballStyle[bid]; if (st) { var x = h[2][st] || (h[2][st] = [0, 0]); x[0]++; x[1] += made; } };
  var leaveOf = function (a) { return (typeof a.LeaveID === 'number' && lvById[a.LeaveID]) ? a.LeaveID : null; };
  (d.frames || []).forEach(function (f) {
    if (notap[f.GameID]) return;
    var at = (byFrame[f.FrameID] || []).slice().sort(function (x, y) { return x.Attempt - y.Attempt; });
    if (!at.length) return;
    var a1 = at[0];
    if (a1.Attempt === 1 && a1.StartingBoardSource === 'user' && a1.StartingBoard != null && a1.TargetBoard != null && !(a1.StartingBoard === 17 && a1.TargetBoard === 10)) {
      var k = a1.StartingBoard + '|' + a1.TargetBoard, z = zones[k] || (zones[k] = [a1.StartingBoard, a1.TargetBoard, 0, 0]); z[2]++; if (a1.Pinfall === 10) z[3]++;
    }
    if (at.length < 2) return;
    var a2 = at[1], lid;
    if (f.FrameNumber < 10 || a1.Pinfall < 10) {
      lid = leaveOf(a1); if (lid && a1.Pinfall < 10) add(lid, a2.Pinfall >= (lvById[lid].PinCount || 0) ? 1 : 0, a2.BallID);
    } else if (at.length > 2 && a2.Pinfall < 10) {
      lid = leaveOf(a2); if (lid && at[2].Pinfall >= (lvById[lid].PinCount || 0)) add(lid, 1, at[2].BallID);
    }
  });
  var zl = Object.keys(zones).map(function (k) { return zones[k]; }).sort(function (a, b) { return b[2] - a[2]; }).slice(0, 12);
  DATA = { leaves: leaves, balls: balls, hist: hist, strikeZones: zl, laneRef: lr, hand: prefs.handedness || 'right',
    prefs: { defaultSpareBallID: prefs.defaultSpareBallID, defaultBallID: prefs.defaultBallID } };
  LV = {}; LVM = {}; BALL = {};
  DATA.leaves.forEach(function (l) { var o = { id: l[0], dn: l[1], sn: l[2], split: !!l[3], mask: l[4] }; LV[o.id] = o; LVM[o.mask] = o; });
  DATA.balls.forEach(function (b) { BALL[b[0]] = { id: b[0], name: b[1], cover: b[2], style: b[3] }; });
  COMMON = COMMON_IDS.filter(function (id) { return LV[id]; });
}
/* ---------------- screens, CSS, entry points ---------------- */
var _inited = false;
function ensureInit() {
  buildData();
  if (_inited) return;
  _inited = true;
  load();
  if (!document.getElementById('pr-css')) { var st = document.createElement('style'); st.id = 'pr-css'; st.textContent = PR_CSS; document.head.appendChild(st); }
  var anchor = document.getElementById('s-open');
  if (anchor && !document.getElementById('s-prlog')) {
    var mk = function (id, title, inner) { var d = document.createElement('div'); d.id = id; d.className = 'screen'; d.setAttribute('data-title', title); d.innerHTML = '<div class="prx" id="' + inner + '"></div>'; anchor.parentNode.insertBefore(d, anchor.nextSibling); };
    mk('s-prdet', 'Practice session', 'pr-det-root'); mk('s-prhist', 'Practice history', 'pr-hist-root'); mk('s-prlog', 'Log practice', 'pr-log-root');
  }
}
function prRenderOpenTab(el) {
  ensureInit();
  el.innerHTML = '<div class="prx" id="pr-dash-root"></div>';
  if (!LANES.prv || LANES.prv.kind !== S.mode) initDashLane();
  renderDash();
}
function prAdd() { ensureInit(); if (!LANES.prv) initDashLane(); startLog(S.mode); }

var PR = root.PR = {};
PR.load = load;
PR.save = save;
PR.pinBoard = pinBoard;
PR.pinsOf = pinsOf;
PR.leaveName = leaveName;
PR.keyPin = keyPin;
PR.aimBoard = aimBoard;
PR.pct = pct;
PR.half = half;
PR.fmtB = fmtB;
PR.esc = esc;
PR.toast = toast;
PR.miniHTML = miniHTML;
PR.ballsOfStyle = ballsOfStyle;
PR.lastStyle = lastStyle;
PR.saRows = saRows;
PR.savedAlign = savedAlign;
PR.hasStored = hasStored;
PR.dirSign = dirSign;
PR.sideSign = sideSign;
PR.arrowFt = arrowFt;
PR.clampB = clampB;
PR.geo = geo;
PR.deg = deg;
PR.bx = bx;
PR.xb = xb;
PR.dy = dy;
PR.yd = yd;
PR.P = P;
PR.pathD = pathD;
PR.laneHTML = laneHTML;
PR.drawLane = drawLane;
PR.alignedPins = alignedPins;
PR.deckState = deckState;
PR.laneSync = laneSync;
PR.renderPanel = renderPanel;
PR.wheelVals = wheelVals;
PR.wheelHTML = wheelHTML;
PR.wheelCur = wheelCur;
PR.wheelIdx = wheelIdx;
PR.wheelSet = wheelSet;
PR.wheelsInit = wheelsInit;
PR.setField = setField;
PR.panelLive = panelLive;
PR.laneRender = laneRender;
PR.laneEdited = laneEdited;
PR.laneAdj = laneAdj;
PR.laneShift = laneShift;
PR.shiftBy = shiftBy;
PR.laneStyle = laneStyle;
PR.spareMarkers = spareMarkers;
PR.setSpareLane = setSpareLane;
PR.setStrikeLane = setStrikeLane;
PR.laneReset = laneReset;
PR.laneSave = laneSave;
PR.storeSpare = storeSpare;
PR.doSaveSpare = doSaveSpare;
PR.doSaveZone = doSaveZone;
PR.svgPt = svgPt;
PR.laneOf = laneOf;
PR.hit = hit;
PR.endDrag = endDrag;
PR.navTo = navTo;
PR.navBack = navBack;
PR.onScreen = onScreen;
PR.openModal = openModal;
PR.closeModal = closeModal;
PR.toast = toast;
PR.practiceSpareStats = practiceSpareStats;
PR.practiceStrikeStats = practiceStrikeStats;
PR.topRows = topRows;
PR.setMode = setMode;
PR.initDashLane = initDashLane;
PR.renderDash = renderDash;
PR.pickBar = pickBar;
PR.openPicker = openPicker;
PR.renderPicker = renderPicker;
PR.pickerUse = pickerUse;
PR.openZones = openZones;
PR.openDrill = openDrill;
PR.renderPickerList = renderPickerList;
PR.leaveListHTML = leaveListHTML;
PR.allLeaveRows = allLeaveRows;
PR.estStance = estStance;
PR.driftEst = driftEst;
PR.driftLabel = driftLabel;
PR.useEstStance = useEstStance;
PR.openDrift = openDrift;
PR.laneStraighten = laneStraighten;
PR.laneDefault = laneDefault;
PR.hlFlash = hlFlash;
PR.hlFor = hlFor;
PR.setupsOf = setupsOf;
PR.setupById = setupById;
PR.setupRecord = setupRecord;
PR.openSetups = openSetups;
PR.afterSetup = afterSetup;
PR.loadSetup = loadSetup;
PR.saveNewSetup = saveNewSetup;
PR.updateSetup = updateSetup;
PR.setupMenu = setupMenu;
PR.setupRename = setupRename;
PR.setupDefault = setupDefault;
PR.setupDelete = setupDelete;
PR.routineScore = routineScore;
PR.routineBest = routineBest;
PR.trendsHTML = trendsHTML;
PR.rcSetup = rcSetup;
PR.PRESSURE_SET = PRESSURE_SET;
PR.lineOf = lineOf;

PR.openCustomDrill = openCustomDrill;
PR.openRoutine = openRoutine;
PR.renderRoutine = renderRoutine;
PR.rcArrow = rcArrow;
PR.startRoutine = startRoutine;
PR.routineById = routineById;
PR.stepLoad = stepLoad;
PR.routineTable = routineTable;
PR.routineSteps = routineSteps;
PR.arrowLane = arrowLane;
PR.usualGap = usualGap;
Object.defineProperty(PR, 'RC', { get: function () { return RC; }, set: function (v) { RC = v; } });
PR.renderDrill = renderDrill;
PR.zoneById = zoneById;
PR.ladderAdd = ladderAdd;
PR.startDrill = startDrill;
PR.curSess = curSess;
PR.startLog = startLog;
PR.resumeLog = resumeLog;
PR.newEntry = newEntry;
PR.logLeaveChanged = logLeaveChanged;
PR.drillStep = drillStep;
PR.renderLog = renderLog;
PR.eSet = eSet;
PR.eNum = eNum;
PR.ePin = ePin;
PR.renderEntry = renderEntry;
PR.logEntry = logEntry;
PR.drillSkip = drillSkip;
PR.entRow = entRow;
PR.renderEnts = renderEnts;
PR.findEnt = findEnt;
PR.entEdit = entEdit;
PR.refresh = refresh;
PR.openFinish = openFinish;
PR.renderFinish = renderFinish;
PR.finishLog = finishLog;
PR.sessGroups = sessGroups;
PR.groupsTable = groupsTable;
PR.renderHist = renderHist;
PR.renderDet = renderDet;
PR.delSess = delSess;
PR.showJSON = showJSON;
PR.meter = meter;
PR.moveSlider = moveSlider;
PR.openMore = openMore;
PR.bandMid = bandMid;
PR.splitMiss = splitMiss;
PR.openEnts = openEnts;
PR.openInferInfo = openInferInfo;
PR.gapStats = gapStats;
PR.buildData = buildData;
PR.ensureInit = ensureInit;
PR.prRenderOpenTab = prRenderOpenTab;
PR.prAdd = prAdd;
Object.defineProperty(PR, 'BALL', { get: function () { return BALL; }, set: function (v) { BALL = v; } });
Object.defineProperty(PR, 'BALL_OFFSET', { get: function () { return BALL_OFFSET; }, set: function (v) { BALL_OFFSET = v; } });
Object.defineProperty(PR, 'BANDS', { get: function () { return BANDS; }, set: function (v) { BANDS = v; } });
Object.defineProperty(PR, 'BMAX', { get: function () { return BMAX; }, set: function (v) { BMAX = v; } });
Object.defineProperty(PR, 'BMIN', { get: function () { return BMIN; }, set: function (v) { BMIN = v; } });
Object.defineProperty(PR, 'BW', { get: function () { return BW; }, set: function (v) { BW = v; } });
Object.defineProperty(PR, 'COMMON', { get: function () { return COMMON; }, set: function (v) { COMMON = v; } });
Object.defineProperty(PR, 'COMMON_IDS', { get: function () { return COMMON_IDS; }, set: function (v) { COMMON_IDS = v; } });
Object.defineProperty(PR, 'CUR', { get: function () { return CUR; }, set: function (v) { CUR = v; } });
Object.defineProperty(PR, 'DATA', { get: function () { return DATA; }, set: function (v) { DATA = v; } });
Object.defineProperty(PR, 'DR', { get: function () { return DR; }, set: function (v) { DR = v; } });
Object.defineProperty(PR, 'DRAG', { get: function () { return DRAG; }, set: function (v) { DRAG = v; } });
Object.defineProperty(PR, 'DSEL', { get: function () { return DSEL; }, set: function (v) { DSEL = v; } });
Object.defineProperty(PR, 'EN_D', { get: function () { return EN_D; }, set: function (v) { EN_D = v; } });
Object.defineProperty(PR, 'FIN', { get: function () { return FIN; }, set: function (v) { FIN = v; } });
Object.defineProperty(PR, 'FOULY', { get: function () { return FOULY; }, set: function (v) { FOULY = v; } });
Object.defineProperty(PR, 'FTU', { get: function () { return FTU; }, set: function (v) { FTU = v; } });
Object.defineProperty(PR, 'FT_D', { get: function () { return FT_D; }, set: function (v) { FT_D = v; } });
Object.defineProperty(PR, 'HF', { get: function () { return HF; }, set: function (v) { HF = v; } });
Object.defineProperty(PR, 'KEY', { get: function () { return KEY; }, set: function (v) { KEY = v; } });
Object.defineProperty(PR, 'LANES', { get: function () { return LANES; }, set: function (v) { LANES = v; } });
Object.defineProperty(PR, 'LV', { get: function () { return LV; }, set: function (v) { LV = v; } });
Object.defineProperty(PR, 'LVM', { get: function () { return LVM; }, set: function (v) { LVM = v; } });
Object.defineProperty(PR, 'PIN_RH', { get: function () { return PIN_RH; }, set: function (v) { PIN_RH = v; } });
Object.defineProperty(PR, 'PIN_ROW', { get: function () { return PIN_ROW; }, set: function (v) { PIN_ROW = v; } });
Object.defineProperty(PR, 'PK', { get: function () { return PK; }, set: function (v) { PK = v; } });
Object.defineProperty(PR, 'S', { get: function () { return S; }, set: function (v) { S = v; } });
Object.defineProperty(PR, 'SCR', { get: function () { return SCR; }, set: function (v) { SCR = v; } });
Object.defineProperty(PR, 'VBH', { get: function () { return VBH; }, set: function (v) { VBH = v; } });
Object.defineProperty(PR, 'VBW', { get: function () { return VBW; }, set: function (v) { VBW = v; } });
Object.defineProperty(PR, 'WH_BOARDS', { get: function () { return WH_BOARDS; }, set: function (v) { WH_BOARDS = v; } });
Object.defineProperty(PR, 'WH_FT', { get: function () { return WH_FT; }, set: function (v) { WH_FT = v; } });
Object.defineProperty(PR, 'WH_H', { get: function () { return WH_H; }, set: function (v) { WH_H = v; } });
Object.defineProperty(PR, 'X0', { get: function () { return X0; }, set: function (v) { X0 = v; } });
Object.defineProperty(PR, 'Y60', { get: function () { return Y60; }, set: function (v) { Y60 = v; } });
Object.defineProperty(PR, '_inited', { get: function () { return _inited; }, set: function (v) { _inited = v; } });
root.prRenderOpenTab = prRenderOpenTab; root.prAdd = prAdd; root.PRACTICE_JS_VERSION = PRACTICE_VERSION;
})(typeof window !== 'undefined' ? window : this);
