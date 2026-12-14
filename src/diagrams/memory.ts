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
  bracket,
  row,
  ink,
  orange,
  sage,
  cream,
  peach,
  mint,
  line,
} from './draw.ts'

function modules(cross: boolean) {
  return svg(
    153,
    text(34, 14, '行号', 14) +
      seq(
        4,
        (i) =>
          text(34, 43 + i * 30, i, 14) +
          text(108 + 90 * i, 14, 'M' + i, 16, ink, true) +
          seq(4, (j) => {
            const addr = cross ? j * 4 + i : i * 4 + j
            return box(65 + i * 90, 29 + j * 30, 86, 27, addr, addr < 4 ? peach : cream)
          }),
      ),
  )
}
function refresh(s: string) {
  const slots = seq(12, (i) =>
    box(12 + i * 34, 24, 33, 35, s[i] === 'F' ? 'F' : 'R/W', s[i] === 'F' ? peach : mint, 13),
  )
  const key =
    text(86, 10, '读写周期', 13, sage) +
    rect(36, 5, 12, 11, mint, '#99b8a6', 2) +
    text(286, 10, '刷新周期 · 暂停访问', 13, orange) +
    rect(203, 5, 12, 11, peach, '#dba888', 2)
  const group = s.endsWith('FFF')
    ? bracket(284, 418, 76, '连续受限')
    : s[1] === 'F'
      ? seq(6, (i) => bracket(12 + i * 68, 77 + i * 68, 76, '2t'))
      : seq(3, (i) => bracket(12 + i * 136, 145 + i * 136, 76, '4t'))
  return svg(110, key + slots + axis(68) + group)
}
function endian(order: string[]) {
  return svg(
    90,
    row(order, 31, 36) +
      seq(4, (i) => text(59 + 104 * i, 14, '0x100' + i, 15)) +
      text(44, 80, '低地址', 14) +
      arrow(84, 80, 349, 80) +
      text(388, 80, '高地址', 14),
  )
}
function decoder(double: boolean) {
  if (!double)
    return svg(
      140,
      text(56, 51, 'A₃～A₀') +
        arrow(8, 72, 106, 72) +
        box(108, 20, 101, 104, '4 → 16', peach) +
        seq(16, (i) => {
          let y = 12 + i * 7.7,
            c = i === 6 ? orange : line
          return (
            path(`M209 ${26 + i * 6}L303 ${y}`, c, i === 6 ? 3 : 1.1) +
            rect(303, y - 3, 48, 6, i === 6 ? peach : cream, c, 1)
          )
        }) +
        text(389, 58, '16 个', 14) +
        text(389, 80, '单元', 14),
    )
  return svg(
    164,
    text(133, 21, 'A₁～A₀') +
      arrow(170, 21, 223, 21) +
      box(225, 4, 174, 32, '2 → 4', mint) +
      text(42, 83, 'A₃～A₂') +
      arrow(8, 103, 91, 103) +
      box(93, 58, 70, 100, '2 → 4', peach) +
      seq(4, (i) =>
        seq(4, (j) =>
          rect(226 + 43 * i, 55 + j * 26, 41, 24, i === 2 && j === 1 ? peach : cream, line, 2),
        ),
      ) +
      seq(
        4,
        (i) =>
          path(`M${247 + i * 43} 36V158`, i === 2 ? orange : line, i === 2 ? 2 : 1) +
          path(`M163 ${67 + i * 26}H398`, i === 1 ? orange : line, i === 1 ? 2 : 1),
      ) +
      dot(333, 93, orange, 5),
  )
}
function adder(look: boolean) {
  if (!look)
    return svg(
      114,
      seq(4, (i) => {
        const x = 70 + i * 96
        return (
          box(x - 27, 37, 54, 38, 'FA' + i, cream) +
          text(x, 10, 'A' + i + '  B' + i, 14) +
          arrow(x, 21, x, 35, sage) +
          arrow(x, 76, x, 91, sage) +
          text(x, 103, 'S' + i, 14)
        )
      }) +
        seq(
          5,
          (i) => arrow(3 + 96 * i, 56, 41 + 96 * i, 56) + text(22 + 96 * i, 43, 'C' + i, 13, orange),
        ),
    )
  return svg(
    178,
    box(47, 77, 338, 29, '组合逻辑', peach, 14) +
      text(19, 75, 'C₀', 14) +
      arrow(5, 91, 45, 91) +
      seq(4, (i) => {
        const x = 88 + i * 84
        return (
          text(x, 11, 'A' + i + '  B' + i, 14) +
          arrow(x, 21, x, 32, sage) +
          box(x - 29, 33, 58, 25, 'G' + i + ', P' + i, mint, 13) +
          arrow(x, 59, x, 76, sage) +
          arrow(x, 107, x, 137) +
          text(x + 14, 122, 'C' + i, 13, orange) +
          box(x - 41, 139, 82, 29, 'S' + i + '=P' + i + '⊕C' + i, cream, 12)
        )
      }) +
      arrow(386, 91, 426, 91) +
      text(407, 77, 'C₄', 14, orange),
  )
}
function cache(dest: number[]) {
  return svg(
    150,
    box(157, 4, 118, 30, '主存块 13', peach) +
      seq(8, (i) => box(10 + i * 52, 84, 46, 29, '行' + i, dest.includes(i) ? mint : cream, 14)) +
      seq(4, (i) => bracket(11 + i * 104, 107 + i * 104, 116, 'G' + i)) +
      dest.map((i) => arrow(216, 35, 33 + i * 52, 82)).join(''),
  )
}
function chips(groups: number, lanes: number) {
  let result = text(71, 12, 'A₁₂～A₀', 14) + path('M109 12 H137 V' + (groups * lanes * 37 - 1), sage, 2)
  if (groups === 2)
    result += text(53, 44, 'A₁₃ · EN', 14) + arrow(53, 54, 53, 67) + box(8, 68, 90, 32, '1 → 2', peach)
  else result += text(58, 72, 'EN', 14)
  for (let g = 0; g < groups; g++) {
    const y0 = 32 + 37 * g * lanes,
      branchX = 108 + g * 14
    result += path(groups === 2 ? `M98 ${77 + g * 14}H${branchX}V${y0 + 13}` : `M58 83H108V45`, orange)
    if (lanes > 1) result += path(`M${branchX} ${y0 + 13}v37`, orange)
    for (let j = 0; j < lanes; j++) {
      const y = y0 + 37 * j
      result +=
        dot(137, y, sage, 2.6) +
        arrow(137, y, 190, y, sage) +
        arrow(branchX, y + 13, 190, y + 13) +
        box(192, y - 9, 114, 31, 'CS  •  8K × 8', cream, 14) +
        path(`M306 ${y + 6}h32`, ink) +
        text(381, y + 6, j ? 'D₁₅～D₈' : 'D₇～D₀', 14)
    }
  }
  const h = Math.max(125, groups * lanes * 37 + 39)
  return svg(
    h,
    result + text(78, h - 10, '橙线接 CS', 13, orange) + text(269, h - 10, '绿线接片内地址端', 13, sage),
  )
}
export const memDiagrams: Record<string, string> = {
  interleave: modules(true),
  sequential: modules(false),
  bulk: refresh('RRRRRRRRFFFF'),
  async: refresh('RRRFRRRFRRRF'),
  distributed: refresh('RFRFRFRFRFRF'),
  big: endian(['12', '34', '56', '78']),
  little: endian(['78', '56', '34', '12']),
  single: decoder(false),
  double: decoder(true),
  ripple: adder(false),
  look: adder(true),
  full: cache([0, 1, 2, 3, 4, 5, 6, 7]),
  direct: cache([5]),
  set: cache([2, 3]),
  word: chips(2, 1),
  bit: chips(1, 2),
  both: chips(2, 2),
  tag: svg(
    77,
    row(['Tag · 20 位', '组号 · 6 位', '偏移 · 6 位'], 7, 37, [202, 110, 104]) +
      text(107, 62, '0x12345') +
      text(265, 62, '011001') +
      text(372, 62, '111000'),
  ),
  expand: svg(
    93,
    row(['A₁₄ A₁₃', 'A₁₂ ～ A₀'], 4, 33, [134, 282]) +
      arrow(73, 38, 73, 59) +
      arrow(279, 38, 279, 59) +
      text(73, 73, '4 组选 1 组') +
      text(279, 73, '片内定位 8192 个字之一'),
  ),
}
