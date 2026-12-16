import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { bank } from '../src/bank/index.ts'
import { diagrams } from '../src/diagrams/index.ts'
const out = resolve(process.env.SHOTS || 'test-results')
const url = process.env.SITE || 'http://127.0.0.1:4173/'
const file = pathToFileURL(resolve('offline/计组·期末复习工作站.html')).href
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ channel: process.env.BROWSER || 'chrome', headless: true })
const errors = [],
  checks = [],
  results = {}
const save = (page, name, fullPage = false) =>
  page.screenshot({ path: out + '/' + name + '.png', fullPage })
const note = (t) => {
  console.log(t)
  checks.push(t)
}
async function context(w, touch = false) {
  const page = await browser.newPage({
    viewport: { width: w, height: w === 1440 ? 940 : w === 768 ? 1024 : 844 },
    hasTouch: touch,
    isMobile: touch,
    deviceScaleFactor: 1,
  })
  page.setDefaultTimeout(4000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  return page
}
const wait = (page) =>
  page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  )
const goto = async (page, hash = 'home', base = url) => {
  await page.goto(base + '#/' + hash)
  await page.locator('main').waitFor()
  await wait(page)
}
const click = (page, label) => page.getByRole('button', { name: label, exact: true }).first().click()
const data = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('co-matching-v1')))
async function read(page) {
  const s = await data(page)
  return (['exam', 'result'].includes(s.mode) ? s.exam : s.practice)[s.id]
}
const fig = (p, i) => p.locator('.fig').nth(i)
const term = (p, i) => p.locator('.term').nth(i)
async function connect(p, i, j, tap = false) {
  if (tap) {
    await fig(p, i).tap()
    await term(p, j).tap()
  } else {
    await fig(p, i).click()
    await term(p, j).click()
  }
}
async function solve(p, wrong = false) {
  const a = await read(p)
  for (let i = 0; i < a.left.length; i++) {
    const id = wrong && i < 2 ? a.left[1 - i] : a.left[i]
    await connect(p, i, a.right.indexOf(id))
  }
}
async function fits(p, where) {
  const geo = await p.evaluate(() => {
    const root = document.documentElement
    const w = root.scrollWidth - root.clientWidth
    const paths = [...document.querySelectorAll('.wire')]
    const distance = (el, pt) => {
      let r = el.getBoundingClientRect()
      return Math.hypot(pt.x - r.x - r.width / 2, pt.y - r.y - r.height / 2)
    }
    let max = 0
    for (const path of paths) {
      for (const end of [0, 1]) {
        const point = path
          .getPointAtLength(end * path.getTotalLength())
          .matrixTransform(path.getScreenCTM())
        max = Math.max(
          max,
          Math.min(
            ...[...document.querySelectorAll((end ? '.term' : '.fig') + ' .socket')].map((el) =>
              distance(el, point),
            ),
          ),
        )
      }
    }
    return { overflow: w, error: max, lines: paths.length }
  })
  assert(geo.overflow <= 1, where + JSON.stringify(geo))
  assert(geo.error < 1, where + JSON.stringify(geo))
  return geo
}
async function atlas() {
  const p = await context(1440)
  await p.setViewportSize({ width: 1400, height: 920 })
  const list = Object.entries(diagrams)
  for (let n = 0; n < list.length; n += 18) {
    await p.setContent(
      '<style>body{background:#f4efe8;margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font:14px sans-serif}article{padding:9px;background:#fffdf9}svg{display:block}b{color:#76634b}</style>' +
        list
          .slice(n, n + 18)
          .map(
            ([id, svg]) =>
              '<article><b>' +
              id +
              ' · ' +
              (bank.flatMap((q) => q.items).find((m) => m[0] === id)?.[1] || '补图') +
              '</b>' +
              svg +
              '</article>',
          )
          .join(''),
    )
    await save(p, 'atlas-' + (n / 18 + 1), true)
    const issues = await p.evaluate(() =>
      [...document.querySelectorAll('svg')].flatMap((s) => {
        const labels = [...s.querySelectorAll('text')].map((t) => ({ t: t.textContent, r: t.getBBox() }))
        const w = s.viewBox.baseVal.width,
          h = s.viewBox.baseVal.height
        return labels.flatMap(({ t, r }, i) =>
          !t
            ? []
            : [
                ...(r.x < -1 || r.x + r.width > w + 1 || r.y < -4 || r.y + r.height > h + 4
                  ? [t + ' outside']
                  : []),
                ...labels
                  .slice(i + 1)
                  .filter(
                    (o) =>
                      o.t &&
                      Math.min(o.r.x + o.r.width, r.x + r.width) - Math.max(o.r.x, r.x) > 1 &&
                      Math.min(o.r.y + o.r.height, r.y + r.height) - Math.max(o.r.y, r.y) > 4,
                  )
                  .map((o) => t + ' vs ' + o.t),
              ].map((issue) => s.previousElementSibling.textContent + ' ' + issue),
        )
      }),
    )
    if (issues.length) console.log('SVG bounds', issues)
  }
  await p.close()
}
try {
  await atlas()
  const p = await context(1440)
  await goto(p)
  await save(p, '01-home-1440')
  await fits(p, 'home')
  await click(p,'连线专项')
  await click(p, '开始练习')
  await p.locator('.board').waitFor()
  await save(p, '02-practice-1440')
  const a = await read(p)
  const j = a.right.indexOf(a.left[0])
  await fig(p, 0).dragTo(term(p, j))
  assert.equal((await read(p)).links[a.left[0]], a.left[0])
  await connect(p, 0, 1 - j)
  assert.equal((await read(p)).links[a.left[0]], a.left[1])
  await click(p, '撤销')
  assert.equal((await read(p)).links[a.left[0]], a.left[0])
  await connect(p, 1, j)
  assert.equal(Object.keys((await read(p)).links).length, 1)
  await click(p, '清空')
  assert.equal(Object.keys((await read(p)).links).length, 0)
  await solve(p, true)
  await click(p, '提交答案')
  await wait(p)
  assert.equal(await p.locator('.wire.bad').count(), 2)
  await save(p, '03-feedback-1440')
  await click(p, '查看正确答案')
  await wait(p)
  assert.equal(await p.locator('.wire.ok').count(), 2)
  await p.locator('.lesson-toggle').click()
  assert.equal(await p.locator('.lesson section').count(), 9)
  await click(p, '收藏本题')
  await p.reload()
  await p.locator('.feedback').waitFor()
  assert.deepEqual((await data(p)).stars, [1])
  await click(p, '我的收藏')
  assert.equal(await p.locator('.topic').count(), 1)
  await click(p, '错题本')
  await click(p, '只练连线错题')
  assert.equal(await p.locator('.wire').count(), 0)
  await solve(p)
  await click(p, '提交答案')
  await click(p, '错题本')
  assert.equal(await p.locator('.topic').count(), 0)
  await click(p, '学习首页')
  await click(p, '继续上次学习')
  assert.equal(await p.locator('.wire.ok').count(), 2)
  note(
    'Desktop drag/click, edit, undo, clear, uniqueness, correction, retry, progress, favorites and wrong book OK',
  )
  await goto(p, 'q/6')
  await solve(p)
  for (const width of [768, 390, 1440]) {
    await p.setViewportSize({ width, height: 900 })
    await wait(p)
    const g = await fits(p, 'resize' + width)
    assert.equal(g.lines, 3)
    note('Resize ' + width + ' px endpoint error ' + g.error.toFixed(3) + ' px')
  }
  await p.reload()
  await p.locator('.wire').first().waitFor({ state: 'attached' })
  assert.equal(await p.locator('.wire').count(), 3)
  await p.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await p.locator('.share').click()
  const copied = await p.evaluate(() => navigator.clipboard.readText())
  assert.equal(copied, url + '#/q/6')
  await click(p, '提交答案')
  await click(p, '重新练习')
  assert.equal(await p.locator('.wire').count(), 0)
  await click(p, '学习首页')
  await click(p,'连线专项')
  await p.locator('.feature').first().click()
  await click(p, '开始考试')
  for (let id = 1; id <= 19; id++) {
    await p.locator('.board').waitFor()
    assert.equal((await data(p)).id, id)
    assert.equal(await p.locator('.lesson,.lesson-toggle,.feedback,.keys,.wire.ok,.wire.bad').count(), 0)
    if (id === 2) {
      await p.reload()
      await p.locator('.board').waitFor()
      await goto(p, 'review/2')
      assert.equal((await data(p)).mode, 'exam')
    }
    await solve(p, id === 2)
    assert.equal(await p.locator('.wire.ok,.wire.bad').count(), 0)
    if (id === 2) await save(p, '04-exam-1440')
    await p.locator('.board-foot .primary').click()
  }
  await click(p, '确认交卷')
  await p.locator('.report').waitFor()
  const marks = await p.locator('.marks').innerText()
  assert(marks.includes('91.67') && marks.includes('96.49'), marks)
  await save(p, '05-report-1440', true)
  await p.locator('.score-row').nth(1).click()
  await wait(p)
  assert.equal(await p.locator('.wire.bad').count(), 2)
  note(
    'Copied question URL, exam reload and review guard, all 19 submitted. 18 full plus 1/3 = 91.67/95, 96.49/100 OK',
  )
  await p.close()
  for (const width of [1440, 768, 390]) {
    const page = await context(width, width === 390)
    await goto(page)
    await fits(page, 'home' + width)
    if (width !== 1440) await save(page, 'home-' + width)
    await click(page,'连线专项')
    assert.equal(await page.locator('.topic').count(), 19)
    let worst = 0,
      lines = 0
    for (const q of bank) {
      await goto(page, 'review/' + q.id)
      const g = await fits(page, 'review ' + q.id + ' ' + width)
      assert.equal(g.lines, q.items.length)
      assert.equal(await page.locator('.lesson section').count(), 9)
      worst = Math.max(g.error, worst)
      lines += g.lines
      if ([2, 6, 9, 12, 14, 15, 19].includes(q.id)) await save(page, 'review-' + q.id + '-' + width)
      if (q.id === 12 && width === 390) await save(page, 'q12-full-390', true)
      if (q.id === 6 && width === 1440) {
        await page.locator('.lesson section').nth(4).scrollIntoViewIfNeeded()
        await save(page, '06-lesson-1440')
      }
    }
    note(
      width +
        ' px: 19/19 reviews, ' +
        lines +
        ' lines, 9 sections each, no page overflow, max endpoint error ' +
        worst.toFixed(3) +
        ' px',
    )
    if (width === 390) {
      await goto(page, 'q/19')
      await connect(page, 0, 1, true)
      await wait(page)
      assert.equal((await fits(page, 'touch')).lines, 1)
      await page.locator('.fig .zoom').first().tap()
      await save(page, '07a-diagram-390')
      await page.locator('dialog[open] button[aria-label=放大]').tap()
      await save(page, '07-zoom-390')
      await page.locator('dialog[open] button[aria-label=关闭]').tap()
      await page.locator('.mode-row .mobile').tap()
      await save(page, '08-drawer-390')
      await page.locator('.directory nav button').nth(11).tap()
      assert.equal((await data(page)).id, 12)
      note('Touch matching, zoom and drawer navigation OK')
    }
    await page.close()
  }
  const local = await context(1440)
  const remote = []
  local.on('request', (r) => {
    if (r.url().startsWith('http')) remote.push(r.url())
  })
  await local.context().setOffline(true)
  await goto(local, 'home', file)
  await click(local,'连线专项')
  await click(local, '开始练习')
  await solve(local)
  await click(local, '提交答案')
  await local.reload()
  await local.locator('.feedback.correct').waitFor()
  await goto(local, 'review/12', file)
  assert.equal(await local.locator('.wire.ok').count(), 10)
  await save(local, '09-file-offline')
  assert.equal(remote.length, 0)
  note(
    'Offline file:// loaded, solved, persisted and reviewed 10 matches with networking disabled. No external requests',
  )
  assert.deepEqual(errors, [])
  note('No JS errors or console errors')
  writeFileSync(out + '/checks.json', JSON.stringify({ checks, errors }, null, 2))
} catch (e) {
  console.error('Console', errors)
  for (const p of browser.contexts().flatMap((c) => c.pages())) await save(p, 'failure')
  throw e
} finally {
  await browser.close()
}
