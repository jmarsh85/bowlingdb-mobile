/* viz.js - BowlingDB chart kit (RD-2 / RD-1). Loaded on demand by _vzLoad() in index.html.
   v30.285: Dash A pieces (ring, trend, key-number bars, score distribution).
   v30.284: spare / strike chart for Stats > Spares (by game, current filter vs last 25/50/100)
            and the "what moves your score" scatter.
   Rules: ASCII only (non-ASCII as \u escapes); percentages round down (Math.floor, project rule);
   counting mirrors calculateAdvancedStats() exactly (frames 1-9 by frame flags, 10th-frame fresh
   racks, X-then-leave credited only when made), so totals match the Spares tab numbers. */
var VIZ_VERSION = 'v30.285';
(function (root) {
'use strict';

/* ---------- per-game rates ---------- */
/* returns [{ id, date, num, score, st:[made,opps], sp:[..], mk:[..], sg:[..] }] in time order */
function vizGameRates(gameIDs) {
  var want = {}; (gameIDs || []).forEach(function (id) { want[id] = true; });
  var games = db.games.filter(function (g) { return want[g.GameID] && gameCounts(g); });
  var ser = {}; db.series.forEach(function (s) { ser[s.SeriesID] = s; });
  var frBy = {}; db.frames.forEach(function (f) { if (want[f.GameID]) (frBy[f.GameID] = frBy[f.GameID] || []).push(f); });
  var atBy = {};
  db.attempts.forEach(function (a) { (atBy[a.FrameID] = atBy[a.FrameID] || {})[a.Attempt] = a; });
  var out = [];
  games.forEach(function (g) {
    var frs = frBy[g.GameID]; if (!frs || !frs.length) return;
    var r = { id: g.GameID, date: (ser[g.SeriesID] && ser[g.SeriesID].DateBowled) || g.DateBowled || '', num: g.GameNumber || 0,
      score: g.FinalScore, st: [0, 0], sp: [0, 0], mk: [0, 0], sg: [0, 0] };
    var leaves = [];   /* [attempt carrying the leave, converted] */
    frs.forEach(function (f) {
      var A = atBy[f.FrameID] || {}, a1 = A[1], a2 = A[2], a3 = A[3];
      if (f.FrameNumber <= 9) {
        r.st[1]++; if (f.Strike) r.st[0]++;
        if (!f.Strike) { r.sp[1]++; if (f.Spare) r.sp[0]++; leaves.push([a1, !!f.Spare]); }
        return;
      }
      if (!a1 || a1.Pinfall == null) return;
      r.st[1]++; if (a1.Pinfall === 10) r.st[0]++;
      if (!a2 || a2.Pinfall == null) return;
      if (a1.Pinfall === 10) {
        r.st[1]++; if (a2.Pinfall === 10) r.st[0]++;
      } else {
        r.sp[1]++; if (a1.Pinfall + a2.Pinfall >= 10) r.sp[0]++;
        leaves.push([a1, a1.Pinfall + a2.Pinfall >= 10]);
      }
      if (a3 && a3.Pinfall != null) {
        var fresh = (a1.Pinfall === 10 && a2.Pinfall === 10) || (a1.Pinfall < 10 && a1.Pinfall + a2.Pinfall >= 10);
        if (fresh) { r.st[1]++; if (a3.Pinfall === 10) r.st[0]++; }
        else if (a1.Pinfall === 10 && a2.Pinfall < 10 && a2.Pinfall + a3.Pinfall >= 10) { r.sp[1]++; r.sp[0]++; leaves.push([a2, true]); }
      }
    });
    leaves.forEach(function (x) {
      var a = x[0]; if (!a || a.Pinfall == null || a.Pinfall === 10) return;
      var lv = getLeaveFromAtt(a); if (!lv.size) return;
      if (isSplitLeave(lv)) return;
      r.mk[1]++; if (x[1]) r.mk[0]++;
      if (lv.size === 1) { r.sg[1]++; if (x[1]) r.sg[0]++; }
    });
    out.push(r);
  });
  out.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : (a.num - b.num) || (a.id - b.id); });
  return out;
}
function vizAgg(rows, k) { var m = 0, o = 0; rows.forEach(function (r) { m += r[k][0]; o += r[k][1]; }); return o ? m / o * 100 : null; }
/* the window pool: every standard game that counts and has frames, in time order */
function vizPoolRates() {
  var ids = (typeof standardGamePool === 'function' ? standardGamePool() : db.games).map(function (g) { return g.GameID; });
  return vizGameRates(ids);
}

/* ---------- drawing helpers ---------- */
function vizSmooth(P, yMin, yMax) {
  var d = 'M' + P[0][0].toFixed(1) + ',' + P[0][1].toFixed(1);
  var cl = function (v) { return yMin == null ? v : Math.max(yMin, Math.min(yMax, v)); };
  for (var k = 0; k < P.length - 1; k++) {
    var p0 = P[k - 1] || P[k], p1 = P[k], p2 = P[k + 1], p3 = P[k + 2] || p2;
    d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ',' + cl(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' +
      (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ',' + cl(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0].toFixed(1) + ',' + p2[1].toFixed(1);
  }
  return d;
}
var _vzGid = 0;
function vizUid(p) { return p + (++_vzGid); }
function f1(v) { return (Math.floor(v * 10) / 10).toFixed(1); }
function lbl(t) { return '<div style="font-size:10px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:var(--t3)">' + t + '</div>'; }
function seg(id, items, cur, fn) {
  return '<div id="' + id + '" style="display:flex;gap:2px;background:rgba(0,0,0,0.25);border:1px solid var(--border1);border-radius:12px;padding:3px">' +
    items.map(function (it) { var on = it[0] === cur; return '<button onclick="' + fn + '(\'' + it[0] + '\')" style="flex:1;border:none;border-radius:9px;padding:6px 2px;font-size:11.5px;font-weight:700;cursor:pointer;background:' +
      (on ? 'rgba(255,255,255,0.09)' : 'transparent') + ';color:' + (on ? 'var(--t1)' : 'var(--t2)') + '">' + it[1] + '</button>'; }).join('') + '</div>';
}
function card(inner, id) {
  return '<div' + (id ? ' id="' + id + '"' : '') + ' class="stat-card" style="margin-bottom:16px;border-radius:16px;background:linear-gradient(180deg,var(--bg2),color-mix(in srgb,var(--bg2) 70%,#000))">' + inner + '</div>';
}
function pill(d) {
  if (d == null) return '';
  var eq = Math.abs(d) < 0.05;
  return '<span style="display:inline-block;font-size:10.5px;font-weight:800;border-radius:8px;padding:2px 6px;' +
    (eq ? 'color:var(--t3);background:rgba(255,255,255,0.06)">=' :
      d > 0 ? 'color:var(--gold);background:color-mix(in srgb,var(--gold) 14%,transparent)">\u25B2 +' + f1(Math.abs(d)) :
        'color:var(--sedona);background:color-mix(in srgb,var(--sedona) 14%,transparent)">\u25BC \u2212' + f1(Math.abs(d))) + '</span>';
}

/* ---------- RD-2 card 1: rate by game vs recent windows ---------- */
var MET = { all: ['Overall spare %', 'sp'], mk: ['Makeable spare %', 'mk'], sp: ['Single pin %', 'sg'], st: ['Strike %', 'st'] };
var VZ = { met: 'all', corr: 'st', ids: [] };
function vizRateChart(F, k, refs, fv) {
  var RW = 10, W = 340, H = 176, X0 = 30, X1 = 294;
  var dots = F.length < RW, run = [];
  if (dots) F.forEach(function (r) { var v = r[k][1] ? r[k][0] / r[k][1] * 100 : null; if (v != null) run.push(v); });
  else for (var i = RW - 1; i < F.length; i++) { var v2 = vizAgg(F.slice(i - RW + 1, i + 1), k); if (v2 != null) run.push(v2); }
  if (!run.length) return '<div style="font-size:12px;color:var(--t3);padding:20px 0;text-align:center">No chances in this filter yet</div>';
  var rv = refs.map(function (r) { return r.v; });
  var all = run.concat(rv, [fv]);
  var mn = Math.max(0, Math.floor((Math.min.apply(null, all) - 2) / 5) * 5), mx = Math.min(100, Math.ceil((Math.max.apply(null, all) + 2) / 5) * 5);
  if (mx - mn < 10) { mn = Math.max(0, mx - 10); }
  var x = function (i) { return run.length < 2 ? (X0 + X1) / 2 : X0 + i * (X1 - X0) / (run.length - 1); };
  var y = function (v) { return 12 + (mx - v) / (mx - mn) * (H - 34); };
  var gid = vizUid('vzA');
  var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block"><defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" style="stop-color:var(--teal);stop-opacity:0.42"/><stop offset="1" style="stop-color:var(--teal);stop-opacity:0"/></linearGradient></defs>';
  var step = (mx - mn) > 20 ? 10 : 5;
  for (var t = mn; t <= mx; t += step) s += '<line x1="' + X0 + '" x2="' + X1 + '" y1="' + y(t) + '" y2="' + y(t) + '" style="stroke:rgba(255,255,255,0.05)"/><text x="0" y="' + (y(t) + 3) + '" style="font-size:9.5px;fill:var(--t3)">' + t + '%</text>';
  if (rv.length) {
    var lo = Math.min.apply(null, rv), hi = Math.max.apply(null, rv), bt = y(Math.max(hi, lo + 0.5)), bb = y(Math.min(lo, hi - 0.5));
    s += '<rect x="' + X0 + '" y="' + bt.toFixed(1) + '" width="' + (X1 - X0) + '" height="' + (bb - bt).toFixed(1) + '" rx="2" style="fill:var(--gold);opacity:0.14"/>';
  }
  s += '<line x1="' + X0 + '" x2="' + X1 + '" y1="' + y(fv).toFixed(1) + '" y2="' + y(fv).toFixed(1) + '" style="stroke:var(--teal);stroke-width:1;stroke-dasharray:2 3;opacity:0.75"/>';
  var P = run.map(function (v, i) { return [x(i), y(v)]; });
  if (dots) P.forEach(function (p) { s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.5" style="fill:var(--teal)"/>'; });
  else {
    var d = vizSmooth(P, 12, H - 22);
    s += '<path d="' + d + ' L' + P[P.length - 1][0].toFixed(1) + ',' + (H - 22) + ' L' + X0 + ',' + (H - 22) + ' Z" style="fill:url(#' + gid + ')"/>' +
      '<path d="' + d + '" style="fill:none;stroke:var(--teal);stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round"/>';
    var L = P[P.length - 1];
    s += '<circle cx="' + L[0].toFixed(1) + '" cy="' + L[1].toFixed(1) + '" r="6" style="fill:var(--teal);opacity:0.3"/><circle cx="' + L[0].toFixed(1) + '" cy="' + L[1].toFixed(1) + '" r="3.5" style="fill:#fff"/>';
  }
  var tag = function (v, txt, bg, fg, dy) { var ty = y(v) + dy; return '<rect x="' + (X1 + 6) + '" y="' + (ty - 8).toFixed(1) + '" width="40" height="16" rx="8" style="fill:' + bg + '"/><text x="' + (X1 + 26) + '" y="' + (ty + 3.5).toFixed(1) + '" text-anchor="middle" style="font-size:9.5px;font-weight:800;fill:' + fg + '">' + txt + '</text>'; };
  if (rv.length) {
    var mid = (Math.min.apply(null, rv) + Math.max.apply(null, rv)) / 2, gap = y(fv) - y(mid), push = Math.abs(gap) < 18 ? (gap >= 0 ? 9 : -9) : 0;
    s += tag(mid, 'Recent', 'color-mix(in srgb,var(--gold) 22%,#000)', 'var(--gold)', -push) + tag(fv, f1(fv), 'color-mix(in srgb,var(--teal) 25%,#000)', '#fff', push);
  } else s += tag(fv, f1(fv), 'color-mix(in srgb,var(--teal) 25%,#000)', '#fff', 0);
  s += '<text x="' + X0 + '" y="' + (H - 6) + '" style="font-size:9.5px;fill:var(--t3)">game ' + (dots ? 1 : RW) + '</text><text x="' + X1 + '" y="' + (H - 6) + '" text-anchor="end" style="font-size:9.5px;fill:var(--t3)">game ' + F.length + '</text></svg>';
  return s;
}
function vizSpareCardHTML(gameIDs) {
  VZ.ids = gameIDs || VZ.ids;
  var F = vizGameRates(VZ.ids), pool = vizPoolRates(), k = MET[VZ.met][1];
  var fv = vizAgg(F, k);
  if (fv == null) return card(lbl('Spares and strikes by game') + '<div style="font-size:12px;color:var(--t3);margin-top:10px">No frame data in this filter.</div>', 'vz-spare-card');
  var refs = [25, 50, 100].filter(function (n) { return pool.length >= n; }).map(function (n) { return { n: n, v: vizAgg(pool.slice(-n), k) }; })
    .filter(function (r) { return r.v != null; });
  var h = seg('vz-met', [['all', 'Overall'], ['mk', 'Makeable'], ['sp', 'Single pin'], ['st', 'Strike']], VZ.met, 'vizSetMet') +
    '<div style="display:flex;align-items:flex-end;margin:12px 0 2px"><div style="flex:1">' + lbl(MET[VZ.met][0] + ' \u00B7 by game') +
    '<div style="font-size:11px;color:var(--t3);margin-top:2px">' + F.length + ' game' + (F.length === 1 ? '' : 's') + ' in filter</div></div>' +
    '<div style="font-size:28px;font-weight:900;color:var(--teal);line-height:1">' + f1(fv) + '<span style="font-size:15px">%</span></div></div>' +
    vizRateChart(F, k, refs, fv);
  if (refs.length) h += '<div style="display:grid;grid-template-columns:repeat(' + refs.length + ',1fr);gap:7px;margin-top:10px">' + refs.map(function (r) {
    return '<div style="background:rgba(0,0,0,0.25);border:1px solid var(--border1);border-radius:12px;padding:8px 4px 9px;text-align:center">' +
      '<div style="font-size:9.5px;font-weight:800;letter-spacing:1px;color:var(--t3)">LAST ' + r.n + '</div>' +
      '<div style="font-size:17px;font-weight:900;margin:2px 0 5px;color:var(--t1)">' + f1(r.v) + '%</div>' + pill(fv - r.v) + '</div>';
  }).join('') + '</div><div style="font-size:10px;color:var(--t3);text-align:center;margin-top:6px">pill = this filter compared with that window</div>';
  h += '<div style="font-size:10px;color:var(--t3);margin-top:8px;line-height:1.5">' + (F.length < 10 ? 'Dots: each game (a rolling line starts at 10 games).' : 'Line: rolling 10-game %.') +
    ' Dotted line and tag: the whole filter. Band: your last 25 / 50 / 100 standard games, any league.</div>';
  return card(h, 'vz-spare-card');
}
function vizSetMet(m) { VZ.met = m; var el = document.getElementById('vz-spare-card'); if (el) el.outerHTML = vizSpareCardHTML(); }

/* ---------- RD-2 card 2: what moves your score ---------- */
function vizCorr(xs, ys) {
  var n = xs.length; if (n < 3) return null;
  var mx = 0, my = 0, i; for (i = 0; i < n; i++) { mx += xs[i]; my += ys[i]; } mx /= n; my /= n;
  var sxy = 0, sxx = 0, syy = 0; for (i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) * (xs[i] - mx); syy += (ys[i] - my) * (ys[i] - my); }
  if (!sxx || !syy) return null;
  var b = sxy / sxx; return { slope: b, ic: my - b * mx, r: sxy / Math.sqrt(sxx * syy), n: n };
}
function vizScoreCardHTML() {
  var K = VZ.corr === 'st' ? 'st' : 'sp', name = K === 'st' ? 'strike' : 'spare';
  var R = vizPoolRates().slice(-150).filter(function (r) { return r[K][1] > 0; });
  var head = '<div style="display:flex;align-items:center;gap:8px">' + '<div style="flex:1">' + lbl('What moves your score') + '</div><div style="width:150px">' +
    seg('vz-corr', [['st', 'Strike %'], ['sp', 'Spare %']], VZ.corr, 'vizSetCorr') + '</div></div>';
  if (R.length < 30) return card(head + '<div style="font-size:12px;color:var(--t3);margin-top:10px">Needs 30 games with frame data.</div>', 'vz-score-card');
  var xs = R.map(function (r) { return r[K][0] / r[K][1] * 100; }), ys = R.map(function (r) { return r.score; });
  var C = vizCorr(xs, ys);
  if (!C) return card(head, 'vz-score-card');
  var x0 = K === 'st' ? 0 : Math.max(0, Math.floor(Math.min.apply(null, xs) / 10) * 10), x1 = 100;
  var ymn = Math.max(0, Math.floor(Math.min.apply(null, ys) / 50) * 50), ymx = Math.min(300, Math.ceil(Math.max.apply(null, ys) / 50) * 50);
  var W = 340, H = 200, px = function (v) { return 34 + (v - x0) / (x1 - x0) * (W - 44); }, py = function (v) { return 8 + (ymx - v) / (ymx - ymn) * (H - 34); };
  var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block">';
  for (var t = ymn; t <= ymx; t += 50) s += '<line x1="34" x2="' + (W - 10) + '" y1="' + py(t) + '" y2="' + py(t) + '" style="stroke:rgba(255,255,255,0.05)"/><text x="0" y="' + (py(t) + 3) + '" style="font-size:9.5px;fill:var(--t3)">' + t + '</text>';
  xs.forEach(function (v, i) { s += '<circle cx="' + px(v).toFixed(1) + '" cy="' + py(ys[i]).toFixed(1) + '" r="3.2" style="fill:var(--teal);opacity:0.5"/>'; });
  s += '<line x1="' + px(x0) + '" y1="' + py(C.ic + C.slope * x0).toFixed(1) + '" x2="' + px(x1) + '" y2="' + py(C.ic + C.slope * x1).toFixed(1) + '" style="stroke:var(--gold);stroke-width:2.2"/>';
  s += '<text x="34" y="' + (H - 4) + '" style="font-size:9.5px;fill:var(--t3)">' + x0 + '%</text><text x="' + (W - 10) + '" y="' + (H - 4) + '" text-anchor="end" style="font-size:9.5px;fill:var(--t3)">100% ' + name + '</text></svg>';
  var bk = K === 'st' ? [[0, 40], [40, 55], [55, 70], [70, 101]] : [[0, 60], [60, 80], [80, 100], [100, 101]];   /* spares come ~4 a game, so per-game % is lumpy */
  var rows = bk.map(function (b) {
    var g = []; xs.forEach(function (v, i) { if (v >= b[0] && v < b[1]) g.push(ys[i]); });
    var avg = g.length ? Math.floor(g.reduce(function (a, c) { return a + c; }, 0) / g.length) : null;
    return '<div style="display:flex;align-items:center;padding:7px 0;border-top:1px solid var(--border1)"><div style="flex:1;font-size:12px;color:var(--t2)">' +
      (b[0] === 100 ? '100% (clean of misses)' : b[1] > 100 ? b[0] + '%+' : b[0] === 0 ? 'under ' + b[1] + '%' : b[0] + '\u2013' + (b[1] - 1) + '%') + '</div><div style="width:70px;text-align:right;font-size:11px;color:var(--t3)">' + g.length + ' games</div>' +
      '<div style="width:56px;text-align:right;font-size:14px;font-weight:800;color:var(--t1)">' + (avg == null ? '\u2014' : avg) + '</div></div>';
  }).join('');
  var per10 = C.slope * 10, sign = per10 >= 0 ? '+' : '\u2212';
  var h = head + '<div style="font-size:13px;margin:10px 0 2px;line-height:1.45;color:var(--t1)"><b style="color:var(--gold)">+10 points of ' + name + ' % \u2248 ' + sign + f1(Math.abs(per10)) + ' pins</b> a game ' +
    '<span style="color:var(--t3)">(last ' + R.length + ' games, r = ' + C.r.toFixed(2) + ')</span></div>' + s +
    '<div style="margin:10px 0 2px">' + lbl('Average score by ' + name + ' %') + '</div>' + rows +
    '<div style="font-size:10px;color:var(--t3);margin-top:8px;line-height:1.5">r runs from 0 (no link) to 1 (moves in lockstep). Standard games, frames 1\u201310, any league; not limited by the filter.</div>';
  return card(h, 'vz-score-card');
}
function vizSetCorr(c) { VZ.corr = c; var el = document.getElementById('vz-score-card'); if (el) el.outerHTML = vizScoreCardHTML(); }


/* ---------- RD-1 Dash A pieces (v30.285) ---------- */
function vizRing(avg, size) {
  size = size || 112;
  var r = size / 2 - 9, c = 2 * Math.PI * r, p = avg == null ? 0 : Math.max(0, Math.min(1, (avg - 100) / 200));
  var fl = avg == null ? '\u2014' : Math.floor(avg), dec = avg == null ? '' : '.' + Math.floor((avg - Math.floor(avg)) * 10 + 1e-9);
  var gid = vizUid('vzR');
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" style="flex-shrink:0;display:block"><defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" style="stop-color:var(--purple)"/><stop offset="1" style="stop-color:var(--teal)"/></linearGradient></defs>' +
    '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" style="fill:none;stroke:rgba(255,255,255,0.07);stroke-width:9"/>' +
    '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" style="fill:none;stroke:url(#' + gid + ');stroke-width:9;stroke-linecap:round" stroke-dasharray="' + (c * p).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/>' +
    '<text x="50%" y="50%" text-anchor="middle" dy="6" style="font-size:' + (size / 3.4).toFixed(1) + 'px;font-weight:900;fill:var(--t1)">' + fl + '<tspan style="font-size:' + (size / 8).toFixed(1) + 'px;fill:var(--gold)">' + dec + '</tspan></text>' +
    '<text x="50%" y="50%" text-anchor="middle" dy="' + (size / 4.2).toFixed(1) + '" style="font-size:9px;font-weight:800;letter-spacing:1.2px;fill:var(--t3)">AVG</text></svg>';
}
/* pts: [{ d: 'YYYY-MM-DD', v: number }], ref: dashed reference value, unit '' or '%' */
function vizTrend(pts, ref, unit) {
  pts = (pts || []).filter(function (p) { return p.v != null; });
  if (pts.length < 2) return '<div style="font-size:11px;color:var(--t3);text-align:center;padding:18px 0">Trend needs 2+ series</div>';
  var W = 340, H = 150, X0 = 30, X1 = 330, vals = pts.map(function (p) { return p.v; }).concat(ref != null ? [ref] : []);
  var span = unit === '%' ? 5 : 10, mn = Math.floor((Math.min.apply(null, vals) - span / 2) / span) * span, mx = Math.ceil((Math.max.apply(null, vals) + span / 2) / span) * span;
  if (unit === '%') { mn = Math.max(0, mn); mx = Math.min(100, mx); }
  var x = function (i) { return X0 + i * (X1 - X0) / (pts.length - 1); }, y = function (v) { return 12 + (mx - v) / (mx - mn) * (H - 34); };
  var gid = vizUid('vzT'), s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block"><defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" style="stop-color:var(--teal);stop-opacity:0.38"/><stop offset="1" style="stop-color:var(--teal);stop-opacity:0"/></linearGradient></defs>';
  var step = (mx - mn) > 40 ? 20 : (mx - mn) > 20 ? 10 : 5;
  for (var t = Math.ceil(mn / step) * step; t <= mx; t += step) s += '<line x1="' + X0 + '" x2="' + X1 + '" y1="' + y(t).toFixed(1) + '" y2="' + y(t).toFixed(1) + '" style="stroke:rgba(255,255,255,0.05)"/><text x="0" y="' + (y(t) + 3).toFixed(1) + '" style="font-size:9.5px;fill:var(--t3)">' + t + (unit || '') + '</text>';
  if (ref != null) s += '<line x1="' + X0 + '" x2="' + X1 + '" y1="' + y(ref).toFixed(1) + '" y2="' + y(ref).toFixed(1) + '" style="stroke:var(--purple);stroke-dasharray:4 4;opacity:0.7"/>';
  var P = pts.map(function (p, i) { return [x(i), y(p.v)]; }), d = vizSmooth(P, 12, H - 22);
  s += '<path d="' + d + ' L' + X1 + ',' + (H - 22) + ' L' + X0 + ',' + (H - 22) + ' Z" style="fill:url(#' + gid + ')"/><path d="' + d + '" style="fill:none;stroke:var(--teal);stroke-width:2.5;stroke-linejoin:round"/>';
  var hi = 0; pts.forEach(function (p, i) { if (p.v > pts[hi].v) hi = i; });
  s += '<circle cx="' + P[hi][0].toFixed(1) + '" cy="' + P[hi][1].toFixed(1) + '" r="3.8" style="fill:var(--teal)"/><text x="' + Math.min(X1, Math.max(X0 + 14, P[hi][0])).toFixed(1) + '" y="' + (P[hi][1] - 7).toFixed(1) + '" text-anchor="middle" style="font-size:10px;font-weight:800;fill:var(--teal)">' + (unit === '%' ? Math.floor(pts[hi].v) + '%' : Math.floor(pts[hi].v)) + '</text>';
  var md = function (dd) { var q = String(dd || '').split('-'); return q.length === 3 ? (+q[1]) + '/' + (+q[2]) : ''; };
  s += '<text x="' + X0 + '" y="' + (H - 4) + '" style="font-size:9.5px;fill:var(--t3)">' + md(pts[0].d) + '</text><text x="' + X1 + '" y="' + (H - 4) + '" text-anchor="end" style="font-size:9.5px;fill:var(--t3)">' + md(pts[pts.length - 1].d) + '</text></svg>';
  return s;
}
/* items: [{ key, label, v, c (comparison or null), suffix, dec, inv, max }] -> bar rows with a comparison tick and a change pill */
function vizBarRows(items) {
  return items.filter(function (it) { return it.v != null; }).map(function (it) {
    var mx = it.max || (it.suffix === '%' ? 100 : Math.max(it.v, it.c || 0) * 1.25 || 1);
    var dec = it.dec || 0, pillH = '';
    if (it.c != null) {
      var dd = it.v - it.c, flat = Math.abs(dd) < Math.pow(10, -dec) / 2, good = it.inv ? dd < 0 : dd > 0;
      pillH = '<span style="display:inline-block;font-size:10.5px;font-weight:800;border-radius:8px;padding:2px 6px;' + (flat ? 'color:var(--t3);background:rgba(255,255,255,0.06)">=' :
        (good ? 'color:var(--teal);background:color-mix(in srgb,var(--teal) 14%,transparent)' : 'color:var(--sedona);background:color-mix(in srgb,var(--sedona) 14%,transparent)') + '">' +
        (dd > 0 ? '\u25B2 +' : '\u25BC \u2212') + Math.abs(dd).toFixed(dec) + (it.suffix === '%' ? '' : '')) + '</span>';
    }
    var tap = typeof ldDrillFor === 'function' && it.key && ldDrillFor(it.key);
    return '<div' + (tap ? ' onclick="ldDrill(\'' + it.key + '\')"' : '') + ' style="display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--border1)' + (tap ? ';cursor:pointer' : '') + '">' +
      '<div style="width:86px;font-size:12px;color:var(--t2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + it.label + '</div>' +
      '<div style="position:relative;flex:1;height:8px;border-radius:4px;background:rgba(0,0,0,0.3);overflow:visible">' +
      '<div style="position:absolute;left:0;top:0;bottom:0;border-radius:4px;width:' + Math.min(100, it.v / mx * 100).toFixed(1) + '%;background:linear-gradient(90deg,var(--purple),var(--teal))"></div>' +
      (it.c != null ? '<div style="position:absolute;top:-2px;bottom:-2px;width:2px;border-radius:1px;background:var(--t2);left:calc(' + Math.min(100, it.c / mx * 100).toFixed(1) + '% - 1px)"></div>' : '') + '</div>' +
      '<div style="width:50px;text-align:right;font-size:14px;font-weight:800;color:var(--t1)">' + it.v.toFixed(dec) + (it.suffix === '%' ? '%' : '') + '</div>' +
      '<div style="width:60px;text-align:right">' + pillH + '</div></div>';
  }).join('');
}
/* blocks from buildScoreBlocks(); onSeg(hundred) / onTen(t) are JS call strings built by the caller */
function vizDist(blocks, total, segCall, tenCall, expanded) {
  if (!blocks || !blocks.length) return '<div style="font-size:12px;color:var(--t3);padding:10px 0">No data yet.</div>';
  /* fixed colour per hundred, so 200s always look the same: low = dark, top = gold */
  var series = blocks.some(function (b) { return b.hundred >= 400; });
  var PAL = ['rgba(255,255,255,0.18)', 'color-mix(in srgb,var(--purple) 45%,#000)', 'var(--purple)', 'var(--teal)', 'var(--gold)'];
  var colOf = function (b) { var k = Math.floor(b.hundred / 100) - (series ? 3 : 0); return PAL[Math.max(0, Math.min(PAL.length - 1, series ? k - 1 : k))]; };
  var bar = '<div style="display:flex;height:28px;border-radius:9px;overflow:hidden;margin:8px 0 6px">' + blocks.map(function (b, i) {
    return '<div onclick="' + segCall(b) + '" style="flex:' + b.total + ';min-width:22px;cursor:pointer;background:' + colOf(b) + ';display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:#fff' +
      ';' + (expanded === b.hundred ? 'box-shadow:inset 0 0 0 2px #fff' : '') + '">' + b.total + '</div>';
  }).join('') + '</div>';
  var leg = '<div style="display:flex;gap:12px;flex-wrap:wrap;font-size:11px;color:var(--t2)">' + blocks.map(function (b, i) {
    return '<span><i style="display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:4px;vertical-align:-1px;background:' + colOf(b) + '"></i>' + b.label + ' ' + Math.floor(b.total / (total || 1) * 100) + '%</span>';
  }).join('') + '</div>';
  var ex = '';
  blocks.forEach(function (b) {
    if (b.hundred !== expanded) return;
    ex = '<div style="margin-top:8px;border-top:1px solid var(--border1)">' + b.tens.filter(function (t) { return t.count > 0; }).map(function (t) {
      return '<div onclick="' + tenCall(t) + '" style="display:flex;justify-content:space-between;padding:7px 4px;cursor:pointer;font-size:12px"><span style="color:var(--t2)">' + t.label + '</span><span style="font-weight:800;color:var(--t1)">' + t.count + ' \u203A</span></div>';
    }).join('') + '</div>';
  });
  return bar + leg + ex;
}
root.vizRing = vizRing; root.vizTrend = vizTrend; root.vizBarRows = vizBarRows; root.vizDist = vizDist;
root.vizGameRates = vizGameRates; root.vizAgg = vizAgg; root.vizPoolRates = vizPoolRates; root.vizSmooth = vizSmooth; root.vizUid = vizUid;
root.vizSpareCardHTML = vizSpareCardHTML; root.vizScoreCardHTML = vizScoreCardHTML; root.vizSetMet = vizSetMet; root.vizSetCorr = vizSetCorr;
root.vizCorr = vizCorr; root.VZ = VZ; root.VIZ_JS_VERSION = VIZ_VERSION;
})(window);
