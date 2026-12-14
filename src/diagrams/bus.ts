import {
  svg,
  seq,
  text,
  rect,
  box,
  path,
  dot,
  arrow,
  axis,
  row,
  ink,
  orange,
  sage,
  cream,
  peach,
  mint,
  line,
} from './draw.ts'
function irq(nest: boolean) {
  return svg(
    150,
    seq(
      3,
      (i) =>
        text(40, 47 + 34 * i, ['H 服务', 'L 服务', '主程序'][i], 14) +
        path('M82 ' + (47 + 34 * i) + 'H412', line, 1, true),
    ) +
      path(
        nest ? 'M82 115H132V81H215V47H289V81H354V115H412' : 'M82 115H132V81H264V115H296V47H370V115H412',
        sage,
        3.6,
      ) +
      text(132, 12, 'L 请求', 13, orange) +
      text(215, 12, 'H 请求', 13, orange) +
      arrow(132, 25, 132, 72, orange, true) +
      arrow(215, 25, 215, nest ? 42 : 75, orange, true) +
      arrow(82, 137, 415, 137, ink) +
      text(422, 135, 't', 14),
  )
}
function mask(i: number) {
  return svg(
    56,
    box(7, 8, 83, 39, '设备 ' + 'ABCD'[i], peach) +
      arrow(92, 28, 126, 28) +
      box(128, 8, 106, 39, '进入服务') +
      arrow(236, 28, 265, 28) +
      seq(
        4,
        (j) => box(269 + j * 39, 14, 36, 33, '?', cream, 16) + text(287 + j * 39, 6, 'ABCD'[j], 11),
      ),
  )
}
function transmit(parallel: boolean) {
  const wire = (y: number) => arrow(93, y, 336, y, ink)
  return svg(
    131,
    box(8, 22, 83, 100, '发送端', peach) +
      box(338, 22, 86, 100, '接收端', mint) +
      (parallel
        ? text(213, 9, '同一时隙 t₁', 14) +
          seq(4, (i) => wire(33 + i * 26) + box(194, 22 + 26 * i, 43, 22, '1011'[i], cream, 14))
        : wire(41) +
          seq(
            4,
            (i) =>
              box(103 + i * 57, 68, 54, 28, '1011'[i], cream) +
              text(129 + i * 57, 110, 't' + (i + 1), 13),
          ) +
          text(212, 23, '数据通道', 14) +
          text(210, 57, '各时隙的值', 12)),
  )
}
function access(request: string, grant: string) {
  return svg(
    103,
    text(50, 23, 'CPU 请求', 14) +
      text(50, 60, '主存服务', 14) +
      [request, grant]
        .map((s, j) =>
          seq(s.length, (i) =>
            box(
              101 + i * 32,
              7 + 37 * j,
              30,
              33,
              s[i],
              s[i] === 'C' ? mint : s[i] === 'D' ? peach : cream,
              15,
            ),
          ),
        )
        .join('') +
      arrow(101, 91, 421, 91, ink) +
      text(424, 80, 't', 13),
  )
}
function handshake(level: number) {
  return svg(
    155,
    text(44, 39, 'REQ', 16) +
      text(44, 106, 'ACK', 16) +
      path('M79 57H119V21H271V57H418', ink, 2.7) +
      path('M79 124H195V88H355V124H418', sage, 2.7) +
      arrow(119, 40, 193, 104, orange, true) +
      (level > 0 ? arrow(197, 104, 269, 40, orange, true) : text(306, 36, '定时', 14, orange)) +
      (level === 2 ? arrow(273, 40, 353, 104, orange, true) : text(388, 105, '定时', 14, orange)) +
      arrow(79, 144, 418, 144, ink) +
      text(422, 134, 't', 14),
  )
}
export const busDiagrams: Record<string, string> = {
  oneIRQ: irq(false),
  multiIRQ: irq(true),
  ...Object.fromEntries([...'ABCD'].map((k, i) => ['mask' + k, mask(i)])),
  mask: svg(54, row(['C · 1111', 'A · 1101', 'D · 0101', 'B · 0100'], 6, 40)),
  ...Object.fromEntries(
    ['zero', 'unary', 'binary', 'ternary'].map((k, i) => [
      k,
      svg(
        55,
        row(['OP', 'A₁', 'A₂', 'A₃'].slice(0, i + 1), 6, 41, Array(4).fill(104), [
          peach,
          mint,
          mint,
          mint,
        ]),
      ),
    ]),
  ),
  serialBus: transmit(false),
  parallelBus: transmit(true),
  transparent: access('CC–C–CC–C–', 'CCDCDCCDCD'),
  burst: access('CC–C–CC–––', 'CCDDDDCCC·'),
  steal: access('CC–C–CC–C–', 'CDCC·CDCC·'),
  noLock: handshake(0),
  halfLock: handshake(1),
  fullLock: handshake(2),
}
