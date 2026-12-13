// ASHFALL ARCHIVE — UI: DOM rendering, input, screens, screenshot states.
// All rules live in core.js / data.js; this file only draws and routes clicks.
import { CARDS, CARD_BY_ID, cardDef, cardText, RELICS, POTIONS, EVENTS, ACT_NAMES, COUNTS, ENEMIES, ELITES, BOSSES } from './data.js';
import * as C from './core.js';

const $app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const SEED = parseInt(params.get('seed') || '0', 10) || (Math.floor(Math.random() * 1e9) + 1);

const S = { screen: 'title', run: null, combat: null, overlay: null, selected: -1,
  reward: null, shop: null, event: null, treasure: null, nodeKind: null, toast: '', fixedTime: null, endStats: null, floaters: [] };

const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function fmtTime(ms) { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
function toast(msg) { S.toast = msg; render(); if (!SHOT) setTimeout(() => { if (S.toast === msg) { S.toast = ''; render(); } }, 2600); }

// ---------------- SVG art (all drawn in code) ----------------
const hashStr = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16), cl = v => Math.max(0, Math.min(255, v));
  return `rgb(${cl((n >> 16) + amt)},${cl(((n >> 8) & 255) + amt)},${cl((n & 255) + amt)})`;
}
const MOTIF_BY_ID = {
  slash:'quill', guard:'shield', kindle:'flame', jab:'flame', cut:'quill', slam:'stack', double:'ribbon',
  ink:'drop', shove:'chain', fan:'flame', heavy:'stack', veil:'shield', footnote:'book', cloth:'drop',
  firebreak:'shield', index:'book', breath:'hourglass', soot:'eye', crossref:'book', barrage:'stack',
  pyre:'flame', binding:'chain', candle:'flame', margin:'quill', wardrobe:'shield', bloodink:'drop',
  rescue:'key', glass:'eye', stoke:'flame', thorn:'ribbon', collapse:'stack', final:'book',
  phoenix:'feather', emberheart:'heart', cathedral:'eye', rewrite:'quill', inferno:'flame', lastpage:'feather',
};
function motifSVG(kind, fg) {
  const cream = '#ffe9bd', dark = 'rgba(0,0,0,.38)';
  const M = {
    flame: `<path d="M60 6 Q84 34 78 56 Q73 74 60 78 Q47 74 42 56 Q37 36 60 6Z" fill="${fg}"/><path d="M60 34 Q72 50 67 63 Q64 71 60 72 Q55 71 53 62 Q50 48 60 34Z" fill="${cream}"/><path d="M38 80 L82 72 M40 72 L80 81" stroke="#4a2c14" stroke-width="6" stroke-linecap="round"/><circle cx="34" cy="30" r="3" fill="${cream}"/><circle cx="88" cy="24" r="2.5" fill="${cream}"/><circle cx="94" cy="52" r="2" fill="${fg}"/>`,
    quill: `<path d="M88 8 Q52 16 38 58 L30 80 L42 76 Q78 62 88 8Z" fill="${cream}"/><path d="M84 14 Q58 38 38 72" stroke="${fg}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M66 30 L50 30 M58 44 L42 44 M50 58 L38 58" stroke="${fg}" stroke-width="3" stroke-linecap="round" opacity=".65"/><path d="M28 82 Q48 76 66 82" stroke="${fg}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="92" cy="72" r="4" fill="${fg}"/>`,
    shield: `<path d="M60 8 L94 20 V48 Q94 72 60 84 Q26 72 26 48 V20Z" fill="${fg}"/><path d="M60 17 L85 26 V47 Q85 64 60 74 Q35 64 35 47 V26Z" fill="${dark}"/><path d="M44 38 Q52 32 60 38 Q68 32 76 38 V58 Q68 52 60 58 Q52 52 44 58Z" fill="${cream}"/><path d="M60 38 V58" stroke="${fg}" stroke-width="3"/><path d="M48 44 h8 M64 44 h8" stroke="${fg}" stroke-width="2.6" stroke-linecap="round"/>`,
    book: `<path d="M24 24 Q42 14 60 26 Q78 14 96 24 V70 Q78 60 60 72 Q42 60 24 70Z" fill="${cream}"/><path d="M24 24 Q42 14 60 26 Q78 14 96 24 V70 Q78 60 60 72 Q42 60 24 70Z" fill="none" stroke="${fg}" stroke-width="4"/><path d="M60 26 V72" stroke="${fg}" stroke-width="3.5"/><path d="M33 34 Q44 28 53 34 M33 45 Q44 39 53 45 M33 56 Q44 50 53 56 M67 34 Q76 28 87 34 M67 45 Q76 39 87 45 M67 56 Q76 50 87 56" stroke="${fg}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/><circle cx="60" cy="14" r="4" fill="${fg}"/>`,
    key: `<circle cx="42" cy="42" r="21" fill="none" stroke="${fg}" stroke-width="9"/><circle cx="42" cy="42" r="7" fill="${cream}"/><path d="M57 57 L94 82" stroke="${fg}" stroke-width="10" stroke-linecap="round"/><path d="M80 72 L92 62 M90 79 L100 70" stroke="${fg}" stroke-width="8" stroke-linecap="round"/><circle cx="30" cy="20" r="2.6" fill="${cream}"/><circle cx="96" cy="26" r="2.2" fill="${cream}"/>`,
    hourglass: `<path d="M36 10 H84 M36 78 H84" stroke="${fg}" stroke-width="7" stroke-linecap="round"/><path d="M42 14 Q42 36 60 44 Q78 36 78 14 M42 74 Q42 52 60 44 Q78 52 78 74" fill="${cream}" opacity=".92"/><path d="M48 24 Q60 34 72 24 Q66 36 60 38 Q54 36 48 24Z" fill="${fg}"/><path d="M60 44 V62" stroke="${fg}" stroke-width="3.5"/><path d="M48 74 Q60 64 72 74Z" fill="${fg}"/><path d="M40 10 V78 M80 10 V78" stroke="${dark}" stroke-width="5"/>`,
    feather: `<path d="M86 6 Q40 14 34 62 Q33 76 40 82 Q46 60 62 44 Q84 24 86 6Z" fill="${fg}"/><path d="M82 12 Q56 40 40 80" stroke="${cream}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M68 28 L52 24 M58 42 L42 38 M50 56 L38 54" stroke="${cream}" stroke-width="3" stroke-linecap="round" opacity=".75"/><path d="M40 82 Q58 74 78 80" stroke="${cream}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".6"/>`,
    chain: `<g fill="none" stroke="${fg}" stroke-width="9"><ellipse cx="44" cy="34" rx="17" ry="24" transform="rotate(-38 44 34)"/><ellipse cx="76" cy="56" rx="17" ry="24" transform="rotate(-38 76 56)"/></g><path d="M36 22 Q44 14 54 20 M68 44 Q76 36 86 42" stroke="${cream}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="26" cy="70" r="3" fill="${cream}"/><circle cx="96" cy="18" r="2.5" fill="${cream}"/>`,
    eye: `<path d="M14 44 Q60 6 106 44 Q60 82 14 44Z" fill="${cream}"/><circle cx="60" cy="44" r="19" fill="${fg}"/><circle cx="60" cy="44" r="8.5" fill="#141b30"/><circle cx="66" cy="37" r="3.5" fill="#fff"/><path d="M30 22 L24 12 M60 15 V4 M90 22 L96 12" stroke="${fg}" stroke-width="4.5" stroke-linecap="round"/>`,
    drop: `<path d="M60 6 Q88 40 88 58 Q88 80 60 80 Q32 80 32 58 Q32 40 60 6Z" fill="${fg}"/><path d="M46 52 Q44 68 56 73" stroke="${cream}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/><circle cx="70" cy="34" r="4" fill="${cream}" opacity=".8"/><ellipse cx="60" cy="84" rx="26" ry="4" fill="none" stroke="${fg}" stroke-width="2.5" opacity=".55"/>`,
    heart: `<path d="M60 80 Q22 56 26 32 Q29 14 46 15 Q57 16 60 28 Q63 16 74 15 Q91 14 94 32 Q98 56 60 80Z" fill="${fg}"/><path d="M60 34 Q72 48 67 59 Q64 66 60 66 Q55 66 53 58 Q51 46 60 34Z" fill="${cream}"/><path d="M38 30 Q40 22 48 21" stroke="${cream}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`,
    stack: `<g stroke="${dark}" stroke-width="2"><rect x="26" y="62" width="68" height="16" rx="3" fill="${fg}" transform="rotate(-2 60 70)"/><rect x="32" y="44" width="58" height="16" rx="3" fill="${cream}" transform="rotate(2 60 52)"/><rect x="38" y="26" width="46" height="16" rx="3" fill="${fg}" transform="rotate(-4 60 34)"/></g><path d="M36 70 h48 M42 52 h38 M48 34 h28" stroke="${dark}" stroke-width="3" stroke-linecap="round"/><path d="M60 6 Q70 16 65 24 Q62 27 60 27 Q57 27 55 23 Q52 15 60 6Z" fill="${cream}"/><path d="M22 44 L14 30 M98 40 L106 26" stroke="${cream}" stroke-width="3.5" stroke-linecap="round" opacity=".7"/>`,
    ribbon: `<path d="M38 10 h20 v62 L48 60 L38 72Z" fill="${fg}"/><path d="M66 10 h20 v62 L76 60 L66 72Z" fill="${cream}"/><path d="M44 22 h8 M44 34 h8 M72 22 h8 M72 34 h8" stroke="${dark}" stroke-width="3.5" stroke-linecap="round"/><circle cx="48" cy="14" r="3" fill="${cream}"/><circle cx="76" cy="14" r="3" fill="${fg}"/>`,
  };
  return M[kind] || M.book;
}
function cardArt(def) {
  const hues = { Attack: ['#5e2210', '#ff7a2f'], Skill: ['#0f3532', '#3fc1b0'], Power: ['#2e2160', '#b48ce8'] };
  const [bg, fg] = hues[def.type] || hues.Attack;
  const kind = MOTIF_BY_ID[def.id] || (def.type === 'Skill' ? 'shield' : def.type === 'Power' ? 'flame' : 'quill');
  const gid = 'ca' + def.id;
  const spineCols = ['rgba(0,0,0,.42)', 'rgba(255,233,189,.16)', 'rgba(0,0,0,.3)', 'rgba(232,182,76,.2)'];
  let spines = '', x = 2;
  for (let i = 0; x < 116; i++) {
    const w = 7 + Math.floor(hashStr(def.id + i) * 8), h = 16 + Math.floor(hashStr(i + def.id) * 20);
    spines += `<rect x="${x}" y="${88 - h}" width="${w - 1.5}" height="${h}" fill="${spineCols[i % 4]}"/>`;
    x += w;
  }
  let dots = '';
  for (let i = 0; i < 7; i++) dots += `<circle cx="${8 + hashStr(def.id + 'x' + i) * 104}" cy="${6 + hashStr(def.id + 'y' + i) * 60}" r="${1.2 + hashStr(def.id + i) * 1.8}" fill="#ffd9a0" opacity="${0.35 + hashStr(i + def.id) * 0.5}"/>`;
  const rareFx = def.rarity === 'rare'
    ? `<g stroke="#e8b64c" stroke-width="2" opacity=".22">${[0,45,90,135,180,225,270,315].map(a => `<line x1="60" y1="44" x2="${60 + 62 * Math.cos(a * Math.PI / 180)}" y2="${44 + 62 * Math.sin(a * Math.PI / 180)}"/>`).join('')}</g><circle cx="60" cy="44" r="35" fill="none" stroke="#e8b64c" stroke-width="1.6" opacity=".45"/>`
    : def.rarity === 'uncommon' ? `<circle cx="60" cy="44" r="35" fill="none" stroke="${fg}" stroke-width="1.4" opacity=".4"/>` : '';
  return `<svg viewBox="0 0 120 88" preserveAspectRatio="xMidYMid slice"><defs>` +
    `<radialGradient id="${gid}" cx="50%" cy="42%" r="75%"><stop offset="0%" stop-color="${fg}" stop-opacity=".5"/><stop offset="55%" stop-color="${bg}"/><stop offset="100%" stop-color="#120d18"/></radialGradient></defs>` +
    `<rect width="120" height="88" fill="url(#${gid})"/>${spines}${rareFx}` +
    `<ellipse cx="60" cy="80" rx="34" ry="6" fill="rgba(0,0,0,.4)"/>${motifSVG(kind, fg)}${dots}</svg>`;
}
function flameCrown(cx, cy, s = 1) {
  const tongues = [[-34, 30], [-18, 44], [0, 56], [18, 44], [34, 30]];
  return tongues.map(([dx, h], i) =>
    `<path d="M${cx + dx * s} ${cy} Q${cx + (dx + 9) * s} ${cy - h * 0.55 * s} ${cx + dx * s} ${cy - h * s} Q${cx + (dx - 9) * s} ${cy - h * 0.55 * s} ${cx + dx * s} ${cy}Z" fill="${i % 2 ? '#ffb35c' : '#ff7a2f'}" opacity=".95"/>`).join('') +
    `<path d="M${cx} ${cy} Q${cx + 7 * s} ${cy - 22 * s} ${cx} ${cy - 34 * s} Q${cx - 7 * s} ${cy - 22 * s} ${cx} ${cy}Z" fill="#ffe9bd"/>`;
}
function enemyFig(e, big) {
  const h = e.def.hue, shape = e.def.shape, w = big ? 424 : 190, ht = big ? 348 : 205;
  const gid = 'eg' + e.def.id;
  const eyes = (x1, x2, y, r = 5) =>
    `<circle cx="${x1}" cy="${y}" r="${r * 2.3}" fill="#ffb35c" opacity=".3"/><circle cx="${x2}" cy="${y}" r="${r * 2.3}" fill="#ffb35c" opacity=".3"/>` +
    `<circle cx="${x1}" cy="${y}" r="${r}" fill="#ffd166"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#ffd166"/>` +
    `<circle cx="${x1}" cy="${y}" r="${r * 0.42}" fill="#3a1a08"/><circle cx="${x2}" cy="${y}" r="${r * 0.42}" fill="#3a1a08"/>`;
  const bodies = {
    moth: `<ellipse cx="52" cy="88" rx="46" ry="58" fill="${h}" opacity=".55" transform="rotate(-24 52 88)"/><ellipse cx="148" cy="88" rx="46" ry="58" fill="${h}" opacity=".55" transform="rotate(24 148 88)"/><ellipse cx="100" cy="108" rx="26" ry="62" fill="#241a12"/><circle cx="100" cy="46" r="24" fill="#2e2118"/>${eyes(91,109,44,6)}<path d="M88 26 Q70 4 52 8 M112 26 Q130 4 148 8" stroke="${h}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M84 120 h32 M84 140 h32" stroke="${h}" stroke-width="6" stroke-linecap="round"/>`,
    imp: `<path d="M100 30 Q150 60 142 130 L128 196 H72 L58 130 Q50 60 100 30Z" fill="${h}"/><path d="M66 44 L40 8 L84 30 M134 44 L160 8 L116 30" fill="#2c2110"/>${eyes(84,116,78,7)}<path d="M78 108 Q100 126 122 108 L114 122 H86Z" fill="#fff2d9"/><path d="M58 130 L22 168 M142 130 L178 168" stroke="${h}" stroke-width="15" stroke-linecap="round"/><path d="M100 196 Q130 214 158 202" stroke="${h}" stroke-width="9" fill="none" stroke-linecap="round"/>`,
    hound: `<ellipse cx="100" cy="128" rx="66" ry="44" fill="${h}"/><path d="M146 104 L196 82 L192 122 L152 136Z" fill="${h}"/><path d="M160 84 L150 48 L182 72Z" fill="#2c2110"/>${eyes(176,176,102,6)}<path d="M188 116 l14 6 -14 8Z" fill="#fff2d9"/><path d="M56 162 v38 M84 168 v32 M126 168 v32 M150 158 v40" stroke="${h}" stroke-width="14" stroke-linecap="round"/><path d="M38 112 Q4 92 10 58" stroke="${h}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M70 92 Q100 66 132 92 L124 112 Q100 94 78 112Z" fill="#ff7a2f" opacity=".85"/>`,
    wraith: `<path d="M100 12 Q146 40 140 110 L148 198 L122 176 L100 200 L78 176 L52 198 L60 110 Q54 40 100 12Z" fill="${h}" opacity=".92"/><ellipse cx="100" cy="62" rx="30" ry="36" fill="#141b30"/>${eyes(88,112,58,6)}<ellipse cx="100" cy="86" rx="8" ry="13" fill="#0a0e1a"/><path d="M62 118 L24 152 M138 118 L176 152" stroke="${h}" stroke-width="13" stroke-linecap="round"/><rect x="80" y="128" width="40" height="30" rx="3" fill="#f3e5c3" transform="rotate(-6 100 143)"/><path d="M100 128 v30" stroke="#8a7440" stroke-width="3"/>`,
    golem: `<rect x="48" y="58" width="104" height="112" rx="10" fill="${h}"/><rect x="58" y="70" width="84" height="14" fill="#f3e5c3" opacity=".8"/><rect x="58" y="92" width="84" height="14" fill="#e8d3a2" opacity=".65"/><rect x="58" y="114" width="84" height="14" fill="#f3e5c3" opacity=".5"/><rect x="66" y="16" width="68" height="48" rx="8" fill="${h}"/>${eyes(86,114,40,6)}<rect x="24" y="66" width="26" height="96" rx="11" fill="${h}"/><rect x="150" y="66" width="26" height="96" rx="11" fill="${h}"/><rect x="62" y="170" width="30" height="32" fill="${h}"/><rect x="108" y="170" width="30" height="32" fill="${h}"/><path d="M100 16 Q112 2 100 -6 Q88 2 100 16Z" fill="#ff9a3c"/>`,
    knight: `<path d="M100 8 L132 34 V96 L148 200 H52 L68 96 V34Z" fill="${h}"/><path d="M100 8 L132 34 H68Z" fill="#5a6478"/><rect x="78" y="52" width="44" height="9" rx="4" fill="#141b30"/>${eyes(90,110,56,4)}<path d="M100 96 V196" stroke="#5a6478" stroke-width="6"/><path d="M68 110 L30 150 M132 110 L168 74" stroke="${h}" stroke-width="15" stroke-linecap="round"/><path d="M168 74 L186 22" stroke="#dbe4ff" stroke-width="7" stroke-linecap="round"/><path d="M100 8 Q128 -8 146 6 Q122 12 104 22Z" fill="#e05252"/>`,
    serpent: `<path d="M40 198 Q30 120 84 108 Q150 94 138 44" stroke="${h}" stroke-width="34" fill="none" stroke-linecap="round"/><path d="M40 198 Q96 178 150 196" stroke="${h}" stroke-width="30" fill="none" stroke-linecap="round"/><ellipse cx="140" cy="38" rx="30" ry="24" fill="${h}"/>${eyes(132,154,32,6)}<path d="M166 44 l26 6 -24 10Z" fill="#fff2d9"/><path d="M190 52 l18 -6 M190 56 l18 4" stroke="#e05252" stroke-width="4" stroke-linecap="round"/><circle cx="84" cy="108" r="7" fill="#ffd166" opacity=".8"/><circle cx="112" cy="96" r="6" fill="#ffd166" opacity=".8"/>`,
    widow: `<ellipse cx="100" cy="140" rx="52" ry="48" fill="${h}"/><circle cx="100" cy="72" r="34" fill="${h}"/>${eyes(86,114,66,7)}<circle cx="76" cy="82" r="4" fill="#ffd166"/><circle cx="124" cy="82" r="4" fill="#ffd166"/><path d="M84 94 Q100 106 116 94" stroke="#2c1020" stroke-width="5" fill="none"/><path d="M54 120 L8 84 M50 146 L2 140 M56 172 L16 198 M146 120 L192 84 M150 146 L198 140 M144 172 L184 198" stroke="${h}" stroke-width="9" stroke-linecap="round"/><path d="M100 38 Q112 20 100 8 Q88 20 100 38Z" fill="#ff9a3c"/>`,
    bell: `<path d="M100 22 Q152 44 150 118 L164 162 H36 L50 118 Q48 44 100 22Z" fill="${h}"/><circle cx="100" cy="16" r="13" fill="#8a6d1e"/>${eyes(82,118,92,7)}<path d="M76 128 Q100 144 124 128" stroke="#5a4410" stroke-width="6" fill="none"/><circle cx="100" cy="182" r="17" fill="#8a6d1e"/><rect x="30" y="158" width="140" height="12" rx="6" fill="#a8842c"/><path d="M62 60 Q56 104 62 140 M138 60 Q144 104 138 140" stroke="rgba(0,0,0,.28)" stroke-width="7" fill="none"/>`,
  };
  const detail = {
    moth: `<circle cx="44" cy="74" r="10" fill="#ffe9bd" opacity=".5"/><circle cx="156" cy="74" r="10" fill="#ffe9bd" opacity=".5"/><circle cx="58" cy="116" r="7" fill="#2c2110" opacity=".45"/><circle cx="142" cy="116" r="7" fill="#2c2110" opacity=".45"/><path d="M84 160 h32" stroke="${h}" stroke-width="6" stroke-linecap="round"/><path d="M100 34 Q92 60 100 86" stroke="#e8b64c" stroke-width="3" fill="none" opacity=".6"/>`,
    imp: `<ellipse cx="100" cy="156" rx="26" ry="34" fill="#ffe9bd" opacity=".35"/><path d="M70 52 Q60 110 68 170" stroke="#ffb35c" stroke-width="4" fill="none" opacity=".55"/><path d="M158 202 Q168 188 160 176 Q150 190 158 202Z" fill="#ff9a3c"/><path d="M84 96 l6 10 M116 96 l-6 10" stroke="#fff2d9" stroke-width="5" stroke-linecap="round"/>`,
    hound: `<path d="M64 118 Q58 142 66 160 M88 112 Q82 140 90 164 M112 112 Q106 140 114 162" stroke="#ffb35c" stroke-width="3.5" fill="none" opacity=".7"/><path d="M132 96 L152 128" stroke="#e05252" stroke-width="9" stroke-linecap="round"/><circle cx="146" cy="118" r="6" fill="#e8b64c"/><path d="M10 58 Q2 40 14 30 Q22 46 10 58Z" fill="#ff9a3c"/><path d="M48 96 Q100 76 148 96" stroke="#ffe9bd" stroke-width="3" fill="none" opacity=".4"/>`,
    wraith: `<path d="M70 40 Q60 110 66 168 M130 40 Q140 110 134 168" stroke="#ffb35c" stroke-width="3.5" fill="none" opacity=".45"/><path d="M86 138 h12 M86 146 h12 M104 138 h10 M104 146 h10" stroke="#8a7440" stroke-width="2.6" stroke-linecap="round"/><path d="M78 104 Q100 116 122 104" stroke="rgba(0,0,0,.35)" stroke-width="5" fill="none"/>`,
    golem: `<path d="M48 84 h104 M48 106 h104 M48 128 h104 M48 150 h104" stroke="rgba(0,0,0,.3)" stroke-width="4"/><rect x="86" y="88" width="28" height="12" rx="2" fill="#e8b64c" opacity=".85"/><path d="M66 60 L78 82 L70 100 M132 118 L122 140 L134 158" stroke="#ffb35c" stroke-width="3" fill="none" opacity=".8"/><path d="M30 80 v70 M170 80 v70" stroke="rgba(0,0,0,.3)" stroke-width="4"/>`,
    knight: `<path d="M70 96 Q100 112 130 96 M66 138 Q100 154 134 138 M62 176 Q100 190 138 176" stroke="rgba(20,27,48,.45)" stroke-width="5" fill="none"/><path d="M86 116 Q93 110 100 116 Q107 110 114 116 V132 Q107 126 100 132 Q93 126 86 132Z" fill="#f3e5c3"/><path d="M100 116 V132" stroke="#8a7440" stroke-width="2.5"/><path d="M132 40 V190" stroke="#ffb35c" stroke-width="3.5" opacity=".5"/><path d="M168 74 L186 22" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/><circle cx="52" cy="150" r="5" fill="#e8b64c"/><path d="M78 66 h44" stroke="#141b30" stroke-width="4" stroke-linecap="round"/>`,
    serpent: `<path d="M58 140 Q72 150 86 142 M76 112 Q92 120 104 110 M112 92 Q126 96 134 84" stroke="#ffe9bd" stroke-width="3.5" fill="none" opacity=".5"/><path d="M118 22 Q140 2 162 18 Q142 20 128 34Z" fill="#ff9a3c" opacity=".9"/><circle cx="58" cy="168" r="5" fill="#ffd166" opacity=".7"/><circle cx="122" cy="186" r="5" fill="#ffd166" opacity=".7"/>`,
    widow: `<path d="M62 122 Q100 140 138 122 M58 152 Q100 172 142 152" stroke="rgba(44,16,32,.5)" stroke-width="6" fill="none"/><path d="M100 128 L112 146 L100 166 L88 146Z" fill="#e05252" opacity=".9"/><path d="M88 98 l5 12 M112 98 l-5 12" stroke="#fff2d9" stroke-width="5" stroke-linecap="round"/><path d="M66 52 Q58 84 66 108" stroke="#ffb3d9" stroke-width="3.5" fill="none" opacity=".55"/><g fill="#2c1020"><circle cx="30" cy="102" r="5"/><circle cx="26" cy="143" r="5"/><circle cx="36" cy="186" r="5"/><circle cx="170" cy="102" r="5"/><circle cx="174" cy="143" r="5"/><circle cx="164" cy="186" r="5"/></g>`,
    bell: `<path d="M52 84 Q100 102 148 84 M46 140 Q100 158 154 140" stroke="rgba(90,68,16,.65)" stroke-width="5" fill="none"/><path d="M70 52 L82 74 L74 92 M128 118 L118 138 L130 152" stroke="#ffe9bd" stroke-width="3" fill="none" opacity=".75"/><path d="M84 112 h32" stroke="#5a4410" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="182" r="17" fill="none" stroke="#ffe9bd" stroke-width="3" opacity=".6"/>`,
  };
  const bossTome = `
    <g opacity=".92"><rect x="8" y="52" width="30" height="40" rx="3" fill="#f3e5c3" transform="rotate(-18 23 72)"/><rect x="164" y="44" width="30" height="40" rx="3" fill="#e8d3a2" transform="rotate(16 179 64)"/><rect x="16" y="128" width="26" height="34" rx="3" fill="#e8d3a2" transform="rotate(12 29 145)"/><rect x="160" y="122" width="26" height="34" rx="3" fill="#f3e5c3" transform="rotate(-14 173 139)"/></g>
    <path d="M14 66 h18 M14 76 h14 M170 58 h18 M170 68 h13" stroke="#8a7440" stroke-width="2.6" stroke-linecap="round"/>
    <g><rect x="6" y="96" width="40" height="17" rx="4" fill="#274156" transform="rotate(24 26 104)"/><rect x="2" y="118" width="42" height="17" rx="4" fill="#713f22" transform="rotate(38 23 126)"/><rect x="154" y="96" width="40" height="17" rx="4" fill="#46304e" transform="rotate(-24 174 104)"/><rect x="156" y="118" width="42" height="17" rx="4" fill="#5e2f28" transform="rotate(-38 177 126)"/></g>
    <path d="M18 140 l-8 18 M30 146 l-2 19 M182 140 l8 18 M170 146 l2 19" stroke="#f3e5c3" stroke-width="6" stroke-linecap="round"/>
    <g stroke="rgba(0,0,0,.45)" stroke-width="2">
      <rect x="34" y="152" width="132" height="42" rx="6" fill="#5e2f28"/>
      <rect x="42" y="114" width="116" height="40" rx="6" fill="#274156" transform="rotate(-2 100 134)"/>
      <rect x="50" y="78" width="100" height="38" rx="6" fill="#46304e" transform="rotate(2 100 97)"/>
    </g>
    <path d="M146 158 h14 M146 168 h14 M146 178 h14 M138 120 h14 M138 130 h14 M138 140 h14 M130 84 h14 M130 94 h14 M130 104 h14" stroke="#f3e5c3" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M52 152 v42 M60 114 v40 M68 78 v38" stroke="#e8b64c" stroke-width="4" opacity=".85"/>
    <rect x="84" y="164" width="34" height="13" rx="2" fill="#e8b64c"/><rect x="84" y="126" width="34" height="13" rx="2" fill="#c9a44a"/><rect x="84" y="90" width="34" height="13" rx="2" fill="#e8b64c"/>
    <path d="M92 170 h18 M92 132 h18 M92 96 h18" stroke="#5a4410" stroke-width="3" stroke-linecap="round"/>
    <path d="M44 160 L66 176 L56 190 M150 86 L132 102 L144 112" stroke="#ffb35c" stroke-width="3" fill="none" opacity=".9"/>
    <path d="M56 78 Q78 62 100 76 Q122 62 144 78 V46 Q122 32 100 46 Q78 32 56 46Z" fill="#f3e5c3"/>
    <path d="M56 78 Q78 62 100 76 Q122 62 144 78 V46 Q122 32 100 46 Q78 32 56 46Z" fill="none" stroke="#8a7440" stroke-width="3"/>
    <path d="M100 46 V76" stroke="#8a7440" stroke-width="3.5"/>
    <path d="M66 52 Q80 44 92 50 M66 62 Q80 54 92 60 M108 50 Q120 44 134 52 M108 60 Q120 54 134 62" stroke="#8a7440" stroke-width="2.8" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="60" rx="17" ry="13" fill="#1a0f08"/>
    ${eyes(92, 108, 57, 4.6)}
    <path d="M90 70 Q100 76 110 70" stroke="#ffb35c" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    ${flameCrown(100, 40, 0.72)}
    <rect x="58" y="194" width="34" height="14" rx="3" fill="#713f22"/><rect x="108" y="194" width="34" height="14" rx="3" fill="#274156"/>
    <path d="M64 201 h22 M114 201 h22" stroke="#f3e5c3" stroke-width="3" stroke-linecap="round"/>`;
  const isTomeBoss = big && shape === 'golem';
  let body = isTomeBoss ? bossTome : (bodies[shape] || bodies.wraith).split(`fill="${h}"`).join(`fill="url(#${gid})"`);
  const extras = isTomeBoss ? '' : (detail[shape] || '') + (big ? flameCrown(100, shape === 'serpent' ? 22 : 26, 0.8) : '');
  return `<svg class="fig" width="${w}" height="${ht}" viewBox="0 0 200 212"${big ? ' preserveAspectRatio="none"' : ''}><defs>` +
    `<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${shade(h, 52)}"/><stop offset="48%" stop-color="${h}"/><stop offset="100%" stop-color="${shade(h, -58)}"/></linearGradient></defs>` +
    `<ellipse cx="100" cy="205" rx="${big ? 74 : 62}" ry="10" fill="rgba(0,0,0,.5)"/>` +
    (big ? `<circle cx="100" cy="104" r="92" fill="#ff7a2f" opacity=".13"/><circle cx="100" cy="104" r="66" fill="#ffb35c" opacity=".1"/>` : '') +
    body + extras + `</svg>`;
}
function playerFig() {
  return `<svg class="fig" width="176" height="216" viewBox="0 0 200 230"><defs>
    <linearGradient id="cloak" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3c4f8a"/><stop offset="55%" stop-color="#24305a"/><stop offset="100%" stop-color="#141d3a"/></linearGradient>
    <radialGradient id="lamp" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffd9a0" stop-opacity=".85"/><stop offset="100%" stop-color="#ff7a2f" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="100" cy="222" rx="58" ry="9" fill="rgba(0,0,0,.5)"/>
    <circle cx="167" cy="160" r="42" fill="url(#lamp)"/>
    <path d="M100 26 Q142 52 138 128 L150 222 H50 L62 128 Q58 52 100 26Z" fill="url(#cloak)"/>
    <path d="M100 26 Q142 52 138 128 L144 190 L100 168 L56 190 L62 128 Q58 52 100 26Z" fill="#2c3a66" opacity=".75"/>
    <path d="M136 70 Q142 140 148 216" stroke="#ffb35c" stroke-width="3.5" fill="none" opacity=".65"/>
    <path d="M78 120 Q74 170 78 218 M122 120 Q126 170 122 218" stroke="rgba(0,0,0,.35)" stroke-width="4" fill="none"/>
    <ellipse cx="100" cy="66" rx="27" ry="32" fill="#e8c39a"/>
    <path d="M70 62 Q72 28 100 24 Q128 28 130 62 Q116 44 100 44 Q84 44 70 62Z" fill="#3a2c14"/>
    <path d="M78 40 Q92 30 108 34" stroke="#8a6a3a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="90" cy="66" r="3.6" fill="#241a12"/><circle cx="110" cy="66" r="3.6" fill="#241a12"/>
    <path d="M84 58 Q90 55 96 58 M104 58 Q110 55 116 58" stroke="#3a2c14" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="80" cy="76" r="5" fill="#e05252" opacity=".28"/><circle cx="120" cy="76" r="5" fill="#e05252" opacity=".28"/>
    <path d="M92 84 Q100 89 108 84" stroke="#8a5a3a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M74 96 Q100 110 126 96 L122 114 Q100 124 78 114Z" fill="#c75146"/>
    <path d="M78 104 h44" stroke="#e8b64c" stroke-width="3"/>
    <path d="M64 122 L30 162 M136 122 L164 148" stroke="#24305a" stroke-width="17" stroke-linecap="round"/>
    <path d="M136 122 L164 148" stroke="#ffb35c" stroke-width="3" stroke-linecap="round" opacity=".5"/>
    <rect x="152" y="140" width="30" height="40" rx="5" fill="#3a2c14"/><rect x="157" y="146" width="20" height="28" rx="3" fill="#ffd9a0"/>
    <path d="M167 152 Q176 162 167 172 Q158 162 167 152Z" fill="#ff7a2f"/>
    <path d="M158 140 Q167 130 176 140" stroke="#8a6d1e" stroke-width="4" fill="none"/>
    <rect x="66" y="138" width="52" height="40" rx="4" fill="#7a2c2c" transform="rotate(-5 92 158)"/>
    <rect x="72" y="144" width="40" height="28" rx="3" fill="#f3e5c3" transform="rotate(-5 92 158)"/>
    <path d="M78 152 h28 M78 160 h20" stroke="#8a7440" stroke-width="3" transform="rotate(-5 92 158)"/>
    <path d="M62 128 h76" stroke="#e8b64c" stroke-width="5"/>
    <rect x="92" y="121" width="16" height="14" rx="3" fill="none" stroke="#ffd166" stroke-width="3.5"/></svg>`;
}
function arenaBackdrop(act) {
  const winStops = act === 2 ? ['#10322f', '#25665e', '#a86424'] : act === 3 ? ['#2c1208', '#742c0e', '#e8641e'] : ['#241a2e', '#7a4416', '#ffb35c'];
  const spineCols = ['#5e2f28', '#274156', '#3d4a2a', '#6e5320', '#46304e', '#713f22', '#1f4a44', '#7a3040'];
  const shelf = (x, w, seed) => {
    let s = `<rect x="${x}" y="18" width="${w}" height="356" fill="#171126"/><rect x="${x}" y="18" width="${w}" height="356" fill="none" stroke="#3a2c14" stroke-width="5"/>`;
    for (let row = 0; row < 3; row++) {
      const base = 128 + row * 118;
      let bx = x + 9, i = 0;
      while (bx < x + w - 18) {
        const bw = 11 + hashStr(seed + row + '-' + i) * 10, bh = 62 + hashStr(seed + i + '-' + row) * 30;
        if (hashStr(seed + 'gap' + row + i) > 0.12) {
          const lean = hashStr(seed + 'lean' + row + i) > 0.86 ? ` transform="rotate(-7 ${bx + bw / 2} ${base})"` : '';
          s += `<rect x="${bx.toFixed(1)}" y="${(base - bh).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${spineCols[Math.floor(hashStr(seed + 'c' + row + i) * 8)]}" opacity=".82"${lean}/>`;
          if (hashStr(seed + 'band' + row + i) > 0.55) s += `<rect x="${bx.toFixed(1)}" y="${(base - bh + 10).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="3.5" fill="#e8b64c" opacity=".55"/>`;
        }
        bx += bw; i++;
      }
      s += `<rect x="${x + 3}" y="${base}" width="${w - 6}" height="9" fill="#4a3a20"/><rect x="${x + 3}" y="${base}" width="${w - 6}" height="3" fill="#7a5c2e"/>`;
    }
    return s;
  };
  const win = (cx) => `<ellipse cx="${cx}" cy="190" rx="118" ry="178" fill="#ff7a2f" opacity=".13"/>` +
    `<path d="M${cx - 68} 374 V150 Q${cx - 68} 40 ${cx} 34 Q${cx + 68} 40 ${cx + 68} 150 V374Z" fill="url(#winG)"/>` +
    `<path d="M${cx - 68} 374 V150 Q${cx - 68} 40 ${cx} 34 Q${cx + 68} 40 ${cx + 68} 150 V374Z" fill="none" stroke="#5a4410" stroke-width="7"/>` +
    `<path d="M${cx} 38 V374 M${cx - 68} 168 H${cx + 68} M${cx - 68} 268 H${cx + 68}" stroke="#2c2110" stroke-width="6"/>` +
    `<path d="M${cx - 34} 62 V374 M${cx + 34} 62 V374" stroke="#2c2110" stroke-width="3.5" opacity=".8"/>` +
    `<rect x="${cx - 80}" y="370" width="160" height="11" rx="3" fill="#4a3a20"/>`;
  let embers = '';
  for (let i = 0; i < 46; i++) {
    const ex = hashStr('ex' + i + act) * 1280, ey = 30 + hashStr('ey' + i) * 400;
    embers += `<circle cx="${ex.toFixed(0)}" cy="${ey.toFixed(0)}" r="${(1.4 + hashStr('er' + i) * 2.4).toFixed(1)}" fill="#ffb35c" opacity="${(0.3 + hashStr('eo' + i) * 0.55).toFixed(2)}"/>`;
  }
  let planks = '';
  for (let i = 0; i <= 10; i++) planks += `<line x1="${i * 128}" y1="470" x2="${640 + (i - 5) * 86}" y2="392" stroke="rgba(0,0,0,.4)" stroke-width="3"/>`;
  return `<svg class="backdrop" viewBox="0 0 1280 470" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
    <linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1b2342"/><stop offset="70%" stop-color="#121830"/><stop offset="100%" stop-color="#0c101f"/></linearGradient>
    <linearGradient id="winG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${winStops[0]}"/><stop offset="58%" stop-color="${winStops[1]}"/><stop offset="100%" stop-color="${winStops[2]}"/></linearGradient>
    <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2c2114"/><stop offset="100%" stop-color="#120d08"/></linearGradient>
    <radialGradient id="vig" cx="50%" cy="42%" r="78%"><stop offset="58%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".52"/></radialGradient></defs>
    <rect width="1280" height="470" fill="url(#wallG)"/>
    ${win(360)}${win(640)}${win(920)}
    ${shelf(8, 214, 'a' + act)}${shelf(1058, 214, 'b' + act)}${shelf(442, 116, 'c' + act)}${shelf(722, 116, 'd' + act)}
    <ellipse cx="300" cy="66" rx="330" ry="52" fill="#cfd6e4" opacity=".05"/><ellipse cx="980" cy="44" rx="300" ry="44" fill="#cfd6e4" opacity=".045"/>
    <rect y="392" width="1280" height="78" fill="url(#floorG)"/>${planks}
    <line x1="0" y1="392" x2="1280" y2="392" stroke="#7a5c2e" stroke-width="3" opacity=".7"/>
    <ellipse cx="192" cy="428" rx="150" ry="24" fill="#ffb35c" opacity=".13"/><ellipse cx="872" cy="428" rx="210" ry="26" fill="#ff7a2f" opacity=".15"/>
    ${embers}<rect width="1280" height="470" fill="url(#vig)"/></svg>`;
}

// ---------------- shared HTML ----------------
function cardHTML(inst, opts = {}) {
  const def = cardDef(inst);
  const text = esc(cardText(def)).replace(/(\d+)/g, '<b>$1</b>');
  const unplay = opts.energy !== undefined && def.cost > opts.energy;
  return `<div class="card ${def.rarity} ${opts.cls || ''} ${unplay ? 'unplayable' : ''} ${opts.selected ? 'selected' : ''}"
    ${opts.act ? `data-act="${opts.act}" data-i="${opts.i}"` : ''} title="${esc(def.name)} — ${def.type}">
    <div class="cost">${def.cost}</div><div class="cname">${esc(def.name)}</div>
    <div class="art">${cardArt(def)}</div><div class="ctype">${def.type}</div>
    <div class="ctext">${text}</div><div class="rar">${def.rarity}</div></div>`;
}
function badgesHTML(u, extra = '') {
  let h = extra;
  if (u.block > 0) h += `<span class="badge block">⬢ ${u.block} Block</span>`;
  if (u.might) h += `<span class="badge might">⚔ ${u.might > 0 ? '+' : ''}${u.might} Might</span>`;
  if (u.ward) h += `<span class="badge ward">⬢ +${u.ward} Ward</span>`;
  for (const [k, icon] of [['scorched', '♨'], ['dampened', '≋'], ['brittle', '✦']])
    if (u.status[k] > 0) h += `<span class="badge ${k}">${icon} ${k[0].toUpperCase() + k.slice(1)} ${u.status[k]}</span>`;
  return `<div class="badges">${h || '<span class="badge" style="opacity:.35;border-color:#46588f;color:var(--muted)">no effects</span>'}</div>`;
}
const INTENT_NAMES = {
  'b1:atk': 'FIRST SPARK', 'b1:buff': 'STOKE THE HEARTH', 'b1:debuff': 'SMOKE IN THE STACKS',
  'b2:atk': 'DROWNING SURGE', 'b2:def': 'SEAL THE VAULT', 'b2:buff': 'THE TIDE RISES', 'b2:debuff': 'BLACK WATER',
  'b3:atk': 'PYRE SLAM', 'b3:def': 'SEAL THE STACKS', 'b3:buff': 'STOKE THE STACKS', 'b3:debuff': 'ASH CHOKE',
  'e1:atk': 'EMBER LASH', 'e1:buff': 'FAN THE FLAMES', 'e1:debuff': 'CINDER MARK',
  'e2:atk': 'INDEX BITE', 'e2:def': 'HIDE IN THE STACKS',
  'e3:atk': 'WING RAZOR', 'e3:buff': 'SUMMON THE SWARM', 'e3:debuff': 'DUST OF WINGS',
};
function intentHTML(e, named = false) {
  const it = e.intent; if (!it) return '';
  const moveName = named ? INTENT_NAMES[`${e.def.id}:${it.k}`] : null;
  let main = '', sub = '';
  if (it.k === 'atk') { main = `⚔ ${it.v}${it.hits > 1 ? '×' + it.hits : ''}`; sub = 'ATTACKS'; }
  else if (it.k === 'def') { main = `⬢ ${it.v}`; sub = 'DEFENDS'; }
  else if (it.k === 'buff') { main = `▲ +${it.v} Might`; sub = 'GROWS FIERCER'; }
  else if (it.k === 'debuff') { main = `✦ ${it.status[0].toUpperCase() + it.status.slice(1)} ${it.v}`; sub = 'INFLICTS'; }
  else if (it.k === 'atkdef') { main = `⚔ ${it.v} · ⬢ ${it.d}`; sub = 'ATTACKS + DEFENDS'; }
  return `<div class="intent ${it.k}${moveName ? ' named' : ''}">${moveName ? `<span class="movename">${moveName}</span> ` : ''}${main} <small>${sub}</small></div>`;
}
function hudHTML() {
  const r = S.run;
  if (!r) return `<header><div class="logo">ASHFALL ARCHIVE<small>A ROGUELIKE DECKBUILDER</small></div></header>`;
  const hpPct = Math.max(0, Math.round(100 * r.hp / r.maxHp));
  const time = S.fixedTime || fmtTime(Date.now() - r.stats.start);
  const relics = r.relics.map(id => { const d = RELICS.find(x => x.id === id); return `<div class="relic" data-tip="${esc(d.name)} — ${esc(d.text)}">${d.icon}</div>`; }).join('');
  const potions = r.potions.map((id, i) => {
    if (!id) return `<div class="potion empty" title="Empty potion slot">·</div>`;
    const d = POTIONS.find(p => p.id === id);
    return `<div class="potion full" data-act="potion" data-i="${i}" data-tip="${esc(d.name)} — ${esc(d.text)}${S.screen === 'combat' ? ' Click to drink.' : ''}">${d.icon}</div>`;
  }).join('');
  return `<header>
    <div class="logo">ASHFALL ARCHIVE<small>ACT ${['I','II','III'][r.act - 1]} · FLOOR ${r.floor}/15</small></div>
    <div class="hud"><span class="lab">HP</span><div class="hpbar"><i style="width:${hpPct}%"></i><b>${r.hp} / ${r.maxHp}</b></div></div>
    <div class="pill gold">◉ ${r.gold} gold</div>
    <div class="pill">🂠 ${r.deck.length} cards</div>
    <div class="pill">⏱ ${time}</div>
    <div class="relicrow">${relics || '<span style="color:var(--muted);font-size:12px;align-self:center">no relics yet</span>'}</div>
    <div class="potions">${potions}</div>
    <button class="hbtn" data-act="deck">Deck (D)</button>
  </header>`;
}
function footerHTML() {
  const r = S.run;
  const right = r ? `Act ${r.act}/3 · Floor ${r.floor}/15 · Deck ${r.deck.length} · Relics ${r.relics.length} · Damage dealt ${r.stats.dmg} · Cards played ${r.stats.cards}`
    : 'Save the pages. Outrun the fire. Reach the bottom of the library.';
  return `<footer><span><b>${COUNTS.cards} cards</b> · <b>${COUNTS.enemies} enemies</b> (${COUNTS.regulars} regulars + ${COUNTS.elites} elites + ${COUNTS.bosses} bosses) · <b>${COUNTS.acts} acts</b> · <b>${COUNTS.rooms} rooms</b> · <b>${COUNTS.relics} relics</b> · <b>${COUNTS.potions} potions</b> · <b>${COUNTS.events} events</b></span><span>${right}</span></footer>`;
}
function embersHTML() {
  if (SHOT) return '';
  let h = '<div id="embers">';
  for (let i = 0; i < 26; i++) {
    const sz = 3 + (i * 7) % 6;
    h += `<span class="ember" style="left:${(i * 137) % 100}%;bottom:-12px;width:${sz}px;height:${sz}px;animation-duration:${7 + (i * 13) % 9}s;animation-delay:-${(i * 17) % 12}s"></span>`;
  }
  return h + '</div>';
}

// ---------------- screens ----------------
function titleHTML() {
  const demo = [{ id: 'inferno', up: true }, { id: 'firebreak', up: false }, { id: 'emberheart', up: false }];
  return `<div class="centercol">
    <div class="bigicon">♨</div>
    <h1 class="title">ASHFALL <span>ARCHIVE</span></h1>
    <div class="tagline">You are the last archivist. The library burns from the top down.<br>Descend three acts, save the pages worth saving, and face the fire at the bottom.</div>
    <div class="row" style="gap:14px">${demo.map(c => cardHTML(c, { cls: 'mini' })).join('')}</div>
    <button class="btn" data-act="start" style="font-size:20px;padding:14px 44px">▼ &nbsp;Begin the Descent&nbsp; ▼</button>
    <div class="statgrid">
      <div class="statbox"><b>${COUNTS.cards}</b><span>CARDS</span></div>
      <div class="statbox"><b>${COUNTS.enemies}</b><span>ENEMIES</span></div>
      <div class="statbox"><b>${COUNTS.acts} × 15</b><span>ACTS × FLOORS</span></div>
      <div class="statbox"><b>${COUNTS.relics}</b><span>RELICS</span></div>
      <div class="statbox"><b>${COUNTS.events}</b><span>EVENTS</span></div>
    </div>
    <div style="color:var(--muted);font-size:14px;max-width:760px;line-height:1.55">
      <b style="color:var(--parch2)">How to play:</b> pick a glowing room on the map. In combat you have <b>3 Energy</b> and a hand of 5 —
      click a card (then an enemy, if it needs a target). Enemy <b>intents</b> show exact damage: block it, or kill first.
      <b>Ashfall:</b> exhaust +1, kill +2 — at 6 it ignites for +1 Energy and a draw. <b>Scorched</b> foes take +50% damage, <b>Dampened</b> foes deal −25%, <b>Brittle</b> foes block −25%.
      Rest to heal or upgrade, shop to grow lean, and beat each act's boss on floor 15. Keys: <b>1–9</b> play card · <b>E</b> end turn · <b>D</b> deck.</div>
  </div>`;
}
const NODE_ICON = { combat: ['⚔', 'FIGHT'], elite: ['☠', 'ELITE'], rest: ['♨', 'REST'], shop: ['◉', 'SHOP'], event: ['?', 'EVENT'], treasure: ['✦', 'TREASURE'], boss: ['♛', 'BOSS'] };
function reachableIds() {
  const r = S.run;
  if (!r.pos) return r.map[0].map(n => n.id);
  const cur = C.nodeById(r.map, r.pos);
  return cur ? cur.next : [];
}
function mapHTML() {
  const r = S.run, reach = new Set(reachableIds());
  const y = (f) => 96 - (f - 1) * (90 / 14);
  // Deterministic per-node jitter so columns break up without moving the boss.
  const pos = {};
  for (const fl of r.map) for (const n of fl) {
    const jx = n.type === 'boss' ? 0 : (hashStr('jx' + n.id) - 0.5) * 3.4;
    const jy = n.type === 'boss' ? 0 : (hashStr('jy' + n.id) - 0.5) * 1.7;
    pos[n.id] = { x: Math.max(4.5, Math.min(95.5, n.x * 100 + jx)), y: Math.max(3.5, Math.min(97.5, y(n.floor) + jy)) };
  }
  let edges = '', nodes = '', labels = '';
  for (const fl of r.map) for (const n of fl) for (const nid of n.next) {
    const m = C.nodeById(r.map, nid);
    const onPath = r.path.includes(n.id) && r.path.includes(m.id);
    const live = reach.has(m.id) && (r.pos === n.id || !r.pos);
    const a = pos[n.id], b = pos[m.id];
    const mx = (a.x + b.x) / 2 * 10, my = (a.y + b.y) / 2 * 6.2;
    const bend = (hashStr('bend' + n.id + m.id) - 0.5) * 46;
    const dx = (b.x - a.x) * 10, dy = (b.y - a.y) * 6.2, len = Math.hypot(dx, dy) || 1;
    const cx = mx - dy / len * bend, cy = my + dx / len * bend;
    edges += `<path d="M${(a.x * 10).toFixed(1)} ${(a.y * 6.2).toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${(b.x * 10).toFixed(1)} ${(b.y * 6.2).toFixed(1)}" fill="none" stroke="${onPath ? '#e8b64c' : live ? 'rgba(232,182,76,.8)' : 'rgba(130,150,205,.36)'}" stroke-width="${onPath || live ? 3.4 : 2}" stroke-dasharray="${onPath ? '' : '5 5'}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
  }
  for (let f = 1; f <= 15; f++) labels += `<div class="floorlab" style="top:${y(f)}%">F${f}</div>`;
  for (const fl of r.map) for (const n of fl) {
    const [icon, lab] = NODE_ICON[n.type];
    const cls = ['mnode', n.type, n.visited ? 'visited' : '', r.pos === n.id ? 'here' : '', reach.has(n.id) ? 'reach' : ''].join(' ');
    nodes += `<div class="${cls}" style="left:${pos[n.id].x}%;top:${pos[n.id].y}%" ${reach.has(n.id) ? `data-act="node" data-id="${n.id}"` : ''} title="Floor ${n.floor} — ${lab}">${icon}<small>${lab}</small></div>`;
  }
  const boss = BOSSES[r.act - 1];
  const tints = ['rgba(255,154,60,.17)', 'rgba(63,193,176,.16)', 'rgba(255,90,40,.2)'];
  let bg = '';
  for (let f = 1; f <= 15; f++) bg += `<line x1="30" y1="${y(f) * 6.2}" x2="970" y2="${y(f) * 6.2}" stroke="rgba(150,168,220,.07)" stroke-width="1.5"/>`;
  for (const cx of [180, 500, 820]) bg += `<path d="M${cx - 95} 620 V210 Q${cx - 95} 60 ${cx} 52 Q${cx + 95} 60 ${cx + 95} 210 V620" fill="none" stroke="rgba(232,182,76,.09)" stroke-width="16"/>`;
  for (let i = 0; i < 34; i++) bg += `<circle cx="${(hashStr('mx' + i + r.act) * 1000).toFixed(0)}" cy="${(hashStr('my' + i) * 620).toFixed(0)}" r="${(1.3 + hashStr('mr' + i) * 2.2).toFixed(1)}" fill="#ffb35c" opacity="${(0.14 + hashStr('mo' + i) * 0.3).toFixed(2)}"/>`;
  const legendRows = [['combat', 'Combat', 'card + gold'], ['elite', 'Elite', 'relic'], ['rest', 'Rest', 'heal / upgrade'],
    ['shop', 'Shop', 'buy · prune'], ['event', 'Event', 'a choice'], ['treasure', 'Treasure', 'relic'], ['boss', 'Boss', 'floor 15']]
    .map(([k, name, note]) => `<div class="legrow"><span class="legicon ${k}">${NODE_ICON[k][0]}</span><b>${name}</b><span>${note}</span></div>`).join('');
  const potionsHeld = r.potions.filter(Boolean).length;
  return `<div class="mapwrap">
    <div class="maphead"><h2>ACT ${ACT_NAMES[r.act - 1]}</h2>
      <span class="sub">Choose a glowing room. The fire takes the floor behind you — there is no climbing back up.
      Floor 15: <b style="color:var(--ember2)">${esc(boss.name)}</b>, ${esc(boss.title)} (${boss.hp} HP).</span></div>
    <div class="countsstrip">🂠 ${COUNTS.cards} cards · ⚔ ${COUNTS.enemies} enemies · ✦ ${COUNTS.relics} relics · ⚗ ${COUNTS.potions} potions · ♨ ${COUNTS.rooms} rooms · ♛ ${COUNTS.bosses} bosses · ? ${COUNTS.events} events</div>
    <div class="maprow">
    <div class="mapbox" style="background:radial-gradient(820px 430px at 50% 0%,${tints[r.act - 1]},transparent 65%),radial-gradient(700px 500px at 50% 115%,rgba(255,122,47,.1),transparent 60%),linear-gradient(180deg,#182242,#101830 70%,#0c1226)">
      <svg class="mapbg" viewBox="0 0 1000 620" preserveAspectRatio="none" aria-hidden="true">${bg}</svg>
      <svg class="edges" viewBox="0 0 1000 620" preserveAspectRatio="none">${edges}</svg>${labels}${nodes}</div>
    <aside class="mapside">
      <div class="sidepanel"><h3>Rooms</h3>${legendRows}</div>
      <div class="sidepanel plan"><h3>Archivist's plan</h3>
        <p>♨ Exhaust to feed the <b>Ashfall meter</b> — 6 ignites for +1 ⚡ and a draw.</p>
        <p>☠ Elites guard relics. Rest to <b>upgrade</b>, shop to <b>prune</b> the deck lean.</p>
        <p>♛ Reach floor 15 and face <b>${esc(boss.name)}</b> (${boss.hp} HP).</p>
        <div class="planstats">
          <span>Act ${r.act}/3 · Floor ${r.floor}/15</span><span>♥ ${r.hp}/${r.maxHp} HP · ◉ ${r.gold} gold</span>
          <span>🂠 Deck ${r.deck.length} cards · ✦ Relics ${r.relics.length}/${COUNTS.relics}</span>
          <span>⚗ Potions ${potionsHeld}/3 · ⚔ Foes ashed ${r.stats.kills}</span>
          <span>Seed ${r.seed}</span>
        </div>
      </div>
    </aside>
    </div>
  </div>`;
}
function combatHTML() {
  const r = S.run, c = S.combat, p = c.player;
  const alive = C.aliveEnemies(c);
  const isBoss = c.kind === 'boss';
  const enemyPos = isBoss ? [72] : alive.length === 1 ? [68] : alive.length === 2 ? [56, 80] : [48, 68, 87];
  const enemies = c.enemies.map((e, i) => {
    if (e.hp <= 0) return '';
    const ai = alive.indexOf(e);
    const pct = Math.max(0, Math.round(100 * e.hp / e.maxHp));
    return `<div class="fighter enemy ${isBoss ? 'bossfighter' : ''} ${S.selected >= 0 ? 'targeted' : ''}" data-act="enemy" data-i="${i}" style="left:${enemyPos[ai]}%;transform:translateX(-50%)">
      ${intentHTML(e, isBoss || c.kind === 'elite')}${C.lethalFor(c, e) ? '<div class="lethaltag">☠ LETHAL</div>' : ''}${enemyFig(e, isBoss)}
      <div><div class="nameplate"><div class="nm">${esc(e.name)}</div>
      ${e.def.title ? `<div class="sub">${esc(e.def.title)}</div>` : ''}
      <div class="ehp"><i style="width:${pct}%"></i><b>${e.hp} / ${e.maxHp} HP</b></div>
      ${badgesHTML(e)}</div></div></div>`;
  }).join('');
  const pPct = Math.max(0, Math.round(100 * p.hp / p.maxHp));
  const powers = [['pMight', '⚔ Might/turn'], ['pBlock', '⬢ Block/turn'], ['pDraw', '🂠 Draw/turn'], ['pThorns', '♠ Thorns']]
    .filter(([k]) => c.powers[k] > 0).map(([k, lab]) => `<span class="badge might">${lab} +${c.powers[k]}</span>`).join('');
  const hand = c.hand.map((inst, i) => cardHTML(inst, { act: 'card', i, energy: c.energy, selected: S.selected === i })).join('');
  const kindLab = isBoss ? '♛ BOSS' : c.kind === 'elite' ? '☠ ELITE' : '⚔ COMBAT';
  const ash = c.ash || 0;
  const pips = Array.from({ length: C.ASH_MAX }, (_, i) => `<span class="pip ${i < ash ? 'lit' : ''}"></span>`).join('');
  const meter = `<div class="ashmeter"><span class="ashlab">♨ ASHFALL</span><span class="pips">${pips}</span>` +
    `<b>${ash}/${C.ASH_MAX}</b><span class="ashhint">exhaust +1 · kill +2 → ignite: +1 ⚡, draw 1</span></div>`;
  const inc = C.incomingDamage(c), loss = Math.max(0, inc - p.block);
  const incoming = inc === 0
    ? `<div class="incoming safe">✓ NO ATTACK INCOMING — free turn</div>`
    : loss === 0
      ? `<div class="incoming safe">⚔ INCOMING ${inc} · YOUR BLOCK ${p.block} → <b>0 HP</b>, fully blocked</div>`
      : `<div class="incoming hurt">⚔ INCOMING ${inc} · YOUR BLOCK ${p.block} → <b>−${loss} HP</b>${loss >= p.hp ? ' · ☠ FATAL' : ''}</div>`;
  const dots = Array.from({ length: 15 }, (_, i) =>
    `<span class="rdot ${i < r.floor ? 'done' : ''} ${i === 14 ? 'bossdot' : ''}"></span>`).join('');
  const route = `<div class="routestrip"><span>ACT ${r.act} · FLOOR ${r.floor}/15 · <b>${r.floor >= 15 ? '♛ BOSS FIGHT' : '♛ BOSS IN ' + (15 - r.floor)}</b></span><span class="rdots">${dots}</span></div>`;
  const lh = c.lastHit;
  const formula = lh ? `<div class="formulabanner"><b>${lh.total} DMG · ${lh.hpBefore} → ${lh.hpAfter} HP</b>` +
    `<span>(${lh.base} ${esc(lh.card)}${lh.might ? ` + ${lh.might} MIGHT` : ''})${lh.scorched ? ' ×1.5 SCORCHED' : ''}${lh.dampened ? ' ×0.75 DAMPENED' : ''}</span></div>` : '';
  const floaters = (S.floaters || []).map(f =>
    `<div class="floater ${f.cls}" style="left:${f.x}%;top:${f.top}px">${f.text}</div>`).join('');
  return `<div class="combat"><div class="arena">
    ${arenaBackdrop(r.act)}
    <div class="turnbanner">${kindLab} · ACT ${r.act} FLOOR ${r.floor} · TURN ${c.turn}</div>
    ${meter}${incoming}${formula}${route}${floaters}
    <div class="logbox"><b>ARCHIVE LOG</b>${c.log.slice(-5).map(l => `<div>${esc(l)}</div>`).join('')}</div>
    <div class="fighter" style="left:15%;transform:translateX(-50%)">${playerFig()}
      <div><div class="nameplate"><div class="nm">The Archivist</div>
      <div class="ehp"><i style="width:${pPct}%"></i><b>${p.hp} / ${p.maxHp} HP</b></div>
      ${badgesHTML(p, powers)}</div></div></div>
    ${enemies}
  </div>
  <div class="handbar">
    <div class="energyorb"><b>${c.energy}</b><span>ENERGY</span></div>
    <div class="pile draw" data-act="deck" title="Draw pile"><div class="stack"><b>${c.drawPile.length}</b><span>DRAW PILE</span></div></div>
    <div class="hand">${hand || '<div style="color:var(--muted);padding-bottom:90px;font-size:16px">Hand empty — end your turn.</div>'}</div>
    <div class="pile discard" title="Discard pile"><div class="stack"><b>${c.discard.length}</b><span>DISCARD</span></div></div>
    <div class="pile exhaust" title="Exhausted cards"><div class="stack"><b>${c.exhaust.length}</b><span>EXHAUST</span></div></div>
    <button class="btn endturn" data-act="endturn" ${c.over ? 'disabled' : ''}>End Turn ⏎</button>
    <div class="hintline">${S.selected >= 0 ? 'Now click an enemy to strike it — or click the card again to cancel.' : 'Click a card to play it · 1–9 keys · E ends turn · D views deck'}</div>
  </div></div>`;
}
function rewardHTML() {
  const rw = S.reward, r = S.run;
  const head = rw.kind === 'boss' ? '✦ ACT CLEARED ✦' : rw.kind === 'elite' ? '✦ ELITE SLAIN ✦' : '✦ VICTORY ✦';
  const pills = [`<span class="rpill gold">◉ +${rw.gold} gold</span>`];
  if (rw.potion) { const d = POTIONS.find(x => x.id === rw.potion); pills.push(`<span class="rpill">${d.icon} ${esc(d.name)}</span>`); }
  if (rw.relic) { const d = RELICS.find(x => x.id === rw.relic); pills.push(`<span class="rpill relicpill">${d.icon} Relic: ${esc(d.name)}</span>`); }
  if (rw.healed > 0) pills.push(`<span class="rpill heal">♥ healed ${rw.healed}</span>`);
  return `<div class="overlay victory">
    <div class="victoryembers" aria-hidden="true">${Array.from({ length: 22 }, (_, i) =>
      `<span style="left:${((i * 37.7 + 4) % 96).toFixed(1)}%;top:${((i * 53.3 + 6) % 90).toFixed(1)}%;width:${(2 + (i % 4)).toFixed(1)}px;height:${(2 + (i % 4)).toFixed(1)}px;opacity:${(0.3 + (i % 5) * 0.12).toFixed(2)}"></span>`).join('')}</div>
    <h2 class="victoryhead">${head}</h2>
    <div class="rpills">${pills.join('')}</div>
    <div class="sub">Choose a page to add to your deck (${r.deck.length} cards) — or skip to keep it lean.</div>
    <div class="row">${rw.cards.map((id, i) => `<div class="choice" data-act="reward-card" data-i="${i}">${cardHTML({ id, up: false }, { cls: 'big' })}</div>`).join('')}</div>
    <button class="btn ghost" data-act="reward-skip">Skip — take nothing (S)</button></div>`;
}
function restHTML() {
  const r = S.run, heal = Math.round(r.maxHp * 0.3);
  return `<div class="room"><div class="bigicon">♨</div><h2>A Cool Alcove</h2>
    <p>For one floor, the fire forgets you. A kettle, a cushion of unsold poetry, and quiet enough to hear the building breathe.</p>
    <div class="row">
      <button class="btn teal" data-act="rest-heal" style="font-size:17px">Rest — heal ${heal} HP<br><small>${r.hp} → ${Math.min(r.maxHp, r.hp + heal)} / ${r.maxHp}</small></button>
      <button class="btn" data-act="rest-upgrade" style="font-size:17px">Annotate — upgrade a card<br><small>permanent + version</small></button>
    </div></div>`;
}
function shopHTML() {
  const r = S.run, sh = S.shop;
  const cards = sh.cards.map((s, i) => `<div class="${s.sold ? 'soldout' : 'choice'}" ${s.sold ? '' : `data-act="shop-card" data-i="${i}"`}>
    ${cardHTML({ id: s.id, up: false })}<div class="price">${s.sold ? 'SOLD' : '◉ ' + s.price}</div></div>`).join('');
  const relic = sh.relic ? `<div class="panel ${sh.relic.sold ? 'soldout' : 'choice'}" style="padding:16px;width:190px" ${sh.relic.sold ? '' : 'data-act="shop-relic"'}>
    <div style="font-size:44px;color:var(--ember2)">${RELICS.find(x => x.id === sh.relic.id).icon}</div>
    <b style="font-family:var(--serif)">${esc(RELICS.find(x => x.id === sh.relic.id).name)}</b>
    <div style="color:var(--muted);font-size:13px;margin-top:4px">${esc(RELICS.find(x => x.id === sh.relic.id).text)}</div>
    <div class="price">${sh.relic.sold ? 'SOLD' : '◉ ' + sh.relic.price}</div></div>` : '';
  const potions = sh.potions.map((s, i) => { const d = POTIONS.find(p => p.id === s.id);
    return `<div class="panel ${s.sold ? 'soldout' : 'choice'}" style="padding:14px;width:150px" ${s.sold ? '' : `data-act="shop-potion" data-i="${i}"`}>
    <div style="font-size:36px">${d.icon}</div><b>${esc(d.name)}</b>
    <div style="color:var(--muted);font-size:12.5px;margin-top:3px">${esc(d.text)}</div>
    <div class="price">${s.sold ? 'SOLD' : '◉ ' + s.price}</div></div>`; }).join('');
  return `<div class="room" style="justify-content:flex-start;padding-top:16px;gap:12px">
    <h2 style="font-size:32px">◉ The Margin Merchant</h2>
    <p style="font-size:15px">"Everything must go," she says, as the ceiling smoulders. "Especially you. Eventually." &nbsp;·&nbsp; You hold <b style="color:var(--gold)">◉ ${r.gold}</b></p>
    <div class="row" style="gap:14px">${cards}</div>
    <div class="row" style="gap:14px;align-items:stretch">${relic}${potions}
      <div class="panel choice" style="padding:14px;width:170px" data-act="shop-remove">
        <div style="font-size:36px">✂</div><b>Burn a Page</b>
        <div style="color:var(--muted);font-size:12.5px;margin-top:3px">Remove one card from your deck, forever.</div>
        <div class="price">◉ ${sh.removePrice}</div></div>
    </div>
    <button class="btn ghost" data-act="leave">Leave the shop →</button></div>`;
}
function eventHTML() {
  const ev = S.event;
  return `<div class="room"><div class="bigicon" style="color:var(--violet)">?</div><h2>${esc(ev.title)}</h2><p>${esc(ev.body)}</p>
    <div style="display:flex;flex-direction:column;gap:10px">${ev.choices.map((ch, i) =>
      `<div class="panel evchoice" data-act="event-choice" data-i="${i}"><b>${esc(ch.label)}</b><span>${esc(ch.hint)}</span></div>`).join('')}</div></div>`;
}
function treasureHTML() {
  const d = RELICS.find(x => x.id === S.treasure);
  return `<div class="room"><div class="bigicon">✦</div><h2>A Sealed Reading Cage</h2>
    <p>Inside, untouched by smoke, something the old archivists hid from the fire — and from each other.</p>
    ${d ? `<div class="panel" style="padding:22px 34px"><div style="font-size:56px;color:var(--ember2)">${d.icon}</div>
      <div style="font-family:var(--serif);font-size:24px;color:var(--parch)">${esc(d.name)}</div>
      <div style="color:var(--muted);margin-top:5px">${esc(d.text)}</div></div>` : '<p>The cage is empty. Someone was here first.</p>'}
    <button class="btn" data-act="leave">Take it and descend →</button></div>`;
}
function endHTML(won) {
  const r = S.run, st = r.stats;
  const score = st.dmg + st.kills * 40 + st.floors * 120 + (won ? 3000 : 0) + r.gold;
  return `<div class="centercol">
    <div class="bigicon">${won ? '♛' : '♨'}</div>
    <h1 class="title" style="font-size:52px">${won ? 'THE ARCHIVE <span>ENDURES</span>' : 'THE FIRE <span>KEEPS YOU</span>'}</h1>
    <div class="tagline">${won ? 'You walk out of the ash with every page that mattered, and the dawn does the rest.' :
      `The smoke closes over Act ${r.act}, floor ${r.floor}. Somewhere above, a page with your name on it finishes burning.`}</div>
    <div class="statgrid">
      <div class="statbox"><b>${score.toLocaleString()}</b><span>SCORE</span></div>
      <div class="statbox"><b>${st.floors}</b><span>FLOORS CLEARED</span></div>
      <div class="statbox"><b>${st.dmg}</b><span>DAMAGE DEALT</span></div>
      <div class="statbox"><b>${st.cards}</b><span>CARDS PLAYED</span></div>
      <div class="statbox"><b>${st.kills}</b><span>FOES ASHED</span></div>
      <div class="statbox"><b>${r.deck.length}</b><span>FINAL DECK</span></div>
      <div class="statbox"><b>${r.relics.length}</b><span>RELICS</span></div>
      <div class="statbox"><b>${S.fixedTime || fmtTime(Date.now() - st.start)}</b><span>RUN TIME</span></div>
    </div>
    <button class="btn" data-act="start" style="font-size:19px;padding:13px 40px">↻ &nbsp;Descend Again</button>
    <button class="btn ghost" data-act="title">Title screen</button>
  </div>`;
}
function overlayHTML() {
  const r = S.run;
  if (!S.overlay || !r) return '';
  if (S.overlay === 'deck') {
    const sorted = [...r.deck].sort((a, b) => CARD_BY_ID[a.id].name.localeCompare(CARD_BY_ID[b.id].name));
    return `<div class="overlay"><h2>Your Deck — ${r.deck.length} cards</h2>
      <div class="sub">${r.deck.filter(c => c.up).length} upgraded · ${r.deck.filter(c => CARD_BY_ID[c.id].type === 'Attack').length} attacks · ${r.deck.filter(c => CARD_BY_ID[c.id].type === 'Skill').length} skills · ${r.deck.filter(c => CARD_BY_ID[c.id].type === 'Power').length} powers</div>
      <div class="deckgrid">${sorted.map(c => cardHTML(c, { cls: 'mini' })).join('')}</div>
      <button class="btn" data-act="close-overlay">Close (Esc)</button></div>`;
  }
  const mode = S.overlay; // upgrade | remove
  const list = r.deck.map((c, i) => ({ c, i })).filter(({ c }) => mode === 'remove' || !c.up);
  return `<div class="overlay"><h2>${mode === 'upgrade' ? '✒ Annotate a Card' : '✂ Burn a Page'}</h2>
    <div class="sub">${mode === 'upgrade' ? 'Choose a card to upgrade permanently.' : 'Choose a card to remove from your deck forever.'}</div>
    <div class="deckgrid">${list.map(({ c, i }) => `<div class="choice" data-act="${mode}-pick" data-i="${i}">${cardHTML(mode === 'upgrade' ? { id: c.id, up: true } : c, { cls: 'mini' })}</div>`).join('') || '<p>Nothing to choose.</p>'}</div>
    <button class="btn ghost" data-act="close-overlay">Cancel</button></div>`;
}
function render() {
  let body = '';
  if (S.screen === 'title') body = titleHTML();
  else if (S.screen === 'map') body = mapHTML();
  else if (S.screen === 'combat') body = combatHTML();
  else if (S.screen === 'reward') body = rewardHTML();
  else if (S.screen === 'rest') body = restHTML();
  else if (S.screen === 'shop') body = shopHTML();
  else if (S.screen === 'event') body = eventHTML();
  else if (S.screen === 'treasure') body = treasureHTML();
  else if (S.screen === 'over') body = endHTML(false);
  else if (S.screen === 'victory') body = endHTML(true);
  $app.innerHTML = embersHTML() + hudHTML() + `<div id="screen">${body}${overlayHTML()}${S.toast ? `<div class="toast">${esc(S.toast)}</div>` : ''}</div>` + footerHTML();
}

// ---------------- flow ----------------
function startRun(seed) {
  S.run = C.newRun(seed); S.combat = null; S.overlay = null; S.selected = -1; S.fixedTime = null;
  S.screen = 'map'; render();
}
function enterNode(id) {
  const r = S.run, node = C.nodeById(r.map, id);
  if (!node || !reachableIds().includes(id)) return;
  node.visited = true; r.pos = id; r.path.push(id); r.floor = node.floor; r.stats.floors++;
  S.nodeKind = node.type;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    S.combat = C.startCombat(r, node.type); S.selected = -1; S.screen = 'combat';
  } else if (node.type === 'rest') S.screen = 'rest';
  else if (node.type === 'shop') { S.shop = C.shopStock(r); S.screen = 'shop'; }
  else if (node.type === 'event') { S.event = r.rng.pick(EVENTS); S.screen = 'event'; }
  else if (node.type === 'treasure') {
    S.treasure = C.randomRelic(r);
    if (S.treasure) C.gainRelic(r, S.treasure);
    S.screen = 'treasure';
  }
  render();
}
function afterCombat() {
  const r = S.run, c = S.combat;
  if (!c.won) { S.screen = 'over'; render(); return; }
  const gold = C.goldReward(r, c.kind);
  r.gold += gold; r.stats.goldEarned += gold;
  let relic = null;
  if (c.kind === 'elite' || c.kind === 'boss') { relic = C.randomRelic(r); if (relic) C.gainRelic(r, relic); }
  let potion = null;
  if (r.rng.chance(0.35)) { const p = C.randomPotion(r); if (C.addPotion(r, p)) potion = p; }
  const healed = Math.max(0, r.hp - c.player.hp);
  S.reward = { cards: C.cardReward(r, c.kind), gold, relic, potion, healed, kind: c.kind };
  S.screen = 'reward'; render();
}
function leaveReward() {
  const r = S.run, kind = S.reward?.kind;
  S.reward = null; S.combat = null;
  if (kind === 'boss') {
    if (r.act >= 3) { S.screen = 'victory'; render(); return; }
    r.act++; r.floor = 0; r.pos = null; r.path = [];
    r.map = C.genMap(r.rng, r.act);
    r.hp = Math.min(r.maxHp, r.hp + Math.round(r.maxHp * 0.3));
    toast(`Act ${['I','II','III'][r.act - 1]} — ${ACT_NAMES[r.act - 1].split('· ')[1]}. You catch your breath (+30% HP).`);
  }
  S.screen = 'map'; render();
}
function needsTarget(def) { return !def.aoe && (def.dmg || def.scorched || def.dampened || def.brittle); }
function tryPlay(i, targetIdx) {
  const c = S.combat; if (!c || c.over) return;
  const inst = c.hand[i]; if (!inst) return;
  const def = cardDef(inst);
  if (def.cost > c.energy) { toast(`Not enough Energy — ${def.name} costs ${def.cost}, you have ${c.energy}.`); return; }
  if (needsTarget(def) && targetIdx === undefined && C.aliveEnemies(c).length > 1) {
    S.selected = S.selected === i ? -1 : i; render(); return;
  }
  const tIdx = targetIdx ?? c.enemies.findIndex(e => e.hp > 0);
  const blockBefore = c.player.block;
  const tgt = def.aoe ? C.aliveEnemies(c)[0] : c.enemies[tIdx];
  const hpBefore = tgt ? tgt.hp : 0;
  const res = C.playCard(S.run, c, i, tIdx);
  S.selected = -1;
  if (res.ok && !SHOT) {
    const alive = C.aliveEnemies(c);
    const pos = alive.length === 1 ? [68] : alive.length === 2 ? [56, 80] : [48, 68, 87];
    const ai = Math.max(0, alive.indexOf(c.enemies[tIdx]));
    S.floaters = [];
    if (res.dealt > 0) S.floaters.push({ x: (pos[ai] ?? 68) - 4, top: 205, text: '−' + res.dealt, cls: 'dmg' });
    if (c.player.block > blockBefore) S.floaters.push({ x: 20, top: 150, text: '+' + (c.player.block - blockBefore) + ' BLOCK', cls: 'blk' });
    if (res.ignitions > 0) S.floaters.push({ x: 50, top: 140, text: '♨ ASHFALL IGNITES +1 ⚡', cls: 'ign' });
    const fl = S.floaters;
    setTimeout(() => { if (S.floaters === fl) { S.floaters = []; render(); } }, 1400);
  }
  if (!res.ok) { toast(res.why); render(); return; }
  if (def.dmg && tgt) c.lastHit = { card: def.name.toUpperCase(), base: def.dmg, might: c.player.might || 0,
    scorched: tgt.status.scorched > 0, dampened: c.player.status.dampened > 0,
    total: C.calcHit(def.dmg, c.player, tgt), target: tgt.name, hpBefore, hpAfter: Math.max(0, tgt.hp) };
  render();
  if (c.over) setTimeout(afterCombat, SHOT ? 0 : 650);
}
function doEndTurn() {
  const c = S.combat; if (!c || c.over || S.screen !== 'combat') return;
  S.selected = -1;
  C.endTurn(S.run, c);
  render();
  if (c.over) setTimeout(afterCombat, SHOT ? 0 : 650);
}
function applyEvent(act) {
  const r = S.run;
  const hurt = (n) => { r.hp = Math.max(1, r.hp - n); };
  switch (act) {
    case 'rare_hurt': hurt(6); r.deck.push({ id: r.rng.pick(CARDS.filter(c => c.rarity === 'rare')).id, up: false }); toast('The page joins your deck. It knows things.'); break;
    case 'rare_hurt8': hurt(8); r.deck.push({ id: r.rng.pick(CARDS.filter(c => c.rarity === 'rare')).id, up: false }); toast('The perfect book is yours. It is heavier than it looks.'); break;
    case 'heal10': r.hp = Math.min(r.maxHp, r.hp + 10); toast('Healed 10 HP.'); break;
    case 'heal14': r.hp = Math.min(r.maxHp, r.hp + 14); toast('Healed 14 HP among the moths.'); break;
    case 'gold45': r.gold += 45; toast('+45 gold.'); break;
    case 'gold20': r.gold += 20; toast('+20 gold.'); break;
    case 'gold55': r.gold += 55; toast('+55 gold of wing-dust.'); break;
    case 'upgrade_random': { const pool = r.deck.filter(c => !c.up); if (pool.length) { const c = r.rng.pick(pool); c.up = true; toast(`${CARD_BY_ID[c.id].name} was upgraded by unseen hands.`); } break; }
    case 'potion': { const p = C.randomPotion(r); toast(C.addPotion(r, p) ? `Gained a ${POTIONS.find(x => x.id === p).name}.` : 'Your potion belt is full.'); break; }
    case 'relic30': if (r.gold >= 30) { r.gold -= 30; const id = C.randomRelic(r); if (id) { C.gainRelic(r, id); toast(`Gained the ${RELICS.find(x => x.id === id).name}.`); } } else toast('You cannot afford the offering.'); break;
    case 'maxhp4': r.maxHp += 4; r.hp += 4; toast('+4 Max HP. Your note joins the margin.'); break;
    case 'heal25_40': if (r.gold >= 40) { r.gold -= 40; r.hp = Math.min(r.maxHp, r.hp + 25); toast('Healed 25 HP.'); } else toast('You cannot afford her price.'); break;
    case 'gold70_hurt': hurt(5); r.gold += 70; toast('+70 gold, −5 HP. The maps were heavy.'); break;
    case 'remove': S.overlay = 'remove'; S.screen = 'map'; render(); return;
    case 'elite_fight': S.combat = C.startCombat(r, 'elite'); S.selected = -1; S.screen = 'combat'; render(); return;
    default: toast('You walk on. The fire walks with you.');
  }
  S.screen = 'map'; render();
}

// ---------------- input ----------------
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act, i = parseInt(el.dataset.i || '-1', 10), r = S.run;
  if (act === 'start') startRun(SEED === 1 && SHOT ? 1 : Math.floor(Math.random() * 1e9) + 1);
  else if (act === 'title') { S.screen = 'title'; S.run = null; render(); }
  else if (act === 'node') enterNode(el.dataset.id);
  else if (act === 'card') tryPlay(i);
  else if (act === 'enemy') { if (S.selected >= 0) tryPlay(S.selected, i); }
  else if (act === 'endturn') doEndTurn();
  else if (act === 'potion') {
    if (S.screen === 'combat' && S.combat && !S.combat.over) {
      C.usePotion(r, S.combat, i); render();
      if (S.combat.over) setTimeout(afterCombat, 650);
    } else if (r?.potions[i]) {
      const d = POTIONS.find(p => p.id === r.potions[i]);
      if (d.heal) { r.hp = Math.min(r.maxHp, r.hp + d.heal); r.potions[i] = null; toast(`Drank ${d.name}: +${d.heal} HP.`); }
      else toast(`${d.name} is for combat.`);
    }
  }
  else if (act === 'deck') { S.overlay = 'deck'; render(); }
  else if (act === 'close-overlay') { S.overlay = null; render(); }
  else if (act === 'reward-card') { const id = S.reward.cards[i]; r.deck.push({ id, up: false }); toast(`${CARD_BY_ID[id].name} added to your deck (${r.deck.length} cards).`); leaveReward(); }
  else if (act === 'reward-skip') leaveReward();
  else if (act === 'rest-heal') { r.hp = Math.min(r.maxHp, r.hp + Math.round(r.maxHp * 0.3)); toast(`Rested. HP ${r.hp}/${r.maxHp}.`); S.screen = 'map'; render(); }
  else if (act === 'rest-upgrade') { S.overlay = 'upgrade'; render(); }
  else if (act === 'upgrade-pick') { r.deck[i].up = true; S.overlay = null; toast(`${CARD_BY_ID[r.deck[i].id].name}+ — annotated in a steady hand.`); S.screen = 'map'; render(); }
  else if (act === 'remove-pick') { const [gone] = r.deck.splice(i, 1); S.overlay = null; toast(`${CARD_BY_ID[gone.id].name} burns away. Deck: ${r.deck.length} cards.`); if (S.screen !== 'shop') S.screen = 'map'; render(); }
  else if (act === 'shop-card') { const s = S.shop.cards[i]; if (r.gold < s.price) return toast(`Not enough gold — need ◉ ${s.price}, have ◉ ${r.gold}.`); r.gold -= s.price; s.sold = true; r.deck.push({ id: s.id, up: false }); toast(`Bought ${CARD_BY_ID[s.id].name}.`); render(); }
  else if (act === 'shop-relic') { const s = S.shop.relic; if (r.gold < s.price) return toast(`Not enough gold — need ◉ ${s.price}.`); r.gold -= s.price; s.sold = true; C.gainRelic(r, s.id); toast(`Gained the ${RELICS.find(x => x.id === s.id).name}.`); render(); }
  else if (act === 'shop-potion') { const s = S.shop.potions[i]; if (r.gold < s.price) return toast(`Not enough gold — need ◉ ${s.price}.`); if (!C.addPotion(r, s.id)) return toast('Your potion belt is full (3/3).'); r.gold -= s.price; s.sold = true; toast(`Bought ${POTIONS.find(p => p.id === s.id).name}.`); render(); }
  else if (act === 'shop-remove') { if (r.gold < S.shop.removePrice) return toast(`Not enough gold — need ◉ ${S.shop.removePrice}.`); r.gold -= S.shop.removePrice; S.overlay = 'remove'; render(); }
  else if (act === 'event-choice') applyEvent(S.event.choices[i].act);
  else if (act === 'leave') { S.screen = 'map'; render(); }
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { S.overlay = null; S.selected = -1; render(); return; }
  if (S.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { startRun(Math.floor(Math.random() * 1e9) + 1); return; }
  if (!S.run) return;
  if (S.screen === 'reward' && S.reward) {
    if (ev.key.toLowerCase() === 's') { leaveReward(); return; }
    const rn = parseInt(ev.key, 10);
    if (rn >= 1 && rn <= S.reward.cards.length) {
      const id = S.reward.cards[rn - 1];
      S.run.deck.push({ id, up: false });
      toast(`${CARD_BY_ID[id].name} added to your deck (${S.run.deck.length} cards).`);
      leaveReward(); return;
    }
  }
  if (ev.key.toLowerCase() === 'd') { S.overlay = S.overlay === 'deck' ? null : 'deck'; render(); return; }
  if (S.screen !== 'combat' || S.overlay) return;
  if (ev.key.toLowerCase() === 'e' || ev.key === ' ') { ev.preventDefault(); doEndTurn(); return; }
  const n = parseInt(ev.key, 10);
  if (n >= 1 && n <= 9) tryPlay(n - 1);
});
setInterval(() => { if (S.run && !SHOT && !S.overlay) render(); }, 30000);

// ---------------- screenshot states (real game states, seeded) ----------------
function richRun(act, floor) {
  const r = C.newRun(SEED);
  r.act = act; r.floor = floor; r.map = C.genMap(r.rng, act);
  r.deck = ['slash','slash','guard','guard','kindle','crossref','double','veil','firebreak','candle','index','fan','heavy','cloth','barrage','pyre','footnote','inferno']
    .map((id, i) => ({ id, up: i % 5 === 2 }));
  for (const id of ['lantern', 'quill', 'bookmark', 'heart', 'bellrelic']) C.gainRelic(r, id);
  r.potions = ['pheal', 'pfire', 'penergy'];
  r.gold = 187; r.hp = 54; r.stats = { dmg: 412, cards: 63, kills: 21, floors: floor + (act - 1) * 15, goldEarned: 640, start: Date.now() };
  S.fixedTime = '18:42';
  return r;
}
function shotCombat(boss) {
  const r = richRun(boss ? 3 : 2, boss ? 15 : 9);
  if (boss) for (const id of ['kettle', 'eye']) C.gainRelic(r, id);
  S.run = r;
  const c = C.startCombat(r, boss ? 'boss' : 'combat');
  S.combat = c;
  if (boss) {
    const e = c.enemies[0];
    e.hp = 168; e.block = 0; e.might = 3; e.status.scorched = 2;
    e.intent = { k: 'atk', v: 16, hits: 2 };
    c.player.hp = 38; r.hp = 38; c.player.block = 14; c.player.might = 8; c.player.status.scorched = 1;
    c.lastHit = { card: 'INFERNO INDEX+', base: 13, might: 8, scorched: true, dampened: false,
      total: C.calcHit(13, c.player, e), target: e.name, hpBefore: 168 + C.calcHit(13, c.player, e), hpAfter: 168 };
    c.turn = 6; c.energy = 3; c.ash = 5;
    c.hand = [{ id: 'collapse', up: false }, { id: 'guard', up: true }, { id: 'crossref', up: false }, { id: 'phoenix', up: false }, { id: 'double', up: true }];
    c.log = ['THE ASHFALL ARCHIVE grows fiercer (+3 Might).', 'Played Inferno Index+ — 31 damage.', 'The Library Itself winds up: PYRE SLAM 16×2.'];
  } else {
    c.enemies = [C.makeEnemy(ENEMIES.find(e => e.id === 'knight'), 2, r.rng), C.makeEnemy(ENEMIES.find(e => e.id === 'widow'), 2, r.rng)];
    const [a, b] = c.enemies;
    a.hp = 14; a.maxHp = 50; a.block = 8; a.status.scorched = 2; a.intent = { k: 'atk', v: 13 };
    b.hp = 44; b.maxHp = 44; b.might = 2; b.status.dampened = 1; b.intent = { k: 'atk', v: 7, hits: 2 };
    c.player.block = 11; c.player.might = 2; c.turn = 4; c.energy = 3; c.ash = 4;
    c.hand = [{ id: 'inferno', up: true }, { id: 'crossref', up: false }, { id: 'guard', up: true }, { id: 'emberheart', up: false }, { id: 'double', up: true }];
    c.log = ['Catalog Widow grows fiercer (+2 Might).', 'Played Kindle+ — 14 damage.', 'Charred Knight braces (+8 Block).'];
  }
  c.drawPile = r.deck.slice(0, 9); c.discard = r.deck.slice(9, 15); c.exhaust = [{ id: 'footnote', up: false }];
  S.floaters = boss
    ? [{ x: 60, top: 196, text: '−31', cls: 'dmg' }, { x: 20, top: 150, text: '+14 BLOCK', cls: 'blk' }]
    : [{ x: 52, top: 205, text: '−14', cls: 'dmg' }, { x: 20, top: 150, text: '+11 BLOCK', cls: 'blk' }];
  S.screen = 'combat';
}
function shotMap() {
  const r = richRun(2, 8);
  S.run = r;
  // walk a plausible path to floor 8
  let cur = r.map[0][1] || r.map[0][0];
  cur.visited = true; r.path = [cur.id];
  for (let f = 2; f <= 8; f++) {
    const nextId = cur.next[0];
    cur = C.nodeById(r.map, nextId);
    cur.visited = true; r.path.push(cur.id);
  }
  r.pos = cur.id; r.floor = 8;
  S.screen = 'map';
}
if (SHOT === 'cover') shotCombat(false);
else if (SHOT === 'boss') shotCombat(true);
else if (SHOT === 'map') shotMap();
else if (SHOT === 'reward') {
  shotCombat(false);
  C.gainRelic(S.run, 'kettle');
  S.reward = { cards: ['collapse', 'margin', 'rescue'], gold: 64, relic: 'kettle', potion: 'penergy', healed: 0, kind: 'elite' };
  S.screen = 'reward';
}
render();
