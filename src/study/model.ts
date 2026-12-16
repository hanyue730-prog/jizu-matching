import { reactive, watch, ref, computed } from 'vue';
import { bank } from '../bank';
import { fresh, shuffle, correct, type Attempt } from '../engine';
import sourceList from './sources.json';
import guides from './guide.json';
import lessons from './lessons.json';
export type Blocks = (string | string[][])[];
export interface Source {
  source: string;
  file: string;
  number: number;
  originalType: string;
  q: Blocks;
  a: Blocks;
  exp: Blocks;
  difficulty: string;
  tags: string[];
}
export type Item = {
  id: string;
  title: string;
  kind: string;
  tags: string[];
  chapter: number;
  priority: string;
  sources: Source[];
  verified: boolean;
  issue: string;
};
type Guide = { title: string; chapter: number; links: number[]; blocks: Blocks; must: boolean };
export const guide: Record<string, Guide> = guides;
export const notes: Record<string, typeof lessons.S20> = lessons;
export const items = sourceList as Item[];
export const dict: Record<string, Item> = Object.fromEntries(items.map((m) => [m.id, m]));
export const topics = Object.keys(guide);
export const mainTopics = topics.filter((k) => k[0] !== 'M');
export const at = (key: string) => items.filter((m) => m.tags.includes(key));
export const srcLabel = (m: Item) =>
  m.sources.map((a) => a.originalType.replace('题', '') + a.number).join('、');
import { selectGroups } from './draw';
export { groups } from './draw';
export const eligible = (k: string) => items.filter((q) => q.tags[0] === k && q.verified);
export const shortPool = items.filter(
  (m) => m.kind === 'short' && m.tags[0].startsWith('S') && m.verified,
);
export const matchId = (id: string) => Number(id.slice(1));
export const ratings = ['完全不会', '还不熟悉', '基本掌握', '完全掌握'];
export type Test = {
  active: boolean;
  ids: string[];
  draft: Record<string, string>;
  board: Record<string, Attempt>;
  index: number;
  ratings: Record<string, number>;
  label: string;
};
interface Work {
  last: string;
  current: string;
  topic: string;
  list: string[];
  recite: boolean;
  draft: Record<string, string>;
  stars: string[];
  errors: string[];
  ratings: Record<string, number>;
  test: Test;
}
const base: Work = {
  last: '',
  current: 'S10',
  topic: 'S01',
  list: [],
  recite: false,
  draft: {},
  stars: [],
  errors: [],
  ratings: {},
  test: { active: false, ids: [], draft: {}, index: 0, board: {}, ratings: {}, label: '' },
};
export const full = ref(false);
const storage = 'co-study-v2';
let saved = {};
try {
  saved = JSON.parse(localStorage.getItem(storage) || '{}') || {};
} catch {
  full.value = true;
}
export const w = reactive<Work>({ ...base, ...saved });
watch(
  w,
  () => {
    try {
      localStorage.setItem(storage, JSON.stringify(w));
    } catch {
      full.value = true;
    }
  },
  { deep: true },
);
export function toggle(list: string[], id: string, on = !list.includes(id)) {
  if (on && !list.includes(id)) list.push(id);
  else if (!on && list.includes(id)) list.splice(list.indexOf(id), 1);
}
export function rate(id: string, n: number, paper = false) {
  w.ratings[id] = n;
  if (paper) w.test.ratings[id] = n;
  toggle(w.errors, id, n < 2);
}
export const mastered = (id: string) => w.ratings[id] === 3;
export function makeTest(label: string, short: number, calc: boolean, match: number): Test {
  const ids = shuffle(shortPool.map((m) => m.id)).slice(0, short);
  if (calc) ids.push(...selectGroups(items, shuffle).map((q) => q.id));
  const board: Record<string, Attempt> = {};
  for (const id of shuffle(bank.map((q) => 'L' + q.id)).slice(0, match)) {
    ids.push(id);
    board[id] = fresh(bank[matchId(id) - 1]);
  }
  return { label, ids, board, active: true, index: 0, ratings: {}, draft: {} };
}
export const weak = computed(() =>
  w.test.ids.filter((id) =>
    id.startsWith('L')
      ? correct(w.test.board[id]) !== w.test.board[id].left.length
      : w.test.ratings[id] < 2,
  ),
);
