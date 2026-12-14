// All coordinates are in a 432-unit viewBox. Only local, authored data enters these helpers.
export const ink = '#453e37',
  orange = '#b15b32',
  sage = '#42735f',
  cream = '#fcf8ef',
  peach = '#f9e2ce',
  mint = '#e2eee7',
  line = '#c6bbac'
export function svg(h: number, body: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 432 ${h}" width="432" height="${h}" font-family="system-ui, sans-serif" text-anchor="middle" font-size="15" font-weight="500" fill="${ink}" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`
}
export const seq = (n: number, fn: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => fn(i)).join('')
export const text = (x: number, y: number, s: string | number, size = 15, c = ink, bold = false) =>
  `<text x="${x}" y="${y + size * 0.34}" font-size="${size}" fill="${c}" font-weight="${bold ? 650 : 500}">${s}</text>`
export const rect = (x: number, y: number, w: number, h: number, fill = cream, color = line, r = 5) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${color}" />`
export const box = (
  x: number,
  y: number,
  w: number,
  h: number,
  s: string | number,
  fill = cream,
  size = 15,
) =>
  rect(x, y, w, h, fill, fill === peach ? '#dba888' : fill === mint ? '#a3bbac' : line) +
  text(x + w / 2, y + h / 2, s, size, fill === peach ? '#84401f' : fill === mint ? '#275742' : ink, true)
export const path = (d: string, c = ink, width = 1.6, dash = false) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${width}" ${dash ? 'stroke-dasharray="4 4"' : ''}/>`
export const dot = (x: number, y: number, c = orange, r = 3) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
export const arrow = (x: number, y: number, a: number, b: number, c = orange, dash = false) => {
  const ang = (Math.atan2(b - y, a - x) * 180) / Math.PI
  return (
    path(`M${x} ${y} L${a} ${b}`, c, 1.8, dash) +
    `<path transform="translate(${a} ${b}) rotate(${ang})" d="M0 0 L-8 -4 V4 Z" fill="${c}"/>`
  )
}
export const axis = (y: number) => arrow(12, y, 419, y, ink) + text(427, y, 't', 13)
export const bracket = (x: number, x2: number, y: number, s: string) =>
  path(`M${x} ${y}v6 H${x2}v-6`, orange) + text((x + x2) / 2, y + 20, s, 14, orange)
export const row = (
  labels: string[],
  y = 8,
  h = 36,
  widths: number[] = [],
  fills: string[] = [peach, mint, cream],
) => {
  let x = 8
  return labels
    .map((s, i) => {
      const w = widths[i] || 416 / labels.length,
        out = box(x, y, w - 2, h, s, fills[i % fills.length], 15)
      x += w
      return out
    })
    .join('')
}
export function flow(labels: string[], y = 4, h = 34) {
  const gap = 27,
    w = (416 - gap * (labels.length - 1)) / labels.length
  return labels
    .map((s, i) => {
      const x = 8 + i * (w + gap)
      return (
        box(x, y, w, h, s, i === 0 ? peach : i === labels.length - 1 ? mint : cream, 15) +
        (i ? arrow(x - gap + 3, y + h / 2, x - 3, y + h / 2) : '')
      )
    })
    .join('')
}
