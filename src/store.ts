import { w, dict, guide, items } from './study/model';
import { computed, reactive, ref, watch, nextTick } from 'vue';
import { bank } from './bank';
import { fresh, correct, count, type Attempts, type Attempt } from './engine';
export type Mode = 'practice' | 'review' | 'exam' | 'result' | 'wrong' | 'stars';
export type Page =
  | 'match'
  | 'short'
  | 'calc'
  | 'guide'
  | 'mocks'
  | 'study'
  | 'paper'
  | 'summary'
  | 'home'
  | 'wrongbook'
  | 'collection'
  | 'question'
  | 'report';
interface State {
  mode: Mode;
  page: Page;
  id: number;
  last: number;
  stars: number[];
  records: Record<number, number>;
  practice: Attempts;
  exam: Attempts;
  testing: boolean;
  group: number[];
}
const key = 'co-matching-v1';
export const storageFailed = ref(false);
const init: State = {
  mode: 'practice',
  page: 'home',
  id: 1,
  last: 0,
  stars: [],
  records: {},
  practice: {},
  exam: {},
  testing: false,
  group: [],
};
function saved() {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null') || {};
  } catch {
    storageFailed.value = true;
    return {};
  }
}
export const s: State = reactive({ ...init, ...saved() });
watch(
  s,
  () => {
    try {
      localStorage.setItem(key, JSON.stringify(s));
    } catch {
      storageFailed.value = true;
    }
  },
  { deep: true },
);
export const all = bank.map((q) => q.id);
export const current = computed(() => bank[s.id - 1]);
export const isExam = computed(() => s.mode === 'exam' && s.testing);
export const attempt = computed(
  () => (s.mode === 'exam' || s.mode === 'result' ? s.exam : s.practice)[s.id],
);
export const queue = computed(() => (s.mode === 'wrong' || s.mode === 'stars' ? s.group : all));
export const finished = computed(() => Object.keys(s.records).length);
export const wrongs = computed(() =>
  all.filter((id) => s.records[id] !== undefined && s.records[id] !== bank[id - 1].items.length),
);
export const accuracy = computed(() =>
  finished.value ? Math.round((100 * (finished.value - wrongs.value.length)) / finished.value) : 0,
);
export const completedExam = computed(
  () => Object.values(s.exam).filter((a) => count(a) === a.left.length).length,
);
export const progress = computed(() => Math.round((finished.value * 100) / bank.length));
export const modes = {
  practice: '练习模式',
  review: '知识点复习',
  exam: '模拟考试',
  result: '考试解析',
  wrong: '错题重练',
  stars: '收藏练习',
};
export const message = ref('');
let expire: number;
export function notify(text: string) {
  message.value = text;
  window.clearTimeout(expire);
  expire = window.setTimeout(() => (message.value = ''), 2600);
}
export function star(id: number) {
  if (s.stars.includes(id)) s.stars = s.stars.filter((n) => n !== id);
  else s.stars.push(id);
  notify(s.stars.includes(id) ? '已加入我的收藏' : '已取消收藏');
}
export function status(id: number) {
  if (s.page === 'question' && s.mode === 'exam')
    return count(s.exam[id]) === s.exam[id].left.length
      ? 'filled'
      : count(s.exam[id])
        ? 'partial'
        : 'empty';
  if (s.page === 'question' && s.mode === 'result')
    return correct(s.exam[id]) === s.exam[id].left.length ? 'ok' : 'bad';
  return s.records[id] === undefined
    ? 'empty'
    : s.records[id] === bank[id - 1].items.length
      ? 'ok'
      : 'bad';
}
export function learn(id: string, list: string[] = [], recite = false, push = true): void {
  if (w.test.active || s.testing || !dict[id]) return go('home', false);
  const m = dict[id];
  w.current = id;
  w.list = list.includes(id) ? list : items.filter((i) => i.kind === m.kind).map((i) => i.id);
  w.recite = recite;
  w.last = id;
  s.page = 'study';
  s.mode = 'practice';
  route('study/' + id, push);
}
export function topic(k: string, push = true): void {
  if (w.test.active || s.testing) return go('home', false);
  w.topic = Object.hasOwn(guide, k) ? k : 'S01';
  s.page = 'guide';
  route('guide/' + w.topic, push);
}
function route(hash: string, push = true) {
  const target = '#/' + hash;
  if (location.hash !== target) history[push ? 'pushState' : 'replaceState'](null, '', target);
  document.title =
    (s.page === 'question' ? current.value.title + ' · ' : '') +
    (s.page === 'study' ? dict[w.current].title + ' · ' : '') +
    '计组 · 期末复习工作站';
  nextTick(() => window.scrollTo(0, 0));
}
export function go(page: Exclude<Page, 'question'>, push = true): void {
  if (s.testing) return openQuestion(s.id, 'exam', false);
  if (page === 'report' && !s.exam[1]?.sent) page = 'home';
  if (w.test.active) page = 'paper';
  else if (page === 'paper' || (page === 'summary' && !w.test.ids.length)) page = 'mocks';
  if (page === 'guide') return topic(w.topic, push);
  if (page === 'study') return learn(w.current, w.list, w.recite, push);
  s.page = page;
  s.mode = 'practice';
  route(page, push);
}
export function openQuestion(id: number, mode: Mode = 'practice', push = true): void {
  if (w.test.active) return go('paper', false);
  if (!all.includes(id)) id = 1;
  if (s.testing) mode = 'exam';
  else if (mode === 'exam' || (mode === 'result' && !s.exam[1]?.sent)) mode = 'practice';
  if ((mode === 'wrong' || mode === 'stars') && !s.group.includes(id)) mode = 'practice';
  s.mode = mode;
  s.page = 'question';
  s.id = id;
  if (!s.practice[id]) s.practice[id] = fresh(bank[id - 1]);
  if (['practice', 'wrong', 'stars'].includes(mode)) {
    s.last = id;
    w.last = 'L' + id;
  }
  route((mode === 'practice' ? 'q' : mode) + '/' + id, push);
}
export function startGroup(mode: 'wrong' | 'stars') {
  s.group = mode === 'wrong' ? [...wrongs.value] : all.filter((id) => s.stars.includes(id));
  if (!s.group.length) return;
  // Keep the previous grades for the dashboard until each retry is submitted.
  for (const id of s.group) if (s.practice[id]?.sent) s.practice[id] = fresh(bank[id - 1]);
  openQuestion(s.group[0], mode);
}
export function retry() {
  if (s.testing) return;
  s.practice[s.id] = fresh(current.value);
  openQuestion(s.id, s.mode === 'wrong' || s.mode === 'stars' ? s.mode : 'practice');
}
export function submit() {
  const a = attempt.value;
  if (s.testing || a.sent || count(a) !== a.left.length) return;
  a.sent = true;
  a.history = [];
  s.records[s.id] = correct(a);
}
export function beginExam() {
  s.exam = Object.fromEntries(bank.map((q) => [q.id, fresh(q)]));
  s.testing = true;
  openQuestion(1, 'exam');
}
export function finishExam() {
  for (const id of all) {
    const a = s.exam[id];
    a.sent = true;
    a.history = [];
    s.records[id] = correct(a);
  }
  s.testing = false;
  go('report');
}
export function follow() {
  const [path, n] = location.hash.replace(/^#\/?/, '').split('/');
  if (w.test.active) return go('paper', false);
  if (!path && s.page === 'question') return openQuestion(s.id, s.mode, false);
  if (s.testing) return openQuestion(all.includes(+n) ? +n : s.id, 'exam', false);
  if (n && ['q', 'review', 'result', 'wrong', 'stars', 'exam'].includes(path))
    return openQuestion(+n, path === 'q' ? 'practice' : (path as Mode), false);
  if (!path && s.page !== 'question') return go(s.page, false);
  if (path === 'study' && Object.hasOwn(dict, n))
    return learn(n, w.list, w.current === n && w.recite, false);
  if (path === 'guide') return topic(n || w.topic, false);
  go(
    ['match', 'short', 'calc', 'mocks', 'summary', 'collection', 'wrongbook', 'report'].includes(path)
      ? (path as Exclude<Page, 'question'>)
      : 'home',
    false,
  );
}
window.addEventListener('hashchange', follow);
follow();
