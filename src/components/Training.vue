<script setup lang="ts">
import { computed, ref, watch, nextTick } from 'vue'
import {
  List,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Star,
  RotateCcw,
  Check,
  Trash2,
  Undo2,
  BookOpen,
  ArrowRight,
  Eye,
  Flag,
  Link2,
} from 'lucide-vue-next'
import Directory from './Directory.vue'
import MatchBoard from './MatchBoard.vue'
import Explanation from './Explanation.vue'
import {
  s,
  current as q,
  attempt as a,
  queue,
  submit,
  openQuestion,
  go,
  star,
  retry,
  modes,
  isExam,
  completedExam,
} from '../store'
import { count, correct, remember, pad, grade } from '../engine'
defineEmits(['finish', 'share'])
const drawer = ref(false),
  show = ref(false),
  lesson = ref(false)
const anchor = ref<HTMLElement>(),
  board = ref<InstanceType<typeof MatchBoard>>()
const review = computed(() => s.mode === 'review')
const pos = computed(() => queue.value.indexOf(s.id))
const locked = computed(() => review.value || a.value.sent)
const complete = computed(() => count(a.value) === a.value.left.length)
const allCorrect = computed(() => correct(a.value) === a.value.left.length)
watch([q, () => s.mode, a], () => {
  show.value = false
  lesson.value = false
  drawer.value = false
})
function clear(undo: boolean) {
  const draft = a.value
  if (undo) draft.links = draft.history.pop() || {}
  else {
    remember(draft)
    draft.links = {}
  }
  board.value?.reset()
}
function step(offset: number) {
  const id = queue.value[pos.value + offset]
  if (id) openQuestion(id, s.mode)
  else if (s.mode === 'result') go('report')
  else if (s.mode === 'wrong') go('wrongbook')
  else if (s.mode === 'stars') go('collection')
  else go('home')
}
async function toggle() {
  lesson.value = !lesson.value
  if (lesson.value) {
    await nextTick()
    anchor.value?.scrollIntoView({ block: 'start' })
  }
}
function reveal() {
  show.value = !show.value
  document.querySelector('.board')?.scrollIntoView({ block: 'start' })
}
</script>
<template>
  <main class="training wrap">
    <div class="drawer" :class="{ open: drawer }" @click.self="drawer = false">
      <Directory @close="drawer = false" />
    </div>
    <div class="workspace">
      <div class="between mode-row">
        <button class="mobile outline" @click="drawer = true"><List />题目目录</button
        ><span>{{ modes[s.mode] }} <ChevronRight /> 第 {{ pad(s.id) }} 题</span>
        <button v-if="isExam" class="outline" @click="$emit('finish')">
          <Flag />交卷 · {{ completedExam }}/19
        </button>
        <button v-else-if="s.mode === 'result'" class="outline" @click="go('report')">返回成绩单</button>
        <button v-else class="text-button" @click="openQuestion(s.id, review ? 'practice' : 'review')">
          <BookOpen />{{ review ? '返回练习' : '进入复习' }}
        </button>
      </div>
      <article class="panel question">
        <div class="between qtitle">
          <h2>{{ q.title }}</h2>
          <div class="actions">
            <button
              class="icon"
              title="分享本题"
              aria-label="分享本题"
              v-if="!isExam"
              @click="$emit('share')"
            >
              <Link2 />
            </button>
            <button
              class="icon"
              :class="{ favorite: s.stars.includes(s.id) }"
              :aria-label="s.stars.includes(s.id) ? '取消收藏' : '收藏本题'"
              @click="star(s.id)"
            >
              <Star />
            </button>
          </div>
        </div>
        <p class="stem">{{ q.stem }}</p>
        <div class="between board-head">
          <span
            >{{ review || show ? '标准连线' : locked ? '我的连线' : '点击左图，再选右项'
            }}<span v-if="!locked" class="desktop"> · 也可拖拽连线</span></span
          >
          <div v-if="!locked" class="actions">
            <button class="text-button" :disabled="!a.history.length" @click="clear(true)">
              <Undo2 />撤销</button
            ><button class="text-button" :disabled="!count(a)" @click="clear(false)">
              <Trash2 />清空
            </button>
          </div>
          <span v-else>{{ q.items.length }} 组匹配</span>
        </div>
        <MatchBoard
          :key="s.mode + s.id"
          ref="board"
          :q="q"
          :a="a"
          :answer="review || show"
          :locked="locked"
        />
        <div class="between board-foot" v-if="!locked">
          <span
            >已连接 <b>{{ count(a) }}</b> / {{ a.left.length }} 组</span
          >
          <button v-if="isExam" class="primary" @click="pos === 18 ? $emit('finish') : step(1)">
            {{ pos === 18 ? '交卷' : '下一题' }}<ArrowRight />
          </button>
          <button v-else class="primary" :disabled="!complete" @click="submit()">
            <Check />提交答案
          </button>
        </div>
        <div class="feedback" :class="allCorrect ? 'correct' : 'incorrect'" v-if="locked && !review">
          <strong aria-live="polite"
            >{{ allCorrect ? '全部正确' : '匹配正确' }} {{ correct(a) }} / {{ q.items.length }} 组
            <span v-if="s.mode === 'result'"> · {{ +grade(a).toFixed(2) }} 分</span></strong
          >
          <div class="actions">
            <button class="outline" @click="reveal">
              <Eye />{{ show ? '我的连线' : '查看正确答案' }}</button
            ><button class="outline" @click="retry"><RotateCcw />重新练习</button>
          </div>
        </div>
      </article>
      <section class="panel lesson-wrap" v-if="locked" ref="anchor">
        <button class="between lesson-toggle" @click="toggle" :aria-expanded="review || lesson">
          <h3><BookOpen />知识点解析</h3>
          <span v-if="!review"
            >{{ lesson ? '收起' : '展开' }}<ChevronDown :class="{ flip: lesson }"
          /></span>
        </button>
        <Explanation v-if="review || lesson" :q="q" :a="a" />
      </section>
      <div class="between step">
        <button class="outline" :disabled="pos === 0" @click="step(-1)"><ChevronLeft />上一题</button>
        <span>{{ pos + 1 }} / {{ queue.length }}</span>
        <button class="outline" @click="pos === 18 && isExam ? $emit('finish') : step(1)">
          {{
            pos === queue.length - 1
              ? isExam
                ? '交卷'
                : s.mode === 'result'
                  ? '返回成绩单'
                  : '完成本轮'
              : '下一题'
          }}<ChevronRight />
        </button>
      </div>
    </div>
  </main>
</template>
