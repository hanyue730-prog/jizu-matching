import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFileSync as read, writeFileSync as save, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const data = (k) => JSON.parse(read('src/study/' + k + '.json', 'utf8'));
const items = data('sources'),
  guides = data('guide'),
  notes = data('lessons'),
  out = process.env.SHOTS || 'test-results';
const url = process.env.SITE || 'http://127.0.0.1:4173/';
const file = pathToFileURL(process.cwd() + '/offline/计组·期末复习工作站.html').href;
const records = [],
  errors = [],
  seen = new Set();
function log(t) {
  records.push(t);
  console.log(t);
}
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: process.env.BROWSER || 'chrome' });
async function context(width) {
  const p = await browser.newPage({
    viewport: { width, height: width === 390 ? 844 : 970 },
    isMobile: width === 390,
    hasTouch: width === 390,
  });
  p.setDefaultTimeout(7500);
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push([r.status(), r.url()]);
  });
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return p;
}
const go = async (p, h, base = url) => {
  await p.goto(base + '#/' + h);
  await p.locator('main').first().waitFor();
  await p.waitForFunction(() => document.readyState === 'complete');
};
const btn = (p, label) => p.getByRole('button', { name: label, exact: true }).first();
const click = (p, t) => btn(p, t).click();
const state = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('co-study-v2')));
const old = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('co-matching-v1')));
const snap = (p, k, fullPage = false) =>
  p.screenshot({ path: out + '/station-' + k + '.png', fullPage });
async function inspect(p, k) {
  const r = await p.evaluate(async () => {
    const pics = [...document.querySelectorAll('.original img')];
    await Promise.all(pics.map((el) => el.decode()));
    const bad = pics.filter((el) => {
      const a = el.getBoundingClientRect();
      return (
        !el.naturalWidth ||
        (a.width > 0 && Math.abs(a.height - (a.width * el.naturalHeight) / el.naturalWidth) > 1)
      );
    });
    return [
      document.documentElement.scrollWidth - innerWidth,
      bad.length,
      pics.map((i) => i.getAttribute('src').split('/').at(-1)),
    ];
  });
  assert(r[0] <= 1 && r[1] === 0, k + ' ' + JSON.stringify(r).slice(0, 200));
  for (const s of r[2]) if (s.length < 100) seen.add(s);
  return r[2];
}
function images(blocks) {
  return [...JSON.stringify(blocks).matchAll(/\{\{([\da-z.]+)\}\}/g)].map((m) => m[1]);
}
async function submit(p) {
  await click(p, '统一交卷');
  await click(p, '确认交卷');
  await p.locator('.paper-nav').waitFor();
}
try {
  const p = await context(1440);
  if (process.env.LEGACY) {
    await go(p, 'q/3', process.env.LEGACY);
    await p.locator('.fig').first().click();
    await p.locator('.term').first().click();
    await click(p, '收藏本题');
    await p.evaluate(() => {
      let o = JSON.parse(localStorage.getItem('co-matching-v1'));
      o.records = { 1: 0, 2: 3 };
      localStorage.setItem('co-matching-v1', JSON.stringify(o));
    });
    const prev = await old(p);
    await go(p, 'q/3');
    assert.deepEqual((await old(p)).practice, prev.practice);
    assert.deepEqual((await old(p)).stars, [3]);
    assert.equal(await p.locator('.wire').count(), 1);

    await go(p, 'home');
    await p.reload();
    await p.locator('.overview').waitFor();
    assert.deepEqual((await old(p)).records, { 1: 0, 2: 3 });
    await click(p, '错题本');
    assert.equal(await p.locator('.topic').count(), 1);
    log(
      'Old site partial connection and star migrated intact; seeded legacy scores and mistakes retained',
    );
  }
  await go(p, 'short');
  await p.getByLabel('考点', { exact: true }).selectOption('S05');
  assert.equal(await p.locator('.line-item').count(), 1);
  await p.getByText('背诵模式', { exact: true }).click();
  await click(p, '开始背诵');
  assert.equal(await p.locator('textarea,.solution').count(), 0);
  await click(p, '翻看答案与关键词');
  await click(p, '模糊');
  await click(p, '收藏原题');
  await p.reload();
  await p.locator('.task').waitFor();
  assert((await state(p)).stars.includes('S1') && (await state(p)).errors.includes('S1'));
  await click(p, '我的收藏');
  assert.equal(await p.locator('.line-item').count(), 1);
  await click(p, '错题本');
  await p.locator('.line-item').first().click();
  await p.locator('textarea').fill('DRAM 需要刷新');
  await p.reload();
  assert.equal(await p.locator('textarea').inputValue(), 'DRAM 需要刷新');
  await click(p, '查看答案与解析');
  await click(p, '完全掌握');
  assert(!(await state(p)).errors.includes('S1'));
  await go(p, 'calc');
  await p.getByLabel('章节').selectOption('2');
  await p.getByLabel('难度').selectOption('中');
  await p.getByText('只看核心', { exact: true }).click();
  await click(p, '重置');
  await click(p, '随机练习');
  await click(p, '考点提示');
  assert.equal(await p.locator('.hints p').count(), 1);
  await click(p, '公式提示');
  await click(p, '第一步提示');
  assert.equal(await p.locator('.hints p').count(), 3);
  assert.equal(await p.locator('.solution').count(), 0);
  await click(p, '展示解答');
  await p.locator('.solution').first().waitFor();
  log('Topic filters, recitation, rating, favorites, draft reload, wrong-book and 3-stage hints OK');
  let count = 0;
  for (const m of items) {
    await go(p, 'study/' + m.id);
    await p.locator('.source-label').waitFor();
    assert.equal(await p.locator('.solution').count(), 0);
    for (let i = 0; i < m.sources.length; i++) {
      const r = m.sources[i];
      if (i) await p.locator('.source-options button').nth(i).click();
      assert.deepEqual(await inspect(p, m.id + ' stem'), images(r.q));
      await click(p, '查看答案与解析');
      assert.deepEqual(await inspect(p, m.id + ' all'), images([r.q, r.a, r.exp]));
      const raw = await p
        .locator('.original')
        .evaluateAll((els) => els.map((e) => e.textContent.replace(/\s/g, '')));
      const expected = [r.q, r.a, ...(r.exp.length ? [r.exp] : [])].map((a) =>
        a
          .flat(3)
          .join('')
          .replace(/\{\{.*?\}\}|<[^>]+>|\s/g, '')
          .replaceAll('&amp;', '&')
          .replaceAll('&gt;', '>')
          .replaceAll('&lt;', '<'),
      );
      assert.deepEqual(raw, expected, m.id);
      assert.equal(await p.locator('.solution .issue').count(), m.verified ? 0 : 1);
      assert(
        (await p.locator('.solution').last().innerText()).includes(notes[m.id].concept.slice(0, 5)),
      );
      if (!i && ['C6', 'C14', 'S43', 'C34', 'C12', 'S17'].includes(m.id)) await snap(p, m.id, true);
      await click(p, '收起答案');
      count++;
    }
  }
  for (const [k, g] of Object.entries(guides)) {
    await go(p, 'guide/' + k);
    await p.locator('.guide-page').waitFor();
    await p.locator('details.teacher').last().evaluate((e) => (e.open = true));
    assert.deepEqual(await inspect(p, k), images(g.blocks));
    if (k === 'S17' || k === 'C27') await snap(p, 'scope-' + k, true);
  }
  assert.equal(count, 85);
  assert.equal(seen.size, 83);
  log(
    'All 85 original versions checked in 75 entities; all 46 topics; 83/83 media decoded. Text, order, aspect ratio and hidden answers OK',
  );
  await go(p, 'mocks');
  for (const mode of [0, 1, 2]) {
    await p.locator('.switches button').nth(mode).click();
    if (mode !== 1) await p.locator('input[type=number]').first().fill('2');
    await click(p, '开始模拟');
    const test = (await state(p)).test;
    assert.equal(test.ids.length, [2, 3, 9][mode]);
    assert(test.ids.every((k) => k[0] === 'L' || items.find((m) => m.id === k).verified));
    if (mode !== 0) {
      const groups = test.ids
        .map((k) => items.find((m) => m.id === k)?.tags[0])
        .filter((t) => t?.startsWith('C'))
        .map((v) => Number(v.slice(1)));
      assert(
        groups.length === 3 && groups[0] <= 20 && groups[1] >= 21 && groups[1] <= 22 && groups[2] >= 23,
      );
    }
    await p.locator('textarea').fill('试卷草稿');
    await p.reload();
    assert.equal(await p.locator('textarea').inputValue(), '试卷草稿');
    await go(p, 'guide/S17');
    assert.equal(await p.locator('.guide-page,.solution,.hints,.lesson,.teacher').count(), 0);
    if (mode === 2) {
      await p.locator('.paper-nav button').last().click();
      await p.locator('.fig').first().click();
      await p.locator('.term').first().click();
      assert.equal(await p.locator('.wire.ok,.wire.bad').count(), 0);
      await snap(p, 'mixed');
    }
    await submit(p);
    assert.equal(await p.locator('.solution').count(), 2);
    assert((await p.locator('.my-answer').innerText()).includes('试卷草稿'));
    await click(p, '完全不会');
    assert.equal(await p.locator('.paper .issue').first().count(), 1);
    if (mode === 2) await snap(p, 'results');
    await click(p, '返回模考');
  }
  log(
    'Short, grouped calculation and mixed mock exams: qualified pool, answer guard, persistence, objective feedback and self-review OK',
  );
  await p.close();
  for (const width of [768, 390]) {
    const tab = await context(width);
    for (const h of [
      'home',
      'short',
      'calc',
      'mocks',
      'match',
      'collection',
      'wrongbook',
      'guide/S17',
      'study/C6',
      'study/C34',
      'study/S26',
      'study/C12',
      'study/C52',
      'study/C14',
      'study/S53',
    ]) {
      await go(tab, h);
      await inspect(tab, h);
      if (h.startsWith('study/')) {
        if (h === 'study/S26') {
          await tab.locator('.sourcepic').first().click();
          await tab.locator('dialog[open] [aria-label=放大原图]').click();
          await snap(tab, 'zoom-' + width);
          await tab.locator('dialog[open] [aria-label=关闭原图]').click();
        }
        await click(tab, '查看答案与解析');
        await inspect(tab, h + ' solution');
      }
      await snap(tab, h.replace('/', '-') + '-' + width, h === 'study/C6' || h === 'study/C14');
    }
    await tab.close();
    log(width + ' px main modules and original figures, formula and table pages OK');
  }
  const off = await context(1440);
  await off.context().setOffline(true);
  const requests = [];
  off.on('request', (r) => {
    if (r.url().startsWith('http')) requests.push(r.url());
  });
  await go(off, 'study/C34', file);
  await click(off, '查看答案与解析');
  assert.equal((await inspect(off, 'file')).length, 3);
  await go(off, 'guide/S17', file);
  await inspect(off, 'file/guide');
  assert.equal(requests.length, 0);
  assert.deepEqual(errors, []);
  log('Offline images, SVG, console and HTTP checks OK');
  save(out + '/new-checks.json', JSON.stringify({ records, errors }, null, 2));
} catch (e) {
  console.error(errors.slice(0, 4));
  for (const p of browser.contexts().flatMap((c) => c.pages())) await snap(p, 'failed');
  throw e;
} finally {
  await browser.close();
}
