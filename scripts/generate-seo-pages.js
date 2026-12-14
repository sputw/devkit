import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export const siteOrigin = 'https://devkit-tools.netlify.app'

export const toolPages = [
  ['json', 'JSON Formatter & Validator', 'Format and validate JSON online. Pretty-print nested objects and arrays, catch invalid syntax, and make API responses or configuration files easier to inspect.'],
  ['jwt', 'JWT Decoder', 'Decode JSON Web Tokens online and inspect their header and payload claims. Token parts are decoded in your browser; decoding does not verify the signature or prove authenticity.'],
  ['base64', 'Base64 Encoder & Decoder', 'Encode UTF-8 text as Base64 or decode Base64 strings in your browser. Useful for debugging encoded payloads and working with text-based data.'],
  ['url', 'URL Encoder & Decoder', 'Encode or decode URL components online. Safely represent spaces and reserved characters in query values, form data, and URL fragments.'],
  ['regex', 'Regular Expression Tester', 'Test JavaScript regular expressions against sample text. Inspect matches and indexes with configurable flags in an isolated worker with execution limits.'],
  ['timestamp', 'Unix Timestamp Converter', 'Convert Unix timestamps in seconds or milliseconds into readable dates. Compare UTC and local date-time values when debugging logs and API data.'],
  ['html', 'HTML Entity Encoder & Decoder', 'Encode special HTML characters into entities or decode entities back into text. Inspect how ampersands, angle brackets, quotes, and apostrophes are represented.'],
  ['json-minify', 'JSON Minifier', 'Minify valid JSON by removing formatting whitespace without changing its data. Prepare compact JSON for payloads, requests, and configuration values.'],
  ['json-escape', 'JSON String Escape & Unescape', 'Escape quotes, backslashes, and control characters for JSON strings, or unescape JSON-encoded text when debugging string values.'],
  ['json-csv', 'JSON to CSV Converter', 'Convert an array of JSON objects into comma-separated values. Object keys become CSV headers, and values containing commas or quotes are escaped.'],
  ['csv-json', 'CSV to JSON Converter', 'Convert CSV rows into JSON objects using the first row as headers. Handles quoted fields, escaped quotes, and commas or line breaks inside quoted values.'],
  ['json-diff', 'JSON Diff Checker', 'Compare two JSON documents recursively and list added, removed, and changed values by path. Useful for reviewing API response and configuration changes.'],
  ['word-count', 'Word & Character Counter', 'Count words, Unicode characters, non-whitespace characters, and lines in text. Check content limits without uploading the text.'],
  ['case', 'Text Case Converter', 'Convert identifiers and text into camelCase, PascalCase, snake_case, kebab-case, title case, uppercase, or lowercase for consistent naming.'],
  ['dedupe', 'Duplicate Line Remover', 'Remove repeated lines while preserving the first occurrence and original order. Clean copied logs, lists, identifiers, and text files.'],
  ['uuid', 'UUID Generator', 'Generate random version 4 UUIDs with browser cryptographic randomness. Create identifiers for test fixtures, sample records, and development workflows.'],
  ['url-parser', 'URL Parser', 'Break a URL into its protocol, host, port, path, query, and fragment. Inspect repeated query parameters as structured data.'],
  ['yaml-json', 'YAML to JSON & JSON to YAML Converter', 'Convert YAML configuration into formatted JSON or transform JSON into YAML. Validate input while moving data between common configuration formats.'],
  ['sql', 'SQL Formatter', 'Format SQL queries with consistent indentation and uppercase keywords. Make joins, filters, and nested clauses easier to review.'],
  ['api-test', 'API Request Tester', 'Send HTTP requests from your browser and inspect response status, headers, duration, and body. Custom requests remain subject to CORS and destination-server rules.'],
  ['hmac', 'HMAC-SHA256 Generator', 'Create HMAC-SHA256 message authentication codes from a message and secret key using the browser Web Crypto API. Compare hexadecimal and Base64 output formats.']
].map(([slug, name, description]) => ({ slug, name, description }))

export function validateToolPages(pages = toolPages) {
  if (!Array.isArray(pages) || pages.length === 0) throw new Error('SEO tool pages must be a non-empty array.')
  const slugs = pages.map(tool => tool.slug)
  if (new Set(slugs).size !== slugs.length) throw new Error('SEO tool page slugs must be unique.')
  for (const tool of pages) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tool.slug)) throw new Error(`Invalid SEO slug: ${tool.slug}`)
    if (!tool.name?.trim() || !tool.description?.trim() || tool.description.length < 60) {
      throw new Error(`SEO page metadata is incomplete for: ${tool.slug}`)
    }
  }
  return true
}

const escapeHtml = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

export async function generateSeoPages(distDir = path.resolve('dist')) {
  validateToolPages()
  const template = await readFile(path.join(distDir, 'index.html'), 'utf8')
  if (!/<title>[^<]*<\/title>/.test(template) || !/<meta name="description" content="[^"]*"\s*\/>/.test(template)) {
    throw new Error('The homepage template must include a title and meta description.')
  }
  for (const tool of toolPages) {
    const canonical = `${siteOrigin}/tools/${tool.slug}`
    const title = `${tool.name} | Free Online Developer Tool — DevKit`
    const description = escapeHtml(tool.description)
    const structuredData = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: tool.name,
      applicationCategory: 'DeveloperApplication',
      applicationSubCategory: 'Browser-based developer utility',
      operatingSystem: 'Any',
      browserRequirements: 'A modern browser with JavaScript enabled',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      featureList: [tool.description, 'No account required'],
      description: tool.description,
      inLanguage: 'en',
      url: canonical
    }).replaceAll('<', '\\u003c')
    const html = template
      .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`)
      .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${description}" />`)
      .replace('</head>', `<link rel="canonical" href="${canonical}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="DevKit" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${canonical}" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${description}" />
    <script type="application/ld+json">${structuredData}</script>
  </head>`)
    const pageDir = path.join(distDir, 'tools', tool.slug)
    await mkdir(pageDir, { recursive: true })
    await writeFile(path.join(pageDir, 'index.html'), html)
  }
  const urls = [
    `  <url><loc>${siteOrigin}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
    ...toolPages.map(tool => `  <url><loc>${siteOrigin}/tools/${tool.slug}</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>`)
  ]
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
  await writeFile(path.join(distDir, 'sitemap.xml'), sitemap)
  return { pages: toolPages.length, sitemap: path.join(distDir, 'sitemap.xml') }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const result = await generateSeoPages()
  process.stdout.write(`Generated ${result.pages} SEO tool pages and sitemap.\n`)
}
