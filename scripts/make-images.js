/**
 * Makes public/favicon.svg, touch.png, and social.png. Run it when the look or
 * the projects change, after a build: node scripts/make-images.js "<path to Chrome>"
 */
import { execFile } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { promisify } from 'node:util'
import projects from '../src/_data/projects.js'
import { dance, sole } from '../lib/steps.js'

const chrome = process.argv[2]
const mark = (size) => `<rect width="64" height="64" rx="${size}" fill="#e9f0f2"/><g fill="#0d9488">${sole('sneaker', 20, 33, 0, 'L', 0.54)}</g><g fill="#0a1f44">${sole('leather', 44, 31, 180, 'L', 0.54)}</g>`
const svg = (size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${mark(size)}</svg>`
writeFileSync('public/favicon.svg', `${svg(12)}\n`)

const font = `data:font/woff2;base64,${readFileSync(`_site/assets/${readdirSync('_site/assets').find((f) => f.startsWith('ysabeau'))}`).toString('base64')}`
const css = readFileSync('src/_includes/site.css', 'utf8')
const shot = (file, width, height, body) => {
  const dir = mkdtempSync(join(tmpdir(), 'dance-'))
  const page = join(dir, 'page.html')
  writeFileSync(page, `<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Floor;src:url(${font});font-weight:400 800}${css}:root{color-scheme:light}body{width:${width}px;height:${height}px;min-height:0;overflow:hidden;display:block}</style>${body}`)
  return promisify(execFile)(chrome, ['--headless', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${join(dir, 'profile')}`, `--window-size=${width},${height}`, '--virtual-time-budget=2000', `--screenshot=${resolve('public', file)}`, pathToFileURL(page).href])
}
const doors = projects.slice(0, 2).map((p, i) => `<div style="--floor:${p.floor};background:${p.floor};flex:1;padding:14px 0">${dance(p, i)}</div>`).join('')
await Promise.all([
  shot('touch.png', 180, 180, `<style>svg{display:block;width:180px}</style>${svg(0)}`),
  shot('social.png', 1200, 630, `<style>h1{position:absolute;left:60px;top:92px;font-size:88px;max-width:none;white-space:nowrap}b{position:absolute;left:63px;top:32px;font-size:34px;color:var(--ink)}.row{position:absolute;inset:300px 0 0;display:flex}.dance{height:302px;padding:0}</style><b>trust.dance</b><h1>Before you follow a stranger,<br>ask someone you trust.</h1><div class="row">${doors}</div>`),
])
