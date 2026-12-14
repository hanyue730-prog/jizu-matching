<script setup lang="ts">
import { computed } from 'vue'
import { ChevronRight, RotateCcw } from 'lucide-vue-next'
import { s, openQuestion } from '../store'
import { result, pad, grade, correct } from '../engine'
import { bank } from '../bank'
const mark = computed(() => result(s.exam))
defineEmits(['exam'])
</script>
<template>
  <main class="report wrap">
    <div class="panel">
      <div class="between">
        <h2>模拟考试成绩</h2>
        <button class="outline" @click="$emit('exam')"><RotateCcw />再次考试</button>
      </div>
      <div class="marks">
        <b>{{ mark.score }}</b> / 95 分
        <span
          >百分制 <strong>{{ mark.percent }}</strong> 分</span
        >
      </div>
      <p>
        每题 5 分 × 正确组数 ÷ 本题总组数。未连线计 0
        分，按未舍入分数求和后保留至多两位小数。百分制为总分 ÷ 95 × 100。
      </p>
    </div>
    <h3>逐题查看答案与解析</h3>
    <div class="panel">
      <button class="score-row" v-for="q in bank" :key="q.id" @click="openQuestion(q.id, 'result')">
        <span>{{ pad(q.id) }}　{{ q.title }}</span
        ><small>{{ correct(s.exam[q.id]) }} / {{ q.items.length }} 组</small
        ><b :class="grade(s.exam[q.id]) === 5 ? 'ok' : 'bad'">{{ +grade(s.exam[q.id]).toFixed(2) }} 分</b
        ><ChevronRight />
      </button>
    </div>
  </main>
</template>
