<script setup lang="ts">
import { computed } from 'vue'
import type { Question } from '../bank'
import type { Attempt } from '../engine'
import { letter, pad } from '../engine'
import Diagram from './Diagram.vue'
import { Lightbulb } from 'lucide-vue-next'
const props = defineProps<{ q: Question; a: Attempt }>()
const ordered = computed(() => props.a.left.map((id) => props.q.items.find((m) => m[0] === id)!))
const titles = [
  '标准答案',
  '逐图讲解',
  '从零基础理解',
  '工作原理',
  '核心区别对照表',
  '考试快速判断技巧',
  '典型例题',
  '常见错误与易混淆点',
  '考前速记',
]
</script>
<template>
  <div class="lesson">
    <section v-for="(heading, n) in titles" :key="heading">
      <h3>
        <em>{{ pad(n + 1) }}</em
        >{{ heading }}
      </h3>
      <div v-if="n === 0" class="keys">
        <span v-for="(id, i) in a.left" :key="id">{{ i + 1 }} → {{ letter(a.right.indexOf(id)) }}</span>
      </div>
      <template v-if="n === 1"
        ><div v-for="([id, name, why], i) in ordered" :key="id" class="explain-row">
          <div class="mini"><Diagram :code="id" :title="'图 ' + (i + 1) + ' · ' + name" /></div>
          <div>
            <b>图 {{ i + 1 }} · {{ letter(a.right.indexOf(id)) }}　{{ name }}</b>
            <p>{{ why }}</p>
          </div>
        </div></template
      >
      <p v-if="n === 2">{{ q.basic }}</p>
      <template v-if="n === 3"
        ><ol>
          <li v-for="t in q.steps" :key="t">{{ t }}</li>
        </ol>
        <div v-if="q.extra" class="extra"><Diagram :code="q.extra" :title="q.title + ' · 原理图'" /></div
      ></template>
      <div class="table-scroll" v-if="n === 4">
        <table>
          <tbody>
            <tr v-for="(row, r) in q.table" :key="r">
              <component :is="r ? 'td' : 'th'" v-for="(cell, i) in row" :key="i">{{ cell }}</component>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="n === 5" class="note"><Lightbulb />{{ q.tip }}</div>
      <div v-if="n === 6" class="worked">
        <b>{{ q.example[0] }}</b>
        <p v-for="line in q.example.slice(1)" :key="line">{{ line }}</p>
      </div>
      <ul v-if="n === 7">
        <li v-for="err in q.errors" :key="err">{{ err }}</li>
      </ul>
      <p class="remember" v-if="n === 8">{{ q.memory }}</p>
    </section>
  </div>
</template>
