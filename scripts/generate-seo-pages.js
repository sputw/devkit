import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export const toolPages = [
  ['json', 'JSON Formatter & Validator', 'Format and validate JSON online for free. Pretty-print objects, check syntax errors and make JSON easier to read.'],
  ['jwt', 'JWT Decoder', 'Decode JSON Web Tokens online. Inspect JWT headers and payload claims in your browser without sending tokens to a server.'],
  ['base64', 'Base64 Encoder & Decoder', 'Encode text to Base64 or decode Base64 strings online. Supports UTF-8 text directly in your browser.'],
  ['url', 'URL Encoder & Decoder', 'Encode and decode URL components online. Safely handle spaces, reserved characters and query parameter values.'],
  ['regex', 'Regular Expression Tester', 'Test regular expressions against sample text. Inspect matches, indexes and capture groups with configurable flags.'],
  ['timestamp', 'Unix Timestamp Converter', 'Convert Unix timestamps between seconds, milliseconds and readable dates. View local time and UTC output.'],
  ['html', 'HTML Entity Encoder & Decoder', 'Encode special characters as HTML entities or decode entities into readable text. Useful for safe HTML snippets.'],
  ['json-minify', 'JSON Minifier', 'Minify JSON online by removing unnecessary whitespace while preserving valid JSON data.'],
  ['json-escape', 'JSON String Escape & Unescape', 'Escape special characters in JSON strings or unescape JSON-escaped text for debugging and development.'],
  ['json-csv', 'JSON to CSV Converter', 'Convert an array of JSON objects into CSV. Automatically collect object keys as column headers.'],
  ['csv-json', 'CSV to JSON Converter', 'Convert CSV data into JSON objects using the first row as headers. Paste comma-separated data and copy structured JSON.'],
  ['json-diff', 'JSON Diff Checker', 'Compare two JSON documents and find changed values and paths. Quickly inspect differences between API responses or configuration files.'],
  ['word-count', 'Word & Character Counter', 'Count words, characters and lines in text. Check content length quickly without uploading your text.'],
  ['case', 'Text Case Converter', 'Convert text into common naming styles for code and writing, including camel case, Pascal case, snake case and kebab case.'],
  ['dedupe', 'Duplicate Line Remover', 'Remove duplicate lines from text while preserving the original order of first occurrences.'],
  ['uuid', 'UUID Generator', 'Generate random UUIDs in your browser for test data, development fixtures and application identifiers.'],
  ['url-parser', 'URL Parser', 'Parse a URL into its protocol, hostname, port, path, query string and fragment. Inspect query parameters in structured JSON.'],
  ['yaml-json', 'YAML to JSON & JSON to YAML Converter', 'Convert YAML configuration files to JSON or transform JSON data into YAML directly in your browser.'],
  ['sql', 'SQL Formatter', 'Format SQL queries with consistent indentation and uppercase keywords to make complex statements easier to read.'],
  ['api-test', 'API Request Tester', 'Send HTTP requests from your browser and inspect response status, headers and body. Supports common methods and custom headers.'],
  ['hmac', 'HMAC-SHA256 Generator', 'Generate HMAC-SHA256 message signatures using a secret key. View hexadecimal and Base64 signatures in your browser.']
].map(([slug, name, description]) => ({ slug, name, description }))

const escapeHtml = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

export async function generateSeoPages(distDir = path.resolve('dist')) {
  const template = await readFile(path.join(distDir, 'index.html'), 'utf8')
  const origin = 'https://devkit-tools.netlify.app'
  for (const tool of toolPages) {
    const canonical = `${origin}/tools/${tool.slug}`
    const title = `${tool.name} | Free Online Developer Tool — DevKit`
    const description = escapeHtml(tool.description)
    const structuredData = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: tool.name,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Any',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description: tool.description,
      url: canonical
    }).replaceAll('<', '\\u003c')
    const html = template
      .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`)
      .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${description}" />`)
      .replace('</head>', `<link rel="canonical" href="${canonical}" />\n    <meta property="og:type" content="website" />\n    <meta property="og:title" content="${escapeHtml(title)}" />\n    <meta property="og:description" content="${description}" />\n    <meta property="og:url" content="${canonical}" />\n    <script type="application/ld+json">${structuredData}</script>\n  </head>`)
    const pageDir = path.join(distDir, 'tools', tool.slug)
    await mkdir(pageDir, { recursive: true })
    await writeFile(path.join(pageDir, 'index.html'), html)
  }
  const urls = [
    `  <url><loc>${origin}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
    ...toolPages.map(tool => `  <url><loc>${origin}/tools/${tool.slug}</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>`)
  ]
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
  await writeFile(path.join(distDir, 'sitemap.xml'), sitemap)
  return { pages: toolPages.length, sitemap: path.join(distDir, 'sitemap.xml') }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const result = await generateSeoPages()
  process.stdout.write(`Generated ${result.pages} SEO tool pages and sitemap.\n`)
}
