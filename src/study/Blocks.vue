<script setup lang="ts">
import { ref } from 'vue';
import { X, ZoomIn, ZoomOut } from 'lucide-vue-next';
import type { Blocks } from './model';
defineProps<{ blocks: Blocks; role: string }>();
const preview = ref<HTMLDialogElement>(),
  pic = ref(''),
  scale = ref(1);
function url(name: string) {
  return (window as any).__localFigures?.[name] || './figures/' + name;
}
function open(name: string) {
  pic.value = name;
  scale.value = 1;
  preview.value?.showModal();
}
function tokens(t: string) {
  return t.split(/(\{\{[a-z0-9.]+\}\})/).filter(Boolean);
}
</script>
<template>
  <div class="original" :data-role="role">
    <template v-for="(line, k) in blocks" :key="k">
      <div class="table-scroll" v-if="typeof line !== 'string'">
        <table>
          <tbody>
            <tr v-for="(row, r) in line" :key="r">
              <td v-for="(v, j) in row" :key="j" v-html="v" />
            </tr>
          </tbody>
        </table>
      </div>
      <div class="rawline" v-else>
        <template v-for="(piece, i) in tokens(line)" :key="i">
          <button
            v-if="piece.startsWith('{{')"
            :class="['sourcepic', { pixel: piece.endsWith('gif}}') }]"
            :aria-label="'放大' + role + '原图'"
            @click="open(piece.slice(2, -2))"
          >
            <img :src="url(piece.slice(2, -2))" :alt="role + '原图'" /><ZoomIn
              v-if="!piece.endsWith('gif}}')"
            />
          </button>
          <span v-else v-html="piece" />
        </template>
      </div>
    </template>
  </div>
  <dialog ref="preview" class="preview raw-preview" @click.self="preview?.close()">
    <div class="between">
      <b>{{ role }}原图</b>
      <div class="actions">
        <button aria-label="缩小原图" class="icon" @click="scale = Math.max(1, scale - 0.5)">
          <ZoomOut /></button
        ><button aria-label="放大原图" class="icon" @click="scale = Math.min(5, scale + 0.5)">
          <ZoomIn /></button
        ><button aria-label="关闭原图" class="icon" @click="preview?.close()"><X /></button>
      </div>
    </div>
    <div class="large-view">
      <img v-if="pic" :src="url(pic)" :style="{ width: scale * 100 + '%' }" :alt="role + '放大图'" />
    </div>
  </dialog>
</template>
