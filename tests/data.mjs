import { readFileSync as read, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { shuffle } from '../src/engine.ts';
import { selectGroups } from '../src/study/draw.ts';
const load = (k) => JSON.parse(read('src/study/' + k + '.json', 'utf8'));
const items = load('sources'),
  guides = load('guide'),
  notes = load('lessons');
const all = items.flatMap((i) => i.sources);
assert.equal(all.length, 85);
assert.equal(new Set(all.map((s) => s.source)).size, 85);
assert.equal(items.length, 75);
assert.equal(items.filter((m) => m.verified).length, 52);
assert.equal(Object.keys(guides).length, 46);
for (const m of items) {
  const n = notes[m.id];
  assert(n && n.concept && n.formula && n.steps.length >= 2 && n.answer && n.pit && n.tip);
  assert.equal(m.verified, !m.issue);
  for (const k of m.tags) assert(guides[k]);
  for (const s of m.sources) assert(s.q.length && s.a.length && !s.self.length);
}
const pics = new Set(
  [...JSON.stringify([items, guides]).matchAll(/\{\{([a-z0-9.]+)\}\}/g)].map((m) => m[1]),
);
assert.equal(pics.size, 83);
assert.equal(readdirSync('public/figures').length, 83);
for (const name of pics)
  assert.equal(
    createHash('sha256')
      .update(read('public/figures/' + name))
      .digest('hex')
      .slice(0, 20),
    name.split('.')[0],
  );
const keys = new Set();
for (let n = 0; n < 1000; n++) {
  const sample = selectGroups(items, shuffle);
  assert.equal(sample.length, 3);
  sample.forEach((q, i) => {
    const k = q.tags[0];
    assert(
      q.verified &&
        q.kind === 'calc' &&
        Number(k.slice(1)) >= [19, 21, 23][i] &&
        Number(k.slice(1)) <= [20, 22, 27][i],
    );
    keys.add(k);
  });
}
assert.equal(keys.size, 9);
assert.throws(() =>
  selectGroups(
    items.filter((m) => !['C19', 'C20'].includes(m.tags[0])),
    shuffle,
  ),
);
console.log('75 original entities / 85 source versions / 83 images and 1000 exam draws verified');
