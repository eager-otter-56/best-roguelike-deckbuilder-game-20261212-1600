// ASHFALL ARCHIVE — pure game logic (no DOM). Imported by the browser UI and by node tests.
import { CARDS, CARD_BY_ID, cardDef, ENEMIES, ELITES, BOSSES, RELICS, POTIONS, STARTER_DECK } from './data.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  const rng = () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  rng.int = (n) => Math.floor(rng() * n);
  rng.range = (a, b) => a + rng.int(b - a + 1);
  rng.pick = (arr) => arr[rng.int(arr.length)];
  rng.shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = rng.int(i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  rng.chance = (p) => rng() < p;
  return rng;
}

// ---------- map ----------
// 15 floors; floor 1 all combat, floor 8 treasure, floor 14 rest-heavy, floor 15 boss.
export function genMap(rng, act) {
  const floors = [];
  for (let f = 1; f <= 15; f++) {
    let width = f === 15 ? 1 : f === 1 ? rng.range(3, 4) : rng.range(2, 4);
    const nodes = [];
    for (let i = 0; i < width; i++) {
      let type;
      if (f === 15) type = 'boss';
      else if (f === 1) type = 'combat';
      else if (f === 8) type = rng.chance(0.6) ? 'treasure' : 'combat';
      else if (f === 14) type = rng.chance(0.75) ? 'rest' : 'shop';
      else {
        const r = rng();
        type = r < 0.46 ? 'combat' : r < 0.56 ? 'elite' : r < 0.68 ? 'event' : r < 0.79 ? 'rest' : r < 0.90 ? 'shop' : 'treasure';
        if (f < 4 && (type === 'elite' || type === 'shop')) type = 'combat';
      }
      nodes.push({ id: `${act}-${f}-${i}`, floor: f, idx: i, type, x: width === 1 ? 0.5 : 0.14 + (0.72 * i) / (width - 1) + (rng() - 0.5) * 0.05, next: [], visited: false });
    }
    floors.push(nodes);
  }
  for (let f = 0; f < 14; f++) {
    const cur = floors[f], nxt = floors[f + 1];
    for (const n of cur) {
      const sorted = [...nxt].sort((a, b) => Math.abs(a.x - n.x) - Math.abs(b.x - n.x));
      n.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) n.next.push(sorted[1].id);
    }
    // guarantee every next node is reachable
    for (const m of nxt) if (!cur.some(n => n.next.includes(m.id))) {
      const near = [...cur].sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0];
      near.next.push(m.id);
    }
  }
  return floors;
}
export function nodeById(floors, id) { for (const fl of floors) for (const n of fl) if (n.id === id) return n; return null; }

// ---------- run ----------
export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng, act: 1, floor: 0, hp: 75, maxHp: 75, gold: 99,
    deck: STARTER_DECK.map(id => ({ id, up: false })),
    relics: [], potions: [null, null, null],
    map: genMap(rng, 1), pos: null, path: [],
    stats: { dmg: 0, cards: 0, kills: 0, floors: 0, goldEarned: 0, start: Date.now() },
    pendingMight: 0,
  };
}
export const relicDef = (id) => RELICS.find(r => r.id === id);
export function hasRelic(run, key) { return run.relics.some(id => relicDef(id)?.[key] !== undefined); }
export function relicSum(run, key) { return run.relics.reduce((s, id) => s + (relicDef(id)?.[key] || 0), 0); }
export function gainRelic(run, id) {
  if (run.relics.includes(id)) return false;
  run.relics.push(id);
  const d = relicDef(id);
  if (d.maxHp) { run.maxHp += d.maxHp; run.hp += d.maxHp; }
  return true;
}
export function randomRelic(run) {
  const pool = RELICS.filter(r => !run.relics.includes(r.id));
  return pool.length ? run.rng.pick(pool).id : null;
}
export function randomPotion(run) { return run.rng.pick(POTIONS).id; }
export function addPotion(run, id) { const i = run.potions.indexOf(null); if (i < 0) return false; run.potions[i] = id; return true; }

// ---------- combat ----------
export function pickEnemies(run, kind) {
  const rng = run.rng;
  if (kind === 'boss') return [BOSSES[run.act - 1]];
  if (kind === 'elite') return [rng.pick(ELITES)];
  const pool = ENEMIES.filter(e => e.acts.includes(run.act));
  const n = run.floor <= 2 ? rng.range(1, 2) : rng.range(1, 3);
  const out = [];
  for (let i = 0; i < n; i++) out.push(rng.pick(pool));
  return out;
}
export function makeEnemy(def, act, rng) {
  const hpMul = 1 + (act - 1) * 0.22;
  const hp = Math.round(def.hp * hpMul * (0.92 + rng() * 0.16));
  return { def, name: def.name, hp, maxHp: hp, block: 0, might: 0,
    status: { scorched: 0, dampened: 0, brittle: 0 }, step: rng.int(def.pattern.length), intent: null };
}
export function rollIntent(e, act) {
  const base = e.def.pattern[e.step % e.def.pattern.length];
  e.step++;
  const dmgMul = 1 + (act - 1) * 0.15;
  const it = { ...base };
  if (it.k === 'atk' || it.k === 'atkdef') it.v = Math.round(it.v * dmgMul);
  if (it.k === 'def') it.v = Math.round(it.v * (1 + (act - 1) * 0.1));
  e.intent = it;
  return it;
}
// Damage a single hit would deal, after Might / Dampened / Scorched.
export function calcHit(base, attacker, defender) {
  let v = base + (attacker.might || 0);
  if (attacker.status?.dampened > 0) v = Math.floor(v * 0.75);
  if (defender.status?.scorched > 0) v = Math.floor(v * 1.5);
  return Math.max(0, v);
}
export function gainBlock(unit, amount) {
  let v = amount + (unit.ward || 0);
  if (unit.status?.brittle > 0) v = Math.floor(v * 0.75);
  unit.block += Math.max(0, v);
  return Math.max(0, v);
}
// Apply already-computed damage through block. Returns HP lost.
export function applyDamage(unit, amount) {
  const blocked = Math.min(unit.block, amount);
  unit.block -= blocked;
  const lost = amount - blocked;
  unit.hp -= lost;
  return lost;
}

export function startCombat(run, kind) {
  const rng = run.rng;
  const c = {
    kind, turn: 1, energy: 3, maxEnergy: 3,
    player: { hp: run.hp, maxHp: run.maxHp, block: 0, might: 0, ward: 0, status: { scorched: 0, dampened: 0, brittle: 0 } },
    enemies: pickEnemies(run, kind).map(d => makeEnemy(d, run.act, rng)),
    drawPile: rng.shuffle(run.deck.map(c2 => ({ ...c2 }))),
    hand: [], discard: [], exhaust: [],
    powers: { pMight: 0, pBlock: 0, pDraw: 0, pThorns: 0 }, ash: 0,
    log: [], over: false, won: false,
  };
  c.player.block += relicSum(run, 'startBlock');
  c.player.might += relicSum(run, 'startMight') + (run.pendingMight || 0);
  run.pendingMight = 0;
  c.player.ward += relicSum(run, 'startWard');
  c.energy += relicSum(run, 'firstEnergy');
  for (const e of c.enemies) rollIntent(e, run.act);
  drawCards(c, 5 + relicSum(run, 'firstDraw'));
  c.log.push(`${c.enemies.map(e => e.name).join(' & ')} blocks the shelf.`);
  return c;
}
export function drawCards(c, n, rng) {
  let drawn = 0;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) break;
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = c.discard; c.discard = [];
      if (rng) rng.shuffle(c.drawPile);
      c.log.push('Discard shuffled into the draw pile.');
    }
    c.hand.push(c.drawPile.pop()); drawn++;
  }
  return drawn;
}
export function aliveEnemies(c) { return c.enemies.filter(e => e.hp > 0); }

// ---------- ashfall meter (signature resource) ----------
// Exhausting a card adds 1 Ash; every enemy death adds 2. At 6 Ash the
// meter ignites: +1 Energy, draw 1, meter resets to 0.
export const ASH_MAX = 6;
export function gainAsh(run, c, n) {
  if (n <= 0) return 0;
  c.ash = (c.ash || 0) + n;
  let ignitions = 0;
  while (c.ash >= ASH_MAX) {
    c.ash -= ASH_MAX;
    c.energy += 1;
    drawCards(c, 1, run.rng);
    c.log.push('ASHFALL IGNITES — +1 Energy, draw 1.');
    ignitions++;
  }
  return ignitions;
}
// Exact damage the player will take at end of turn if nothing changes,
// after enemy Might/Dampened and player Scorched (before player Block).
export function incomingDamage(c) {
  let total = 0;
  for (const e of aliveEnemies(c)) {
    const it = e.intent;
    if (it && (it.k === 'atk' || it.k === 'atkdef')) total += calcHit(it.v, e, c.player) * (it.hits || 1);
  }
  return total;
}
// True when one card in hand can kill this enemy outright (through its Block).
export function lethalFor(c, e) {
  if (e.hp <= 0) return false;
  for (const inst of c.hand) {
    const def = cardDef(inst);
    if (!def.dmg || def.cost > c.energy) continue;
    const total = calcHit(def.dmg, c.player, e) * (def.hits || 1);
    if (total - e.block >= e.hp) return true;
  }
  return false;
}

export function playCard(run, c, handIdx, targetIdx = 0) {
  const inst = c.hand[handIdx];
  if (!inst || c.over) return { ok: false, why: 'no card' };
  const def = cardDef(inst);
  if (def.cost > c.energy) return { ok: false, why: 'not enough energy' };
  const targets = def.aoe ? aliveEnemies(c) : [c.enemies[targetIdx]?.hp > 0 ? c.enemies[targetIdx] : aliveEnemies(c)[0]].filter(Boolean);
  if ((def.dmg || def.scorched || def.dampened || def.brittle) && def.type !== 'Skill' && !targets.length) return { ok: false, why: 'no target' };
  c.energy -= def.cost;
  c.hand.splice(handIdx, 1);
  run.stats.cards++;
  const p = c.player;
  let dealt = 0, kills = 0;
  if (def.dmg) {
    const hits = def.hits || 1;
    for (const t of targets) for (let h = 0; h < hits; h++) {
      if (t.hp <= 0) break;
      const lost = applyDamage(t, calcHit(def.dmg, p, t));
      dealt += lost; run.stats.dmg += lost;
      if (t.hp <= 0) { run.stats.kills++; kills++; c.log.push(`${t.name} crumbles to ash.`); }
    }
  }
  for (const st of ['scorched', 'dampened', 'brittle']) if (def[st]) {
    const ts = def.aoe || def.type === 'Skill' && !def.dmg && targets.length === 0 ? aliveEnemies(c) : targets;
    for (const t of (def.aoe ? aliveEnemies(c) : targets)) t.status[st] += def[st];
    void ts;
  }
  if (def.block) gainBlock(p, def.block);
  if (def.might) p.might += def.might;
  if (def.ward) p.ward += def.ward;
  if (def.heal) p.hp = Math.min(p.maxHp, p.hp + def.heal);
  if (def.self) p.hp -= def.self;
  if (def.energy) c.energy += def.energy;
  for (const k of ['pMight', 'pBlock', 'pDraw', 'pThorns']) if (def[k]) c.powers[k] += def[k];
  if (def.draw) drawCards(c, def.draw, run.rng);
  const exhausted = !!(def.exhaust || def.type === 'Power');
  (exhausted ? c.exhaust : c.discard).push(inst);
  c.log.push(`Played ${def.name}${dealt ? ` — ${dealt} damage` : ''}.`);
  const ignitions = gainAsh(run, c, (exhausted ? 1 : 0) + kills * 2);
  checkEnd(run, c);
  return { ok: true, dealt, kills, ignitions };
}
export function usePotion(run, c, slot) {
  const id = run.potions[slot];
  if (!id || c.over) return { ok: false };
  const def = POTIONS.find(p => p.id === id);
  const mul = hasRelic(run, 'potionMul') ? 1.5 : 1;
  const p = c.player;
  if (def.heal) p.hp = Math.min(p.maxHp, p.hp + Math.round(def.heal * mul));
  if (def.block) gainBlock(p, Math.round(def.block * mul));
  if (def.energy) c.energy += def.energy;
  if (def.might) p.might += def.might;
  if (def.draw) drawCards(c, def.draw, run.rng);
  let pkills = 0;
  if (def.dmg) for (const t of aliveEnemies(c)) { const lost = applyDamage(t, Math.round(def.dmg * mul)); run.stats.dmg += lost; if (t.hp <= 0) { run.stats.kills++; pkills++; } }
  gainAsh(run, c, pkills * 2);
  run.potions[slot] = null;
  c.log.push(`Drank ${def.name}.`);
  checkEnd(run, c);
  return { ok: true };
}
function tickStatus(u) { for (const k of Object.keys(u.status)) if (u.status[k] > 0) u.status[k]--; }
export function endTurn(run, c) {
  if (c.over) return;
  c.discard.push(...c.hand); c.hand = [];
  tickStatus(c.player);
  // enemies act
  for (const e of aliveEnemies(c)) {
    e.block = 0;
    const it = e.intent;
    if (!it) continue;
    if (it.k === 'atk' || it.k === 'atkdef') {
      const hits = it.hits || 1;
      for (let h = 0; h < hits; h++) {
        const lost = applyDamage(c.player, calcHit(it.v, e, c.player));
        const thorns = c.powers.pThorns + relicSum(run, 'thorns');
        if (thorns && lost >= 0) { const tl = applyDamage(e, thorns); run.stats.dmg += tl; if (e.hp <= 0) { run.stats.kills++; gainAsh(run, c, 2); c.log.push(`${e.name} is pricked apart.`); } }
        if (c.player.hp <= 0) break;
      }
      c.log.push(`${e.name} attacks for ${it.v}${hits > 1 ? `×${hits}` : ''}.`);
    }
    if ((it.k === 'def' || it.k === 'atkdef') && e.hp > 0) { gainBlock(e, it.k === 'def' ? it.v : it.d); c.log.push(`${e.name} braces (+${it.k === 'def' ? it.v : it.d} Block).`); }
    if (it.k === 'buff') { e.might += it.v; c.log.push(`${e.name} grows fiercer (+${it.v} Might).`); }
    if (it.k === 'debuff') { c.player.status[it.status] += it.v; c.log.push(`${e.name} inflicts ${it.v} ${cap(it.status)}.`); }
    tickStatus(e);
    if (e.hp > 0) rollIntent(e, run.act);
    if (c.player.hp <= 0) break;
  }
  if (checkEnd(run, c)) return;
  c.turn++;
  c.player.block = 0;
  c.energy = c.maxEnergy;
  if (c.powers.pMight) c.player.might += c.powers.pMight;
  if (c.powers.pBlock) gainBlock(c.player, c.powers.pBlock);
  drawCards(c, 5 + c.powers.pDraw, run.rng);
}
export function checkEnd(run, c) {
  if (c.player.hp <= 0) { c.over = true; c.won = false; run.hp = 0; return true; }
  if (!aliveEnemies(c).length) {
    c.over = true; c.won = true;
    run.hp = c.player.hp;
    const heal = relicSum(run, 'healAfter');
    if (heal) run.hp = Math.min(run.maxHp, run.hp + heal);
    return true;
  }
  run.hp = c.player.hp;
  return false;
}
export const cap = (s) => s[0].toUpperCase() + s.slice(1);

// ---------- rewards / shop ----------
export function cardReward(run, kind) {
  const rng = run.rng;
  const n = hasRelic(run, 'rewardChoices') ? 4 : 3;
  const out = [];
  for (let i = 0; i < n; i++) {
    const r = rng();
    const rarity = kind === 'boss' ? (r < 0.6 ? 'rare' : 'uncommon')
      : kind === 'elite' ? (r < 0.25 ? 'rare' : r < 0.7 ? 'uncommon' : 'common')
      : (r < 0.04 ? 'rare' : r < 0.34 ? 'uncommon' : 'common');
    const pool = CARDS.filter(c => c.rarity === rarity);
    out.push(rng.pick(pool).id);
  }
  return out;
}
export function goldReward(run, kind) {
  const base = kind === 'boss' ? run.rng.range(90, 120) : kind === 'elite' ? run.rng.range(55, 80) : run.rng.range(14, 30);
  const mul = hasRelic(run, 'goldMul') ? 1.25 : 1;
  return Math.round(base * mul);
}
export function shopStock(run) {
  const rng = run.rng;
  const mul = hasRelic(run, 'shopMul') ? 0.8 : 1;
  const price = (base) => Math.round(base * mul);
  const cards = [];
  for (let i = 0; i < 5; i++) {
    const r = rng();
    const rarity = r < 0.12 ? 'rare' : r < 0.45 ? 'uncommon' : 'common';
    const def = rng.pick(CARDS.filter(c => c.rarity === rarity));
    cards.push({ id: def.id, price: price(rarity === 'rare' ? rng.range(140, 175) : rarity === 'uncommon' ? rng.range(70, 95) : rng.range(45, 60)), sold: false });
  }
  const rid = randomRelic(run);
  return {
    cards,
    relic: rid ? { id: rid, price: price(rng.range(150, 190)), sold: false } : null,
    potions: [0, 1].map(() => ({ id: randomPotion(run), price: price(rng.range(45, 60)), sold: false })),
    removePrice: price(75),
  };
}
export { CARD_BY_ID };
