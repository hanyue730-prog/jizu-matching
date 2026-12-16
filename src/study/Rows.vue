<script setup lang="ts">
import { Star, ChevronRight } from 'lucide-vue-next';
import { w, srcLabel, toggle, ratings, type Item } from './model';
import { learn } from '../store';
const props = defineProps<{ list: Item[]; recite?: boolean }>();
</script>
<template>
  <div class="question-rows">
    <div v-for="m in list" :key="m.id" class="between">
      <button
        class="line-item"
        @click="
          learn(
            m.id,
            list.map((i) => i.id),
            recite,
          )
        "
      >
        <span class="id-label">{{ m.tags[0] }}</span
        ><span class="line-name"
          >{{ m.title
          }}<small
            >{{ srcLabel(m) }}　{{ m.priority }} · {{ m.sources[0].difficulty }}
            <em v-if="!m.verified"> · 需复核</em></small
          ></span
        >
        <small class="stage">{{ ratings[w.ratings[m.id]] || '未自评' }}</small
        ><ChevronRight />
      </button>
      <button
        class="icon"
        :class="{ favorite: w.stars.includes(m.id) }"
        aria-label="收藏原题"
        @click="toggle(w.stars, m.id)"
      >
        <Star />
      </button>
    </div>
  </div>
</template>
