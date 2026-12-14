import type { Question } from './bank/model.ts'
export type Pairs = Record<string, string>
export interface Attempt {
  left: string[]
  right: string[]
  links: Pairs
  history: Pairs[]
  sent: boolean
}
export type Attempts = Record<number, Attempt>
export const letter = (i: number) => String.fromCharCode(i + 65)
export const pad = (n: number) => String(n).padStart(2, '0')
export function shuffle(source: string[]) {
  const list = source.slice()
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}
export function fresh(q: Question): Attempt {
  const ids = q.items.map((m) => m[0])
  const left = shuffle(ids),
    right = shuffle(ids)
  if (ids.length > 2 && left.every((v, i) => v === right[i])) right.push(right.shift()!)
  return { left, right, links: {}, history: [], sent: false }
}
// Each item's stable id is shared by its drawing and its correct term.
export function pair(a: Attempt, from: string, to: string) {
  if (a.sent || !a.left.includes(from) || !a.right.includes(to)) return
  remember(a)
  const same = a.links[from] === to
  for (const k of Object.keys(a.links)) if (k === from || a.links[k] === to) delete a.links[k]
  if (!same) a.links[from] = to
}
export function remember(a: Attempt) {
  if (a.history.length >= 60) a.history.shift()
  a.history.push({ ...a.links })
}
export function count(a: Attempt) {
  return Object.keys(a.links).length
}
export function correct(a: Attempt) {
  return a.left.filter((id) => a.links[id] === id).length
}
export function grade(a: Attempt) {
  return (5 * correct(a)) / a.left.length
}
export function result(items: Attempts) {
  const raw = Object.values(items).reduce((sum, a) => sum + grade(a), 0)
  return { score: +raw.toFixed(2), percent: +((raw * 100) / 95).toFixed(2) }
}
