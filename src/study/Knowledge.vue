<script setup lang="ts">
import { computed } from 'vue';
import { BookOpen, ArrowRight } from 'lucide-vue-next';
import { bank } from '../bank';
import { w, topics, guide, at } from './model';
import { topic, openQuestion } from '../store';
import Blocks from './Blocks.vue';
import Rows from './Rows.vue';
const g = computed(() => guide[w.topic]);
const rows = computed(() => at(w.topic));
const parts = [
  ['S', '简答考点'],
  ['C', '计算考点'],
  ['M', '其他掌握点'],
];
const remarks: Record<string, string> = {
  S17: '先按位序 A、B、C、D 读屏蔽字。零位越少，能打断它的设备越少，故处理顺序 D ＞ A ＞ C ＞ B。0～5 μs 为主程序；5～10 B 先做 5 μs；10～30 D 抢占；A 与 C 分别在 20、30 到达，待 D 返回后按顺序 30～50 做 A、50～70 做 C、70～85 补完 B 的 15 μs，85 后回主程序。四份服务共 80 μs。两份原题库均未收录这道轨迹题。',
  S09: '老师在此节末尾也附有芯片扩展例图。原顺序保留，扩展题请同时参阅 S08。题库中几个等号后缺少幂次的地方，详见各题独立推导。',
  S11: '写入数据的目的地是 MAR 指定的主存单元 M[MAR]。原文“ MDR→MAR ”容易误解为把数据写到地址寄存器里。',
  S01: '按经典共享通路模型比较。共享主存不要求指令字长一定等于数据字长，实际机器可分多次取指。',
  S02: '本课按五级作答。简答 41 的六级答案将底部的逻辑门与微代码分列。',
  M02: '原文写作“DMA存储器”。此处指 DRAM 动态存储器刷新，DMA 是直接存储器访问方式。',
  C22: '线速与有效数据率要分开。二进制时每码元携带一位，波特率单位为 Bd。图中 120 个字符每秒对应 1200 Bd，净数据为 840 bit/s。',
  C26: '老师这里举五段流水的例子。计算 34 题给定四段，不能照搬五段图。',
  C27: '直接控制是一命令一位。分组时每组还要表示空操作，所需位数才是 ⌈log₂(n＋1)⌉。',
};
</script>
<template>
  <main class="wrap station knowledge">
    <aside class="panel syllabus">
      <h3><BookOpen />知识点复习</h3>
      <select
        aria-label="选择知识点"
        :value="w.topic"
        @change="topic(($event.target as HTMLSelectElement).value)"
      >
        <option v-for="k in topics" :value="k">{{ k }} {{ guide[k].title }}</option>
      </select>
      <nav>
        <section v-for="[type, title] in parts">
          <b>{{ title }}</b
          ><button
            v-for="k in topics.filter((x) => x[0] === type)"
            :class="{ active: w.topic === k }"
            @click="topic(k)"
          >
            {{ k }}　{{ guide[k].title }}
          </button>
        </section>
      </nav>
    </aside>
    <article :key="w.topic" class="guide-page">
      <div class="panel guide-head">
        <div class="eyebrow">{{ w.topic }} · 第 {{ g.chapter }} 章</div>
        <h2>{{ g.title }}</h2>
        <p v-if="w.topic[0] === 'C'" class="note">
          {{ g.must ? '原文标注“必考”。' : '' }}计算题每组只选一类，19～20 二选一，21～22 二选一，23～27
          五选一。
        </p>
        <p v-if="remarks[w.topic]" class="quick">学习提示　{{ remarks[w.topic] }}</p>
        <details v-if="w.topic.startsWith('C')" class="teacher">
          <summary>老师的计算题选题规则</summary>
          <p>
            计算题1从19、20两个题型中二选一<br />计算题2从21、22两个题型中二选一<br />计算题3从23-27五个题型中五选一
          </p>
        </details>
        <details class="teacher" :open="!rows.length && w.topic[0] !== 'M'">
          <summary>老师原文与例题 <small>范围文件 · 含参考答案</small></summary>
          <Blocks role="老师材料" :blocks="g.blocks" />
        </details>
      </div>
      <section v-for="type in ['short', 'calc']">
        <template v-if="rows.some((q) => q.kind === type)"
          ><h3>{{ type === 'short' ? '简答原题' : '计算原题' }}</h3>
          <Rows :list="rows.filter((m) => m.kind === type)"
        /></template>
      </section>
      <p v-if="!rows.length" class="panel no-origin">暂未找到对应题库原题</p>
      <section v-if="g.links.length">
        <h3>连线仿题 · 图解复习</h3>
        <button v-for="id in g.links" class="panel guide-link" @click="openQuestion(id, 'review')">
          第 {{ id }} 题　{{ bank[id - 1].title }}<ArrowRight />
        </button>
      </section>
      <button
        v-if="topics.indexOf(w.topic) < topics.length - 1"
        class="outline next"
        @click="topic(topics[topics.indexOf(w.topic) + 1])"
      >
        下一考点<ArrowRight />
      </button>
    </article>
  </main>
</template>
