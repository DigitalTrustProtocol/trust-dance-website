/**
 * Draws a dance the way a dance manual prints it: soles on the floor, numbered,
 * with a dashed line from step to step. Every project has its own shoes and
 * its own dance.
 */
const f = (n) => Number(n.toFixed(1))

/** A closed woven line, as on the seals of dtp.trust.dance. */
const weave = (cx, cy, r, swing, lobes) => {
  const n = lobes * 12
  return `M${Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    const at = r + swing * Math.cos(a * lobes)
    return `${f(cx + at * Math.cos(a))} ${f(cy + at * Math.sin(a))}`
  }).join('L')}Z`
}
const rings = (cx, cy, list) => list.map((r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`).join('')

// A right foot, 100 long, toes up, the middle at 0 0. The left foot is its mirror image.
const FRONT = 'M-5-51C9-52 21-37 21-20C21-6 13 3 11 15L-10 15C-11 4-18-7-18-23C-18-38-15-50-5-51Z'
const HEEL = 'M-10.5 21L11 21C14 33 12 48 1 48C-10 48-13 33-10.5 21Z'.replaceAll('.500', '.5')
const soles = {
  sneaker: {
    shape: 'M-3-51C13-52 24-38 24-21C24-6 16 2 15 14C14 25 18 31 16 39C13 52-10 52-13 39C-15 30-12 22-13 11C-14-1-21-10-21-25C-21-40-15-50-3-51Z',
    tread: rings(1, -23, [11, 16.5, 22, 27.5, 33]) + rings(1, 36, [4, 9, 14, 19]),
    number: [1, -23], solid: true,
  },
  leather: {
    shape: FRONT + HEEL,
    tread: `<path d="${[[-1, -20, 17, 5, 14], [-1, -20, 17, -5, 14], [-1, -20, 27, 6, 18], [-1, -20, 27, -6, 18], [-1, -20, 7.5, 3, 8], [-1, -20, 7.5, -3, 8]].map((w) => weave(...w)).join('')}"/>`,
    number: [0.5, 34],
  },
  heel: {
    shape: 'M-4-51C8-50 18-34 17-18C16-5 6 4 3 15C1 21-5 21-7 14C-9 3-17-8-16-23C-15-38-12-51-4-51ZM-6 40a6 6 0 1 0 12 0a6 6 0 1 0-12 0Z',
    tread: '', number: [0, -20], solid: true,
  },
  bare: {
    shape: 'M-6-31C8-34 19-24 19-11C19 1 12 7 12 18C12 28 15 32 13 40C10 51-8 51-11 40C-13 31-8 24-10 13C-12 3-18-4-18-15C-18-24-14-29-6-31ZM-18-42a6.5 8 0 1 0 13 0a6.5 8 0 1 0-13 0ZM-3-42a4 5 0 1 0 8 0a4 5 0 1 0-8 0ZM6.5-38a3.5 4.5 0 1 0 7 0a3.5 4.5 0 1 0-7 0ZM14-31a3 4 0 1 0 6 0a3 4 0 1 0-6 0Z',
    tread: '', number: [0, -12],
  },
}

// A step is [x, y, turned by, foot] on a floor of 400 by 240.
const around = (n, r, from) => Array.from({ length: n }, (_, i) => {
  const a = from + (360 / n) * i
  const rad = (a * Math.PI) / 180
  return [f(200 + r * 1.45 * Math.cos(rad)), f(120 + r * Math.sin(rad)), a + 180, i % 2 ? 'R' : 'L']
})
const dances = {
  turn: { steps: around(5, 78, 198), under: rings(200, 120, [9, 30, 54]), path: 'M92 96A108 75 0 1 1 131 178' },
  box: { steps: [[92, 62, 0, 'L'], [308, 62, 0, 'R'], [256, 62, 0, 'L'], [308, 178, 0, 'R'], [92, 178, 0, 'L'], [144, 178, 0, 'R']], path: 'M92 62H308V178H92Z' },
  side: { steps: [[56, 104, -18, 'L'], [128, 136, 18, 'R'], [200, 104, -18, 'L'], [272, 136, 18, 'R'], [344, 104, -18, 'L']], path: 'M56 104L128 136L200 104L272 136L344 104' },
  walk: { steps: [[56, 160, 70, 'R'], [128, 84, 80, 'L'], [200, 150, 90, 'R'], [272, 76, 80, 'L'], [344, 130, 70, 'R']], path: 'M56 160C90 160 96 84 128 84S166 150 200 150S238 76 272 76S316 130 344 130' },
}
const names = { shoes: Object.keys(soles), dances: Object.keys(dances) }

let count = 0
/** One sole, for the mark and for the place where the visitor stands. */
export const sole = (kind, x, y, turn, foot, size = 1) =>
  `<path d="${soles[kind].shape}" transform="translate(${x} ${y}) rotate(${turn}) scale(${foot === 'L' ? -size : size} ${size})"/>`

/** The whole dance of a project. Without shoes or a dance of its own, it gets the next ones. */
export function dance(project, index) {
  const shoes = project.shoes ?? names.shoes[index % names.shoes.length]
  const chosen = project.dance ?? names.dances[(index + Math.floor(index / names.shoes.length)) % names.dances.length]
  if (!soles[shoes] || !dances[chosen]) throw new Error(`${project.name}: no such shoes or dance: ${shoes}, ${chosen}`)
  const s = soles[shoes]
  const d = dances[chosen]
  const id = `f${(count += 1)}`
  const prints = d.steps.map(([x, y, turn, foot], i) => {
    const side = foot === 'L' ? -1 : 1
    const rad = (turn * Math.PI) / 180
    const [nx, ny] = [s.number[0] * side, s.number[1]]
    const at = [f(x + nx * Math.cos(rad) - ny * Math.sin(rad)), f(y + nx * Math.sin(rad) + ny * Math.cos(rad))]
    return `<g class="print" style="--i:${i}"><use href="#${id}" transform="translate(${x} ${y}) rotate(${turn}) scale(${side} 1)"/><text x="${at[0]}" y="${at[1]}">${i + 1}</text></g>`
  })
  return `<svg class="dance ${s.solid ? 'solid' : 'fine'}" viewBox="0 0 400 240" aria-hidden="true"><defs><clipPath id="${id}c"><path d="${s.shape}"/></clipPath><g id="${id}"><path class="sole" d="${s.shape}"/><g class="tread" clip-path="url(#${id}c)">${s.tread}</g></g></defs>${d.under ? `<g class="under">${d.under}</g>` : ''}<path class="line" d="${d.path}"/>${prints.join('')}</svg>`
}

/** How many doors stand in each row, so that no row has a hole: 2, 3, 2+2, 2+3, 3+3, 2+2+3 … */
export function spans(n) {
  if (n <= 3) return Array(n).fill(6 / n)
  const twos = { 0: 0, 1: 2, 2: 1 }[n % 3]
  return [...Array(twos * 2).fill(3), ...Array(n - twos * 2).fill(2)]
}
