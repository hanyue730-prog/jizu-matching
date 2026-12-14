import assert from 'node:assert/strict'
import { bank } from '../src/bank/index.ts'
import { diagrams } from '../src/diagrams/index.ts'
import { fresh, pair, correct, grade, result } from '../src/engine.ts'
assert.deepEqual(
  bank.map((q) => q.id),
  Array.from({ length: 19 }, (_, i) => i + 1),
)
assert.deepEqual(
  bank.map((q) => q.items.length),
  [2, 3, 2, 2, 2, 3, 3, 3, 3, 3, 2, 10, 2, 2, 4, 4, 2, 3, 3],
)
const exam = {}
for (const q of bank) {
  const ids = q.items.map((m) => m[0])
  assert.equal(new Set(ids).size, ids.length)
  assert.equal(new Set(q.items.map((m) => m[1])).size, ids.length)
  for (const [id, name, why] of q.items) {
    assert.ok(diagrams[id].includes('<svg') && !diagrams[id].includes(name) && why.length > 25)
  }
  assert.ok(
    q.basic &&
      q.steps.length >= 3 &&
      q.table.every((r) => r.length === q.table[0].length) &&
      q.tip &&
      q.example.length >= 3 &&
      q.errors.length > 1 &&
      q.memory,
  )
  if (q.extra) assert.ok(diagrams[q.extra])
  for (let r = 0; r < 100; r++) {
    const a = fresh(q)
    pair(a, a.left[0], a.left[1])
    assert.equal(correct(a), 0)
    pair(a, a.left[1], a.left[1])
    assert.equal(Object.keys(a.links).length, 1)
    pair(a, a.left[1], a.left[1])
    assert.equal(correct(a), 0)
    for (const id of a.left)
      pair(
        a,
        id,
        a.right.find((v) => v === id),
      )
    assert.equal(grade(a), 5)
    exam[q.id] = a
  }
}
assert.deepEqual(result(exam), { score: 95, percent: 100 })
const order = 'CADB'
for (const [id, name] of bank[14].items)
  assert.equal(
    name,
    [...'ABCD'].map((v) => Number(order.indexOf(v) >= order.indexOf(id.at(-1)))).join(''),
  )
assert.deepEqual([0x12345678 >>> 12, (0x12345678 >>> 6) % 64, 0x12345678 % 64], [0x12345, 25, 56])
assert.equal((256 * 156 * 100) / 1e6, 3.9936)
assert.equal((32 / 8) * (32 / 8), 16)
assert.equal((5 + Math.ceil(12 / 2) - 1) * 2, 20)
console.log(
  '19 questions, 58 pairs, 62 SVGs, 1900 shuffled trials, 95/95, mask/Cache/DRAM/expansion/pipeline OK',
)
