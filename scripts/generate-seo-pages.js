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
  ['openapi-inspector', 'OpenAPI Spec Inspector', 'Inspect an OpenAPI JSON document, list its API paths and supported HTTP operations, and review operation counts before integrating a specification. This is a structural inspector, not a full OpenAPI validator.'],
  ['http-header-builder', 'HTTP Header Builder', 'Turn header name and value lines into a clean HTTP header block for API clients, request examples, and debugging. Enter one header per line using the standard Name: value format.'],
  ['cookie-parser', 'Cookie Header Parser', 'Split a Cookie request header into individual cookie names and values, including values that contain equals signs. Useful when inspecting session and preference cookies.'],
  ['set-cookie-inspector', 'Set-Cookie Inspector', 'Inspect a Set-Cookie response header and review attributes such as Path, Domain, Expires, Max-Age, Secure, HttpOnly, and SameSite. It parses attributes but does not enforce browser cookie policy.'],
  ['oauth-scope-formatter', 'OAuth Scope Formatter', 'Normalize space-separated OAuth scopes, remove duplicates, and inspect the resulting scope list. Prepare consistent scope strings for authorization requests and token debugging.'],
  ['jwt-base64url', 'JWT Base64URL Part Encoder', 'Encode JSON as a JWT-compatible Base64URL segment or decode a header or payload segment for inspection. This utility does not verify a token signature or establish trust.'],
  ['jwt-expiry', 'JWT Expiry Inspector', 'Decode JWT claims and inspect exp, iat, and nbf timestamps to understand token timing. The tool does not verify the JWT signature, so decoded claims are untrusted.'],
  ['sql-placeholder', 'SQL Placeholder Converter', 'Convert question-mark SQL parameters into numbered PostgreSQL placeholders while leaving quoted values, identifiers, and comments unchanged. Review the resulting query and parameter order before execution.'],
  ['sql-update', 'SQL UPDATE Generator', 'Generate a parameterized SQL UPDATE statement from a table name, JSON values, and a WHERE clause. The output includes ordered parameter values; always review the condition before running it.'],
  ['sql-delete', 'SQL DELETE Generator', 'Create a SQL DELETE statement from a table name and WHERE clause, with a reminder to review the condition. Use a restrictive predicate to avoid deleting unintended rows.'],
  ['sql-select', 'SQL SELECT Builder', 'Build a SQL SELECT statement from a table name, comma-separated columns, and an optional WHERE condition. Use it to draft common queries and inspect the generated SQL.'],
  ['sql-type-mapper', 'JSON to SQL Type Mapper', 'Suggest SQL column types by inspecting the values in a JSON object, including strings, numbers, booleans, nulls, arrays, and nested objects. Treat suggestions as starting points for schema design.'],
  ['json-rust', 'JSON to Rust Struct', 'Generate a basic Rust struct from a JSON object sample, mapping common values to Rust types and nested data to serde_json::Value. Review field names and serialization requirements before using it.'],
  ['json-swift', 'JSON to Swift Struct', 'Generate a Swift Codable struct from a JSON object sample with inferred property types. Inspect array and nested-object fields and adapt optionality to match the full API response.'],
  ['json-dart', 'JSON to Dart Class', 'Create a Dart class with fields inferred from a JSON object sample, including common primitive, list, and map types. Add constructors and serialization logic as needed for your application.'],
  ['json-ruby', 'JSON to Ruby Struct', 'Generate a Ruby keyword-initialized Struct from JSON object keys. Use the result as a lightweight starting point and add validation or nested object classes when required.'],
  ['json-cpp', 'JSON to C++ Struct', 'Generate a C++ struct from a JSON object sample, using nlohmann::json for nested or collection values. Include the JSON library in your project and review generated field identifiers.'],
  ['json-scala', 'JSON to Scala Case Class', 'Generate a Scala case class from JSON object keys and inferred value types. Nested collections use general-purpose types, which you can refine for a production model.'],
  ['json-elixir', 'JSON to Elixir Struct', 'Generate an Elixir module with a struct whose fields match a JSON object sample. Use it as a starting point for data modeling and add typespecs or validation separately.'],
  ['regex-escape', 'Regex Literal Escaper', 'Escape regular-expression metacharacters in literal text so it can be inserted into a JavaScript regular expression without changing its meaning. The output treats the input as plain text.'],
  ['regex-js-literal', 'Regex JavaScript Literal', 'Build a JavaScript RegExp literal from a pattern and flags, checking for unsupported, duplicate, or conflicting flags. Review the pattern separately to confirm its matching behavior.'],
  ['uuid-validator', 'UUID Validator', 'Validate a UUID string and report its supported version and RFC variant. The tool checks UUID syntax and does not decode application-specific identifiers or guarantee uniqueness.'],
  ['mac-formatter', 'MAC Address Formatter', 'Validate a 48-bit MAC address and normalize it into colon, hyphen, and Cisco formats. The result also reports multicast and locally administered address bits.'],
  ['ip-classifier', 'IPv4 Address Classifier', 'Classify common IPv4 address ranges such as private, loopback, link-local, multicast, and unspecified. This lightweight classifier is not a complete IANA special-purpose registry.'],
  ['ipv6-compressor', 'IPv6 Address Compressor', 'Validate a standard IPv6 address and display its compressed and fully expanded forms. Zone identifiers and IPv4-embedded IPv6 notation are not supported by this utility.'],
  ['http-method-lookup', 'HTTP Method Lookup', 'Look up common HTTP methods and review their typical semantics, including safety and idempotency. Use the summary as a quick reference when designing or debugging API endpoints.'],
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
    const fallbackContent = `<section class="seo-fallback" aria-label="Tool information">
      <article>
        <p class="eyebrow">DEVKIT DEVELOPER TOOL</p>
        <h1>${escapeHtml(tool.name)}</h1>
        <p>${description}</p>
        <h2>How to use ${escapeHtml(tool.name)}</h2>
        <ol>
          <li>Open the tool and enter or paste the value you want to work with.</li>
          <li>Choose the available operation or settings that match your task.</li>
          <li>Run the tool, review the result, and copy it into your project.</li>
        </ol>
        <h2>Privacy and usage</h2>
        <p>DevKit tools process input in your browser by default. Tools that make network requests, such as the API Request Tester, send the request details you provide to the destination you choose. Your browser's security and CORS rules still apply.</p>
        <p><a href="/">Explore all DevKit tools</a></p>
      </article>
    </section>`
    const html = template
      .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`)
      .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${description}" />`)
      .replace('</head>', `<style>.seo-fallback{max-width:760px;margin:2rem auto;padding:1.5rem;font:16px/1.65 system-ui,sans-serif;color:#1f2937}.seo-fallback h1,.seo-fallback h2{line-height:1.2}.seo-fallback .eyebrow{font-size:.75rem;letter-spacing:.12em;font-weight:700}.app-ready .seo-fallback{display:none}@media(prefers-color-scheme:dark){.seo-fallback{color:#e5e7eb}}</style>
    <link rel="canonical" href="${canonical}" />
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
      .replace('<div id="root"></div>', `${fallbackContent}<div id="root"></div>`)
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
