<script setup lang="ts">
import { ref, computed } from 'vue';
import { Clock3, ArrowRight, ChevronLeft, ChevronRight, Undo2, Trash2 } from 'lucide-vue-next';
import { bank } from '../bank';
import { count, correct, grade, remember } from '../engine';
import { s, go, topic } from '../store';
import {
  w,
  shortPool,
  makeTest,
  eligible,
  groups,
  dict,
  ratings,
  matchId,
  weak,
  topics,
  guide,
} from './model';
import MatchBoard from '../components/MatchBoard.vue';
import Explanation from '../components/Explanation.vue';
import Desk from './Desk.vue';
defineEmits(['exam']);
const modes = ['简答专项模拟', '计算专项模拟', '综合模拟'];
const mode = ref(0),
  amount = ref(4),
  match = ref(4),
  useShort = ref(true),
  useCalc = ref(true),
  useMatch = ref(true);
const short = computed(() => mode.value === 0 || (mode.value === 2 && useShort.value));
const calc = computed(() => mode.value === 1 || (mode.value === 2 && useCalc.value));
const linked = computed(() => mode.value === 2 && useMatch.value);
const valid = computed(
  () =>
    (short.value || calc.value || linked.value) &&
    (!short.value ||
      (Number.isInteger(amount.value) && amount.value >= 1 && amount.value <= shortPool.length)) &&
    (!linked.value ||
      (Number.isInteger(match.value) && match.value >= 1 && match.value <= bank.length)) &&
    (!calc.value || groups.every((g) => g.some((k) => eligible(k).length))),
);
const empty = groups.flat().filter((k) => !eligible(k).length);
const test = computed(() => w.test),
  id = computed(() => test.value.ids[test.value.index]);
const board = computed(() => test.value.board[id.value]);
const q = computed(() => bank[matchId(id.value) - 1]);
const scores = computed(() => Object.values(test.value.board));
const total = computed(() => scores.value.reduce((sum, a) => sum + grade(a), 0));
const confirm = ref<HTMLDialogElement>();
const answered = (key: string) =>
  key[0] === 'L'
    ? count(w.test.board[key]) === w.test.board[key].left.length
    : !!w.test.draft[key]?.trim();
function start() {
  if (!valid.value) return;
  w.test = makeTest(
    modes[mode.value],
    short.value ? amount.value : 0,
    calc.value,
    linked.value ? match.value : 0,
  );
  go('paper');
}
function finish() {
  confirm.value?.close();
  for (const [key, a] of Object.entries(w.test.board)) {
    a.sent = true;
    a.history = [];
    s.records[matchId(key)] = correct(a);
  }
  w.test.active = false;
  w.test.index = 0;
  go('summary');
}
function move(i: number) {
  if (i < 0 || i >= test.value.ids.length) return;
  w.test.index = i;
  window.scrollTo(0, 0);
}
const tags = (k: string) =>
  k[0] === 'L' ? topics.filter((v) => guide[v].links.includes(matchId(k))) : dict[k].tags;
function result(k: string) {
  if (k.startsWith('L')) return +grade(w.test.board[k]).toFixed(2) + ' 分';
  return ratings[w.test.ratings[k]] || '待自评';
}
</script>
<template>
  <main v-if="s.page === 'mocks'" class="station wrap mock">
    <section class="shelf">
      <div>
        <div class="eyebrow">整卷练习</div>
        <h1>模拟考试</h1>
        <p>交卷前隐藏提示、答案与解析。原题对照自评，连线按配对比例计分。</p>
      </div>
    </section>
    <div class="mock-layout">
      <section class="panel task">
        <div class="switches">
          <button v-for="(label, i) in modes" :class="{ active: mode === i }" @click="mode = i">
            {{ label }}
          </button>
        </div>
        <div class="mix" v-if="mode === 2">
          <label><input type="checkbox" v-model="useShort" />简答题</label
          ><label><input type="checkbox" v-model="useCalc" />计算题</label
          ><label><input type="checkbox" v-model="useMatch" />连线题</label>
        </div>
        <div v-if="short" class="config">
          <label
            >简答题数量 <input type="number" min="1" :max="shortPool.length" v-model.number="amount"
          /></label>
          <p>
            从简答考点的
            {{ shortPool.length }} 道已核验原题中随机抽取。题量由你选择，不代表正式考试题量。
          </p>
        </div>
        <div v-if="calc" class="config">
          <h3>计算题 · 每组抽一道</h3>
          <div v-for="(g, i) in groups" class="exam-group">
            <strong>第 {{ i + 1 }} 组</strong
            ><small>{{ g.map((k) => k.slice(1)).join('、') }} · {{ g.length }} 选 1</small
            ><span>{{ g.map((k) => guide[k].title).join(' / ') }}</span>
          </div>
          <p>老师标注 19、20、21 为必考。以分组规则为准，不会同时抽到 19 与 20。仅使用已核验题。</p>
          <p v-if="empty.length">缺少合格原题，跳过 {{ empty.join('、') }}。若整组缺题则无法开考。</p>
        </div>
        <div v-if="linked" class="config">
          <label
            >连线题数量 <input type="number" min="1" :max="bank.length" v-model.number="match"
          /></label>
          <p>不重复抽取，每题 5 分，按正确配对比例计分。</p>
        </div>
        <p v-if="test.ids.length" class="caption">开始新一轮会替换上次原题模拟的试卷，保留学习记录。</p>
        <button class="primary" :disabled="!valid" @click="start">开始模拟<ArrowRight /></button>
      </section>
      <aside>
        <div class="panel task">
          <h3><Clock3 />连线专项模拟</h3>
          <p>全卷 {{ bank.length }} 题，满分 {{ bank.length * 5 }} 分，保留原版百分制换算。</p>
          <button class="outline" @click="$emit('exam')">开始连线模考</button>
          <button v-if="s.exam[1]?.sent" class="text-button" @click="go('report')">上次连线成绩</button>
        </div>
        <button v-if="test.ids.length" class="panel guide-link" @click="go('summary')">
          上次{{ test.label }}记录<ArrowRight />
        </button>
      </aside>
    </div>
  </main>
  <main v-else class="station wrap paper">
    <section class="panel task">
      <div class="between">
        <h2>{{ test.label }}{{ test.active ? '' : ' · 复盘' }}</h2>
        <button class="primary" v-if="test.active" @click="confirm?.showModal()">统一交卷</button
        ><button v-else class="outline" @click="go('mocks')">返回模考</button>
      </div>
      <p v-if="test.active">
        已作答 {{ test.ids.filter(answered).length }} / {{ test.ids.length }} 题 · 本机保存中
      </p>
      <template v-else
        ><p v-if="scores.length">
          连线得分 {{ +total.toFixed(2) }} / {{ scores.length * 5 }} 分。每题按正确组数占比计 5 分。
        </p>
        <p>
          原题自评 {{ Object.keys(test.ratings).length }} /
          {{ test.ids.length - scores.length }} 题。点击下方题号对照原答，未作答的题也可回看。
        </p>
        <div v-if="weak.length" class="issue">
          建议重学
          <button
            v-for="key in [...new Set(weak.flatMap(tags))]"
            class="text-button"
            @click="topic(key)"
          >
            {{ key }} {{ guide[key].title }} ↗
          </button>
        </div>
      </template>
      <div class="paper-nav">
        <button
          v-for="(k, i) in test.ids"
          :class="{
            active: k === id,
            done: test.active && answered(k),
            bad: !test.active && weak.includes(k),
          }"
          @click="move(i)"
        >
          {{ i + 1 }} · {{ k[0] === 'L' ? '连线' : dict[k].kind === 'short' ? '简答' : '计算' }}
          {{ test.active ? (answered(k) ? '✓' : '') : result(k) }}
        </button>
      </div>
    </section>
    <article v-if="board" class="panel task" :key="id">
      <h2>{{ q.title }}</h2>
      <p>{{ q.stem }}</p>
      <div v-if="test.active" class="between board-head">
        <span>已连接 {{ count(board) }} / {{ board.left.length }}</span>
        <div class="actions">
          <button
            class="text-button"
            :disabled="!board.history.length"
            @click="board.links = board.history.pop() || {}"
          >
            <Undo2 />撤销</button
          ><button
            class="text-button"
            :disabled="!count(board)"
            @click="
              () => {
                remember(board);
                board.links = {};
              }
            "
          >
            <Trash2 />清空
          </button>
        </div>
      </div>
      <p v-else>
        我的配对 · 正确 {{ correct(board) }} / {{ board.left.length }} 组。{{
          !count(board) ? '本题未作答。' : ''
        }}
      </p>
      <MatchBoard :q="q" :a="board" :locked="!test.active" :answer="false" />
      <Explanation v-if="!test.active" :q="q" :a="board" />
    </article>
    <Desk v-else :key="id" :id="id" paper :review="!test.active" />
    <div class="between step">
      <button class="outline" :disabled="!test.index" @click="move(test.index - 1)">
        <ChevronLeft />上一题</button
      ><span>{{ test.index + 1 }} / {{ test.ids.length }}</span
      ><button v-if="test.index + 1 < test.ids.length" class="outline" @click="move(test.index + 1)">
        下一题<ChevronRight /></button
      ><button v-else-if="test.active" class="primary" @click="confirm?.showModal()">统一交卷</button
      ><button v-else class="outline" @click="go('mocks')">结束复盘</button>
    </div>
    <dialog class="modal" ref="confirm">
      <h2>确认交卷</h2>
      <p>
        还有
        {{
          test.ids.filter((k) => !answered(k)).length
        }}
        道题没有答完。交卷后作答将锁定，可逐题对照答案。
      </p>
      <div class="actions">
        <button class="outline" @click="confirm?.close()">继续答题</button
        ><button class="primary" @click="finish">确认交卷</button>
      </div>
    </dialog>
  </main>
</template>
