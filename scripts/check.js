/** Looks at the finished pages in _site and at what would become public. --web also asks the linked sites. */
import { existsSync, readFileSync, statSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import projects from '../src/_data/projects.js'

const wrong = []
const web = new Set()
for (const page of ['index.html', '404.html']) {
  const html = readFileSync(`_site/${page}`, 'utf8')
  const bad = (text) => wrong.push(`${page}: ${text}`)
  if ((html.match(/<h1\b/g) ?? []).length !== 1) bad('needs exactly one h1')
  if (/<script/i.test(html)) bad('has a script')
  if (/\{\{|\{%|undefined|\[object|NaN/.test(html)) bad('something was not filled in')
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
  if (new Set(ids).size !== ids.length) bad('an id occurs twice')
  for (const p of projects) if (!html.includes(`href="${p.url}"`)) bad(`does not lead to ${p.name}`)
  const links = [...html.matchAll(/\s(?:href|src)="([^"#]+)"|url\(([^)#]+)\)/g)].map((m) => m[1] ?? m[2])
  for (const link of links) {
    if (link.startsWith('https://trust.dance')) continue
    if (link.startsWith('https://')) web.add(link)
    else if (!link.startsWith('/') || !existsSync(`_site${link === '/' ? '/index.html' : link}`)) bad(`dead link ${link}`)
  }
  for (const [tag] of html.matchAll(/<link [^>]*rel="(?:stylesheet|preload|icon)"[^>]*>|<img[^>]*>/g)) if (/https?:/.test(tag)) bad(`loads from elsewhere: ${tag}`)
}
for (const file of ['CNAME', 'robots.txt', 'sitemap.xml', 'social.png', 'touch.png', 'favicon.svg']) if (!existsSync(`_site/${file}`)) wrong.push(`${file} is missing`)
if (statSync('_site/index.html').size > 40000) wrong.push('index.html is larger than 40 kB')

// White text must be readable on every floor.
const light = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0)
for (const p of projects) for (const floor of [p.floor, p.floorDark ?? p.floor]) if (1.05 / (light(floor) + 0.05) < 4.5) wrong.push(`${p.name}: white text on ${floor} is hard to read`)

// Nothing private in the repository.
const secret = [[/\b(?:10|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d+\.\d+\b/, 'an internal address'], [/\bnsec1[02-9ac-hj-np-z]{20,}/, 'a secret key'], [/BEGIN [A-Z ]*PRIVATE KEY/, 'a private key'], [/gh[pousr]_[A-Za-z0-9]{20,}/, 'a token'], [/[A-Z]:[\\/]Users[\\/]/i, 'a path of a computer'], [/[\w.+-]+@(?!trust\.dance)[\w-]+\.(?:com|net|org|dk|de)\b/, 'an email address']]
for (const file of execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { encoding: 'utf8' }).split('\n').filter((f) => f && existsSync(f) && !/\.png$|package-lock\.json$|^scripts\/check\.js$/.test(f))) {
  const text = readFileSync(file, 'utf8')
  for (const [pattern, what] of secret) if (pattern.test(text)) wrong.push(`${file}: ${what}`)
}

if (process.argv.includes('--web')) {
  await Promise.all([...web].map(async (link) => {
    const status = await fetch(link, { signal: AbortSignal.timeout(20000) }).then((r) => r.status, (error) => error.message)
    if (status !== 200) wrong.push(`${link}: ${status}`)
  }))
}
for (const line of wrong) console.error(line)
console.log(`${projects.length} projects, ${web.size} links to other sites, ${wrong.length} wrong`)
process.exitCode = wrong.length ? 1 : 0
