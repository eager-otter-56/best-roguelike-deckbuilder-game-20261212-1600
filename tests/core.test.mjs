// Node tests for ASHFALL ARCHIVE core logic: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../game/src/core.js';
import { CARDS, ENEMIES, ELITES, BOSSES, RELICS, COUNTS } from '../game/src/data.js';

test('content counts are honest', () => {
  assert.equal(COUNTS.cards, CARDS.length);
  assert.equal(COUNTS.enemies, ENEMIES.length + ELITES.length + BOSSES.length);
  assert.ok(CARDS.length >= 36 && RELICS.length >= 10);
  assert.equal(new Set(CARDS.map(c => c.id)).size, CARDS.length, 'unique card ids');
});

test('rng is deterministic per seed', () => {
  const a = C.makeRng(42), b = C.makeRng(42);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
});

test('map: 15 floors, boss on 15, every node reachable', () => {
  for (const seed of [1, 7, 99, 12345]) {
    const map = C.genMap(C.makeRng(seed), 1);
    assert.equal(map.length, 15);
    assert.equal(map[14].length, 1);
    assert.equal(map[14][0].type, 'boss');
    assert.ok(map[0].every(n => n.type === 'combat'));
    const seen = new Set(map[0].map(n => n.id));
    for (let f = 0; f < 14; f++) for (const n of map[f]) if (seen.has(n.id)) n.next.forEach(id => seen.add(id));
    for (const fl of map) for (const n of fl) assert.ok(seen.has(n.id), `${n.id} reachable (seed ${seed})`);
  }
});

test('combat start: 3+ energy, 5-card hand, intents rolled, piles add up', () => {
  const run = C.newRun(7);
  const c = C.startCombat(run, 'combat');
  assert.ok(c.energy >= 3);
  assert.equal(c.hand.length, 5);
  assert.equal(c.hand.length + c.drawPile.length, run.deck.length);
  for (const e of c.enemies) assert.ok(e.intent && e.hp > 0);
});

test('draw/discard: end turn discards hand and redraws 5', () => {
  const run = C.newRun(11);
  const c = C.startCombat(run, 'combat');
  c.enemies.forEach(e => { e.intent = { k: 'def', v: 1 }; });
  C.endTurn(run, c);
  assert.equal(c.turn, 2);
  assert.equal(c.hand.length, 5);
  assert.equal(c.discard.length, 5);
  assert.equal(c.energy, 3);
});

test('energy: cannot play a card you cannot afford', () => {
  const run = C.newRun(3);
  const c = C.startCombat(run, 'combat');
  c.hand = [{ id: 'collapse', up: false }]; // costs 3
  c.energy = 2;
  assert.equal(C.playCard(run, c, 0, 0).ok, false);
  assert.equal(c.hand.length, 1);
  c.energy = 3;
  assert.equal(C.playCard(run, c, 0, 0).ok, true);
  assert.equal(c.energy, 0);
});

test('damage/block/status math', () => {
  const atk = { might: 2, status: { dampened: 0 } };
  const def = { status: { scorched: 1 } };
  assert.equal(C.calcHit(10, atk, def), 18); // (10+2)*1.5
  atk.status.dampened = 1;
  assert.equal(C.calcHit(10, atk, { status: { scorched: 0 } }), 9); // floor(12*.75)
  const u = { hp: 20, block: 5, ward: 0, status: { brittle: 0 } };
  assert.equal(C.applyDamage(u, 8), 3);
  assert.equal(u.hp, 17); assert.equal(u.block, 0);
  const b = { block: 0, ward: 1, status: { brittle: 1 } };
  assert.equal(C.gainBlock(b, 8), 6); // floor((8+1)*.75)
});

test('playing an attack damages the target and counts stats', () => {
  const run = C.newRun(5);
  const c = C.startCombat(run, 'combat');
  c.hand = [{ id: 'slam', up: false }]; c.energy = 3;
  const before = c.enemies[0].hp;
  const res = C.playCard(run, c, 0, 0);
  assert.ok(res.ok && res.dealt > 0);
  assert.equal(c.enemies[0].hp, before - res.dealt);
  assert.equal(run.stats.cards, 1);
});

test('enemy intent executes: attack hits through block, then re-rolls', () => {
  const run = C.newRun(9);
  const c = C.startCombat(run, 'combat');
  c.enemies = [c.enemies[0]];
  c.enemies[0].intent = { k: 'atk', v: 10 };
  c.enemies[0].might = 0; c.enemies[0].status.dampened = 0;
  c.player.block = 4; c.player.status.scorched = 0;
  const hp = c.player.hp;
  C.endTurn(run, c);
  assert.equal(c.player.hp, hp - 6);
  assert.ok(c.enemies[0].intent, 'new intent rolled');
});

test('victory and defeat are detected', () => {
  const run = C.newRun(13);
  const c = C.startCombat(run, 'combat');
  c.enemies.forEach(e => { e.hp = 1; e.block = 0; });
  c.hand = [{ id: 'fan', up: true }]; c.energy = 3;
  C.playCard(run, c, 0, 0);
  assert.ok(c.over && c.won);
  const run2 = C.newRun(13);
  const c2 = C.startCombat(run2, 'boss');
  c2.player.hp = 3; c2.player.block = 0;
  c2.enemies[0].intent = { k: 'atk', v: 30 };
  C.endTurn(run2, c2);
  assert.ok(c2.over && !c2.won);
});

test('rewards, shop and relics behave', () => {
  const run = C.newRun(21);
  assert.equal(C.cardReward(run, 'combat').length, 3);
  assert.ok(C.goldReward(run, 'elite') > C.goldReward(run, 'combat'));
  const shop = C.shopStock(run);
  assert.equal(shop.cards.length, 5);
  assert.ok(shop.cards.every(s => s.price > 0));
  assert.ok(C.gainRelic(run, 'heart'));
  assert.equal(run.maxHp, 87);
  assert.equal(C.gainRelic(run, 'heart'), false, 'no duplicate relics');
});

test('full simulated run reaches an ending without crashing', () => {
  const run = C.newRun(2026);
  let guard = 0;
  while (run.hp > 0 && guard++ < 400) {
    const kind = run.floor >= 14 ? 'boss' : 'combat';
    const c = C.startCombat(run, kind);
    let turns = 0;
    while (!c.over && turns++ < 60) {
      let played = true;
      while (played && !c.over) {
        played = false;
        for (let i = 0; i < c.hand.length; i++) {
          const res = C.playCard(run, c, i, c.enemies.findIndex(e => e.hp > 0));
          if (res.ok) { played = true; break; }
        }
      }
      if (!c.over) C.endTurn(run, c);
    }
    assert.ok(c.over, 'combat resolves');
    if (!c.won) break;
    run.floor++;
    run.deck.push({ id: C.cardReward(run, kind)[0], up: false });
    if (kind === 'boss') { if (run.act >= 3) break; run.act++; run.floor = 0; run.hp = Math.min(run.maxHp, run.hp + 20); }
  }
  assert.ok(guard < 400);
});

test('ashfall: exhaust adds 1, kill adds 2, ignite at 6 grants energy + draw and resets', () => {
  const run = C.newRun(11);
  const c = C.startCombat(run, 'combat');
  assert.equal(c.ash, 0);
  // exhaust a card (Footnote: 0-cost, draw 2, exhaust)
  c.hand = [{ id: 'footnote', up: false }];
  c.energy = 3;
  const e0 = c.energy, h0 = c.hand.length;
  let res = C.playCard(run, c, 0, 0);
  assert.ok(res.ok);
  assert.equal(c.ash, 1, 'exhaust adds 1 ash');
  assert.equal(c.energy, e0);
  assert.ok(c.hand.length >= h0);
  // kill an enemy with a big attack: +2 ash
  const foe = c.enemies.find(e => e.hp > 0);
  foe.hp = 1; foe.block = 0;
  c.hand = [{ id: 'final', up: false }]; // 20 dmg, exhaust too -> +2 kill +1 exhaust
  c.energy = 3;
  res = C.playCard(run, c, 0, c.enemies.indexOf(foe));
  assert.ok(res.ok && res.kills >= 1);
  assert.equal(c.ash, 1 + 3, 'kill adds 2, exhaust adds 1');
  // top up to ignition
  c.ash = 5;
  const energyBefore = c.energy, handBefore = c.hand.length;
  const ign = C.gainAsh(run, c, 1);
  assert.equal(ign, 1);
  assert.equal(c.ash, 0, 'meter resets after igniting');
  assert.equal(c.energy, energyBefore + 1, 'ignite grants +1 energy');
  assert.equal(c.hand.length, handBefore + 1, 'ignite draws 1');
  assert.ok(c.log.some(l => l.includes('ASHFALL IGNITES')));
});

test('incoming preview and lethal check are computed from live state', () => {
  const run = C.newRun(5);
  const c = C.startCombat(run, 'combat');
  c.enemies = c.enemies.slice(0, 2);
  const [a, b] = c.enemies;
  a.might = 0; a.status.dampened = 0; a.intent = { k: 'atk', v: 13 };
  b.might = 2; b.status.dampened = 1; b.intent = { k: 'atk', v: 7, hits: 2 };
  c.player.status.scorched = 0;
  // 13 + floor((7+2)*0.75)*2 = 13 + 12 = 25
  assert.equal(C.incomingDamage(c), 25);
  a.intent = { k: 'def', v: 8 };
  assert.equal(C.incomingDamage(c), 12, 'defend intent adds nothing');
  // lethal: hand holds Inferno Index+ (13 dmg) + Might 2 vs Scorched foe
  c.player.might = 2; c.energy = 3;
  c.hand = [{ id: 'inferno', up: true }, { id: 'guard', up: true }];
  a.hp = 14; a.block = 8; a.status.scorched = 2;
  assert.equal(C.lethalFor(c, a), true, 'floor(15*1.5)=22 - 8 block >= 14 hp');
  a.hp = 30;
  assert.equal(C.lethalFor(c, a), false);
  c.energy = 1;
  a.hp = 14;
  assert.equal(C.lethalFor(c, a), false, 'unaffordable card does not count');
});
