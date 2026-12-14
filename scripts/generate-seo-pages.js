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
  ['hmac', 'HMAC-SHA256 Generator', 'Create HMAC-SHA256 message authentication codes from a message and secret key using the browser Web Crypto API. Compare hexadecimal and Base64 output formats.'],
  ['xml-format', 'XML Formatter & Validator', 'Validate XML syntax and pretty-print nested elements. A free browser-based utility for developers.'],
  ['html-format', 'HTML Formatter', 'Format HTML markup with readable indentation. A free browser-based utility for developers.'],
  ['css-format', 'CSS Formatter', 'Format CSS rules and declarations for readability. A free browser-based utility for developers.'],
  ['css-minify', 'CSS Minifier', 'Minify CSS by removing comments and unnecessary whitespace. A free browser-based utility for developers.'],
  ['html-minify', 'HTML Minifier', 'Minify HTML markup while preserving text and protected elements. A free browser-based utility for developers.'],
  ['jsonl', 'JSON Lines Validator', 'Validate and format newline-delimited JSON records. A free browser-based utility for developers.'],
  ['json-schema', 'JSON Schema Validator', 'Validate JSON data against common JSON Schema rules. A free browser-based utility for developers.'],
  ['json-path', 'JSONPath Tester', 'Query JSON objects and arrays with common JSONPath expressions. A free browser-based utility for developers.'],
  ['json-pointer', 'JSON Pointer Evaluator', 'Resolve an RFC 6901 JSON Pointer against a JSON document. A free browser-based utility for developers.'],
  ['text-diff', 'Text Diff Checker', 'Compare two text blocks and inspect added and removed lines. A free browser-based utility for developers.'],
  ['sort-lines', 'Line Sorter', 'Sort text lines alphabetically or numerically. A free browser-based utility for developers.'],
  ['line-numbers', 'Line Numbering Tool', 'Add line numbers to pasted text. A free browser-based utility for developers.'],
  ['reverse-text', 'Text Reverser', 'Reverse text by Unicode character. A free browser-based utility for developers.'],
  ['slugify', 'URL Slug Generator', 'Convert titles and phrases into clean URL slugs. A free browser-based utility for developers.'],
  ['color-converter', 'Color Converter', 'Convert HEX and RGB color values. A free browser-based utility for developers.'],
  ['px-rem', 'PX to REM Converter', 'Convert CSS pixel and rem values using a configurable root size. A free browser-based utility for developers.'],
  ['aspect-ratio', 'Aspect Ratio Calculator', 'Calculate display dimensions and simplify aspect ratios. A free browser-based utility for developers.'],
  ['date-calculator', 'Date Calculator', 'Add or subtract days from a date. A free browser-based utility for developers.'],
  ['timezone', 'Time Zone Converter', 'View a date and time in another IANA time zone. A free browser-based utility for developers.'],
  ['password-generator', 'Password Generator', 'Generate cryptographically random passwords locally. A free browser-based utility for developers.'],
  ['random-number', 'Random Number Generator', 'Generate cryptographically random integers within a range. A free browser-based utility for developers.'],
  ['hash-generator', 'SHA-256 Hash Generator', 'Generate a SHA-256 hash from text using browser cryptography. A free browser-based utility for developers.'],
  ['query-builder', 'URL Query Builder', 'Build an encoded URL query string from key-value pairs. A free browser-based utility for developers.'],
  ['ip-subnet', 'IPv4 Subnet Calculator', 'Calculate IPv4 network, broadcast, and usable host details from CIDR. A free browser-based utility for developers.'],
  ['curl-converter', 'cURL Request Parser', 'Extract method, URL, headers, and body from a cURL command. A free browser-based utility for developers.'],
  ['http-status', 'HTTP Status Code Lookup', 'Look up common HTTP status codes and meanings. This free browser-based developer utility helps with everyday development tasks.'],
  ['mime-lookup', 'MIME Type Lookup', 'Find common MIME types by file extension. This free browser-based developer utility helps with everyday development tasks.'],
  ['user-agent', 'User-Agent Parser', 'Inspect browser, operating system, and device hints. This free browser-based developer utility helps with everyday development tasks.'],
  ['header-analyzer', 'HTTP Header Analyzer', 'Parse raw HTTP headers and check common security headers. This free browser-based developer utility helps with everyday development tasks.'],
  ['basic-auth', 'Basic Auth Header Generator', 'Create an HTTP Basic Authorization header. This free browser-based developer utility helps with everyday development tasks.'],
  ['bearer-header', 'Bearer Authorization Header', 'Build an Authorization Bearer header from a token. This free browser-based developer utility helps with everyday development tasks.'],
  ['pkce-generator', 'OAuth PKCE Generator', 'Generate a PKCE verifier and S256 challenge locally. This free browser-based developer utility helps with everyday development tasks.'],
  ['jwt-hmac', 'JWT HS256 Signer', 'Create a compact HS256 JWT from a JSON payload and secret. This free browser-based developer utility helps with everyday development tasks.'],
  ['sql-in', 'SQL IN Clause Builder', 'Build a quoted SQL IN clause from comma-separated values. This free browser-based developer utility helps with everyday development tasks.'],
  ['sql-insert', 'SQL INSERT Generator', 'Generate a parameterized INSERT statement from JSON. This free browser-based developer utility helps with everyday development tasks.'],
  ['sql-create', 'SQL CREATE TABLE Generator', 'Draft a CREATE TABLE statement from a JSON sample. This free browser-based developer utility helps with everyday development tasks.'],
  ['json-typescript', 'JSON to TypeScript', 'Generate TypeScript interfaces from a JSON sample. This free browser-based developer utility helps with everyday development tasks.'],
  ['json-go', 'JSON to Go Struct', 'Generate Go structs from a JSON sample. This free browser-based developer utility helps with everyday development tasks.'],
  ['json-python', 'JSON to Python Dataclass', 'Generate Python dataclasses from a JSON sample. This free browser-based developer utility helps with everyday development tasks.'],
  ['json-java', 'JSON to Java Record', 'Generate Java records from a JSON sample. This free browser-based developer utility helps with everyday development tasks.'],
  ['json-csharp', 'JSON to C# Record', 'Generate C# records from a JSON sample. This free browser-based developer utility helps with everyday development tasks.'],
  ['json-kotlin', 'JSON to Kotlin Data Class', 'Generate Kotlin data classes from a JSON sample. This free browser-based developer utility helps with everyday development tasks.'],
  ['json-php', 'JSON to PHP Class', 'Generate PHP classes from a JSON sample. This free browser-based developer utility helps with everyday development tasks.'],
  ['json-zod', 'JSON to Zod Schema', 'Generate a Zod schema from a JSON sample. This free browser-based developer utility helps with everyday development tasks.'],
  ['graphql-format', 'GraphQL Formatter', 'Indent GraphQL operations and selection sets. This free browser-based developer utility helps with everyday development tasks.'],
  ['cron-validator', 'Cron Expression Checker', 'Check common five-field cron expressions. This free browser-based developer utility helps with everyday development tasks.'],
  ['ipv4-converter', 'IPv4 Format Converter', 'Convert IPv4 between dotted decimal, binary, and integer. This free browser-based developer utility helps with everyday development tasks.'],
  ['port-lookup', 'TCP/UDP Port Lookup', 'Look up common TCP and UDP service ports. This free browser-based developer utility helps with everyday development tasks.'],
  ['url-curl', 'URL to cURL Generator', 'Generate a basic cURL command from an HTTP URL. This free browser-based developer utility helps with everyday development tasks.'],
  ['fetch-snippet', 'Fetch Code Generator', 'Generate JavaScript fetch request code from a URL and method. This free browser-based developer utility helps with everyday development tasks.'],
  ['webhook-payload', 'Webhook Payload Builder', 'Build a sample JSON webhook envelope. This free browser-based developer utility helps with everyday development tasks.'],
,
  ['openapi-inspector', 'OpenAPI Spec Inspector', 'Inspect OpenAPI JSON structure and summarize paths and operations. This free browser-based utility runs locally in your browser.'],
  ['http-header-builder', 'HTTP Header Builder', 'Build a formatted HTTP header block from key-value lines. This free browser-based utility runs locally in your browser.'],
  ['cookie-parser', 'Cookie Header Parser', 'Parse a Cookie request header into individual name-value pairs. This free browser-based utility runs locally in your browser.'],
  ['set-cookie-inspector', 'Set-Cookie Inspector', 'Inspect common attributes in a Set-Cookie response header. This free browser-based utility runs locally in your browser.'],
  ['oauth-scope-formatter', 'OAuth Scope Formatter', 'Normalize and inspect space-separated OAuth scopes. This free browser-based utility runs locally in your browser.'],
  ['jwt-base64url', 'JWT Base64URL Part Encoder', 'Encode or decode a JWT header or payload using Base64URL. This free browser-based utility runs locally in your browser.'],
  ['jwt-expiry', 'JWT Expiry Inspector', 'Decode JWT claims and check expiration without verifying signatures. This free browser-based utility runs locally in your browser.'],
  ['sql-placeholder', 'SQL Placeholder Converter', 'Convert question-mark placeholders to numbered PostgreSQL parameters. This free browser-based utility runs locally in your browser.'],
  ['sql-update', 'SQL UPDATE Generator', 'Generate a parameterized SQL UPDATE statement from JSON values. This free browser-based utility runs locally in your browser.'],
  ['sql-delete', 'SQL DELETE Generator', 'Generate a DELETE statement with a supplied WHERE clause. This free browser-based utility runs locally in your browser.'],
  ['sql-select', 'SQL SELECT Builder', 'Build a SELECT query from a table, columns, and optional condition. This free browser-based utility runs locally in your browser.'],
  ['sql-type-mapper', 'JSON to SQL Type Mapper', 'Suggest SQL column types for fields in a JSON sample. This free browser-based utility runs locally in your browser.'],
  ['json-rust', 'JSON to Rust Struct', 'Generate a basic Rust struct from a JSON object sample. This free browser-based utility runs locally in your browser.'],
  ['json-swift', 'JSON to Swift Struct', 'Generate a Swift Codable struct from a JSON object sample. This free browser-based utility runs locally in your browser.'],
  ['json-dart', 'JSON to Dart Class', 'Generate a basic Dart class from a JSON object sample. This free browser-based utility runs locally in your browser.'],
  ['json-ruby', 'JSON to Ruby Struct', 'Generate a Ruby keyword-init Struct from a JSON object sample. This free browser-based utility runs locally in your browser.'],
  ['json-cpp', 'JSON to C++ Struct', 'Generate a basic C++ struct from a JSON object sample. This free browser-based utility runs locally in your browser.'],
  ['json-scala', 'JSON to Scala Case Class', 'Generate a Scala case class from a JSON object sample. This free browser-based utility runs locally in your browser.'],
  ['json-elixir', 'JSON to Elixir Struct', 'Generate an Elixir struct definition from a JSON object sample. This free browser-based utility runs locally in your browser.'],
  ['regex-escape', 'Regex Literal Escaper', 'Escape special characters so text can be used literally in a regular expression. This free browser-based utility runs locally in your browser.'],
  ['regex-js-literal', 'Regex JavaScript Literal', 'Convert a pattern and flags into a JavaScript RegExp literal. This free browser-based utility runs locally in your browser.'],
  ['uuid-validator', 'UUID Validator', 'Validate UUID syntax and inspect its version and variant. This free browser-based utility runs locally in your browser.'],
  ['mac-formatter', 'MAC Address Formatter', 'Validate and normalize common MAC address formats. This free browser-based utility runs locally in your browser.'],
  ['ip-classifier', 'IPv4 Address Classifier', 'Classify IPv4 addresses as private, loopback, link-local, multicast, or public. This free browser-based utility runs locally in your browser.'],
  ['ipv6-compressor', 'IPv6 Address Compressor', 'Validate and compress a standard IPv6 address. This free browser-based utility runs locally in your browser.'],
  ['http-method-lookup', 'HTTP Method Lookup', 'Review common HTTP methods and their typical semantics. This free browser-based utility runs locally in your browser.'],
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
