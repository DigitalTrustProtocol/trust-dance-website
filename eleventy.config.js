import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import subset from 'subset-font'
import projects from './src/_data/projects.js'
import { dance, sole, spans } from './lib/steps.js'

const file = (name) => `node_modules/@fontsource-variable/${name}/files/${name}-latin-wght-normal.woff2`
const LETTERS = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('') + '’“”–…©→'

export default function (config) {
  config.addPassthroughCopy({ public: '/' })
  config.addWatchTarget('./lib/')

  // Fonts carry only the letters this page uses: a door's font has the letters of its name.
  let faces = ''
  const fonts = {}
  config.on('eleventy.before', async ({ directories }) => {
    mkdirSync(`${directories.output}/assets`, { recursive: true })
    const put = async (family, name, text, wght) => {
      const data = await subset(readFileSync(file(name)), text, { targetFormat: 'woff2', variationAxes: { wght } })
      const url = `/assets/${name}.${createHash('sha256').update(data).digest('hex').slice(0, 8)}.woff2`
      writeFileSync(`${directories.output}${url}`, data)
      fonts[family] = url
      return `@font-face{font-family:${family};src:url(${url}) format("woff2");font-weight:${typeof wght === 'number' ? wght : `${wght.min} ${wght.max}`};font-display:swap}`
    }
    faces = (await Promise.all([
      put('Floor', 'ysabeau-office', LETTERS, { min: 400, max: 800 }),
      ...projects.map((p, i) => p.font && put(`Door${i}`, p.font[0], p.name, p.font[1])).filter(Boolean),
    ])).join('\n')
  })
  config.addShortcode('faces', () => faces)
  config.addShortcode('font', (family) => fonts[family])

  config.addGlobalData('site', { url: 'https://trust.dance', github: 'https://github.com/DigitalTrustProtocol' })
  config.addGlobalData('spans', spans(projects.length))
  config.addShortcode('dance', dance)
  config.addShortcode('sole', sole)
  config.addFilter('host', (url) => new URL(url).host)
  return { dir: { input: 'src', output: '_site' }, htmlTemplateEngine: 'njk' }
}
