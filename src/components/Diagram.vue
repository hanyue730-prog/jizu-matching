<script setup lang="ts">
import { ref } from 'vue'
import { Maximize2, ZoomIn, ZoomOut, X } from 'lucide-vue-next'
import { diagrams } from '../diagrams'
import { paths } from '../diagrams/processor'
defineProps<{ code: string; title: string }>()
const dialog = ref<HTMLDialogElement>()
const scale = ref(1)
function open() {
  scale.value = 1
  dialog.value?.showModal()
}
</script>
<template>
  <span v-if="paths[code]" class="readable-flow"
    ><span v-for="(label, i) in paths[code]" :key="i">{{ label }}</span></span
  >
  <span class="drawing" v-html="diagrams[code]" role="img" :aria-label="title" />
  <button class="zoom" aria-label="放大示意图" title="放大示意图" @click.stop="open" @pointerdown.stop>
    <Maximize2 />
  </button>
  <Teleport to="body">
    <dialog ref="dialog" class="preview" @click.self="dialog?.close()">
      <div class="between">
        <b>{{ title }}</b>
        <div class="actions">
          <button
            class="icon"
            aria-label="缩小"
            @click="scale = Math.max(1, scale - 0.5)"
            :disabled="scale === 1"
          >
            <ZoomOut /></button
          ><button
            class="icon"
            aria-label="放大"
            @click="scale = Math.min(4, scale + 0.5)"
            :disabled="scale === 4"
          >
            <ZoomIn /></button
          ><button class="icon" aria-label="关闭" @click="dialog?.close()"><X /></button>
        </div>
      </div>
      <small v-if="scale > 1" class="pan">左右滑动查看放大后的图形</small>
      <div class="large-view"><div v-html="diagrams[code]" :style="{ width: scale * 100 + '%' }" /></div>
    </dialog>
  </Teleport>
</template>
