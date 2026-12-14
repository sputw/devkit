import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { generateSeoPages, toolPages } from '../scripts/generate-seo-pages.js'

test('defines a unique SEO landing page for every tool', () => {
  const slugs = toolPages.map(tool => tool.slug)
  assert.equal(slugs.length, 21)
  assert.equal(new Set(slugs).size, slugs.length)
  assert.ok(toolPages.every(tool => tool.name && tool.description.length > 50))
})

test('generates crawlable tool pages with canonical metadata and a complete sitemap', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'devkit-seo-'))
  try {
    await mkdir(tempDir, { recursive: true })
    await writeFile(path.join(tempDir, 'index.html'), '<!doctype html><html><head><meta name="description" content="Home" /><title>Home</title></head><body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body></html>')
    const result = await generateSeoPages(tempDir)
    assert.equal(result.pages, 21)
    const page = await readFile(path.join(tempDir, 'tools', 'json', 'index.html'), 'utf8')
    assert.match(page, /JSON Formatter &amp; Validator/)
    assert.match(page, /rel="canonical" href="https:\/\/devkit-tools\.netlify\.app\/tools\/json"/)
    assert.match(page, /application\/ld\+json/)
    const sitemap = await readFile(path.join(tempDir, 'sitemap.xml'), 'utf8')
    assert.equal((sitemap.match(/<url>/g) || []).length, 22)
    assert.match(sitemap, /\/tools\/hmac/)
  } finally {
    await rm(tempDir, { recursive: true, force: true })
  }
})
