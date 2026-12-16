<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  Star,
  CheckCircle2,
  ChevronRight,
  AlertCircle,
  ArrowRight,
  BookOpen,
  RotateCcw,
  Bookmark,
  History,
  BookDashed,
  Layers3,
} from 'lucide-vue-next';
import { bank } from '../bank';
import { pad } from '../engine';
import { s, openQuestion, status, star, wrongs, startGroup, go } from '../store';
import { w, items } from '../study/model';
import Rows from '../study/Rows.vue';
import ChipArt from './ChipArt.vue';
import ProgressPanel from './ProgressPanel.vue';
defineEmits(['exam']);
const home = computed(() => s.page === 'match'),
  wrong = computed(() => s.page === 'wrongbook');
const others = computed(() => items.filter((m) => (wrong.value ? w.errors : w.stars).includes(m.id)));
const filter = ref('all');
const list = computed(() =>
  bank.filter((q) =>
    home.value
      ? filter.value === 'all' || filter.value === status(q.id)
      : wrong.value
        ? wrongs.value.includes(q.id)
        : s.stars.includes(q.id),
  ),
);
</script>
<template>
  <main class="library wrap">
    <template v-if="home">
      <section class="hero">
        <ChipArt />
        <div class="hero-text">
          <div class="eyebrow">计算机组成原理<span />期末仿题</div>
          <h1>计组 <em>·</em> 连线专项训练</h1>
          <p>19 道专项连线题，从读懂示意图到掌握核心原理。</p>
          <div class="actions">
            <button class="primary" @click="openQuestion(1)">开始练习 <ArrowRight /></button
            ><button class="outline" :disabled="!s.last" @click="openQuestion(s.last)">
              <History />继续上次练习
            </button>
          </div>
        </div>
      </section>
      <ProgressPanel @exam="$emit('exam')" />
    </template>
    <section v-else class="shelf">
      <div>
        <div class="eyebrow">专项训练 · {{ list.length + others.length }} 题</div>
        <h1>{{ wrong ? '错题本' : '我的收藏' }}</h1>
        <p>
          {{
            wrong
              ? '按最近一次提交结果整理。原题可手动移出，或自评为基本掌握以上。'
              : '收藏需要回看的知识点，在这里集中练习。'
          }}
        </p>
      </div>
      <button v-if="list.length" class="primary" @click="startGroup(wrong ? 'wrong' : 'stars')">
        <RotateCcw />{{ wrong ? '只练连线错题' : '练习收藏连线' }}
      </button>
    </section>
    <div class="between section-title" v-if="home">
      <h2>
        <Layers3 />题目目录 <small>{{ list.length }}</small>
      </h2>
      <div class="filters">
        <button
          v-for="(label, k) in { all: '全部', empty: '未完成', ok: '全部正确', bad: '存在错误' }"
          :key="k"
          :class="{ active: filter === k }"
          @click="filter = k"
        >
          {{ label }}
        </button>
      </div>
    </div>
    <section v-if="!home && others.length" class="saved-list">
      <h3>题库原题 · {{ others.length }}</h3>
      <Rows :list="others" />
    </section>
    <h3 v-if="!home && list.length" class="saved-list">连线专项 · {{ list.length }}</h3>
    <div class="topics" v-if="list.length">
      <div v-for="q in list" class="topic" :key="q.id">
        <button class="topic-open" @click="openQuestion(q.id)">
          <span class="index" :class="status(q.id)">
            <CheckCircle2 v-if="status(q.id) === 'ok'" /><AlertCircle
              v-else-if="status(q.id) === 'bad'"
            /><template v-else>{{ pad(q.id) }}</template>
          </span>
          <span>{{ q.title }}</span
          ><small>{{ q.items.length }} 组</small>
        </button>
        <button
          v-if="!home"
          class="icon"
          aria-label="查看解析"
          title="查看解析"
          @click="openQuestion(q.id, 'review')"
        >
          <BookOpen />
        </button>
        <button
          class="icon"
          :class="{ favorite: s.stars.includes(q.id) }"
          :aria-label="s.stars.includes(q.id) ? '取消收藏' : '收藏'"
          @click="star(q.id)"
        >
          <Star />
        </button>
        <button class="icon enter" aria-label="打开题目" @click="openQuestion(q.id)">
          <ChevronRight />
        </button>
      </div>
    </div>
    <div class="panel empty" v-else-if="home || !others.length">
      <BookDashed v-if="!wrong" /><Bookmark v-else />
      <h3>{{ home ? '这个分类暂时没有题目' : wrong ? '目前没有错题' : '还没有收藏题目' }}</h3>
      <button class="outline" @click="home ? (filter = 'all') : go('home')">查看全部题目</button>
    </div>
    <footer><span>原创仿题训练 · 非真题复刻</span><span>进度仅保存在当前浏览器</span></footer>
  </main>
</template>
