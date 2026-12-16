<script setup lang="ts">
import { computed } from 'vue';
import {
  BookOpen,
  ArrowRight,
  Calculator,
  Workflow,
  ClipboardList,
  History,
  ChevronRight,
} from 'lucide-vue-next';
import ChipArt from '../components/ChipArt.vue';
import { items, w, mainTopics, at, mastered, dict } from './model';
import { s, finished, wrongs, go, learn, openQuestion, topic } from '../store';
import { bank } from '../bank';
const total = items.length + bank.length;
const coverage = mainTopics.filter((k) => at(k).length).length;
const sections = computed(
  () =>
    [
      { id: 'short', title: '简答专项', icon: BookOpen, desc: '按考点练习与背诵', count: 0, done: 0 },
      { id: 'calc', title: '计算专项', icon: Calculator, desc: '分步提示与独立验算', count: 0, done: 0 },
      {
        id: 'match',
        title: '连线专项',
        icon: Workflow,
        desc: '看图配对与自动判分',
        count: bank.length,
        done: finished.value,
      },
    ] as const,
);
const count = (type: string, done = false) =>
  items.filter((m) => m.kind === type && (!done || m.id in w.ratings)).length;
const completed = computed(() => finished.value + items.filter((m) => m.id in w.ratings).length);
const known = computed(
  () => finished.value - wrongs.value.length + items.filter((m) => mastered(m.id)).length,
);
const last = computed(() => w.last || (s.last ? 'L' + s.last : ''));
function resume() {
  if (dict[last.value]) learn(last.value, w.list, w.recite);
  else openQuestion(Number(last.value.slice(1)));
}
</script>
<template>
  <main class="wrap station dash">
    <section class="hero">
      <ChipArt />
      <div class="hero-text">
        <div class="eyebrow">计算机组成原理<span />期末复习</div>
        <h1>计组 <em>·</em> 期末复习工作站</h1>
        <p>按老师划定的考点复习，练习课程原题与读图连线。</p>
        <div class="actions">
          <button class="primary" @click="last ? resume() : go('short')">
            <History v-if="last" />{{ last ? '继续上次学习' : '开始复习'
            }}<ArrowRight v-if="!last" /></button
          ><button class="outline" @click="go('mocks')"><ClipboardList />模拟考试</button>
        </div>
      </div>
    </section>
    <section class="panel overview">
      <div>
        <div class="between">
          <h3>总体进度</h3>
          <b>{{ completed }} / {{ total }} 题</b>
        </div>
        <div class="track"><div :style="{ width: (completed / total) * 100 + '%' }" /></div>
      </div>
      <button @click="go('guide')">
        <small>原题覆盖考点</small
        ><strong
          >{{ coverage }} <small>/ {{ mainTopics.length }}</small></strong
        >
      </button>
      <div>
        <small>已完成</small><strong>{{ completed }}</strong>
      </div>
      <div>
        <small>已掌握</small><strong>{{ known }}</strong>
      </div>
      <button @click="go('wrongbook')">
        <small>待复习错题</small><strong>{{ wrongs.length + w.errors.length }}</strong>
      </button>
    </section>
    <div class="section-title between">
      <h2>专项训练</h2>
      <button class="text-button" @click="go('guide')">查看老师考查范围 <ChevronRight /></button>
    </div>
    <div class="path-grid">
      <button v-for="a in sections" :key="a.id" class="panel pathway" @click="go(a.id)">
        <span class="between"
          ><i><component :is="a.icon" /></i><ArrowRight
        /></span>
        <h3>{{ a.title }}</h3>
        <small>{{ a.desc }}</small>
        <div class="track">
          <div
            :style="{ width: (100 * (a.done || count(a.id, true))) / (a.count || count(a.id)) + '%' }"
          />
        </div>
        <small>已完成 {{ a.done || count(a.id, true) }} / {{ a.count || count(a.id) }} 题</small>
      </button>
    </div>
    <div class="section-title between">
      <h2>计算题抽题规则</h2>
      <small>每组抽一个题型，共三题</small>
    </div>
    <div class="panel rules">
      <button
        v-for="(g, i) in [
          ['C19', '19、20 二选一', '补码运算'],
          ['C21', '21、22 二选一', '浮点编码或总线'],
          ['C23', '23～27 五选一', '指令、流水线与微程序'],
        ]"
        :key="i"
        @click="topic(g[0])"
      >
        <em>0{{ i + 1 }}</em
        ><span
          >{{ g[1] }}<small>{{ g[2] }}</small></span
        ><ChevronRight />
      </button>
    </div>
    <footer>
      课程原题与连线仿题分列。原题按自评记录完成，完全掌握或连线全对计入已掌握。进度保存在当前浏览器。
    </footer>
  </main>
</template>
