// ASHFALL ARCHIVE — all content data: cards, enemies, relics, potions, events.
// Effect fields understood by core.js: dmg, hits, aoe, block, draw, energy, heal,
// scorched (takes +50% dmg), dampened (deals -25%), brittle (block -25%),
// might (permanent +dmg), ward (permanent +block), exhaust, self (lose HP),
// pMight/pBlock/pDraw/pThorns (per-turn powers), gold.
export const CARDS = [
  // ---- starter ----
  { id:'slash', name:'Quill Slash', cost:1, type:'Attack', rarity:'starter', dmg:6, up:{dmg:9}, text:'Deal {dmg} damage.' },
  { id:'guard', name:'Guard Page', cost:1, type:'Skill', rarity:'starter', block:5, up:{block:8}, text:'Gain {block} Block.' },
  { id:'kindle', name:'Kindle', cost:1, type:'Attack', rarity:'starter', dmg:8, scorched:1, up:{dmg:11,scorched:2}, text:'Deal {dmg} damage. Apply {scorched} Scorched.' },
  // ---- common attacks ----
  { id:'jab', name:'Ember Jab', cost:1, type:'Attack', rarity:'common', dmg:4, draw:1, up:{dmg:7}, text:'Deal {dmg} damage. Draw {draw} card.' },
  { id:'cut', name:'Paper Cut', cost:0, type:'Attack', rarity:'common', dmg:3, up:{dmg:5}, text:'Deal {dmg} damage.' },
  { id:'slam', name:'Shelf Slam', cost:2, type:'Attack', rarity:'common', dmg:13, up:{dmg:18}, text:'Deal {dmg} damage.' },
  { id:'double', name:'Twin Bookmarks', cost:1, type:'Attack', rarity:'common', dmg:4, hits:2, up:{dmg:6}, text:'Deal {dmg} damage {hits} times.' },
  { id:'ink', name:'Ink Splash', cost:1, type:'Attack', rarity:'common', dmg:5, dampened:1, up:{dmg:8,dampened:2}, text:'Deal {dmg} damage. Apply {dampened} Dampened.' },
  { id:'shove', name:'Ladder Shove', cost:1, type:'Attack', rarity:'common', dmg:7, block:3, up:{dmg:10,block:5}, text:'Deal {dmg} damage. Gain {block} Block.' },
  { id:'fan', name:'Fan the Flames', cost:1, type:'Attack', rarity:'common', dmg:4, aoe:true, up:{dmg:7}, text:'Deal {dmg} damage to ALL enemies.' },
  { id:'heavy', name:'Atlas Drop', cost:2, type:'Attack', rarity:'common', dmg:10, brittle:1, up:{dmg:14,brittle:2}, text:'Deal {dmg} damage. Apply {brittle} Brittle.' },
  // ---- common skills ----
  { id:'veil', name:'Dust Veil', cost:1, type:'Skill', rarity:'common', block:4, draw:1, up:{block:7}, text:'Gain {block} Block. Draw {draw} card.' },
  { id:'footnote', name:'Footnote', cost:0, type:'Skill', rarity:'common', draw:2, exhaust:true, up:{draw:3}, text:'Draw {draw} cards. Exhaust.' },
  { id:'cloth', name:'Damp Cloth', cost:1, type:'Skill', rarity:'common', block:6, dampened:1, up:{block:9,dampened:2}, text:'Gain {block} Block. Apply {dampened} Dampened.' },
  { id:'firebreak', name:'Firebreak', cost:2, type:'Skill', rarity:'common', block:13, up:{block:18}, text:'Gain {block} Block.' },
  { id:'index', name:'Quick Index', cost:1, type:'Skill', rarity:'common', draw:2, up:{draw:3}, text:'Draw {draw} cards.' },
  { id:'breath', name:'Held Breath', cost:1, type:'Skill', rarity:'common', block:5, energy:1, exhaust:true, up:{block:8}, text:'Gain {block} Block and {energy} Energy. Exhaust.' },
  { id:'soot', name:'Soot Screen', cost:1, type:'Skill', rarity:'common', block:3, scorched:1, aoe:true, up:{block:6,scorched:2}, text:'Gain {block} Block. Apply {scorched} Scorched to ALL enemies.' },
  // ---- uncommon ----
  { id:'crossref', name:'Cross-Reference', cost:1, type:'Attack', rarity:'uncommon', dmg:6, draw:2, up:{dmg:9}, text:'Deal {dmg} damage. Draw {draw} cards.' },
  { id:'barrage', name:'Falling Folios', cost:2, type:'Attack', rarity:'uncommon', dmg:5, hits:3, up:{dmg:7}, text:'Deal {dmg} damage {hits} times.' },
  { id:'pyre', name:'Pyre Mark', cost:1, type:'Skill', rarity:'uncommon', scorched:2, exhaust:true, up:{scorched:3,exhaust:false}, text:'Apply {scorched} Scorched.' },
  { id:'binding', name:'Iron Binding', cost:1, type:'Power', rarity:'uncommon', pBlock:3, up:{pBlock:5}, text:'At the start of your turn, gain {pBlock} Block.' },
  { id:'candle', name:'Candlelit Focus', cost:1, type:'Power', rarity:'uncommon', might:2, up:{might:3}, text:'Gain {might} Might.' },
  { id:'margin', name:'Margin Notes', cost:2, type:'Power', rarity:'uncommon', pDraw:1, up:{cost:1}, text:'Draw {pDraw} extra card each turn.' },
  { id:'wardrobe', name:'Wardrobe Barricade', cost:2, type:'Skill', rarity:'uncommon', block:9, ward:1, up:{block:13,ward:2}, text:'Gain {block} Block and {ward} Ward.' },
  { id:'bloodink', name:'Blood Ink', cost:0, type:'Skill', rarity:'uncommon', self:3, energy:2, exhaust:true, up:{energy:3}, text:'Lose {self} HP. Gain {energy} Energy. Exhaust.' },
  { id:'rescue', name:'Rescue the Atlas', cost:2, type:'Attack', rarity:'uncommon', dmg:11, heal:4, up:{dmg:15,heal:7}, text:'Deal {dmg} damage. Heal {heal} HP.' },
  { id:'glass', name:'Glasshouse Shards', cost:1, type:'Attack', rarity:'uncommon', dmg:3, hits:4, up:{dmg:4}, text:'Deal {dmg} damage {hits} times.' },
  { id:'stoke', name:'Stoke', cost:1, type:'Skill', rarity:'uncommon', energy:1, draw:1, exhaust:true, up:{energy:2}, text:'Gain {energy} Energy. Draw {draw} card. Exhaust.' },
  { id:'thorn', name:'Thorn Bookmark', cost:1, type:'Power', rarity:'uncommon', pThorns:3, up:{pThorns:5}, text:'Attackers take {pThorns} damage.' },
  // ---- rare ----
  { id:'collapse', name:'Collapse the Stacks', cost:3, type:'Attack', rarity:'rare', dmg:16, aoe:true, up:{dmg:22}, text:'Deal {dmg} damage to ALL enemies.' },
  { id:'final', name:'The Final Chapter', cost:2, type:'Attack', rarity:'rare', dmg:20, exhaust:true, up:{dmg:28}, text:'Deal {dmg} damage. Exhaust.' },
  { id:'phoenix', name:'Phoenix Folio', cost:2, type:'Skill', rarity:'rare', heal:12, block:8, exhaust:true, up:{heal:18,block:12}, text:'Heal {heal} HP. Gain {block} Block. Exhaust.' },
  { id:'emberheart', name:'Ember Heart', cost:2, type:'Power', rarity:'rare', pMight:1, up:{cost:1}, text:'Gain {pMight} Might at the start of each turn.' },
  { id:'cathedral', name:'Cathedral of Ash', cost:3, type:'Power', rarity:'rare', pBlock:6, pThorns:2, up:{cost:2}, text:'Each turn gain {pBlock} Block. Attackers take {pThorns}.' },
  { id:'rewrite', name:'Rewrite History', cost:1, type:'Skill', rarity:'rare', draw:3, energy:1, exhaust:true, up:{draw:4}, text:'Draw {draw} cards. Gain {energy} Energy. Exhaust.' },
  { id:'inferno', name:'Inferno Index', cost:2, type:'Attack', rarity:'rare', dmg:9, scorched:2, aoe:true, up:{dmg:13,scorched:3}, text:'Deal {dmg} damage and apply {scorched} Scorched to ALL enemies.' },
  { id:'lastpage', name:'The Last Page', cost:0, type:'Skill', rarity:'rare', block:10, draw:1, exhaust:true, up:{block:15,draw:2}, text:'Gain {block} Block. Draw {draw} card. Exhaust.' },
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));
export function cardDef(inst) { // inst: {id, up}
  const base = CARD_BY_ID[inst.id];
  if (!inst.up) return base;
  return { ...base, ...base.up, name: base.name + '+', up: base.up };
}
export function cardText(def) {
  return def.text.replace(/\{(\w+)\}/g, (_, k) => def[k] ?? '');
}
export const STARTER_DECK = ['slash','slash','slash','slash','slash','guard','guard','guard','guard','kindle'];

// Intent kinds: atk {v,hits}, def {v}, buff {v=might}, debuff {status,v}, atkdef, summon-less.
export const ENEMIES = [
  { id:'moth', name:'Cinder Moth', hp:22, shape:'moth', hue:'#e08a3c', acts:[1,2], pattern:[{k:'atk',v:6},{k:'debuff',status:'brittle',v:1},{k:'atk',v:4,hits:2}] },
  { id:'imp', name:'Soot Imp', hp:26, shape:'imp', hue:'#c75146', acts:[1,2], pattern:[{k:'atk',v:7},{k:'atk',v:5},{k:'buff',v:2}] },
  { id:'hound', name:'Ash Hound', hp:34, shape:'hound', hue:'#8a6d4f', acts:[1,2], pattern:[{k:'atk',v:9},{k:'atk',v:4,hits:2},{k:'atk',v:11}] },
  { id:'scribe', name:'Burnt Scribe', hp:30, shape:'wraith', hue:'#7d8aa5', acts:[1,2,3], pattern:[{k:'debuff',status:'dampened',v:1},{k:'atk',v:8},{k:'def',v:8}] },
  { id:'golem', name:'Book Golem', hp:48, shape:'golem', hue:'#6b7f5e', acts:[1,2,3], pattern:[{k:'def',v:10},{k:'atk',v:12},{k:'atkdef',v:8,d:6}] },
  { id:'knight', name:'Charred Knight', hp:44, shape:'knight', hue:'#9aa3b2', acts:[2,3], pattern:[{k:'atk',v:11},{k:'def',v:12},{k:'atk',v:6,hits:2}] },
  { id:'serpent', name:'Smoke Serpent', hp:40, shape:'serpent', hue:'#5e8a7d', acts:[2,3], pattern:[{k:'atk',v:5,hits:3},{k:'debuff',status:'scorched',v:1},{k:'atk',v:13}] },
  { id:'widow', name:'Catalog Widow', hp:38, shape:'widow', hue:'#a55e8a', acts:[2,3], pattern:[{k:'buff',v:2},{k:'atk',v:10},{k:'atk',v:6,hits:2}] },
  { id:'bell', name:'Tolling Bell', hp:52, shape:'bell', hue:'#c9a44a', acts:[2,3], pattern:[{k:'atk',v:14},{k:'debuff',status:'brittle',v:2},{k:'def',v:14}] },
  { id:'stair', name:'Staircase Horror', hp:58, shape:'golem', hue:'#7a5ea5', acts:[3], pattern:[{k:'atk',v:15},{k:'atk',v:7,hits:2},{k:'buff',v:3}] },
  { id:'librarian', name:'The Pale Librarian', hp:46, shape:'wraith', hue:'#cfd6e4', acts:[3], pattern:[{k:'debuff',status:'dampened',v:2},{k:'atk',v:12},{k:'def',v:10}] },
  { id:'furnace', name:'Furnace Warden', hp:64, shape:'knight', hue:'#d96b2b', acts:[3], pattern:[{k:'atk',v:16},{k:'atkdef',v:10,d:8},{k:'atk',v:8,hits:2}] },
];
export const ELITES = [
  { id:'e1', name:'Archivist of Embers', hp:82, shape:'wraith', hue:'#ff8c42', acts:[1,2,3], pattern:[{k:'buff',v:2},{k:'atk',v:13},{k:'atk',v:7,hits:2},{k:'debuff',status:'scorched',v:1}] },
  { id:'e2', name:'The Indexing Beast', hp:96, shape:'hound', hue:'#b23a48', acts:[1,2,3], pattern:[{k:'atk',v:9,hits:2},{k:'def',v:14},{k:'atk',v:18}] },
  { id:'e3', name:'Mother of Moths', hp:88, shape:'moth', hue:'#e0b34c', acts:[1,2,3], pattern:[{k:'debuff',status:'brittle',v:2},{k:'atk',v:6,hits:3},{k:'buff',v:3},{k:'atk',v:15}] },
];
export const BOSSES = [
  { id:'b1', name:'THE FIRST FIRE', title:'Keeper of the Reading Room', hp:130, shape:'bell', hue:'#ff7a2f', acts:[1], pattern:[{k:'atk',v:14},{k:'buff',v:2},{k:'atk',v:8,hits:2},{k:'debuff',status:'scorched',v:2},{k:'atk',v:20}] },
  { id:'b2', name:'THE FLOODED VAULT', title:'What the Water Kept', hp:175, shape:'serpent', hue:'#3fa7a0', acts:[2], pattern:[{k:'debuff',status:'dampened',v:2},{k:'atk',v:11,hits:2},{k:'def',v:18},{k:'atk',v:24},{k:'buff',v:3}] },
  { id:'b3', name:'THE ASHFALL ARCHIVE', title:'The Library Itself, Burning', hp:230, shape:'golem', hue:'#c97a2e', acts:[3], pattern:[{k:'atk',v:16,hits:2},{k:'debuff',status:'brittle',v:2},{k:'buff',v:3},{k:'atk',v:30},{k:'def',v:20}] },
];
export const RELICS = [
  { id:'lantern', name:'Brass Lantern', icon:'✦', text:'Start each combat with 8 Block.', startBlock:8 },
  { id:'quill', name:'Iron Quill', icon:'✒', text:'Start each combat with 1 Might.', startMight:1 },
  { id:'bookmark', name:'Silk Bookmark', icon:'❖', text:'Draw 1 extra card on turn 1.', firstDraw:1 },
  { id:'coin', name:'Ferry Coin', icon:'◉', text:'Gain 25% more gold.', goldMul:1.25 },
  { id:'kettle', name:'Soot Kettle', icon:'♨', text:'Heal 6 HP after each combat.', healAfter:6 },
  { id:'heart', name:'Paper Heart', icon:'♥', text:'+12 Max HP.', maxHp:12 },
  { id:'bellrelic', name:'Hand Bell', icon:'♩', text:'+1 Energy on turn 1.', firstEnergy:1 },
  { id:'gloves', name:'Archivist Gloves', icon:'✋', text:'Start each combat with 1 Ward.', startWard:1 },
  { id:'thornrelic', name:'Rosewood Ruler', icon:'♠', text:'Attackers take 2 damage.', thorns:2 },
  { id:'flask', name:'Ember Flask', icon:'⚗', text:'Potions heal/damage 50% more.', potionMul:1.5 },
  { id:'key', name:'Skeleton Key', icon:'⚷', text:'Shop prices 20% lower.', shopMul:0.8 },
  { id:'eye', name:'Reading Eye', icon:'◐', text:'Card rewards offer 4 choices.', rewardChoices:4 },
];
export const POTIONS = [
  { id:'pheal', name:'Restoration Draught', icon:'✚', text:'Heal 20 HP.', heal:20 },
  { id:'pblock', name:'Stonebroth', icon:'⬢', text:'Gain 14 Block.', block:14 },
  { id:'penergy', name:'Wakefulness Tonic', icon:'⚡', text:'Gain 2 Energy.', energy:2 },
  { id:'pfire', name:'Bottled Wildfire', icon:'♨', text:'Deal 16 damage to ALL enemies.', dmg:16 },
  { id:'pmight', name:'Oathwater', icon:'⚔', text:'Gain 2 Might.', might:2 },
  { id:'pdraw', name:'Clarity Salts', icon:'✧', text:'Draw 3 cards.', draw:3 },
];
export const EVENTS = [
  { id:'ev1', title:'A Page That Reads You', body:'A loose page flutters down, warm as skin. Your name is written on it, in your own hand, dated tomorrow.', choices:[
    { label:'Read it to the end', hint:'Gain a rare card, lose 6 HP', act:'rare_hurt' },
    { label:'Fold it into a bookmark', hint:'Heal 10 HP', act:'heal10' },
    { label:'Let it burn', hint:'Gain 45 gold', act:'gold45' } ] },
  { id:'ev2', title:'The Drowned Stairwell', body:'Black water fills the stairwell. Something down there is shelving books by touch, patiently, forever.', choices:[
    { label:'Wade down and help', hint:'Upgrade a random card', act:'upgrade_random' },
    { label:'Fish with a ribbon', hint:'Gain a random potion', act:'potion' },
    { label:'Take the dry ledge', hint:'Nothing happens', act:'nothing' } ] },
  { id:'ev3', title:'A Shrine of Margins', body:'Generations of readers left notes in this margin. The oldest handwriting begs: "do not let them shelve me under Fiction."', choices:[
    { label:'Leave an offering (30 gold)', hint:'Gain a relic', act:'relic30' },
    { label:'Add your own note', hint:'Gain 2 Might next combat… permanently: +4 Max HP', act:'maxhp4' },
    { label:'Walk on', hint:'Nothing happens', act:'nothing' } ] },
  { id:'ev4', title:'The Cartographer of Ash', body:'An old woman maps the fire\'s progress in charcoal. "I can mark a safe shelf," she says, "for a price, or a kindness."', choices:[
    { label:'Pay 40 gold', hint:'Heal 25 HP', act:'heal25_40' },
    { label:'Carry her maps a while', hint:'Lose 5 HP, gain 70 gold', act:'gold70_hurt' },
    { label:'Decline politely', hint:'Nothing happens', act:'nothing' } ] },
  { id:'ev5', title:'A Locked Reading Cage', body:'Inside: one perfect book, chained. The lock is shaped like a question you almost remember the answer to.', choices:[
    { label:'Force the chain', hint:'Lose 8 HP, gain a rare card', act:'rare_hurt8' },
    { label:'Answer softly', hint:'Remove a card from your deck', act:'remove' },
    { label:'Leave it chained', hint:'Gain 20 gold', act:'gold20' } ] },
  { id:'ev6', title:'Ember Moths, Resting', body:'A hundred moths sleep on the warm spines, wings like lit windows. One is the size of a cat, and snoring.', choices:[
    { label:'Gather shed wing-dust', hint:'Gain 55 gold', act:'gold55' },
    { label:'Rest among them', hint:'Heal 14 HP', act:'heal14' },
    { label:'Wake the big one', hint:'Fight an elite for a relic', act:'elite_fight' } ] },
];
export const ACT_NAMES = ['I · The Reading Room', 'II · The Flooded Vaults', 'III · The Burning Stacks'];
export const COUNTS = {
  cards: CARDS.length,
  enemies: ENEMIES.length + ELITES.length + BOSSES.length,
  regulars: ENEMIES.length, elites: ELITES.length, bosses: BOSSES.length,
  relics: RELICS.length, potions: POTIONS.length, events: EVENTS.length,
  acts: 3, floorsPerAct: 15, rooms: 3 * 15,
};
