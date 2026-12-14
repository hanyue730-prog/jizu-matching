import {
  svg,
  seq,
  text,
  rect,
  box,
  path,
  dot,
  arrow,
  flow,
  row,
  ink,
  orange,
  sage,
  cream,
  peach,
  mint,
  line,
} from './draw.ts'
function pipeline(width: number) {
  const batches = width === 0 ? 2 : width === 1 ? 3 : 2
  const n = width === 0 ? 10 : batches + 4,
    count = width === 2 ? 4 : width === 1 ? 3 : 2
  const w = 380 / n
  return svg(
    31 + count * 30,
    text(24, 12, '周期', 13) +
      seq(n, (i) => text(48 + w * (i + 0.5), 12, i + 1, 13)) +
      seq(
        count,
        (i) =>
          text(24, 38 + 30 * i, 'I' + (i + 1), 15, ink, true) +
          seq(n, (k) => rect(48 + k * w, 24 + i * 30, w - 3, 27, '#faf7f2', '#ece6db', 3)) +
          seq(5, (j) =>
            box(
              48 + w * ((width ? Math.floor(i / width) : 5 * i) + j),
              24 + 30 * i,
              w - 3,
              27,
              '取译执访写'[j],
              [peach, '#f6ecd4', mint, '#e5edf1', '#ece7f0'][j],
              14,
            ),
          ),
      ),
  )
}
function io(mode: number) {
  const via = mode === 2 ? '控制器' : 'CPU'
  let c =
    box(7, 73, 96, 34, 'I/O 设备', cream) +
    box(168, 73, 96, 34, via, peach) +
    box(329, 73, 96, 34, '主存', mint) +
    arrow(104, 90, 167, 90, ink) +
    arrow(265, 90, 328, 90, ink)
  if (mode === 2)
    c +=
      box(169, 3, 94, 30, 'CPU') +
      arrow(190, 34, 190, 72, orange, true) +
      text(130, 52, '设首址与计数', 13) +
      text(293, 52, '完成通知', 13) +
      arrow(242, 72, 242, 34, orange, true)
  if (mode === 1)
    c +=
      path('M54 72V45H216', orange, 1.6, true) +
      arrow(216, 45, 216, 72, orange, true) +
      text(135, 27, '就绪后发送 IRQ', 14, orange) +
      text(328, 45, '运行主程序 → 服务', 14)
  if (mode === 0)
    c +=
      path('M216 72V24H54', orange, 1.6, true) +
      arrow(54, 24, 54, 72, orange, true) +
      text(136, 10, '反复读状态', 13, orange) +
      arrow(103, 66, 165, 66, orange, true) +
      text(139, 51, '状态', 13, orange) +
      text(321, 43, '未就绪则再检查', 14)
  return svg(115, c)
}
function regs(lines: string[][]) {
  return svg(
    98,
    seq(
      2,
      (i) =>
        text(28, 25 + 48 * i, 'I' + (i + 1), 16) +
        box(56, 6 + 48 * i, 76, 37, lines[i][0], mint) +
        seq(
          3,
          (j) =>
            box(
              155 + 90 * j,
              6 + 48 * i,
              68,
              37,
              lines[i][j + 1],
              lines[i][j + 1] === 'R3' ? peach : cream,
              17,
            ) + (j < 2 ? text(231 + j * 90, 28 + i * 48, ',', 18) : ''),
        ),
    ),
  )
}
function pc(jump: boolean) {
  return svg(
    100,
    row(
      ['1000', '1004', '1008', '100C'],
      38,
      34,
      [105, 105, 105, 101],
      [mint, peach, jump ? '#f3f0e9' : mint, mint],
    ) +
      arrow(67, 33, 150, 33) +
      text(107, 18, '+4', 14, orange) +
      (jump
        ? path('M165 36V16H373', orange) +
          arrow(373, 16, 373, 36) +
          text(270, 29, '转移成立', 13, orange) +
          text(269, 87, '略过', 13)
        : arrow(178, 33, 254, 33) +
          arrow(283, 33, 360, 33) +
          text(216, 18, '+4', 14, orange) +
          text(321, 18, '+4', 14, orange)) +
      text(59, 87, 'PC 起点', 13),
  )
}
function arch(separate: boolean) {
  const link = (y: number) => arrow(136, y, 270, y, ink) + arrow(264, y, 136, y, ink)
  return svg(
    114,
    box(13, 14, 122, 87, 'CPU', peach, 18) +
      (separate
        ? link(29) +
          link(85) +
          text(201, 15, '取指通路', 13) +
          text(201, 70, '数据通路', 13) +
          box(272, 8, 146, 41, '指令存储器', mint) +
          box(272, 65, 146, 41, '数据存储器', mint)
        : link(58) +
          text(202, 42, '取指 / 数据', 14) +
          box(272, 14, 146, 87, '指令与数据', mint) +
          text(345, 83, '统一存储器', 13)),
  )
}
export const paths: Record<string, string[]> = {
  implicit: ['NEG', 'OP 约定', '取 AC 内容'],
  directAddr: ['A = 24', 'M[24]', '值 72'],
  immediate: ['指令内 #24', '值 24'],
  indirect: ['A = 24', 'M[24] = 72', 'M[72] = 9'],
  reg: ['字段 R2', 'R2 内容 40', '值 40'],
  regInd: ['R2 内容 40', 'M[40]', '值 6'],
  base: ['区域起点 BR', 'BR + 12', 'M[EA]'],
  relative: ['后继 PC', 'PC − 4', 'M[EA]'],
  indexed: ['首址 200', '200 + IX', 'M[EA]'],
  stack: ['POP', '读 M[SP]', 'SP 加 1'],
  ea: ['形式地址 A', '计算 EA', '读取 M[EA]'],
}
export const cpuDiagrams: Record<string, string> = {
  serialPipe: pipeline(0),
  scalar: pipeline(1),
  superscalar: pipeline(2),
  poll: io(0),
  interruptIO: io(1),
  dma: io(2),
  raw: regs([
    ['ADD', 'R3', 'R1', 'R2'],
    ['SUB', 'R6', 'R3', 'R4'],
  ]),
  war: regs([
    ['SUB', 'R6', 'R3', 'R4'],
    ['ADD', 'R3', 'R1', 'R2'],
  ]),
  waw: regs([
    ['ADD', 'R3', 'R1', 'R2'],
    ['SUB', 'R3', 'R6', 'R4'],
  ]),
  next: pc(false),
  jump: pc(true),
  von: arch(false),
  harvard: arch(true),
  ...Object.fromEntries(Object.entries(paths).map(([k, v]) => [k, svg(42, flow(v))])),
}
