import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const code = src.slice(src.indexOf('// ---- data ----'), src.indexOf('// ---- end logic ----'));
const L = new Function(code + ';return {parseLine,needs,readPrice,packOf,packsNeeded,costOf,totals,compareText,ageText,localDay,isDay,formToRecipe,recipeToForm,KNOWN,PACKS,MIGRATE,OWN_TAGS,ITEMS,AISLES,RECIPES,TYPES,ADDED,finds,typeOf,looseKey,FILTERS,PROTEIN,contains,protein,matches,amount,buildList,isDone,storeUrl,cleanName,readState,fresh,openSaved,makeBackup,toCode,backupText,readBackup,readMeta,readCopies,addCopy,addChange,reminder,snooze,backedUpText,nudgeWords,dayPlus,dayNumber,hasStuff,sumUp,parseBackup,ONE,isApplePhone,installKind,installCard};')();

test('every recipe is complete', () => {
  assert.equal(new Set(L.RECIPES.map(r => r.id)).size, L.RECIPES.length);
  for (const r of L.RECIPES) {
    assert.ok(r.steps.length >= 4 && r.art.length === 5 && r.serves === 4 && r.mins > 0, r.id);
    for (const [k, q] of Object.entries(r.need)) { assert.ok(L.ITEMS[k], r.id + ' ' + k); assert.ok(Number.isInteger(q) && q > 0); }
  }
  for (const k in L.ITEMS) { assert.ok(L.AISLES[L.ITEMS[k][1]], k); assert.ok(L.RECIPES.some(r => r.need[k]), 'unused ' + k); }
  for (const k in L.PROTEIN) assert.ok(L.ITEMS[k], k);
});
test('every recipe has a type, and every type has at least 7', () => {
  const kinds = Object.keys(L.TYPES).filter(t => t !== 'own'), n = Object.fromEntries(kinds.map(t => [t, L.RECIPES.filter(r => r.type === t).length]));
  assert.deepEqual(n, {breakfast:7, soup:7, pasta:7, rice:7, wraps:7, oven:7, island:8}); assert.equal(L.RECIPES.length, 50);
  // The 12 recipes from 1.0 keep their ids, or saved lists would lose them.
  for (const id of ['bean-tacos','chicken-fried-rice','turkey-chili','lentil-soup','sausage-tray','tuna-pasta','egg-burritos','chickpea-curry','peanut-noodles','chicken-broccoli','beef-cabbage','overnight-oats']) assert.ok(L.RECIPES.some(r => r.id === id), id);
});
test('meat, chicken, fish and shellfish steps say how hot or how it should look', () => {
  const heat = {thighs:/165°F/, turkey:/165°F/, beef:/160°F/, pork:/145°F[^]*rest 3 minutes/, porkshoulder:/falls apart/, fish:/145°F/, shrimp:/no longer see-through/};
  for (const r of L.RECIPES) for (const k in heat) if (r.need[k]) assert.match(r.steps.join(' '), heat[k], r.id);
});
test('searching finds recipes by name, type and ingredient', () => {
  const ids = (text, list = L.RECIPES) => list.filter(r => L.finds(r, text)).map(r => r.id).sort();
  assert.equal(ids('').length, 50); assert.equal(ids('  !! ').length, 50);
  assert.deepEqual(ids('chick sou'), ['chicken-noodle-soup']); assert.deepEqual(ids('MUSUBI'), ['teriyaki-musubi']);
  for (const [a, b] of [['berries', 'berry'], ['tacos', 'taco'], ['potatoes', 'potato'], ['eggs', 'egg']]) assert.deepEqual(ids(a), ids(b), a);
  assert.deepEqual(ids('berries'), ['french-toast', 'overnight-oats']); assert.deepEqual(ids('tofu'), ['tofu-stir-fry']); assert.deepEqual(ids('breakfast').length, 7);
  assert.deepEqual(ids('zzz'), []); assert.deepEqual(ids('__proto__ constructor'), []); assert.deepEqual(ids('.*('), ids(''));
  const mine = [own('r-1', ['2 jalapeños', '1 onion'])]; assert.deepEqual(ids('jalapeno', mine), ['r-1']); assert.deepEqual(ids('JALAPEÑO', mine), ['r-1']); assert.deepEqual(ids('your', mine), ['r-1']); assert.deepEqual(ids('beef', mine), []);
});
test('prices and checkmarks on typed lines follow items added in 1.1.0', () => {
  const p = c => ({w:{c, d:'2026-12-30'}}), named = (c, name, size) => ({...p(c), ...(size ? {size} : {}), name});
  const old = {...L.fresh(), own:[own('r-1', ['2 tbsp butter', '3 cups flour', '1 lb black beans', '2 onions'])],
    checked:{'x:butter|tbsp':96, 'x:flour|cup':144}, prices:{'x:butter|tbsp':named(450, 'Butter'), 'x:flour|cup':named(300, 'Flour', 480), 'x:black bean|lb':named(199, 'Black beans'), 'x:onion|':named(80, 'Onion')}};
  const s = L.readState(old);
  assert.deepEqual(s.prices, {'x:black bean|lb':named(199, 'Black beans'), 'x:onion|':named(80, 'Onion'), butter:p(450), flour:{...p(300), size:480}});
  assert.deepEqual(s.checked, {butter:96, flour:144}); assert.deepEqual(L.readState(s), s);
  const kept = L.readState({...old, prices:{...old.prices, butter:p(1)}}); assert.deepEqual(kept.prices.butter, p(1));
  // An extra typed straight onto the list keeps its own line and price.
  const extra = L.readState({...L.fresh(), own:[own('r-1', ['butter'])], custom:[{id:'c-1', name:'Butter'}], prices:{'x:butter|':named(450, 'Butter')}}); assert.deepEqual(Object.keys(extra.prices), ['x:butter|']);
  for (const k of L.ADDED) assert.ok(L.ITEMS[k], k);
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
  assert.deepEqual(ids('veg'), ['apple-oatmeal','banana-pancakes','bean-tacos','black-bean-soup','broccoli-bean-pasta','broccoli-egg-cups','chickpea-curry','chickpea-pitas','corn-quesadillas','egg-burritos','egg-cabbage-noodles','enchilada-bake','french-toast','lentil-soup','lentils-rice','overnight-oats','pea-mac-cheese','peanut-noodles','pita-pizzas','potato-corn-chowder','spinach-scramble','sweet-potato-hash','tofu-stir-fry']);
  assert.deepEqual(ids('dairy'), ['beef-cabbage','beef-potato-soup','chicken-broccoli','chicken-fried-rice','chicken-long-rice','chicken-noodle-soup','chickpea-curry','egg-cabbage-noodles','huli-chicken','kalua-pork','lentil-soup','mini-meatloaves','oven-katsu','peanut-noodles','pork-apples','sausage-beans-rice','sausage-tray','shoyu-chicken','sweet-potato-hash','teriyaki-musubi','tofu-stir-fry','turkey-chili','white-bean-sausage-soup']);
  assert.deepEqual(ids('gluten'), ['bean-tacos','beef-potato-soup','black-bean-soup','broccoli-egg-cups','burrito-bowls','chicken-broccoli','chickpea-curry','enchilada-bake','fish-tacos','kalua-pork','lemon-fish-tray','lentil-soup','lentils-rice','pork-apples','sausage-beans-rice','sausage-tray','sweet-potato-hash','turkey-chili','turkey-tacos','white-bean-sausage-soup']);
  assert.deepEqual(L.RECIPES.filter(r => !L.matches(r, ['nuts'])).map(r => r.id).sort(), ['overnight-oats','peanut-noodles']);
  console.log(L.RECIPES.map(r => r.id + ' ' + L.protein(r).toFixed(1) + 'g').join('\n'));
});
test('every ingredient is used in its steps, roughly', () => {
  const words = {thighs:'chicken',peascarrots:'vegetable',peas:'peas',blackbeans:'beans',kidney:'beans',cheddar:'cheese',corntort:'tortilla',flourtort:'tortilla',pasta:'spaghetti',coconut:'coconut',greenonion:'green onion',potato:'potato',eggs:'egg',pepper:'pepper',garlicp:'garlic powder',chili:'chili powder',curry:'curry powder',sugar:'brown sugar',pb:'peanut butter',soy:'soy sauce',tomatoes:'tomato',berries:'berries',carrot:'carrot',cabbage:'cabbage',
    sweetpotato:'sweet potato',apple:'apple',porkshoulder:'pork',lunchmeat:'luncheon meat',greenbeans:'green bean',stirfry:'frozen vegetable',whitebeans:'beans',sauce:'pasta sauce',mozzarella:'cheese',bakingpowder:'baking powder',liquidsmoke:'liquid smoke',stickyrice:'rice',beanthread:'bean thread noodle',nori:'seaweed'};
  for (const r of L.RECIPES) { const s = r.steps.join(' ').toLowerCase(); for (const k in r.need) assert.ok(s.includes(words[k] || k), r.id + ' never uses ' + k); }
});
test('store links hold odd names safely', () => {
  for (const s of ['Walmart', 'Target', 'Web']) for (const n of ['mac & cheese', 'a#b?c=d', '100% juice', 'jalapeño']) {
    const u = new URL(L.storeUrl(s, n)); assert.equal(u.searchParams.get(s === 'Target' ? 'searchTerm' : 'q'), (s === 'Web' ? 'buy ' : '') + n); assert.equal(u.host, {Walmart:'www.walmart.com', Target:'www.target.com', Web:'www.google.com'}[s]);
  }
});
test('no store names in hidden page tags, which both stores’ terms rule out', () => {
  for (const tag of src.match(/<(meta|title|link)\b[^>]*>/g)) assert.doesNotMatch(tag, /walmart|target(?!=)|google/i);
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
  for (const id in L.ITEMS) assert.equal(L.KNOWN.get(L.ITEMS[id][0].toLowerCase().replace(/-/g, ' ').split(' ').map(w => w.length < 4 || /(ss|us)$/.test(w) ? w : w.replace(/ies$/, 'y').replace(/oes$/, 'o').replace(/s$/, '')).join(' ')), id);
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
      if (['thighs', 'pork', 'porkshoulder', 'sweetpotato'].includes(x.pk)) { w += Math.round(c * x.q / 48); continue; }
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
const full = () => ({...L.fresh(), own:[own('r-1', ['1 onion', '2 cups jalapeño 🌶️'])], picks:{'r-1':2}, checked:{onion:96}, custom:[{id:'c-1', name:'Café “filters”'}], prices:{onion:{w:{c:99, d:'2026-12-30'}}}, filters:['veg'], draft:'pap', forms:{new:{name:'n', serves:'4', mins:'', items:'a\nb', steps:'', tags:[]}}});
const AT = '2026-12-30T08:09:10.123Z';
test('a backup brings everything back, as a file and as a code', () => {
  const s = full(), json = L.makeBackup(s, AT), code = L.toCode(json);
  assert.match(code, /^POTPENNY1:[A-Za-z0-9+/]+=*$/);
  assert.equal(Buffer.from(code.slice(10), 'base64').toString('utf8'), json);
  const wrapped = 'My backup\n' + code.replace(/(.{40})/g, '$1\n') + '\n';
  for (const given of [json, '\ufeff' + json, code, wrapped]) assert.deepEqual(L.readBackup(given), {state:s, at:AT, lost:0});
  const big = {...s, own:Array.from({length:100}, (_, i) => own('r-' + i, Array(40).fill('1 cup ' + 'é'.repeat(100))))};
  assert.deepEqual(L.readBackup(L.toCode(L.makeBackup(big, AT))).state.own, big.own);
});
test('a version 1 backup still works', () => {
  const got = L.readBackup(JSON.stringify({app:'pot-and-penny', v:1, picks:{}, checked:{onion:4}, custom:[], filters:[], draft:''}));
  assert.equal(got.state.checked.onion, 48); assert.equal(got.state.v, 2); assert.equal(got.at, '');
});
test('bad backups say so and give nothing back', () => {
  const s = full(), code = L.toCode(L.makeBackup(s, AT)), j = o => JSON.stringify({app:'pot-and-penny', ...s, ...o});
  for (const [given, want] of [['', /Paste/], ['  ', /Paste/], [code.slice(0, -9), /Check you copied/], [code.slice(0, 60), /Check you copied/], ['POTPENNY1:', /Check you copied/], ['hello', /doesn't look/], ['{"a":', /doesn't look/], ['[]', /different app/], ['null', /different app/],
    [j({app:'other'}), /different app/], [j({v:3}), /newer version/], [j({v:'2'}), /damaged/], [j({v:0}), /damaged/], [j({picks:[]}), /damaged/], [j({own:{}}), /damaged/], [j({prices:null}), /damaged/], ['x'.repeat(5_000_001), /too big/], ['POTPENNY1:' + 'A'.repeat(10_000_001), /too big/]])
    assert.throws(() => L.readBackup(given), e => want.test(e.message), given.slice(0, 40));
  const sly = L.readBackup(j({}).replace('"picks":{', '"extra":1,"__proto__":{"polluted":1},"picks":{"__proto__":5,'));
  assert.deepEqual(sly.state, s); assert.equal({}.polluted, undefined);
  assert.equal(L.readBackup(j({own:[...s.own, {id:'bad'}], custom:[{}, ...s.custom]})).lost, 2);
});
test('saved data that can’t be used is never treated as empty', () => {
  for (const t of ['{', 'null', '[]', '5', '{}', '{"v":"2"}', '{"v":2}', '{"v":2,"picks":{},"own":{}}', '{"v":2,"picks":{},"prices":[]}']) assert.deepEqual(L.openSaved(t), {problem:'damaged'}, t);
  assert.deepEqual(L.openSaved('{"v":3,"picks":{}}'), {problem:'newer'});
  assert.deepEqual(L.openSaved(JSON.stringify(full())), {state:full()});
  assert.ok(L.openSaved('{"v":1,"picks":{},"checked":{}}').state);
});
test('three daily copies, one a day', () => {
  let list = [];
  for (const d of ['2026-12-30', '2026-12-31', '2026-12-31', '2027-01-01', '2027-01-04']) list = L.addCopy(list, d, {v:2, picks:{}, d});
  assert.deepEqual(list.map(c => c.d), ['2027-01-04', '2027-01-01', '2026-12-31']);
  // A clock that was wrong once can't block new copies.
  assert.deepEqual(L.addCopy([{d:'2030-01-01', data:{}}, {d:'2030-01-02', data:{}}, {d:'2030-01-03', data:{}}], '2027-01-05', {}).map(c => c.d), ['2027-01-05', '2030-01-01', '2030-01-02']);
  assert.deepEqual(L.readCopies(JSON.stringify(list)), list);
  for (const t of [null, '', '{', '{}', '[1,{"d":"nope","data":{}},{"d":"2027-01-01"}]']) assert.deepEqual(L.readCopies(t), []);
});
test('reminder timing', () => {
  const today = '2027-03-01', ago = n => L.dayPlus(today, -n), noon = d => new Date(+d.slice(0, 4), d.slice(5, 7) - 1, +d.slice(8), 12).toISOString();
  const never = (n, days) => L.reminder({at:'', n, first:ago(days), later:''}, today), had = (n, days, later = '') => L.reminder({at:noon(ago(days)), n, first:'', later}, today);
  for (const [n, days, want] of [[0, 0, ''], [4, 0, ''], [4, 40, ''], [5, 0, 'first'], [5, 29, 'first'], [5, 30, 'overdue']]) assert.equal(never(n, days), want, 'never ' + n + ' ' + days);
  for (const [n, days, want] of [[0, 60, ''], [9, 7, ''], [10, 6, ''], [10, 7, 'due'], [29, 0, ''], [30, 0, 'due'], [1, 29, ''], [1, 30, 'overdue']]) assert.equal(had(n, days), want, 'had ' + n + ' ' + days);
  const due = {at:noon(ago(8)), n:12, first:'', later:''}, late = {...due, at:noon(ago(31))};
  assert.equal(L.snooze(due, today).later, '2027-03-04'); assert.equal(L.snooze(late, today).later, '2027-03-02');
  assert.equal(L.reminder(L.snooze(due, today), '2027-03-03'), ''); assert.equal(L.reminder(L.snooze(due, today), '2027-03-04'), 'due');
  assert.equal(L.reminder({...due, later:'2031-01-01'}, today), 'due');
  assert.deepEqual([0, 1, 5].map(n => L.backedUpText({at:noon(ago(n))}, today)), ['Backed up today', 'Backed up yesterday', 'Backed up 5 days ago']);
  assert.equal(L.backedUpText(L.readMeta(null), today), 'No backup yet');
  assert.match(L.nudgeWords(due, today), /12 changes/); assert.match(L.nudgeWords(late, today), /31 days ago/); assert.equal(L.nudgeWords(L.readMeta(null), today), '');
  let m = L.readMeta('{"n":-4,"at":"soon","first":"x"}'); assert.deepEqual(m, {at:'', n:0, first:'', later:''});
  m = L.addChange(L.addChange(m, '2027-01-01'), '2027-01-09'); assert.equal(m.n, 2); assert.equal(m.first, '2027-01-01');
});
test('day math across leap years, month ends and years', () => {
  for (let i = 0, d = new Date(Date.UTC(2027, 11, 25)); i < 500; i++) { const day = new Date(d.getTime() + i * 864e5).toISOString().slice(0, 10); assert.equal(L.dayPlus('2027-12-25', i), day); assert.equal(L.dayPlus(day, -i), '2027-12-25'); }
});
test('install help fits the device', () => {
  const ua = {iphone:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1', mac:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/26.0 Safari/605.1.15', android:'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/143.0.0.0 Mobile Safari/537.36', linux:'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/143.0.0.0 Safari/537.36'};
  assert.deepEqual([[ua.iphone, 5], [ua.mac, 5], [ua.mac, 0], [ua.android, 5], [ua.linux, 10]].map(a => L.isApplePhone(...a)), [true, true, false, false, false]);
  assert.equal(L.installKind({standalone:true, prompt:true, apple:true}), 'installed');
  assert.equal(L.installKind({standalone:false, prompt:true, apple:false}), 'button');
  assert.equal(L.installKind({standalone:false, prompt:false, apple:true}), 'share');
  assert.equal(L.installKind({standalone:false, prompt:false, apple:false}), 'menu');
});
test('the install card shows only when it helps', () => {
  // kind, apple, has stuff -> the button's words, or none
  const t = [['share', true, true, 'Show me how'], ['share', true, false, undefined], ['button', false, true, 'Install'], ['button', false, false, undefined], ['menu', false, true, undefined], ['installed', true, false, 'Paste my code'], ['installed', true, true, undefined], ['installed', false, false, undefined]];
  for (const [kind, apple, stuff, go] of t) assert.equal(L.installCard(kind, apple, stuff).go, go, kind + apple + stuff);
});
test('the offline helper matches the app and its files exist', () => {
  const sw = readFileSync(new URL('./sw.js', import.meta.url), 'utf8'), m = JSON.parse(readFileSync(new URL('./manifest.webmanifest', import.meta.url), 'utf8'));
  assert.equal(sw.match(/const CACHE = "pot-and-penny-(.+)";/)[1], src.match(/const APP_VERSION = "(.+)"/)[1]);
  const files = [...sw.match(/const FILES = \[(.+)\]/)[1].matchAll(/'([^']+)'/g)].map(x => x[1]).concat(sw.match(/TEST = '(.+?)'/)[1]);
  for (const f of files) assert.ok(readFileSync(new URL('./' + f, import.meta.url)).length, f);
  const used = [...src.matchAll(/<link rel="[^"]+" href="([^"]+)"/g)].map(x => x[1]).concat(m.icons.map(i => i.src));
  for (const f of used) assert.ok(files.includes(f), f + ' is not saved for offline');
  // Every app on this address needs its own id: './' would give them all the same one.
  assert.equal(new URL(m.id, 'https://freeforgood-apps.github.io/').pathname, '/pot-and-penny/');
  for (const i of m.icons) { const b = readFileSync(new URL('./' + i.src, import.meta.url)); assert.equal(b.readUInt32BE(16) + 'x' + b.readUInt32BE(20), i.sizes); }
});
