<script setup lang="ts">
import { computed, nextTick, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import Diagram from './Diagram.vue'
import { letter, pair, type Attempt } from '../engine'
import type { Question } from '../bank'
import { Check, X } from 'lucide-vue-next'
const props = defineProps<{ q: Question; a: Attempt; answer: boolean; locked: boolean }>()
const board = ref<HTMLElement>()
const selected = ref(''),
  rightStart = ref('')
const terms = computed(() => Object.fromEntries(props.q.items))
const links = computed(() =>
  props.answer ? Object.fromEntries(props.a.left.map((id) => [id, id])) : props.a.links,
)
function origin(to: string) {
  return props.a.left.find((id) => links.value[id] === to) || ''
}
function state(id: string) {
  if (!links.value[id]) return ''
  return props.locked ? (id === links.value[id] ? 'ok' : 'bad') : 'linked'
}
function reset() {
  selected.value = ''
  rightStart.value = ''
  dragId = ''
  ghost.value = ''
}
function chooseLeft(id: string) {
  if (props.locked || Date.now() < suppress) return
  if (rightStart.value) {
    pair(props.a, id, rightStart.value)
    reset()
    return
  }
  selected.value = selected.value === id ? '' : id
}
function chooseRight(id: string) {
  if (props.locked) return
  if (selected.value) {
    pair(props.a, selected.value, id)
    reset()
    return
  }
  rightStart.value = rightStart.value === id ? '' : id
}
const wires = ref<{ d: string; kind: string; from: string; to: string }[]>([])
const ghost = ref('')
function point(index: number, side: string) {
  const r = board.value!.getBoundingClientRect(),
    p = board.value!.querySelectorAll('.' + side + ' .socket')[index].getBoundingClientRect()
  return { x: p.x + p.width / 2 - r.x, y: p.y + p.height / 2 - r.y }
}
function curve(p: { x: number; y: number }, q: { x: number; y: number }) {
  const w = (q.x - p.x) * 0.46
  return (
    'M' +
    p.x +
    ' ' +
    p.y +
    ' C' +
    (p.x + w) +
    ' ' +
    p.y +
    ',' +
    (q.x - w) +
    ' ' +
    q.y +
    ',' +
    q.x +
    ' ' +
    q.y
  )
}
function draw() {
  if (!board.value) return
  const paths = []
  for (const [from, to] of Object.entries(links.value)) {
    const a = props.a.left.indexOf(from),
      b = props.a.right.indexOf(to)
    if (a < 0 || b < 0) continue
    paths.push({ from, to, d: curve(point(a, 'fig'), point(b, 'term')), kind: state(from) })
  }
  wires.value = paths
}
let ro: ResizeObserver
onMounted(() => {
  ro = new ResizeObserver(draw)
  ro.observe(board.value!)
  board.value!.querySelectorAll('.fig,.term').forEach((el) => ro.observe(el))
  document.fonts.ready.then(draw)
  window.addEventListener('resize', draw)
  draw()
})
watch(
  [links, () => props.locked, () => props.a],
  () => {
    reset()
    nextTick(draw)
  },
  { deep: true, flush: 'post' },
)
onBeforeUnmount(() => {
  ro.disconnect()
  window.removeEventListener('resize', draw)
  unbind()
})
let dragId = '',
  startX = 0,
  startY = 0,
  suppress = 0
function down(ev: PointerEvent, id: string) {
  suppress = 0
  if (props.locked || ev.pointerType === 'touch' || ev.button !== 0) return
  dragId = id
  startX = ev.clientX
  startY = ev.clientY
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
  window.addEventListener('pointercancel', cancel)
}
function unbind() {
  window.removeEventListener('pointermove', move)
  window.removeEventListener('pointerup', up)
  window.removeEventListener('pointercancel', cancel)
}
function cancel() {
  reset()
  unbind()
}
function move(ev: PointerEvent) {
  if (!dragId || (!ghost.value && Math.hypot(ev.clientX - startX, ev.clientY - startY) < 5)) return
  const r = board.value!.getBoundingClientRect()
  selected.value = dragId
  rightStart.value = ''
  ghost.value = curve(point(props.a.left.indexOf(dragId), 'fig'), {
    x: ev.clientX - r.x,
    y: ev.clientY - r.y,
  })
}
function up(ev: PointerEvent) {
  unbind()
  if (ghost.value) {
    const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest<HTMLElement>('.term')
    if (el && board.value?.contains(el)) pair(props.a, dragId, props.a.right[Number(el.dataset.pos)])
    suppress = Date.now() + 80
    reset()
  }
  dragId = ''
}
defineExpose({ reset })
</script>
<template>
  <div ref="board" class="board" :class="{ dense: a.left.length > 4, locked }" @keydown.esc="reset">
    <svg class="wires" aria-hidden="true">
      <g v-for="w in wires" :key="w.from">
        <path :d="w.d" class="halo" />
        <path :d="w.d" :class="w.kind" class="wire" />
      </g>
      <path v-if="ghost" :d="ghost" class="ghost" />
    </svg>
    <template v-for="(id, i) in a.left" :key="id">
      <div
        class="fig"
        :class="[state(id), { selected: selected === id }]"
        :style="{ gridRow: i + 1 }"
        role="button"
        :tabindex="locked ? -1 : 0"
        :aria-label="'图 ' + (i + 1) + (links[id] ? ' 已连 ' + letter(a.right.indexOf(links[id])) : '')"
        :aria-pressed="selected === id"
        @pointerdown="down($event, id)"
        @click="chooseLeft(id)"
        @keydown.enter.self.prevent="chooseLeft(id)"
        @keydown.space.self.prevent="chooseLeft(id)"
      >
        <span class="figure-num">{{ i + 1 }}</span>
        <Diagram :code="id" :title="'图 ' + (i + 1) + ' · ' + q.title" />
        <span class="socket"></span>
        <span class="pair-tag" v-if="links[id]">{{ letter(a.right.indexOf(links[id])) }}</span>
      </div>
      <button
        class="term"
        :data-pos="i"
        :style="{ gridRow: i + 1 }"
        :class="[state(origin(a.right[i])), { selected: rightStart === a.right[i] }]"
        @click="chooseRight(a.right[i])"
        :aria-disabled="locked"
      >
        <span class="socket"></span><span class="abc">{{ letter(i) }}</span
        ><span>{{ terms[a.right[i]] }}</span>
        <component
          v-if="locked && origin(a.right[i])"
          :is="origin(a.right[i]) === a.right[i] ? Check : X"
          class="mark"
        />
      </button>
    </template>
  </div>
  <div class="selection" v-if="(selected || rightStart) && a.left.length > 4 && !ghost">
    <span>{{
      selected
        ? '已选图 ' + (a.left.indexOf(selected) + 1) + '，请选择右侧名称'
        : '已选 ' + letter(a.right.indexOf(rightStart)) + '，请选择左侧图形'
    }}</span>
    <button @click="reset">取消</button>
  </div>
</template>
