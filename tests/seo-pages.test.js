import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { generateSeoPages, siteOrigin, toolPages, validateToolPages } from '../scripts/generate-seo-pages.js'

test('defines unique, complete SEO metadata for every published tool', () => {
  const slugs = toolPages.map(tool => tool.slug)
  assert.equal(slugs.length, 98)
  assert.equal(new Set(slugs).size, slugs.length)
  assert.ok(toolPages.every(tool => tool.name && tool.description.length >= 60))
  const recentSlugs = ['openapi-inspector','http-header-builder','cookie-parser','set-cookie-inspector','oauth-scope-formatter','jwt-base64url','jwt-expiry','sql-placeholder','sql-update','sql-delete','sql-select','sql-type-mapper','json-rust','json-swift','json-dart','json-ruby','json-cpp','json-scala','json-elixir','regex-escape','regex-js-literal','uuid-validator','mac-formatter','ip-classifier','ipv6-compressor','http-method-lookup']
  assert.ok(toolPages.filter(tool => recentSlugs.includes(tool.slug)).every(tool => !tool.description.endsWith('This free browser-based utility runs locally in your browser.')))
  assert.equal(validateToolPages(), true)
})

test('rejects duplicate, malformed, or incomplete SEO page definitions', () => {
  assert.throws(() => validateToolPages([{ slug: 'json', name: 'JSON', description: 'A'.repeat(70) }, { slug: 'json', name: 'Duplicate', description: 'B'.repeat(70) }]), /unique/)
  assert.throws(() => validateToolPages([{ slug: 'bad slug', name: 'Bad', description: 'A'.repeat(70) }]), /Invalid SEO slug/)
  assert.throws(() => validateToolPages([{ slug: 'missing-description', name: 'Missing', description: 'Too short' }]), /incomplete/)
})

test('generates unique crawlable pages with valid metadata, structured data, and sitemap coverage', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'devkit-seo-'))
  try {
    await mkdir(tempDir, { recursive: true })
    await writeFile(path.join(tempDir, 'index.html'), '<!doctype html><html><head><meta name="description" content="Home" /><title>Home</title></head><body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body></html>')
    const result = await generateSeoPages(tempDir)
    assert.equal(result.pages, 98)
    const sitemap = await readFile(path.join(tempDir, 'sitemap.xml'), 'utf8')
    const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1])
    assert.equal(urls.length, 99)
    assert.equal(new Set(urls).size, urls.length)
    assert.equal(urls[0], `${siteOrigin}/`)
    for (const tool of toolPages) {
      const page = await readFile(path.join(tempDir, 'tools', tool.slug, 'index.html'), 'utf8')
      const canonical = `${siteOrigin}/tools/${tool.slug}`
      assert.ok(urls.includes(canonical), `Missing sitemap URL for ${tool.slug}`)
      const escapedName = tool.name.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
      assert.ok(page.includes(`<title>${escapedName} | Free Online Developer Tool — DevKit</title>`))
      assert.ok(page.includes(`<h1>${escapedName}</h1>`), `Missing crawlable heading for ${tool.slug}`)
      assert.ok(page.includes('class="seo-fallback"'), `Missing static fallback content for ${tool.slug}`)
      assert.ok(page.includes('How to use'), `Missing usage guidance for ${tool.slug}`)
      assert.ok(page.includes('API Request Tester'), `Missing privacy disclosure for ${tool.slug}`)
      assert.ok(page.includes(`<link rel="canonical" href="${canonical}" />`))
      assert.ok(page.includes(`<meta property="og:url" content="${canonical}" />`))
      assert.ok(page.includes('<meta name="twitter:card" content="summary" />'))
      const jsonLd = page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1]
      assert.ok(jsonLd, `Missing JSON-LD for ${tool.slug}`)
      const schema = JSON.parse(jsonLd)
      assert.equal(schema['@type'], 'SoftwareApplication')
      assert.equal(schema.name, tool.name)
      assert.equal(schema.url, canonical)
      assert.equal(schema.isAccessibleForFree, true)
      assert.equal(schema.offers.price, '0')
    }
  } finally {
    await rm(tempDir, { recursive: true, force: true })
  }
})

test('fails clearly when the homepage template lacks required metadata slots', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'devkit-seo-template-'))
  try {
    await writeFile(path.join(tempDir, 'index.html'), '<html><head></head><body></body></html>')
    await assert.rejects(() => generateSeoPages(tempDir), /must include a title and meta description/)
  } finally {
    await rm(tempDir, { recursive: true, force: true })
  }
})
