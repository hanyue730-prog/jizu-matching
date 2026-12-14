<script setup lang="ts">
import { onMounted, ref, watch, nextTick } from 'vue'
import { Check, Star, AlertCircle, List, X } from 'lucide-vue-next'
import { bank } from '../bank'
import { pad } from '../engine'
import { s, queue, openQuestion, status, isExam, completedExam, finished } from '../store'
const emit = defineEmits(['close'])
const nav = ref<HTMLElement>()
const sync = () =>
  nextTick(() => {
    const el = nav.value?.querySelector<HTMLElement>('.current')
    if (el && nav.value) nav.value.scrollTop = el.offsetTop - nav.value.clientHeight / 2
  })
function jump(id:number) {
  openQuestion(id, s.mode)
  emit('close')
}
onMounted(sync)
watch(() => s.id, sync)
</script>
<template>
  <aside class="directory panel">
    <div class="between">
      <h3><List />题目目录</h3>
      <button class="icon mobile" aria-label="关闭目录" @click="emit('close')"><X /></button
      ><small v-if="queue.length === 19"
        >{{ isExam ? '答完' : '完成' }} {{ isExam ? completedExam : finished }} / 19</small
      >
    </div>
    <nav ref="nav">
      <button
        v-for="id in queue"
        :key="id"
        :class="[{ current: s.id === id }, status(id)]"
        @click="jump(id)"
      >
        <span>{{ pad(id) }}</span
        ><span :title="bank[id - 1].title">{{
          bank[id - 1].title
            .replace('存储器的三种刷新策略', '刷新策略')
            .replace('与主存的三种映射方式', '与主存映射')
            .replace('主机与 I/O 设备交换数据的控制方式', '主机与 I/O 数据交换')
            .replace('串行进位与并行进位加法器', '加法器的进位方式')
        }}</span>
        <Star v-if="s.stars.includes(id)" class="saved" />
        <Check v-if="status(id) === 'ok'" class="ok" /><AlertCircle
          v-else-if="status(id) === 'bad'"
          class="bad"
        /><i v-else class="state-dot" />
      </button>
    </nav>
  </aside>
</template>
