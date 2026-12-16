<script setup lang="ts">
import { ref, computed } from 'vue';
import {
  ChevronLeft,
  ChevronRight,
  Star,
  BookMarked,
  Lightbulb,
  Eye,
  ArrowRight,
  BookOpen,
} from 'lucide-vue-next';
import { dict, notes, guide, w, toggle, ratings, rate } from './model';
import { learn, go, topic } from '../store';
import Blocks from './Blocks.vue';
const props = defineProps<{ id: string; paper?: boolean; review?: boolean }>();
const m = computed(() => dict[props.id]);
const n = computed(() => notes[props.id]);
const variant = ref(0),
  hint = ref(0),
  reveal = ref(false),
  detail = ref(false);
const source = computed(() => m.value.sources[variant.value]);
const recite = computed(() => !props.paper && w.recite && m.value.kind === 'short');
const calc = computed(() => m.value.kind === 'calc');
const index = computed(() => w.list.indexOf(props.id));
const answer = computed(() => props.review || (!props.paper && reveal.value));
const draft = computed({
  get: () => (props.paper ? w.test.draft : w.draft)[props.id] || '',
  set: (t) => ((props.paper ? w.test.draft : w.draft)[props.id] = t),
});
function step(by: number) {
  const id = w.list[index.value + by];
  if (id) learn(id, w.list, w.recite);
  else go(calc.value ? 'calc' : 'short');
}
const levels = computed(() =>
  recite.value
    ? ([
        [3, '会背'],
        [1, '模糊'],
        [0, '不会背'],
      ] as const)
    : ratings.map((name, i) => [i, name] as const).reverse(),
);
function uncover() {
  reveal.value = !reveal.value;
  detail.value = !recite.value;
}
</script>
<template>
  <main class="station desk" :class="paper ? 'inner' : 'wrap'">
    <div v-if="!paper" class="between desk-trail">
      <button class="text-button" @click="go(calc ? 'calc' : 'short')">
        <ChevronLeft />{{ calc ? '计算' : '简答' }}专项</button
      ><span>{{ recite ? '背诵模式 · ' : '' }}{{ index + 1 }} / {{ w.list.length }}</span>
      <button
        class="text-button"
        v-if="!calc"
        @click="
          w.recite = !w.recite;
          reveal = false;
        "
      >
        {{ recite ? '切换作答' : '切换背诵' }}
      </button>
    </div>
    <div class="desk-grid">
      <div class="workarea">
        <article class="panel task">
          <div class="between">
            <span class="source-label">{{ source.file }} · 第 {{ source.number }} 题</span>
            <div v-if="!paper || review" class="actions">
              <button
                class="icon"
                :class="{ favorite: w.stars.includes(id) }"
                aria-label="收藏原题"
                @click="toggle(w.stars, id)"
              >
                <Star />
              </button>
              <button class="text-button" @click="toggle(w.errors, id)">
                <BookMarked />{{ w.errors.includes(id) ? '移出错题' : '加入错题' }}
              </button>
            </div>
          </div>
          <h2>{{ paper && !review ? '原题作答' : m.title }}</h2>
          <div class="source-options">
            <small>{{ source.difficulty }}　{{ m.priority }}</small>
            <template v-if="m.sources.length > 1"
              ><small>同题原文</small
              ><button
                v-for="(record, i) in m.sources"
                :class="{ chosen: variant === i }"
                @click="variant = i"
              >
                第 {{ record.number }} 题
              </button></template
            >
          </div>
          <Blocks :blocks="source.q" role="题干" />
          <div v-if="review" class="my-answer">
            <b>我的作答</b>
            <p>{{ draft || '未作答' }}</p>
          </div>
          <textarea
            v-else-if="!recite"
            v-model="draft"
            :aria-label="calc ? '计算草稿' : '我的作答'"
            :placeholder="calc ? '写下已知条件、公式和推导过程…' : '试着用自己的话回答，草稿会自动保存…'"
          />
          <div v-if="!paper" class="tools2">
            <button v-if="calc && !answer" class="outline" @click="hint < 3 ? hint++ : uncover()">
              <Lightbulb />{{ ['考点提示', '公式提示', '第一步提示', '展示解答'][hint] }}
            </button>
            <button class="primary" @click="uncover">
              <Eye />{{ answer ? '收起答案' : recite ? '翻看答案与关键词' : '查看答案与解析' }}
            </button>
          </div>
          <div class="quick hints" v-if="hint && !answer && !paper">
            <p>考点　{{ m.tags[0] }} {{ guide[m.tags[0]].title }}</p>
            <p v-if="hint > 1">公式　{{ n.formula }}</p>
            <p v-if="hint > 2">起步　{{ n.steps[0] }}</p>
          </div>
        </article>
        <template v-if="answer">
          <article class="panel solution">
            <h3>
              原题库标准答案 <small>第 {{ source.number }} 题</small>
            </h3>
            <Blocks :blocks="source.a" role="答案" />
            <template v-if="source.exp.length"
              ><h4>原有答案解析</h4>
              <Blocks :blocks="source.exp" role="原解析"
            /></template>
            <div v-if="m.issue" class="issue">
              <b>答案疑点／勘误说明 · 需人工复核</b>
              <p>{{ m.issue }}</p>
            </div>
            <p class="valid" v-else>已核验 · 原答案与独立复算或原理核对一致</p>
          </article>
          <article class="panel solution">
            <div class="between">
              <h3>教学解析</h3>
              <small>独立讲解 · 与原答分列</small>
            </div>
            <div v-if="!recite || detail || review">
              <h4>{{ m.tags[0] }}　{{ guide[m.tags[0]].title }}</h4>
              <p>{{ n.concept }}</p>
              <template v-if="n.known.length"
                ><h4>已知条件</h4>
                <div class="table-scroll">
                  <table>
                    <tbody>
                      <tr v-for="v in n.known">
                        <th>{{ v.split('=')[0] }}</th>
                        <td>{{ v.split('=').slice(1).join('=') }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div></template
              >
              <h4>{{ calc ? '原理与解题思路' : '从基础理解' }}</h4>
              <p>{{ n.formula }}</p>
              <p>{{ n.plan }}</p>
              <h4>{{ calc ? '逐步推导' : '工作原理与分点说明' }}</h4>
              <ol>
                <li v-for="step in n.steps">
                  <span v-if="!step.includes('\n')">{{ step }}</span
                  ><template v-else
                    >{{ step.split('\n')[0] }}
                    <pre>{{ step.split('\n').slice(1).join('\n') }}</pre>
                  </template>
                </li>
              </ol>
            </div>
            <template v-if="!calc"
              ><h4>得分关键词</h4>
              <div class="keywords">
                <span v-for="t in n.keys">{{ t }}</span>
              </div></template
            >
            <button class="outline" v-if="recite && !detail" @click="detail = true">展开完整讲解</button>
            <template v-else>
              <h4>{{ calc ? '考场书写参考' : '考场背诵版' }}</h4>
              <p class="remember">{{ n.answer }}</p>
              <h4>常见错误</h4>
              <p>{{ n.pit }}</p>
              <h4>{{ calc ? '同类题模板' : '一分钟速记' }}</h4>
              <p>{{ n.tip }}</p>
              <h4>关联知识点</h4>
              <button class="text-button" v-for="k in m.tags" @click="topic(k)">
                {{ k }} {{ guide[k].title }}<ArrowRight />
              </button>
            </template>
          </article>
          <div class="panel evaluation">
            <b>{{ recite ? '背诵反馈' : '对照答案自评' }}</b>
            <div class="actions">
              <button
                v-for="[v, label] in levels"
                :class="(paper ? w.test.ratings : w.ratings)[id] === v ? 'primary' : 'outline'"
                @click="rate(id, v, !!paper)"
              >
                {{ label }}
              </button>
            </div>
            <small>模糊或不熟悉会加入错题本，基本掌握以上移出。</small>
          </div>
        </template>
        <div class="step between" v-if="!paper">
          <button class="outline" :disabled="index <= 0" @click="step(-1)"><ChevronLeft />上一题</button
          ><button class="outline" @click="step(1)">
            {{ index === w.list.length - 1 ? '结束本轮' : '下一题' }}<ChevronRight />
          </button>
        </div>
      </div>
      <aside v-if="!paper" class="panel list-side">
        <h3><BookOpen />本轮题目</h3>
        <select
          aria-label="本轮题目"
          :value="id"
          @change="learn(($event.target as HTMLSelectElement).value, w.list, w.recite)"
        >
          <option v-for="(key, i) in w.list" :value="key">{{ i + 1 }}　{{ dict[key].title }}</option>
        </select>
        <nav>
          <button
            v-for="(key, i) in w.list"
            :class="{ active: key === id }"
            @click="learn(key, w.list, w.recite)"
          >
            {{ i + 1 }}　{{ dict[key].title }}
          </button>
        </nav>
      </aside>
    </div>
  </main>
</template>
