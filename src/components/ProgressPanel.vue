<script setup lang="ts">
import { ChartNoAxesColumn, BookOpen, ArrowUpRight, Clock3 } from 'lucide-vue-next'
import { finished, accuracy, progress, openQuestion, wrongs } from '../store'
defineEmits(['exam'])
</script>
<template>
  <section class="summary">
    <article class="panel progress">
      <div class="between">
        <h3><ChartNoAxesColumn :size="19" />学习进度</h3>
        <strong>{{ progress }}%</strong>
      </div>
      <div class="track"><div :style="{ width: progress + '%' }"></div></div>
      <div class="stats">
        <span
          >已完成 <b>{{ finished }}</b> / 19 题</span
        ><span title="最近一次整题全对的题数占已提交题数的比例"
          >正确率 <b>{{ accuracy }}%</b></span
        ><span
          >错题 <b>{{ wrongs.length }}</b></span
        >
      </div>
    </article>
    <button class="panel feature" @click="$emit('exam')">
      <i><Clock3 /></i>
      <div>
        <h3>模拟考试</h3>
        <small>全卷 19 题 · 满分 95 分</small>
      </div>
      <ArrowUpRight />
    </button>
    <button class="panel feature green" @click="openQuestion(1, 'review')">
      <i><BookOpen /></i>
      <div>
        <h3>知识点复习</h3>
        <small>看图解，学原理与例题</small>
      </div>
      <ArrowUpRight />
    </button>
  </section>
</template>
