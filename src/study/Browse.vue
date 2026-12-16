<script setup lang="ts">
import { ref, computed } from 'vue';
import { Shuffle, BookOpen, Play, ChevronDown, ChevronRight } from 'lucide-vue-next';
import { items, w, topics, guide, notes, mastered } from './model';
import { learn, topic } from '../store';
import { shuffle } from '../engine';
import Rows from './Rows.vue';
const props = defineProps<{ kind: string }>();
const calc = props.kind === 'calc';
const scope = items.filter((m) => m.kind === props.kind);
const keys = calc
  ? [...topics.filter((k) => k[0] === 'C'), 'S09']
  : [...topics.filter((k) => k[0] === 'S'), 'M08', 'M14', 'M17'];
const chapter = ref(0),
  diff = ref(''),
  state = ref(''),
  pick = ref(''),
  only = ref(false),
  recite = ref(false);
const filtered = computed(() =>
  scope.filter(
    (q) =>
      (!pick.value || q.tags[0] === pick.value) &&
      (!chapter.value || chapter.value === q.chapter) &&
      (!diff.value || q.sources.some((s) => s.difficulty.includes(diff.value))) &&
      (!only.value || q.priority === 'P0') &&
      (!state.value ||
        (state.value === 'wrong'
          ? w.errors.includes(q.id)
          : state.value === 'check'
            ? !q.verified
            : !mastered(q.id))),
  ),
);
const listing = computed(() =>
  keys
    .map((k) => ({
      k,
      rows: filtered.value
        .filter((q) => q.tags[0] === k)
        .sort((a, b) => a.priority.localeCompare(b.priority)),
    }))
    .filter(
      (g) =>
        g.rows.length ||
        (g.k === 'S17' &&
          (!pick.value || pick.value === 'S17') &&
          !only.value &&
          !diff.value &&
          !state.value &&
          (!chapter.value || chapter.value === 8)),
    ),
);
function start(random = false) {
  const ids = filtered.value.map((m) => m.id);
  const order = random ? shuffle(ids) : ids;
  if (order.length) learn(order[0], order, recite.value);
}
function reset() {
  chapter.value = 0;
  diff.value = '';
  pick.value = '';
  only.value = false;
  state.value = '';
}
</script>
<template>
  <main class="wrap station">
    <section class="shelf">
      <div>
        <div class="eyebrow">原题练习 · {{ scope.length }} 题</div>
        <h1>{{ calc ? '计算' : '简答' }}专项</h1>
        <p>
          {{
            calc
              ? '三组九个题型，另收录按简答考点整理的 Cache 计算题。'
              : '按老师的 18 个考点归类，补充题单列在末尾。'
          }}
        </p>
      </div>
      <div class="actions">
        <button class="outline" :disabled="!filtered.length" @click="start(true)">
          <Shuffle />随机练习</button
        ><button class="primary" :disabled="!filtered.length" @click="start()">
          <Play />{{ recite ? '开始背诵' : '按筛选练习' }}
        </button>
      </div>
    </section>
    <div class="panel filters2">
      <select v-model="pick" aria-label="考点">
        <option value="">全部考点</option>
        <option v-for="k in keys" :value="k">{{ k }} {{ guide[k].title }}</option>
      </select>
      <select v-model="chapter" aria-label="章节">
        <option :value="0">全部章节</option>
        <option v-for="ch in [...new Set(keys.map((k) => guide[k].chapter))].sort()" :value="ch">
          第 {{ ch }} 章
        </option>
      </select>
      <select v-model="diff" aria-label="难度">
        <option value="">全部难度</option>
        <option v-for="d in ['易', '中', '难']">{{ d }}</option>
      </select>
      <select v-model="state" aria-label="学习情况">
        <option value="">全部状态</option>
        <option value="un">未完全掌握</option>
        <option value="wrong">只看错题</option>
        <option value="check">需人工复核</option>
      </select>
      <label><input type="checkbox" v-model="only" />只看核心</label>
      <label v-if="!calc"><input type="checkbox" v-model="recite" />背诵模式</label>
      <button class="text-button" @click="reset">重置</button>
    </div>
    <div class="legend between">
      <small>P0 核心原题　P1 同类变式　P2 补充复习</small><span>筛选出 {{ filtered.length }} 题</span>
    </div>
    <div class="browse-list">
      <details
        v-for="({ k, rows }, idx) in listing"
        :key="k"
        class="panel topic-set"
        :open="idx === 0 || !!pick || !rows.length"
      >
        <summary>
          <em>{{ k }}</em
          ><strong>{{ guide[k].title }}</strong
          ><span v-if="guide[k].must" class="badge">老师标注必考</span
          ><small>掌握 {{ rows.filter((i) => mastered(i.id)).length }} / {{ rows.length }}</small
          ><ChevronDown />
        </summary>
        <div class="topic-body">
          <div class="between">
            <button class="text-button" @click="topic(k)"><BookOpen />老师范围与例题</button
            ><button
              v-if="rows.length"
              class="text-button"
              @click="
                learn(
                  rows[0].id,
                  rows.map((m) => m.id),
                  recite,
                )
              "
            >
              练本考点<ChevronRight />
            </button>
          </div>
          <div v-if="calc && rows.length" class="quick">
            <p><b>公式</b>{{ notes[rows[0].id].formula }}</p>
            <p><b>步骤</b>{{ notes[rows[0].id].tip }}</p>
            <p><b>易错</b>{{ notes[rows[0].id].pit }}</p>
          </div>
          <Rows v-if="rows.length" :list="rows" :recite="recite" />
          <p v-else class="note">暂未找到对应题库原题。可查看老师例题和中断轨迹图。</p>
        </div>
      </details>
      <div class="panel empty" v-if="!listing.length">
        <h3>没有符合条件的题目</h3>
        <button class="outline" @click="reset">重置筛选</button>
      </div>
    </div>
  </main>
</template>
