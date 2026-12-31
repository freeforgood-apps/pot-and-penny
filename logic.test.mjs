import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const code = src.slice(src.indexOf('// ---- data ----'), src.indexOf('// ---- end logic ----'));
const L = new Function(code + ';return {ITEMS,AISLES,RECIPES,FILTERS,PROTEIN,contains,protein,matches,amount,buildList,isDone,storeUrl,cleanName,readState,fresh};')();

test('every recipe is complete', () => {
  assert.equal(new Set(L.RECIPES.map(r => r.id)).size, L.RECIPES.length);
  for (const r of L.RECIPES) {
    assert.ok(r.steps.length >= 4 && r.art.length === 5 && r.serves > 0 && r.mins > 0, r.id);
    for (const [k, q] of Object.entries(r.need)) { assert.ok(L.ITEMS[k], r.id + ' ' + k); assert.ok(Number.isInteger(q) && q > 0); }
  }
  for (const k in L.ITEMS) { assert.ok(L.AISLES[L.ITEMS[k][1]], k); assert.ok(L.RECIPES.some(r => r.need[k]), 'unused ' + k); }
  for (const k in L.PROTEIN) assert.ok(L.ITEMS[k], k);
});
test('amounts read right', () => {
  const t = [[4,'','1'],[1,'cup','¼ cup'],[6,'cup','1 ½ cups'],[4,'bunch','1 bunch'],[8,'bunch','2 bunches'],[3,'lb','¾ lb'],[8,'15 oz can','2 cans (15 oz each)'],[4,'5 oz bag','1 bag (5 oz)'],[12,'clove','3 cloves']];
  for (const [q, u, want] of t) assert.equal(L.amount(q, u), want);
});
test('list adds up, checked a second way for every pair and size', () => {
  for (const a of L.RECIPES) for (const b of L.RECIPES) for (const n of [1, 3, 5]) {
    const picks = {[a.id]: n}; picks[b.id] = a === b ? n : 2;
    const got = Object.fromEntries(L.buildList(picks, []).map(r => [r.key, r.q]));
    for (const k in L.ITEMS) {
      let want = 0; for (const id in picks) { const r = L.RECIPES.find(x => x.id === id); for (let i = 0; i < picks[id]; i++) want += r.need[k] || 0; }
      assert.equal(got[k] || 0, want);
    }
  }
});
test('a checked item comes back when more is needed', () => {
  const one = L.buildList({'turkey-chili': 1}, []).find(r => r.key === 'onion'), two = L.buildList({'turkey-chili': 2}, []).find(r => r.key === 'onion');
  assert.ok(L.isDone(one, {onion: one.q})); assert.ok(!L.isDone(two, {onion: one.q})); assert.ok(L.isDone(one, {onion: two.q}));
});
test('diet tags against a hand-made list', () => {
  const ids = f => L.RECIPES.filter(r => L.matches(r, [f])).map(r => r.id).sort();
  assert.deepEqual(ids('veg'), ['bean-tacos','chickpea-curry','egg-burritos','lentil-soup','overnight-oats','peanut-noodles']);
  assert.deepEqual(ids('dairy'), ['beef-cabbage','chicken-broccoli','chicken-fried-rice','chickpea-curry','lentil-soup','peanut-noodles','sausage-tray','turkey-chili']);
  assert.deepEqual(ids('gluten'), ['bean-tacos','chicken-broccoli','chickpea-curry','lentil-soup','sausage-tray','turkey-chili']);
  assert.deepEqual(L.RECIPES.filter(r => !L.matches(r, ['nuts'])).map(r => r.id).sort(), ['overnight-oats','peanut-noodles']);
  console.log(L.RECIPES.map(r => r.id + ' ' + L.protein(r).toFixed(1) + 'g').join('\n'));
});
test('every ingredient is used in its steps, roughly', () => {
  const words = {thighs:'chicken',peascarrots:'vegetable',peas:'peas',blackbeans:'beans',kidney:'beans',cheddar:'cheese',corntort:'tortilla',flourtort:'tortilla',pasta:'spaghetti',coconut:'coconut',greenonion:'green onion',potato:'potato',eggs:'egg',pepper:'pepper',garlicp:'garlic powder',chili:'chili powder',curry:'curry powder',sugar:'brown sugar',pb:'peanut butter',soy:'soy sauce',tomatoes:'tomato',berries:'berries',carrot:'carrot',cabbage:'cabbage'};
  for (const r of L.RECIPES) { const s = r.steps.join(' ').toLowerCase(); for (const k in r.need) assert.ok(s.includes(words[k] || k), r.id + ' never uses ' + k); }
});
test('store links hold odd names safely', () => {
  for (const s of ['Walmart', 'Target']) for (const n of ['mac & cheese', 'a#b?c=d', '100% juice', 'jalapeño']) {
    const u = new URL(L.storeUrl(s, n)); assert.equal(u.searchParams.get(s === 'Walmart' ? 'q' : 'searchTerm'), n); assert.match(u.host, /^www\.(walmart|target)\.com$/);
  }
});
test('bad saved data turns into something safe', () => {
  for (const bad of [null, 5, 'x', [], {v:9}, {v:1, picks:5, custom:'x', checked:null, filters:{}}]) assert.deepEqual(L.readState(bad), L.fresh());
  const s = L.readState(JSON.parse('{"v":1,"__proto__":{"x":1},"picks":{"turkey-chili":2,"constructor":3,"bean-tacos":99},"custom":[{"id":"c-1","name":"  <b>hi</b> "},{"id":"onion","name":"z"},null],"checked":{"onion":4,"c-1":1,"zzz":2},"filters":["veg","nope"],"extra":1}'));
  assert.deepEqual(s, {v:1, picks:{'turkey-chili':2}, checked:{onion:4,'c-1':1}, custom:[{id:'c-1',name:'<b>hi</b>'}], filters:['veg'], draft:''});
});
