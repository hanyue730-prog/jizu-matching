<script setup lang="ts">
import { ref, computed, nextTick, watch } from 'vue';
import {
  BookOpen,
  House,
  BookMarked,
  Star,
  Share2,
  X,
  Flag,
  Link2,
  Check,
  Clock3,
} from 'lucide-vue-next';
import {
  s,
  go,
  isExam,
  beginExam,
  finishExam,
  completedExam,
  message,
  notify,
  storageFailed,
} from './store';
import { w, full } from './study/model';
import Dashboard from './study/Dashboard.vue';
import Browse from './study/Browse.vue';
import Desk from './study/Desk.vue';
import Knowledge from './study/Knowledge.vue';
import Exams from './study/Exams.vue';
import Library from './components/Library.vue';
import Report from './components/Report.vue';
import Training from './components/Training.vue';
const popup = ref<HTMLDialogElement>(),
  modal = ref(''),
  shareText = ref(''),
  copyField = ref<HTMLInputElement>();
const file = location.protocol === 'file:';
const nav = {
  home: '首页',
  match: '连线专项',
  short: '简答专项',
  calc: '计算专项',
  mocks: '模拟考试',
  guide: '知识点复习',
  collection: '我的收藏',
  wrongbook: '错题本',
} as const;
const inTest = computed(() => isExam.value || w.test.active);
const question = computed(() => s.page === 'question');
async function open(which: string) {
  modal.value = which;
  await nextTick();
  popup.value?.showModal();
}
watch(
  () => s.page,
  () => popup.value?.close(),
);
async function share() {
  const base = location.href.split('#')[0].split('?')[0];
  shareText.value =
    base +
    (question.value
      ? '#/q/' + s.id
      : s.page === 'study'
        ? '#/study/' + w.current
        : s.page === 'guide'
          ? '#/guide/' + w.topic
          : '#/home');
  if (file) return open('copy');
  try {
    await navigator.clipboard.writeText(shareText.value);
    notify(question.value ? '本题链接已复制' : '网站链接已复制');
  } catch {
    await open('copy');
    copyField.value?.select();
  }
}
function confirm() {
  popup.value?.close();
  if (modal.value === 'start') beginExam();
  if (modal.value === 'finish') finishExam();
}
</script>
<template>
  <header>
    <div class="wrap top">
      <button class="brand" @click="!inTest && go('home')" aria-label="学习首页">
        <svg width="35" height="35" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect width="36" height="36" rx="10" fill="#bc673f" />
          <g stroke="#fff9ed" stroke-width="2" stroke-linecap="round">
            <path d="M10 11h3c6 0 4 14 10 14h3M10 25h3c6 0 4-14 10-14h3" />
            <circle
              v-for="p in [
                [9, 11],
                [9, 25],
                [27, 11],
                [27, 25],
              ]"
              :key="p.join()"
              :cx="p[0]"
              :cy="p[1]"
              r="2"
              fill="#fff9ed"
            />
          </g>
        </svg>
        计组工作站
      </button>
      <nav v-if="!inTest" class="main-nav">
        <button
          v-for="(label, id) in nav"
          :key="id"
          :class="{ active: s.page === id || (id === 'match' && question) }"
          @click="go(id)"
        >
          {{ label }}
        </button>
      </nav>
      <div v-if="!inTest" class="actions header-buttons">
        <button v-if="s.exam[1]?.sent && s.page === 'match'" class="text-button" @click="go('report')">
          上次成绩
        </button>
        <button class="outline share" @click="share">
          <Share2 />{{
            question || s.page === 'study' ? '分享本题' : s.page === 'guide' ? '分享考点' : '分享网站'
          }}
        </button>
      </div>
      <div v-else class="exam-title"><Clock3 />模拟考试进行中</div>
    </div>
  </header>
  <div v-if="storageFailed || full" class="warn">此浏览器限制本地存储，学习记录可能无法保留。</div>
  <Training v-if="question" @finish="open('finish')" @share="share" />
  <Report v-else-if="s.page === 'report'" @exam="open('start')" />
  <Dashboard v-else-if="s.page === 'home'" />
  <Browse v-else-if="s.page === 'short' || s.page === 'calc'" :key="s.page" :kind="s.page" />
  <Desk v-else-if="s.page === 'study'" :key="w.current" :id="w.current" />
  <Knowledge v-else-if="s.page === 'guide'" />
  <Exams v-else-if="['mocks', 'paper', 'summary'].includes(s.page)" @exam="open('start')" />
  <Library v-else :key="s.page" @exam="open('start')" />
  <dialog ref="popup" class="modal" @click.self="popup?.close()">
    <div class="between">
      <h2>
        {{
          modal === 'start'
            ? '模拟考试'
            : modal === 'finish'
              ? '确认交卷'
              : file
                ? '分享离线版'
                : '复制链接'
        }}
      </h2>
      <button class="icon" aria-label="关闭" @click="popup?.close()"><X /></button>
    </div>
    <template v-if="modal === 'copy'">
      <p v-if="file">
        请把整个 HTML 文件发给同学，用浏览器打开。此文件的本机路径仅你能访问。{{
          question ? '本题为第 ' + s.id + ' 题，可从目录进入。' : ''
        }}
      </p>
      <template v-else
        ><p>浏览器限制了自动复制，请选中下方网址复制。</p>
        <input readonly ref="copyField" :value="shareText" @click="copyField?.select()"
      /></template>
    </template>
    <template v-else>
      <p v-if="modal === 'start'">
        共 19 题，不限时。考试期间隐藏答案和解析，可自由换题。交卷后更新学习记录和错题本。{{
          s.exam[1]?.sent ? '开始后将替换上次考试记录。' : ''
        }}
      </p>
      <p v-else>
        已完成 {{ completedExam }} / 19 题。{{
          completedExam < 19 ? '还有 ' + (19 - completedExam) + ' 题未连完，未连接的部分计 0 分。' : ''
        }}交卷后可查看逐题解析。
      </p>
      <div class="note">
        每题 5 分 × 正确组数 ÷ 本题总组数。满分 95 分，百分制成绩为总分 ÷ 95 × 100。
      </div>
      <div class="actions">
        <button class="outline" @click="popup?.close()">
          {{ modal === 'start' ? '取消' : '继续答题' }}</button
        ><button class="primary" @click="confirm">
          {{ modal === 'start' ? '开始考试' : '确认交卷' }}
        </button>
      </div>
    </template>
  </dialog>
  <div v-if="message" class="toast" role="status"><Check />{{ message }}</div>
</template>
