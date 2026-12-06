/* BowlingDB Oil Patterns (PAT-1) -- v30.272. Design: DESIGN_oil_patterns.md (draft 1, decisions James 2026-12-06).
   A built-in library of oil patterns with their oil detail, and the bowler's own list ("My patterns" = db.patterns,
   the existing reference table: saved with the reference data, in Export / Full Snapshot, read by the Edit Game picker).
   - Picking a library pattern copies it into My patterns (Src 'library', LibKey, LibRev).
   - Library updates: when this file ships a higher rev for a pattern, an unedited copy updates itself; an edited copy
     shows "Update available" with Accept / Keep mine (decision 2). Your own patterns (Src 'custom') are never touched.
   - Removing a pattern a game uses hides it instead (Hidden) so the game keeps its label.
   Games are not linked to patterns here (out of scope); nothing in this file reads or writes scoring data.
   Loaded by index.html as patterns.js?v=APP_VERSION on first use. ASCII only (non-ASCII written as \u escapes). */
(function (root) {
'use strict';
var PATTERNS_VERSION = 'v30.272';
var LIB_VERSION = 1;   /* bump with any library change; each entry also carries its own rev */

/* ---------------- library ----------------
   Fields: key, name, org, series, group (House / Challenge / Sport: the filter group), year, code (Kegel Kode or
   sheet name), len (ft), fwd / rev / vol (mL), ratio (as printed on the source sheet, X:1), brush (reverse brush drop,
   ft), ul (oil per board, uL, or 'Multi'), cond (conditioner), part (true = partial specs only), src, url, and r =
   the entry's revision (1 when not written; raise it when an entry's numbers change so copies update).
   Note: 'rev' is reverse oil (mL), not the revision.
   Numbers are copied from the source sheet named in src; nothing is estimated. Ratios differ between sheet styles
   (Kegel prints its own ratio), so a ratio is only shown where the sheet gives one. */
var K = 'Kegel', U = 'USBC';
var LIB = [
  /* Kegel recreation / navigation (house-type) */
  { key: 'kegel-easy-street', name: 'Easy Street', org: K, series: 'Recreation', group: 'House', len: 38, fwd: 11.99, rev: 12.595, vol: 24.585, brush: 38, ul: 55, src: 'Kegel Recreation sheet', url: 'https://keilailuliitto.ylivieska.fi/sites/keilailuliitto.ylivieska.fi/files/liitetiedostot/Kegel%20Recreation%20Easy%20street_0.pdf' },
  { key: 'kegel-main-street', name: 'Main Street', org: K, series: 'Recreation', group: 'House', len: 41, fwd: 8.55, rev: 10.75, vol: 19.3, brush: 41, ul: 50, src: 'Kegel Recreation sheet', url: 'https://www.czechbowling.cz/files/9tx4ytul6eoygkew/main_street.pdf' },
  { key: 'kegel-wall-street', name: 'Wall Street', org: K, series: 'Recreation', group: 'House', code: '7240', len: 40, fwd: 8.8, rev: 10.9, vol: 19.7, src: 'Kegel sheet (Wall Street 7240)', url: 'https://bowling-planet.com/uploads/patterns/Wall-Street-7240.pdf' },
  { key: 'kegel-wall-street-v2', name: 'Wall Street V2', org: K, series: 'Recreation', group: 'House', code: '1140', len: 40, fwd: 13.6, rev: 10, vol: 23.6, brush: 35, ul: 50, src: 'Kegel Recreation Series sheet', url: 'https://khsaa.org/bowling/2020/Team-Oil-Pattern-Wall-Street-V2.pdf' },
  { key: 'kegel-high-street', name: 'High Street', org: K, series: 'Recreation', group: 'House', code: '8144', len: 44, fwd: 10.85, rev: 10.25, vol: 21.1, brush: 44, ul: 50, cond: 'KEGEL', src: 'Kegel Recreation Series sheet', url: 'https://www.tenpin.lv/files/KRS%20HIGH%20STREET%20-%208144_3TPL18_3Aplis.pdf' },
  { key: 'kegel-high-street-v2', name: 'High Street V2', org: K, series: 'Recreation', group: 'House', code: '1344', len: 44, fwd: 14.75, rev: 10.25, vol: 25, brush: 35, ul: 50, src: 'Kegel Recreation Series sheet', url: 'https://khsaa.org/bowling/2020/Singles-Oil-Pattern-High-Street-V2.pdf' },
  { key: 'kegel-stone-street', name: 'Stone Street', org: K, series: 'Recreation', group: 'House', len: 42, fwd: 11.5, rev: 11.65, vol: 23.15, brush: 38, ul: 50, src: 'Kegel sheet', url: 'http://www.berksbowling.com/oilpatterns/stonestreet.pdf' },
  { key: 'kegel-lithium', name: 'Lithium', org: K, series: 'Element (Recreation)', group: 'House', code: '9144', len: 44, ratio: 9.15, vol: 24.69, part: true, src: 'NHIAA pattern list', url: 'https://nhiaa.org/ckfinder/userfiles/files/2022-2023%20NHIAA%20Bowling%20Oil%20Committee%20Working%20Document%20(1).pdf' },
  { key: 'kegel-big-ben', name: 'Big Ben', org: K, series: 'Landmark', group: 'House', code: '6544', len: 44, ratio: 7.33, vol: 24.7, part: true, src: 'NHIAA pattern list', url: 'https://nhiaa.org/ckfinder/userfiles/files/2022-2023%20NHIAA%20Bowling%20Oil%20Committee%20Working%20Document%20(1).pdf' },
  { key: 'kegel-gateway-arch', name: 'Gateway Arch', org: K, series: 'Landmark', group: 'House', code: '8442', len: 42, ratio: 6.58, vol: 25.99, part: true, src: 'NHIAA pattern list', url: 'https://nhiaa.org/ckfinder/userfiles/files/2022-2023%20NHIAA%20Bowling%20Oil%20Committee%20Working%20Document%20(1).pdf' },
  /* Kegel challenge */
  { key: 'kegel-middle-road-v2', name: 'Middle Road V2', org: K, series: 'Challenge', group: 'Challenge', len: 39, fwd: 16.45, rev: 7.6, vol: 24.05, ratio: 5.25, brush: 37, ul: 50, cond: 'KEGEL', src: 'Kegel Pattern Library sheet', url: 'https://oest.bowlingsport.dk/wp-content/uploads/sites/4/2025/01/Middle-Road-V2.pdf' },
  { key: 'kegel-beaten-path', name: 'Beaten Path (50 uL)', org: K, series: 'Challenge', group: 'Challenge', len: 41, fwd: 12.05, rev: 12.2, vol: 24.25, ratio: 4.04, brush: 41, ul: 50, cond: 'Kegel', src: 'Kegel Pattern Library sheet', url: 'https://www.czechbowling.cz/files/1a8c6e9ixkyk0p2g/beaten-path-50-ul.pdf' },
  { key: 'kegel-route-66', name: 'Route 66', org: K, series: 'Challenge', group: 'Challenge', code: '4345', len: 45, fwd: 10.3, rev: 13, vol: 23.3, brush: 45, ul: 50, src: 'Kegel Challenge sheet', url: 'https://www.czechbowling.cz/files/46wk8vv6xkmyboeg/f.pdf' },
  { key: 'kegel-route-66-v2', name: 'Route 66 V2', org: K, series: 'Challenge', group: 'Challenge', code: '6245', len: 45, ratio: 6.25, vol: 23.45, part: true, src: 'NHIAA pattern list', url: 'https://nhiaa.org/ckfinder/userfiles/files/2022-2023%20NHIAA%20Bowling%20Oil%20Committee%20Working%20Document%20(1).pdf' },
  { key: 'kegel-kode-4239-40', name: 'Kegel Kode 4239 (40 uL)', org: K, series: 'Challenge', group: 'Challenge', code: '4239', len: 39, fwd: 16.64, rev: 6.72, vol: 23.36, brush: 39, ul: 40, src: 'Kegel Kode Challenge Series sheet', url: 'https://www.czechbowling.cz/files/27ndbz0v2zwyo4f8/zlicin.pdf' },
  { key: 'kegel-chromium', name: 'Chromium', org: K, series: 'Element (Challenge)', group: 'Challenge', code: '6742', len: 42, ratio: 6.71, vol: 25.56, part: true, src: 'NHIAA pattern list', url: 'https://nhiaa.org/ckfinder/userfiles/files/2022-2023%20NHIAA%20Bowling%20Oil%20Committee%20Working%20Document%20(1).pdf' },
  { key: 'kegel-titanium', name: 'Titanium', org: K, series: 'Element (Challenge)', group: 'Challenge', code: '4244', len: 44, ratio: 4.21, vol: 25.3, part: true, src: 'NHIAA pattern list', url: 'https://nhiaa.org/ckfinder/userfiles/files/2022-2023%20NHIAA%20Bowling%20Oil%20Committee%20Working%20Document%20(1).pdf' },
  { key: 'kegel-great-wall', name: 'Great Wall of China', org: K, series: 'Landmark', group: 'Challenge', code: '5448', len: 48, fwd: 16.1, rev: 9.2, vol: 25.3, ratio: 5.4, src: 'Kegel pattern brochure (ratio at 22 ft)', url: 'https://tournamentbowl.com/TournamentFiles/tournament_3951/GREAT%20WALL%20OF%20CHINA%20OIL%20PATTERN%20BROCHURE.pdf' },
  /* Kegel sport */
  { key: 'kegel-boardwalk', name: 'Boardwalk', org: K, series: 'Sport', group: 'Sport', len: 35, fwd: 10.55, rev: 13.35, vol: 23.9, brush: 35, ul: 50, src: 'Kegel Sport sheet', url: 'https://www.czechbowling.cz/files/70b3d49zmvcybsdk/prestige.pdf' },
  /* PBA animal */
  { key: 'pba-chameleon-39-2026', name: 'PBA Chameleon 39 (2026)', org: 'PBA', series: 'Animal', group: 'Sport', year: 2026, len: 39, fwd: 19.62, rev: 13.95, vol: 33.57, ratio: 1.87, brush: 37, ul: 45, cond: 'GLIDE & GLIDE', src: 'PBA WSOB XVII sheet', url: 'https://www.pba.com/sites/pba/files/2026-05/26WSOBCHAMELEON%2039%20%281%29.pdf' },
  { key: 'pba-cheetah-35-2026', name: 'PBA Cheetah 35 (2026)', org: 'PBA', series: 'Animal', group: 'Sport', year: 2026, len: 35, part: true, src: 'PBA WSOB XVII event page (download has the full sheet)', url: 'https://www.pba.com/tournaments/2026/2026-pba-cheetah-championship-pba-wsob-xvii' },
  { key: 'pba-scorpion-43-2026', name: 'PBA Scorpion 43 (2026)', org: 'PBA', series: 'Animal', group: 'Sport', year: 2026, len: 43, part: true, src: '2026 PBA animal pattern list', url: 'https://neoprizm.live/pba' },
  { key: 'pba-shark-48-2026', name: 'PBA Shark 48 (2026)', org: 'PBA', series: 'Animal', group: 'Sport', year: 2026, len: 48, part: true, src: '2026 PBA animal pattern list', url: 'https://neoprizm.live/pba' },
  { key: 'pba-viper-37-2026', name: 'PBA Viper 37 (2026)', org: 'PBA', series: 'Animal', group: 'Sport', year: 2026, len: 37, part: true, src: '2026 PBA animal pattern list', url: 'https://neoprizm.live/pba' },
  { key: 'pba-bear-38-2026', name: 'PBA Bear 38 (2026)', org: 'PBA', series: 'Animal', group: 'Sport', year: 2026, len: 38, part: true, src: '2026 PBA animal pattern list', url: 'https://neoprizm.live/pba' },
  { key: 'pba-bat-37-2026', name: 'PBA Bat 37 (2026)', org: 'PBA', series: 'Animal', group: 'Sport', year: 2026, len: 37, part: true, src: '2026 PBA animal pattern list', url: 'https://neoprizm.live/pba' },
  { key: 'pba-dragon-47-2026', name: 'PBA Dragon 47 (2026)', org: 'PBA', series: 'Animal', group: 'Sport', year: 2026, len: 47, part: true, src: '2026 PBA animal pattern list', url: 'https://neoprizm.live/pba' },
  { key: 'pba-badger-50-2026', name: 'PBA Badger 50 (2026)', org: 'PBA', series: 'Animal', group: 'Sport', year: 2026, len: 50, part: true, src: '2026 PBA animal pattern list', url: 'https://neoprizm.live/pba' },
  { key: 'pba-cheetah-35-2025', name: 'PBA Cheetah 35 (2025)', org: 'PBA', series: 'Animal', group: 'Sport', year: 2025, len: 35, fwd: 20.8, rev: 16.1, vol: 36.9, brush: 35, ul: 50, cond: 'KEGEL', src: 'PBA sheet', url: 'https://www.pba.com/sites/pba/files/2024-12/PBA%20CHEETAH%2035%20(2025)%20(1).pdf' },
  { key: 'pba-viper-38-2025', name: 'PBA Viper 38 (2025)', org: 'PBA', series: 'Animal', group: 'Sport', year: 2025, len: 38, fwd: 14.85, rev: 12.95, vol: 27.8, ratio: 2.26, brush: 34, ul: 50, cond: 'KEGEL', src: 'Kegel Pattern Library', url: 'https://patternlibrary.kegel.net/pattern/bc20a78f-51d3-ef11-8eea-000d3a5bd782' },
  { key: 'pba-scorpion-44-2025', name: 'PBA Scorpion 44 (2025)', org: 'PBA', series: 'Animal', group: 'Sport', year: 2025, len: 44, fwd: 16.65, rev: 14.7, vol: 31.35, brush: 38, ul: 50, cond: 'KEGEL', src: 'PBA / Kegel sheet (PBA SCORPION 44 (2025))', url: 'https://neoprizm.live/pba' },
  { key: 'pba-shark-47-2025', name: 'PBA Shark 47 (2025)', org: 'PBA', series: 'Animal', group: 'Sport', year: 2025, len: 47, fwd: 17.55, rev: 15.15, vol: 32.7, brush: 40, ul: 50, cond: 'KEGEL', src: 'PBA / Kegel sheet (PBA SHARK 47 (2025))', url: 'https://neoprizm.live/pba' },
  { key: 'pba-cheetah-35-2024', name: 'PBA Cheetah 35 (2024)', org: 'PBA', series: 'Animal', group: 'Sport', year: 2024, len: 35, fwd: 19.65, rev: 13.9, vol: 33.55, ratio: 2.0, brush: 30, ul: 50, src: 'Kegel Pattern Library', url: 'https://patternlibrary.kegel.net/pattern/f32322d0-bc76-ef11-a670-000d3a348d5d' },
  /* PBA legends / jr / other */
  { key: 'pba-petraglia-46-2025', name: 'PBA Petraglia 46 (2025)', org: 'PBA', series: 'Legend', group: 'Sport', year: 2025, len: 46, fwd: 14.755, rev: 15.95, vol: 30.705, brush: 38, ul: 'Multi', cond: 'FIRE', src: 'PBA sheet', url: 'https://www.pba.com/sites/pba/files/2025-08/2025-PBA-PETRAGLIA-46.pdf' },
  { key: 'pba-weber-45-2024', name: 'PBA Weber 45 (2024)', org: 'PBA', series: 'Legend', group: 'Sport', year: 2024, len: 45, fwd: 14.5, rev: 14.1, vol: 28.6, ratio: 3.43, brush: 39, ul: 50, src: 'Kegel Pattern Library sheet', url: 'https://www.oeskb.at/wp-content/uploads/2025/05/2024-PBA-Weber.pdf' },
  { key: 'pba-monacelli-40-2024', name: 'PBA Monacelli 40 (2024)', org: 'PBA', series: 'Legend', group: 'Sport', year: 2024, len: 40, fwd: 15.35, rev: 13.2, vol: 28.55, ratio: 5.22, brush: 40, ul: 50, src: 'Kegel Pattern Library sheet', url: 'https://www.oeskb.at/wp-content/uploads/2024/09/2024-PBA-Monacelli.pdf' },
  { key: 'pba-mcewan-41-2023', name: 'PBA McEwan 41 (2023)', org: 'PBA', series: 'PBA Jr', group: 'Sport', year: 2023, len: 41, fwd: 14.4, rev: 12.05, vol: 26.45, ratio: 5.75, brush: 35, ul: 50, src: 'Kegel Pattern Library sheet', url: 'https://www.oeskb.at/wp-content/uploads/2025/08/2023-PBA-McEwan.pdf' },
  { key: 'pba-lbc-national-42-2023', name: 'PBA LBC National Championships 42 (2023)', org: 'PBA', series: 'Tournament', group: 'Sport', year: 2023, len: 42, fwd: 16.75, rev: 11.95, vol: 28.7, brush: 37, ul: 50, cond: 'ICE', src: 'Kegel sheet (2023 PBA LBC National Championships)', url: '' },
  /* USBC / U.S. Open */
  { key: 'usbc-oc-team-2026', name: 'USBC Open Championships Team (2026)', org: U, series: 'Open Championships', group: 'Sport', year: 2026, len: 40, fwd: 16.15, rev: 14.15, vol: 30.3, ratio: 2.28, brush: 39, ul: 50, cond: 'GLIDE & GLIDE', src: 'USBC sheet', url: 'https://images.bowl.com/bowl/media/assets/tournaments/open%20championships/2026%20lane%20maintenance/2026oc_team-oil-pattern.pdf' },
  { key: 'usopen-2026-p1', name: 'U.S. Open Pattern 1 (2026)', org: U, series: 'U.S. Open', group: 'Sport', year: 2026, len: 40, vol: 31, ratio: 1.84, part: true, src: 'Bowling Life (USBC release)', url: 'https://bowlinglife.eu/2026-us-open-oil-pattern-1' },
  { key: 'usopen-2026-p2', name: 'U.S. Open Pattern 2 (2026)', org: U, series: 'U.S. Open', group: 'Sport', year: 2026, len: 47, vol: 29.22, ratio: 1.63, part: true, src: 'Bowling Life (USBC release)', url: 'https://bowlinglife.eu/2026-us-open-oil-pattern-2' },
  { key: 'usopen-2026-p3', name: 'U.S. Open Pattern 3 (2026)', org: U, series: 'U.S. Open', group: 'Sport', year: 2026, len: 35, vol: 29.41, ratio: 1.36, part: true, src: 'Bowling Life (USBC release)', url: 'https://bowlinglife.eu/2026-us-open-oil-pattern-3' },
  { key: 'usopen-2026-p4', name: 'U.S. Open Pattern 4 (2026)', org: U, series: 'U.S. Open', group: 'Sport', year: 2026, len: 43, vol: 33.364, ratio: 1.73, part: true, src: 'Bowling Life (USBC release)', url: 'https://bowlinglife.eu/2026-us-open-oil-pattern-4' },
  { key: 'usbc-u22-queens-2026', name: 'USBC U22 Queens (2026)', org: U, series: 'U22', group: 'Sport', year: 2026, len: 44, fwd: 19.035, rev: 9.28, vol: 28.315, ratio: 3.28, brush: 39, ul: 'Multi', cond: 'CURVE & GLIDE', src: 'USBC Oil Pattern Bank sheet', url: 'https://images.bowl.com/bowl/media/assets/usbc/oil%20pattern%20bank/u22qoilpattern.pdf' },
  /* PWBA */
  { key: 'pwba-colorado-ptq-2026', name: 'PWBA Northern Colorado Open PTQ (2026)', org: 'PWBA', series: 'PWBA', group: 'Sport', year: 2026, len: 44, fwd: 16.1, rev: 11.75, vol: 27.85, ratio: 2.02, brush: 36, ul: 50, cond: 'CURRENT & ICE', src: 'PWBA sheet', url: 'https://scores.bowl.com/2026Colorado/PTQLanePattern.pdf' },
  { key: 'pwba-cleveland-2025', name: 'PWBA Cleveland Open (2025)', org: 'PWBA', series: 'PWBA', group: 'Sport', year: 2025, len: 39, fwd: 17.865, rev: 9.135, vol: 27, ratio: 2.0, brush: 35, ul: 45, cond: 'NAVIGATE', src: 'PWBA sheet', url: 'https://bowl.com/getmedia/74dde730-d7f3-4eda-b2cd-2b4a4086398c/3N-2025-PWBA-Cleveland-Open.pdf' },
  { key: 'pwba-bowltv-2025', name: 'PWBA BowlTV Open (2025)', org: 'PWBA', series: 'PWBA', group: 'Sport', year: 2025, len: 47, fwd: 20.12, rev: 14.36, vol: 34.48, ratio: 2.68, brush: 45, ul: 40, cond: 'NAVIGATE & CURRENT', src: 'PWBA sheet', url: 'https://bowl.com/getmedia/5f51f817-b2eb-4710-84ea-a180c63f56ce/4N-2025-PWBA-BowlTV-Open.pdf' },
  { key: 'pwba-pepsi-2025', name: 'PWBA Pepsi Open (2025)', org: 'PWBA', series: 'PWBA', group: 'Sport', year: 2025, len: 40, fwd: 13, rev: 14.2, vol: 27.2, ratio: 3.03, brush: 36, ul: 50, cond: 'TERRAIN & ICE', src: 'PWBA sheet', url: 'https://scores.bowl.com/2025Pepsi/LanePattern.pdf' },
  { key: 'pwba-showdown-qual-2024', name: 'PWBA Regional Showdown Qualifying (2024)', org: 'PWBA', series: 'PWBA', group: 'Sport', year: 2024, len: 42, fwd: 17.85, rev: 9.4, vol: 27.25, ratio: 3.89, brush: 40, ul: 50, cond: 'FIRE', src: 'PWBA sheet', url: 'https://scores.bowl.com/2024_Showdown/QualifyingPattern.pdf' },
  /* world / international / youth */
  { key: 'ibf-worlds-2025', name: 'IBF World Championships (2025)', org: 'World', series: 'IBF', group: 'Sport', year: 2025, len: 46, fwd: 9.575, rev: 20.55, vol: 30.125, ratio: 2.15, brush: 44, ul: 'Multi', src: 'Kegel Pattern Library sheet', url: 'https://www.abf-online.org/zipped/ibfwc2025_Pattern.pdf' },
  { key: 'mio-2026', name: 'Malaysian International Open (2026)', org: 'World', series: 'Asian tour', group: 'Sport', year: 2026, len: 44, fwd: 14.8, rev: 15.2, vol: 30, ratio: 2.62, brush: 42, ul: 50, cond: 'ICE', src: 'Kegel Pattern Library sheet', url: 'https://www.abf-online.org/zipped/44thMIO_Pattern.pdf' },
  { key: 'kl-classic-2025', name: 'KL Classic (2025)', org: 'World', series: 'Asian tour', group: 'Sport', year: 2025, len: 46, fwd: 13.7, rev: 16.5, vol: 30.2, ratio: 3.91, brush: 45, ul: 50, cond: 'INFINITY', src: 'Kegel Pattern Library sheet', url: 'https://abf-online.org/zipped/klclassic25_Pattern.pdf' },
  { key: 'syc-new-york-medium-2023', name: 'Storm Youth Championships New York Medium (2023)', org: 'World', series: 'Youth', group: 'Sport', year: 2023, len: 43, fwd: 18.3, rev: 9.85, vol: 28.15, ratio: 3.24, brush: 38, ul: 50, cond: 'KEGEL', src: 'Kegel Pattern Library sheet', url: 'https://www.oeskb.at/wp-content/uploads/2025/04/2023-SYC-New-York-Medium.pdf' }
];
/* normalise once: revOil = reverse oil, rv = revision, vol filled from fwd + rev when the sheet gives both */
LIB.forEach(function (p) {
  p.revOil = p.rev == null ? null : p.rev; p.rv = p.r || 1;
  if (p.vol == null && p.fwd != null && p.revOil != null) p.vol = Math.round((p.fwd + p.revOil) * 1000) / 1000;
});
function libByKey(k) { return LIB.filter(function (p) { return p.key === k; })[0] || null; }

/* ---------------- app hooks ---------------- */
function DB() { try { return typeof db !== 'undefined' ? db : root.db; } catch (e) { return root.db; } }
function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function toast(m) { if (root.toast) root.toast(m); }
function saveRef() { if (typeof root.saveDB === 'function') root.saveDB(); }
function mine() { var d = DB(); if (!Array.isArray(d.patterns)) d.patterns = []; return d.patterns; }
function nextId() { var d = DB(); d.ids = d.ids || {}; var mx = mine().reduce(function (a, p) { return Math.max(a, p.PatternID || 0); }, 0); var id = Math.max(d.ids.pattern || 1, mx + 1); d.ids.pattern = id + 1; return id; }
function n2(v) { return v == null || v === '' ? null : (typeof v === 'number' ? v : (isFinite(+v) ? +v : v)); }
function fmt(v, unit) { if (v == null || v === '') return '\u2014'; return (typeof v === 'number' ? String(Math.round(v * 1000) / 1000) : esc(v)) + (unit || ''); }

/* library entry -> db.patterns fields (Access-compatible names kept: PatternName, PatternType, Length, ForwardOil,
   ReverseOil, ReverseDrop, OilPerBoard, TotalOil, Conditioner, OilMachine) */
var EDIT_FIELDS = ['PatternName', 'PatternType', 'Length', 'ForwardOil', 'ReverseOil', 'TotalOil', 'Ratio', 'ReverseDrop', 'OilPerBoard', 'Conditioner', 'OilMachine', 'Org', 'Series', 'Year', 'Code', 'SourceURL'];
function libFields(p) {
  return { PatternName: p.name, PatternType: p.group, Length: p.len, ForwardOil: n2(p.fwd), ReverseOil: n2(p.revOil), TotalOil: n2(p.vol), Ratio: n2(p.ratio),
    ReverseDrop: n2(p.brush), OilPerBoard: p.ul == null ? null : p.ul, Conditioner: p.cond || null, OilMachine: null, Org: p.org, Series: p.series, Year: p.year || null, Code: p.code || null,
    SourceURL: p.url || null };
}
function same(a, b) { if (a == null || a === '') a = null; if (b == null || b === '') b = null; if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 0.0005; return String(a) === String(b); }
/* Edited = the oil numbers differ from the library. A new name, org or notes is not an edit: those stay yours
   and an update never replaces them (a renamed copy keeps its name). */
var OIL_FIELDS = ['Length', 'ForwardOil', 'ReverseOil', 'TotalOil', 'Ratio', 'ReverseDrop', 'OilPerBoard', 'Conditioner'];
function differsFromLib(row, p) { var f = libFields(p); return OIL_FIELDS.some(function (k) { return !same(row[k], f[k]); }); }
function applyLib(r, p) {
  var f = libFields(p), renamed = r.PatternName && r.LibName && r.PatternName !== r.LibName;
  OIL_FIELDS.concat(['PatternType', 'Org', 'Series', 'Year', 'Code', 'SourceURL']).forEach(function (k) { r[k] = f[k]; });
  if (!renamed) r.PatternName = f.PatternName;
  r.LibName = f.PatternName; r.LibRev = p.rv;
}

/* ---------------- sync: link old rows, apply library updates (decision 2) ---------------- */
var _synced = false, _lastSync = { updated: 0, linked: 0 };
function sync() {
  var rows = mine(), changed = false, upd = 0, linked = 0;
  rows.forEach(function (r) {
    if (!r.LibKey && !r.Src) {
      /* rows from before PAT-1 (Access import, DevKit): link to a library entry with the same length, total and
         forward oil, so they get updates; otherwise they are the bowler's own */
      var hit = LIB.filter(function (p) { return !p.part && same(p.len, n2(r.Length)) && same(p.vol, n2(r.TotalOil)) && same(p.fwd, n2(r.ForwardOil)); })[0];
      if (hit) {
        var f = libFields(hit);
        r.LibKey = hit.key; r.LibRev = hit.rv; r.Src = 'library'; r.LibName = hit.name;   /* own name kept: it differs, so it counts as renamed */
        ['Ratio', 'Org', 'Series', 'Year', 'Code', 'SourceURL', 'PatternType'].forEach(function (k) { if (r[k] == null && f[k] != null) r[k] = f[k]; });
        r.Edited = differsFromLib(r, hit); linked++;
      }
      else r.Src = 'custom';
      if (r.TotalOil == null && r.Oil) r.Notes = r.Notes || r.Oil;   /* DevKit's old free-text "Oil / Notes" */
      changed = true;
      return;
    }
    if (r.Src === 'library' && r.LibKey) {
      var p = libByKey(r.LibKey); if (!p) return;
      if (p.rv > (r.LibRev || 0) && !r.Edited) { applyLib(r, p); upd++; changed = true; }
    }
  });
  if (changed) saveRef();
  _lastSync = { updated: upd, linked: linked };
  if (upd && !_synced) toast(upd + ' pattern' + (upd === 1 ? '' : 's') + ' updated from the library');
  _synced = true;
}
function updateFor(r) { if (r.Src !== 'library' || !r.LibKey) return null; var p = libByKey(r.LibKey); if (!p) return null; return (p.rv > (r.LibRev || 0) && r.Edited && p.rv !== r.LibSkipRev) ? p : null; }

/* ---------------- ui state ---------------- */
var UI = { tab: 'mine', q: '', group: 'All', org: 'All', len: 'All', full: false, sort: 'name' };
function lenClass(l) { return l == null ? null : l <= 36 ? 'Short' : l <= 42 ? 'Medium' : 'Long'; }
var CSS = '.patx .chips{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:none}.patx .chips::-webkit-scrollbar{display:none}' +
  '.patx .chips .btn-pill{flex-shrink:0}.patx .flt{font-size:10px;font-weight:800;letter-spacing:1px;color:var(--t3);text-transform:uppercase;margin:2px 0 4px}' +
  '.patx .prow{display:flex;align-items:center;gap:10px;padding:11px 12px;background:var(--bg2);border:1px solid var(--border1);border-radius:14px;margin-bottom:8px;cursor:pointer}' +
  '.patx .prow:active{background:var(--bg3)}.patx .pnm{font-size:14px;font-weight:800;color:var(--t1);line-height:1.25}.patx .pmeta{font-size:11px;color:var(--t3);margin-top:2px}' +
  '.patx .pnums{display:flex;gap:5px;flex-wrap:wrap;margin-top:6px}.patx .pn{font-size:11px;font-weight:700;padding:2px 7px;border-radius:8px;background:var(--bg0);border:1px solid var(--border2);color:var(--t2)}' +
  '.patx .pn b{color:var(--t1)}.patx .tag{font-size:9px;font-weight:800;letter-spacing:.5px;padding:1px 6px;border-radius:6px;margin-left:5px;vertical-align:1px}' +
  '.patx .tag.lib{color:var(--teal);border:1px solid color-mix(in srgb,var(--teal) 40%,transparent)}.patx .tag.ed{color:var(--gold);border:1px solid color-mix(in srgb,var(--gold) 40%,transparent)}' +
  '.patx .tag.cu{color:var(--purple);border:1px solid color-mix(in srgb,var(--purple) 40%,transparent)}.patx .tag.up{color:#fff;background:var(--teal)}.patx .tag.pt{color:var(--t3);border:1px solid var(--border2)}' +
  '.patx .addb{flex-shrink:0;font-size:12px;font-weight:800;color:var(--teal);border:1px solid color-mix(in srgb,var(--teal) 40%,transparent);border-radius:10px;padding:6px 10px}' +
  '.patx .inl{flex-shrink:0;font-size:12px;font-weight:800;color:var(--t3)}.patx .lane{position:relative;height:16px;border-radius:8px;background:var(--bg0);border:1px solid var(--border2);overflow:hidden;margin:8px 0 2px}' +
  '.patx .lane i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,color-mix(in srgb,var(--teal) 70%,transparent),color-mix(in srgb,var(--teal) 25%,transparent))}' +
  '.patx .lane u{position:absolute;top:0;bottom:0;width:2px;background:var(--gold)}.patx .lanek{display:flex;justify-content:space-between;font-size:9px;color:var(--t3)}' +
  '.patx .split{display:flex;height:10px;border-radius:5px;overflow:hidden;margin:6px 0 2px;background:var(--bg0)}.patx .split i{background:var(--teal)}.patx .split u{background:var(--purple)}' +
  '.patx .grid{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;margin-top:10px}.patx .grid div{font-size:12px;color:var(--t2)}.patx .grid b{display:block;font-size:15px;color:var(--t1)}' +
  '.patx .fg{display:grid;grid-template-columns:1fr 1fr;gap:8px}.patx .fg label{display:block;font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:var(--t3);margin:0 0 4px}' +
  '.patx .cmp td,.patx .cmp th{font-size:12px;padding:4px;border-top:1px solid var(--border1);text-align:right}.patx .cmp th:first-child,.patx .cmp td:first-child{text-align:left}.patx .cmp{width:100%;border-collapse:collapse}';

/* ---------------- screen ---------------- */
function ensureScreen() {
  if (!document.getElementById('pat-css')) { var st = document.createElement('style'); st.id = 'pat-css'; st.textContent = CSS; document.head.appendChild(st); }
  if (!document.getElementById('s-patterns')) {
    var anchor = document.getElementById('s-lane-library') || document.getElementById('s-home');
    var d = document.createElement('div'); d.id = 's-patterns'; d.className = 'screen'; d.setAttribute('data-title', 'Oil Patterns');
    d.innerHTML = '<div class="patx" id="pat-root" style="padding:0 0 32px"></div>';
    anchor.parentNode.insertBefore(d, anchor.nextSibling);
  }
}
function open(tab) {
  ensureScreen(); sync();
  if (tab) UI.tab = tab;
  if (root.getCurrentScreen && root.getCurrentScreen() !== 's-patterns') root.navTo('s-patterns');
  render();
}
function myLibKeys() { var o = {}; mine().forEach(function (r) { if (r.LibKey && !r.Hidden) o[r.LibKey] = r; }); return o; }
function numsHTML(len, vol, ratio, fwd, rev) {
  var a = [];
  if (len != null) a.push('<span class="pn"><b>' + fmt(len) + '</b> ft</span>');
  if (vol != null) a.push('<span class="pn"><b>' + fmt(vol) + '</b> mL</span>');
  if (ratio != null) a.push('<span class="pn"><b>' + fmt(ratio) + '</b>:1</span>');
  if (fwd != null && rev != null) a.push('<span class="pn">F ' + fmt(fwd) + ' / R ' + fmt(rev) + '</span>');
  return a.join('');
}
function filtered() {
  var q = UI.q.trim().toLowerCase();
  var rows = LIB.filter(function (p) {
    if (UI.group !== 'All' && p.group !== UI.group) return false;
    if (UI.org !== 'All' && p.org !== UI.org) return false;
    if (UI.len !== 'All' && lenClass(p.len) !== UI.len) return false;
    if (UI.full && p.part) return false;
    if (q && (p.name + ' ' + p.org + ' ' + p.series + ' ' + (p.code || '') + ' ' + (p.year || '')).toLowerCase().indexOf(q) < 0) return false;
    return true;
  });
  var k = UI.sort, val = function (p) { return k === 'len' ? p.len : k === 'vol' ? p.vol : k === 'ratio' ? p.ratio : null; };
  rows.sort(function (a, b) {
    if (k === 'name') return a.name.localeCompare(b.name);
    var x = val(a), y = val(b); if (x == null && y == null) return a.name.localeCompare(b.name); if (x == null) return 1; if (y == null) return -1; return x - y || a.name.localeCompare(b.name);
  });
  return rows;
}
function chip(field, v, label) { return '<span class="btn-pill' + (UI[field] === v ? ' btn-pill-sel' : '') + '" onclick="PAT.set(\'' + field + '\',\'' + v + '\')">' + (label || v) + '</span>'; }
function render() {
  var el = document.getElementById('pat-root'); if (!el) return;
  var rows = mine(), vis = rows.filter(function (r) { return !r.Hidden; }), ups = vis.filter(updateFor).length;
  var tabs = '<div style="display:flex;margin:0 0 12px;border-bottom:1px solid var(--border1)">' +
    [['mine', 'My patterns (' + vis.length + ')' + (ups ? ' \u2022' : '')], ['lib', 'Library (' + LIB.length + ')']].map(function (t) {
      var on = UI.tab === t[0];
      return '<div onclick="PAT.tab(\'' + t[0] + '\')" style="flex:1;text-align:center;padding:9px 0;font-size:13px;font-weight:800;cursor:pointer;border-bottom:2px solid ' + (on ? 'var(--teal)' : 'transparent') + ';color:' + (on ? 'var(--teal)' : 'var(--t2)') + '">' + t[1] + '</div>';
    }).join('') + '</div>';
  var h = '<div class="sec-header"><span class="sec-title">Oil Patterns</span><button class="add-btn" onclick="PAT.edit(null)" title="New pattern"></button></div>' + tabs;
  if (UI.tab === 'lib') {
    var have = myLibKeys(), list = filtered();
    h += '<input class="finput" type="search" placeholder="Search name, maker, code, year" value="' + esc(UI.q) + '" oninput="PAT.search(this.value)" style="margin-bottom:8px">' +
      '<div class="flt">Type</div><div class="chips">' + ['All', 'House', 'Challenge', 'Sport'].map(function (v) { return chip('group', v); }).join('') + '</div>' +
      '<div class="flt">Source</div><div class="chips">' + ['All', 'Kegel', 'PBA', 'USBC', 'PWBA', 'World'].map(function (v) { return chip('org', v); }).join('') + '</div>' +
      '<div class="flt">Length</div><div class="chips">' + [['All', 'All'], ['Short', 'Short \u226436'], ['Medium', 'Medium 37\u201342'], ['Long', 'Long 43+']].map(function (v) { return chip('len', v[0], v[1]); }).join('') +
      '<span class="btn-pill' + (UI.full ? ' btn-pill-sel' : '') + '" onclick="PAT.set(\'full\',' + (!UI.full) + ')">Full sheets only</span></div>' +
      '<div class="flt">Sort</div><div class="chips">' + [['name', 'Name'], ['len', 'Length'], ['vol', 'Volume'], ['ratio', 'Ratio']].map(function (v) { return chip('sort', v[0], v[1]); }).join('') + '</div>' +
      '<div id="pat-list">' + libListHTML(list, have) + '</div>';
  } else {
    var order = vis.slice().sort(function (a, b) { return (updateFor(b) ? 1 : 0) - (updateFor(a) ? 1 : 0) || String(a.PatternName).localeCompare(String(b.PatternName)); });
    h += order.length ? order.map(mineRowHTML).join('') :
      '<div class="empty-state"><div class="empty-icon">\ud83d\udee2\ufe0f</div><div class="empty-label">No patterns yet</div><div class="empty-sub">Add from the Library, or tap + to enter your own</div></div>';
    var hid = rows.length - vis.length;
    if (hid) h += '<div style="text-align:center;font-size:12px;color:var(--t3);margin:6px 0">' + hid + ' hidden (used by games) \u00b7 <span style="color:var(--teal);font-weight:700;cursor:pointer" onclick="PAT.showHidden()">Show</span></div>';
    h += '<button class="btn btn-ghost" style="width:100%;margin-top:6px" onclick="PAT.tab(\'lib\')">Browse the library</button>';
  }
  el.innerHTML = h;
}
function libListHTML(list, have) {
  if (!list.length) return '<div class="empty-state"><div class="empty-label">No patterns match</div></div>';
  return '<div style="font-size:11px;color:var(--t3);margin:0 0 6px">' + list.length + ' pattern' + (list.length === 1 ? '' : 's') + '</div>' + list.map(function (p) {
    var inMine = have[p.key];
    return '<div class="prow" onclick="PAT.detail(\'' + p.key + '\')"><div style="flex:1;min-width:0"><div class="pnm">' + esc(p.name) + (p.part ? '<span class="tag pt">PARTIAL</span>' : '') + '</div>' +
      '<div class="pmeta">' + esc(p.org + ' \u00b7 ' + p.series + (p.code ? ' \u00b7 ' + p.code : '') + ' \u00b7 ' + p.group) + '</div><div class="pnums">' + numsHTML(p.len, p.vol, p.ratio, p.fwd, p.revOil) + '</div></div>' +
      (inMine ? '<span class="inl">\u2713 Mine</span>' : '<span class="addb" onclick="PAT.add(\'' + p.key + '\');event.stopPropagation()">+ Add</span>') + '</div>';
  }).join('');
}
function mineRowHTML(r) {
  var up = updateFor(r);
  var tag = r.Src === 'library' ? (r.Edited ? '<span class="tag ed">EDITED</span>' : '<span class="tag lib">LIBRARY</span>') : '<span class="tag cu">MINE</span>';
  return '<div class="prow" onclick="PAT.detail(null,' + r.PatternID + ')"><div style="flex:1;min-width:0"><div class="pnm">' + esc(r.PatternName) + tag + (up ? '<span class="tag up">UPDATE</span>' : '') + '</div>' +
    '<div class="pmeta">' + esc([r.Org, r.Series, r.PatternType].filter(Boolean).join(' \u00b7 ') || 'Your pattern') + '</div><div class="pnums">' + numsHTML(n2(r.Length), n2(r.TotalOil), n2(r.Ratio), n2(r.ForwardOil), n2(r.ReverseOil)) + '</div></div>' +
    '<span class="inl">\u203a</span></div>';
}

/* ---------------- detail ---------------- */
function laneHTML(len, brush) {
  if (len == null) return '';
  var w = Math.min(100, len / 60 * 100), b = brush != null ? Math.min(100, brush / 60 * 100) : null;
  return '<div class="lane"><i style="width:' + w + '%"></i>' + (b != null ? '<u style="left:' + b + '%"></u>' : '') + '</div><div class="lanek"><span>Foul line</span><span>' + fmt(len) + ' ft of 60' + (brush != null ? ' \u00b7 brush drop ' + fmt(brush) : '') + '</span><span>Pins</span></div>';
}
function splitHTML(f, r) {
  if (f == null || r == null || f + r <= 0) return '';
  var a = f / (f + r) * 100;
  return '<div class="split"><i style="width:' + a + '%"></i><u style="width:' + (100 - a) + '%"></u></div><div class="lanek"><span>Forward ' + fmt(f) + ' mL</span><span>Reverse ' + fmt(r) + ' mL</span></div>';
}
function gridHTML(v) {
  var cell = function (k, val, u) { return '<div>' + k + '<b>' + fmt(val, u) + '</b></div>'; };
  return '<div class="grid">' + cell('Length', v.len, ' ft') + cell('Total volume', v.vol, ' mL') + cell('Ratio', v.ratio == null ? null : fmt(v.ratio) + ':1') + cell('Brush drop', v.brush, ' ft') +
    cell('Forward', v.fwd, ' mL') + cell('Reverse', v.rev, ' mL') + cell('Oil per board', v.ul == null ? null : (v.ul === 'Multi' ? 'Multi' : v.ul + ' \u00b5L')) + cell('Conditioner', v.cond) + '</div>';
}
function detail(key, id) {
  var p = key ? libByKey(key) : null, r = id != null ? mine().filter(function (x) { return x.PatternID === id; })[0] : null;
  if (!p && r && r.LibKey) p = libByKey(r.LibKey);
  if (!p && !r) return;
  var v = r ? { name: r.PatternName, len: n2(r.Length), vol: n2(r.TotalOil), ratio: n2(r.Ratio), brush: n2(r.ReverseDrop), fwd: n2(r.ForwardOil), rev: n2(r.ReverseOil), ul: r.OilPerBoard, cond: r.Conditioner, meta: [r.Org, r.Series, r.Code, r.PatternType].filter(Boolean).join(' \u00b7 '), url: r.SourceURL, notes: r.Notes }
    : { name: p.name, len: p.len, vol: p.vol, ratio: p.ratio, brush: p.brush, fwd: p.fwd, rev: p.revOil, ul: p.ul, cond: p.cond, meta: [p.org, p.series, p.code, p.group].filter(Boolean).join(' \u00b7 '), url: p.url };
  var have = !r && p ? myLibKeys()[p.key] : null, up = r ? updateFor(r) : null;
  var h = '<div class="patx"><div class="modal-title">' + esc(v.name) + '</div><div style="font-size:12px;color:var(--t3);margin:-6px 0 6px">' + esc(v.meta) + '</div>' +
    (p && p.part && !r ? '<div style="font-size:12px;color:var(--gold);margin-bottom:6px">Partial: the source gives only ' + ['length', p.vol != null ? 'volume' : null, p.ratio != null ? 'ratio' : null].filter(Boolean).join(', ') + '. Add it and edit your copy when you have the sheet.</div>' : '') +
    (up ? '<div style="font-size:12px;color:var(--teal);margin-bottom:6px;font-weight:700">The library has a newer version of this pattern.</div>' : '') +
    laneHTML(v.len, v.brush) + splitHTML(v.fwd, v.rev) + gridHTML(v) +
    (v.notes ? '<div style="font-size:12px;color:var(--t2);margin-top:10px;white-space:pre-wrap">' + esc(v.notes) + '</div>' : '') +
    (v.url ? '<div style="font-size:11px;color:var(--t3);margin-top:10px;word-break:break-all">Source: ' + esc(p && !r ? p.src : (p ? p.src : 'your entry')) + '<br><a href="' + esc(v.url) + '" target="_blank" rel="noopener" style="color:var(--teal)">' + esc(v.url) + '</a></div>' : (p && !r ? '<div style="font-size:11px;color:var(--t3);margin-top:10px">Source: ' + esc(p.src) + '</div>' : '')) +
    '<div style="margin-top:14px">';
  if (r) {
    if (up) h += '<button class="btn btn-primary" style="width:100%;margin-bottom:8px" onclick="PAT.compare(' + r.PatternID + ')">Review update</button>';
    h += '<button class="btn ' + (up ? 'btn-secondary' : 'btn-primary') + '" style="width:100%;margin-bottom:8px" onclick="PAT.edit(' + r.PatternID + ')">Edit</button>' +
      '<button class="btn btn-secondary" style="width:100%;margin-bottom:8px" onclick="PAT.duplicate(null,' + r.PatternID + ')">Duplicate as my own</button>' +
      (r.Src === 'library' && r.Edited && p ? '<button class="btn btn-secondary" style="width:100%;margin-bottom:8px" onclick="PAT.revert(' + r.PatternID + ')">Back to library values</button>' : '') +
      '<button class="btn btn-secondary" style="width:100%;margin-bottom:8px;color:var(--red)" onclick="PAT.remove(' + r.PatternID + ')">Remove</button>';
  } else {
    h += have ? '<button class="btn btn-primary" style="width:100%;margin-bottom:8px" onclick="PAT.detail(null,' + have.PatternID + ')">In My patterns \u203a</button>'
      : '<button class="btn btn-primary" style="width:100%;margin-bottom:8px" onclick="PAT.add(\'' + p.key + '\',true)">Add to My patterns</button>';
    h += '<button class="btn btn-secondary" style="width:100%;margin-bottom:8px" onclick="PAT.duplicate(\'' + p.key + '\')">Start my own from this</button>';
  }
  h += '<button class="btn btn-secondary" style="width:100%" onclick="closeModal()">Close</button></div></div>';
  root.openModal(h);
}

/* ---------------- actions ---------------- */
function add(key, fromDetail) {
  var p = libByKey(key); if (!p) return;
  var ex = myLibKeys()[key]; if (ex) { toast('Already in My patterns'); return; }
  var hid = mine().filter(function (r) { return r.LibKey === key && r.Hidden; })[0];
  if (hid) { hid.Hidden = false; saveRef(); }
  else { var row = Object.assign({ PatternID: nextId(), LibKey: key, LibRev: p.rv, LibName: p.name, Src: 'library', Edited: false, Hidden: false, Notes: null, Directory: null }, libFields(p)); mine().push(row); saveRef(); }
  toast('Added to My patterns');
  if (fromDetail) detail(key); render();
}
function edit(id) {
  var r = id != null ? mine().filter(function (x) { return x.PatternID === id; })[0] : null;
  formHTML(r || { PatternName: '', PatternType: 'House', Src: 'custom' }, id);
}
function duplicate(key, id) {
  var src = key ? libFields(libByKey(key)) : Object.assign({}, mine().filter(function (x) { return x.PatternID === id; })[0]);
  var r = {}; EDIT_FIELDS.forEach(function (k) { r[k] = src[k] == null ? null : src[k]; });
  r.PatternName = (r.PatternName || 'Pattern') + ' (my version)'; r.Src = 'custom'; r.Notes = src.Notes || null;
  formHTML(r, null);
}
function inp(id, label, val, type, ph) { return '<div><label>' + label + '</label><input class="finput" id="pf-' + id + '" ' + (type === 'n' ? 'type="number" inputmode="decimal" step="any"' : 'type="text"') + ' value="' + esc(val == null ? '' : val) + '" placeholder="' + esc(ph || '') + '"></div>'; }
var _form = null;
function formHTML(r, id) {
  _form = { id: id, base: r };
  var types = ['House', 'Challenge', 'Sport'].map(function (t) { return '<option' + (r.PatternType === t ? ' selected' : '') + '>' + t + '</option>'; }).join('');
  root.openModal('<div class="patx"><div class="modal-title">' + (id != null ? 'Edit pattern' : 'New pattern') + '</div>' +
    (r.Src === 'library' ? '<div style="font-size:12px;color:var(--t3);margin:-6px 0 10px">A library copy. Changing an oil number marks it Edited, so library updates ask before replacing your numbers. Your name and notes always stay yours.</div>' : '') +
    '<div style="margin-bottom:8px"><label style="display:block;font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:var(--t3);margin:0 0 4px">Name</label><input class="finput" id="pf-name" type="text" value="' + esc(r.PatternName || '') + '" placeholder="e.g. Center house shot"></div>' +
    '<div class="fg">' +
    '<div><label>Type</label><select class="finput" id="pf-type">' + types + '</select></div>' + inp('len', 'Length (ft)', r.Length, 'n', 'e.g. 40') +
    inp('fwd', 'Forward (mL)', r.ForwardOil, 'n') + inp('rev', 'Reverse (mL)', r.ReverseOil, 'n') +
    inp('vol', 'Total (mL)', r.TotalOil, 'n', 'fwd + rev') + inp('ratio', 'Ratio (X:1)', r.Ratio, 'n') +
    inp('brush', 'Brush drop (ft)', r.ReverseDrop, 'n') + inp('ul', 'Oil per board (\u00b5L)', r.OilPerBoard, 't', '50 or Multi') +
    inp('cond', 'Conditioner', r.Conditioner, 't') + inp('mach', 'Machine', r.OilMachine, 't') +
    inp('org', 'Maker / org', r.Org, 't', 'Kegel, PBA, center') + inp('year', 'Year', r.Year, 'n') +
    '</div><div style="margin-top:8px">' + '<label style="display:block;font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:var(--t3);margin:0 0 4px">Source link</label><input class="finput" id="pf-url" type="text" value="' + esc(r.SourceURL || '') + '" placeholder="Pattern sheet URL (optional)"></div>' +
    '<div style="margin-top:8px"><label style="display:block;font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:var(--t3);margin:0 0 4px">Notes</label><textarea class="finput" id="pf-notes" rows="2">' + esc(r.Notes || '') + '</textarea></div>' +
    '<button class="btn btn-primary" style="width:100%;margin-top:12px" onclick="PAT.saveForm()">Save</button><button class="btn btn-secondary" style="width:100%;margin-top:8px" onclick="closeModal()">Cancel</button></div>');
}
function val(id) { var e = document.getElementById('pf-' + id); return e ? e.value.trim() : ''; }
function num(id) { var v = val(id); if (v === '') return null; var n = parseFloat(v); return isFinite(n) && n >= 0 ? n : NaN; }
function saveForm() {
  if (!_form) return;
  var name = val('name'); if (!name) { toast('Enter a pattern name'); return; }
  var len = num('len'), fwd = num('fwd'), rev = num('rev'), vol = num('vol'), ratio = num('ratio'), brush = num('brush'), year = num('year');
  if ([len, fwd, rev, vol, ratio, brush, year].some(function (x) { return x !== x; })) { toast('Numbers only in the number boxes'); return; }
  if (len != null && (len < 10 || len > 60)) { toast('Length is 10 to 60 feet'); return; }
  if (vol == null && fwd != null && rev != null) vol = Math.round((fwd + rev) * 1000) / 1000;
  var ulv = val('ul'), ul = ulv === '' ? null : (/^multi$/i.test(ulv) ? 'Multi' : (isFinite(+ulv) ? +ulv : ulv));
  var f = { PatternName: name, PatternType: val('type') || null, Length: len, ForwardOil: fwd, ReverseOil: rev, TotalOil: vol, Ratio: ratio, ReverseDrop: brush, OilPerBoard: ul,
    Conditioner: val('cond') || null, OilMachine: val('mach') || null, Org: val('org') || null, Year: year, SourceURL: val('url') || null, Notes: val('notes') || null };
  var r;
  if (_form.id != null) {
    r = mine().filter(function (x) { return x.PatternID === _form.id; })[0]; if (!r) return;
    Object.assign(r, f);
    if (r.Src === 'library' && r.LibKey) { var p = libByKey(r.LibKey); r.Edited = p ? differsFromLib(r, p) : true; }
  } else {
    r = Object.assign({ PatternID: nextId(), Src: 'custom', LibKey: null, LibRev: null, Edited: false, Hidden: false, Series: _form.base.Series || null, Code: _form.base.Code || null, Directory: null }, f);
    mine().push(r);
  }
  saveRef(); _form = null; root.closeModal(); toast('Pattern saved'); UI.tab = 'mine'; render();
}
function revert(id) {
  var r = mine().filter(function (x) { return x.PatternID === id; })[0]; if (!r || !r.LibKey) return; var p = libByKey(r.LibKey); if (!p) return;
  applyLib(r, p); r.Edited = false; r.LibSkipRev = null; saveRef(); toast('Back to library values'); detail(null, id); render();
}
function compare(id) {
  var r = mine().filter(function (x) { return x.PatternID === id; })[0], p = r && updateFor(r); if (!p) return;
  var f = libFields(p), lab = { Length: 'Length', ForwardOil: 'Forward', ReverseOil: 'Reverse', TotalOil: 'Total', Ratio: 'Ratio', ReverseDrop: 'Brush drop', OilPerBoard: 'Per board', Conditioner: 'Conditioner', PatternName: 'Name' };
  var rows = Object.keys(lab).filter(function (k) { return !same(r[k], f[k]); }).map(function (k) { return '<tr><td>' + lab[k] + '</td><td>' + fmt(r[k]) + '</td><td style="color:var(--teal);font-weight:800">' + fmt(f[k]) + '</td></tr>'; }).join('');
  root.openModal('<div class="patx"><div class="modal-title">Library update</div><div style="font-size:12px;color:var(--t3);margin:-6px 0 10px">' + esc(p.name) + ' \u00b7 your copy is edited</div>' +
    '<table class="cmp"><tr><th></th><th>Yours</th><th>Library</th></tr>' + (rows || '<tr><td colspan="3">Same values</td></tr>') + '</table>' +
    '<button class="btn btn-primary" style="width:100%;margin-top:12px" onclick="PAT.accept(' + id + ')">Use the library version</button>' +
    '<button class="btn btn-secondary" style="width:100%;margin-top:8px" onclick="PAT.keep(' + id + ')">Keep mine</button></div>');
}
function accept(id) { revert(id); toast('Updated from the library'); root.closeModal(); render(); }
function keep(id) { var r = mine().filter(function (x) { return x.PatternID === id; })[0], p = r && libByKey(r.LibKey); if (!r || !p) return; r.LibSkipRev = p.rv; saveRef(); root.closeModal(); toast('Kept your values'); render(); }
function remove(id) {
  var d = DB(), r = mine().filter(function (x) { return x.PatternID === id; })[0]; if (!r) return;
  var used = (d.games || []).filter(function (g) { return g.PatternID === id; }).length;
  root.openModal('<div class="patx"><div class="modal-title">Remove ' + esc(r.PatternName) + '?</div><div style="font-size:13px;color:var(--t2);margin-bottom:12px;line-height:1.5">' +
    (used ? used + ' game' + (used === 1 ? ' uses' : 's use') + ' it, so it is hidden instead of deleted: those games keep the label and it leaves your lists.' : 'It leaves My patterns.' + (r.LibKey ? ' You can add it back from the Library.' : '')) + '</div>' +
    '<button class="btn" style="background:var(--red);color:#fff;font-weight:700;width:100%;margin-bottom:8px" onclick="PAT.removeYes(' + id + ')">' + (used ? 'Hide' : 'Remove') + '</button><button class="btn btn-secondary" style="width:100%" onclick="closeModal()">Cancel</button></div>');
}
function removeYes(id) {
  var d = DB(), used = (d.games || []).some(function (g) { return g.PatternID === id; });
  if (used) mine().forEach(function (r) { if (r.PatternID === id) r.Hidden = true; });
  else d.patterns = mine().filter(function (r) { return r.PatternID !== id; });
  saveRef(); root.closeModal(); toast(used ? 'Hidden' : 'Removed'); render();
}
function showHidden() { mine().forEach(function (r) { r.Hidden = false; }); saveRef(); render(); }
function set(f, v) { UI[f] = (f === 'full') ? (v === true || v === 'true') : v; render(); }
function search(q) { UI.q = q; var el = document.getElementById('pat-list'); if (el) el.innerHTML = libListHTML(filtered(), myLibKeys()); }
function tab(t) { UI.tab = t; render(); }

var PAT = root.PAT = { open: open, render: render, detail: detail, add: add, edit: edit, duplicate: duplicate, saveForm: saveForm, revert: revert, compare: compare, accept: accept, keep: keep,
  remove: remove, removeYes: removeYes, showHidden: showHidden, set: set, search: search, tab: tab, sync: sync, LIB: LIB, libByKey: libByKey, libFields: libFields, differsFromLib: differsFromLib,
  updateFor: updateFor, applyLib: applyLib, UI: UI, lastSync: function () { return _lastSync; }, LIB_VERSION: LIB_VERSION };
root.PATTERNS_JS_VERSION = PATTERNS_VERSION;
})(typeof window !== 'undefined' ? window : this);
