import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const code = src.slice(src.indexOf('// ---- data ----'), src.indexOf('// ---- end logic ----'));
const L = new Function(code + ';return {parseLine,needs,readPrice,packOf,packsNeeded,costOf,totals,compareText,ageText,localDay,isDay,formToRecipe,recipeToForm,KNOWN,PACKS,MIGRATE,OWN_TAGS,ITEMS,AISLES,RECIPES,FILTERS,PROTEIN,contains,protein,matches,amount,buildList,isDone,storeUrl,cleanName,readState,fresh};')();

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
  const t = [[48,'','1'],[12,'cup','¼ cup'],[72,'cup','1 ½ cups'],[48,'bunch','1 bunch'],[96,'bunch','2 bunches'],[36,'lb','¾ lb'],[96,'15 oz can','2 cans (15 oz each)'],[48,'5 oz bag','1 bag (5 oz)'],[144,'clove','3 cloves'],[16,'cup','⅓ cup'],[80,'cup','1 ⅔ cups'],[47,'tsp','1 tsp'],[96,'box','2 boxes'],[1,'cup','⅛ cup']];
  for (const [q, u, want] of t) assert.equal(L.amount(q, u), want);
});
test('list adds up, checked a second way for every pair and size', () => {
  for (const a of L.RECIPES) for (const b of L.RECIPES) for (const n of [1, 3, 5]) {
    const picks = {[a.id]: n}; picks[b.id] = a === b ? n : 2;
    const got = Object.fromEntries(L.buildList(picks, []).map(r => [r.key, r.q]));
    for (const k in L.ITEMS) {
      let want = 0; for (const id in picks) { const r = L.RECIPES.find(x => x.id === id); for (let i = 0; i < picks[id]; i++) want += (r.need[k] || 0) * 12; }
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
  assert.deepEqual(s, {...L.fresh(), picks:{'turkey-chili':2}, checked:{onion:48,'c-1':48}, custom:[{id:'c-1',name:'<b>hi</b>'}], filters:['veg']});
});

test('reads typed ingredients', () => {
  const t = {'2 cups rice':[96,'cup','Rice'],'1 1/2 cups shredded cheddar':[72,'cup','Shredded cheddar'],'1½ lb potatoes':[72,'lb','Potatoes'],'½ cup salsa':[24,'cup','Salsa'],'1/3 cup sugar':[16,'cup','Sugar'],
    '1 (15 oz) can black beans':[48,'can','Black beans'],'2 15-oz cans black beans':[96,'can','Black beans'],'15 oz can corn':[48,'can','Corn'],'3 garlic cloves, minced':[144,'clove','Garlic'],'2 cloves of garlic':[96,'clove','Garlic'],
    '2-3 carrots':[144,'','Carrots'],'2 T butter':[96,'tbsp','Butter'],'1 t salt':[48,'tsp','Salt'],'0.5 lb. ground beef':[24,'lb','Ground beef'],'salt to taste':[0,'','Salt to taste'],'- 4 eggs':[192,'','Eggs'],'1 can':[48,'','Can'],'2 (6 oz) salmon fillets':[96,'','Salmon fillets'],'¾ cup milk':[36,'cup','Milk']};
  for (const [line, [q, unit, name]] of Object.entries(t)) assert.deepEqual(L.parseLine(line), {q, unit, name}, line);
  for (const odd of ['🍕', '1/0 cup x', '|||', '99999 eggs', '1', '((', '<b>', '2 cups', '½']) { const p = L.parseLine(odd); assert.ok(p.name && Number.isInteger(p.q) && p.q >= 0 && p.q <= 9999 * 48, odd); }
});
test('typed ingredients join the right list item', () => {
  const k = line => { const n = L.needs({own:true, items:[line]})[0]; return [n.key, n.q]; };
  const t = {'2 cans black beans':['blackbeans',96],'1 large yellow onion, diced':['onion',48],'3 cloves garlic':['garlic',144],'1 tbsp chili powder':['chili',48],'3 tsp chili powder':['chili',48],'4 tbsp salsa':['salsa',12],'8 oz ground beef':['beef',24],
    '2 tomatoes':['x:tomato|',96],'tomatoes':['x:tomato|',0],'2 cups cherry tomatoes':['x:cherry tomato|cup',96],'1 lb chicken thighs':['thighs',48],'1 cup shredded cheddar cheese':['cheddar',48],'1 lb black beans':['x:black bean|lb',48],'salt':['salt',0],'6 corn tortillas':['corntort',288],'dry black beans':['x:dry black bean|',0]};
  for (const line in t) assert.deepEqual(k(line), t[line], line);
  for (const id in L.ITEMS) assert.equal(L.KNOWN.get(L.ITEMS[id][0].toLowerCase().split(' ').map(w => w.length < 4 || /(ss|us)$/.test(w) ? w : w.replace(/ies$/, 'y').replace(/oes$/, 'o').replace(/s$/, '')).join(' ')), id);
});
const own = (id, items, more = {}) => ({id, own:true, name:id, serves:4, mins:20, items, steps:[], tags:[], ...more});
test('own recipes add into the same list', () => {
  const mine = [own('r-1', ['1 onion', '1 can black beans', '2 cups spinach', 'pinch', '1/3 cup milk']), own('r-2', ['1/3 cup milk', '2 cups Spinach'])];
  const rows = L.buildList({'bean-tacos':1, 'r-1':2, 'r-2':1}, [], mine), q = k => rows.find(r => r.key === k)?.q;
  assert.equal(q('onion'), 144); assert.equal(q('blackbeans'), 192); assert.equal(q('milk'), 48); assert.equal(q('x:spinach|cup'), 288);
  assert.equal(rows.find(r => r.name === 'Pinch').text, 'as needed');
  assert.equal(L.matches(own('r-3', ['x'], {tags:['veg']}), ['veg', 'fast']), true); assert.equal(L.matches(own('r-3', ['x']), ['veg']), false); assert.equal(L.matches(own('r-3', ['x'], {mins:0}), ['fast']), false);
});
test('prices read as whole cents', () => {
  for (const [t, c] of [['2.49',249],['$2.49',249],['2',200],['.99',99],['2.5',250],['0,79',79],['999.99',99999],['3.',300],['0',null],['',null],['abc',null],['1.234',null],['-2',null],['1000',null],['.',null],['$',null]]) assert.equal(L.readPrice(t), c, t);
  for (let c = 1; c < 100000; c += 7) assert.equal(L.readPrice(Math.floor(c / 100) + '.' + String(c % 100).padStart(2, '0')), c);
});
test('packs and costs', () => {
  const d = '2026-12-30', row = (pk, unit, q) => ({key:pk, pk, unit, q, aisle:0}), p = (w, t, size) => ({...(w ? {w:{c:w, d}} : {}), ...(t ? {t:{c:t, d}} : {}), ...(size ? {size} : {})});
  assert.equal(L.costOf(row('blackbeans', '15 oz can', 96), p(99), 'w'), 198);
  assert.equal(L.costOf(row('eggs', '', 12 * 48), p(300), 'w'), 300);
  assert.equal(L.costOf(row('eggs', '', 13 * 48), p(300), 'w'), 600);
  assert.equal(L.costOf(row('thighs', 'lb', 72), p(299), 'w'), 449);
  assert.equal(L.costOf(row('rice', 'cup', 9 * 48), p(200), 'w'), 400);
  assert.equal(L.costOf(row('rice', 'cup', 9 * 48), p(200, 0, 9 * 48), 'w'), 200);
  assert.equal(L.costOf(row('x:flour|cup', 'cup', 9 * 48), p(350), 'w'), 350);
  assert.equal(L.costOf(row('cabbage', 'head', 12), p(250), 'w'), 250);
  assert.equal(L.costOf(row('onion', '', 96), p(0, 80), 'w'), null);
  for (const k in L.PACKS) { assert.ok(L.ITEMS[k] && L.ITEMS[k][1] !== 7 && L.PACKS[k][1] > 0, k); }
});
test('totals match a sum done a second way, for every recipe', () => {
  let seed = 1; const rnd = n => (seed = (seed * 48271) % 2147483647) % n;
  for (const r of L.RECIPES) for (const n of [1, 4]) {
    const rows = L.buildList({[r.id]: n}, [{id:'c-1', name:'Paper towels'}]), prices = {};
    for (const x of rows) if (rnd(3)) prices[x.pk] = {...(rnd(4) ? {w:{c:1 + rnd(900), d:'2026-12-30'}} : {}), ...(rnd(4) ? {t:{c:1 + rnd(900), d:'2026-12-30'}} : {})};
    const t = L.totals(rows, prices); let w = 0, priced = 0, count = 0;
    for (const x of rows.filter(x => x.aisle !== 7)) { count++; const c = prices[x.pk]?.w?.c; if (!c) continue; priced++;
      if (x.pk === 'thighs') { w += Math.round(c * x.q / 48); continue; }
      const covers = (L.PACKS[x.pk]?.[1] ?? 1); let have = 0; while (have * 48 < x.q - 1e-6) { have += covers; w += c; } }
    assert.deepEqual([t.w.cents, t.w.priced, t.count], [w, priced, count], r.id + n);
  }
  assert.match(L.compareText({both:{n:2, w:500, t:650}}), /2 items.*Walmart is \$1\.50 cheaper/); assert.match(L.compareText({both:{n:1, w:5, t:5}}), /1 item priced.*same/); assert.equal(L.compareText({both:{n:0}}), '');
});
test('dates', () => {
  assert.equal(L.ageText('2026-12-30', '2026-12-30'), 'saved today'); assert.equal(L.ageText('2026-12-31', '2027-01-01'), 'saved Dec 31'); assert.equal(L.ageText('2026-12-01', '2027-01-01'), 'Dec 1, may be old'); assert.equal(L.ageText('2028-02-29', '2028-03-01'), 'saved Feb 29');
  assert.ok(L.isDay('2028-02-29')); for (const b of ['2027-02-29', '2026-13-01', 'x', 5, '2026-1-1']) assert.ok(!L.isDay(b));
  assert.equal(L.localDay(new Date(2026, 11, 31, 23, 59)), '2026-12-31');
});
test('the form catches mistakes and survives an edit', () => {
  const f = {name:' Taco ', serves:'2', mins:'', items:'1 onion\n\n2 eggs', steps:'Cook', tags:['veg', 'bad']};
  const got = L.formToRecipe(f, 'r-9').recipe; assert.deepEqual(got, {id:'r-9', own:true, name:'Taco', serves:2, mins:0, items:['1 onion', '2 eggs'], steps:['Cook'], tags:['veg']});
  assert.deepEqual(L.formToRecipe(L.recipeToForm(got), 'r-9').recipe, got);
  for (const [bad, field] of [[{name:' '}, 'name'], [{serves:'0'}, 'serves'], [{serves:'x'}, 'serves'], [{mins:'1.5'}, 'mins'], [{items:'\n '}, 'items']]) assert.equal(L.formToRecipe({...f, ...bad}, 'r-9').field, field);
});
test('saved state round-trips, and bad parts drop out', () => {
  const s = {...L.fresh(), own:[own('r-1', ['1 onion'])], picks:{'r-1':2}, checked:{'x:a|cup':5}, prices:{onion:{w:{c:99, d:'2026-12-30'}}, 'x:a|cup':{t:{c:5, d:'2026-12-30'}, size:96, name:'A'}}, forms:{new:{name:'n', serves:'4', mins:'', items:'', steps:'', tags:[]}}};
  assert.deepEqual(L.readState(JSON.parse(JSON.stringify(s))), s);
  const bad = L.readState(JSON.parse('{"v":2,"own":[{"id":"bad","name":"x","items":["a"]},{"id":"r-1","name":"ok","items":[5,"egg"],"serves":-1},{"id":"r-1","name":"twin","items":["a"]}],"prices":{"__proto__":{"w":{"c":1,"d":"2026-12-30"}},"onion":{"w":{"c":-5,"d":"2026-12-30"}},"garlic":{"w":{"c":5,"d":"nope"}},"x:a|b|c":{"size":48}},"forms":{"r-x":{"name":"z"}}}'));
  assert.deepEqual(bad.prices, {}); assert.deepEqual(bad.forms, {}); assert.equal(bad.own.length, 1); assert.deepEqual(bad.own[0].items, ['egg']); assert.equal(bad.own[0].serves, 4);
});
