import { useEffect, useMemo, useState } from 'react'
import { Braces, ShieldCheck, Binary, Link2, Search, ArrowUpRight, Github, Copy, Check, Sparkles, Zap, LockKeyhole, Menu, X, ChevronRight, Code2, Terminal, FileJson, Globe, Clock3, Regex, CodeXml } from 'lucide-react'
import { format as formatSql } from 'sql-formatter'
import { parse as parseYaml, stringify as stringifyYaml } from 'yaml'
import { additionalTools, additionalSamples, runAdditionalTool } from './additionalTools.js'
import { parseCsv, csvToObjects, compareJson, validateRegexInputs, runRegexInWorker, countText, convertCase, removeDuplicateLines, generateUuid } from './utils.js'

const tools = [
  ...additionalTools.map(tool => ({ ...tool, icon: ({Braces, ShieldCheck, Binary, Link2, Search, ArrowUpRight, Github, Copy, Check, Sparkles, Zap, LockKeyhole, Menu, X, ChevronRight, Code2, Terminal, FileJson, Globe, Clock3, Regex, CodeXml})[tool.icon] || Code2 })),
  { id: 'json', name: 'JSON Formatter', desc: 'Format, validate and explore JSON data.', category: 'Formatters', icon: Braces, tag: 'POPULAR' },
  { id: 'jwt', name: 'JWT Decoder', desc: 'Decode JSON Web Tokens and inspect claims.', category: 'Encoders & Decoders', icon: ShieldCheck, tag: 'NO SIGN-IN' },
  { id: 'base64', name: 'Base64 Converter', desc: 'Encode and decode Base64 strings instantly.', category: 'Encoders & Decoders', icon: Binary },
  { id: 'url', name: 'URL Encoder', desc: 'Encode or decode URL components safely.', category: 'Encoders & Decoders', icon: Link2 },
  { id: 'regex', name: 'Regex Tester', desc: 'Test regular expressions and inspect matches.', category: 'Text & Patterns', icon: Regex, tag: 'NEW' },
  { id: 'timestamp', name: 'Timestamp Converter', desc: 'Convert Unix timestamps and readable dates.', category: 'Date & Time', icon: Clock3, tag: 'NEW' },
  { id: 'html', name: 'HTML Entity Converter', desc: 'Encode and decode HTML entities safely.', category: 'Encoders & Decoders', icon: CodeXml, tag: 'NEW' },
  { id: 'json-minify', name: 'JSON Minifier', desc: 'Remove whitespace from JSON safely.', category: 'JSON & Data', icon: Braces },
  { id: 'json-escape', name: 'JSON Escape Tool', desc: 'Escape or unescape JSON strings.', category: 'JSON & Data', icon: Braces },
  { id: 'json-csv', name: 'JSON to CSV', desc: 'Convert arrays of JSON objects into CSV.', category: 'JSON & Data', icon: FileJson },
  { id: 'csv-json', name: 'CSV to JSON', desc: 'Convert CSV rows into JSON objects.', category: 'JSON & Data', icon: FileJson },
  { id: 'json-diff', name: 'JSON Diff Checker', desc: 'Compare two JSON documents.', category: 'JSON & Data', icon: Braces },
  { id: 'word-count', name: 'Word & Character Counter', desc: 'Count words, characters and lines.', category: 'Text & Productivity', icon: FileJson },
  { id: 'case', name: 'Case Converter', desc: 'Convert text between common naming cases.', category: 'Text & Productivity', icon: Code2 },
  { id: 'dedupe', name: 'Duplicate Line Remover', desc: 'Remove repeated lines while preserving order.', category: 'Text & Productivity', icon: FileJson },
  { id: 'uuid', name: 'UUID Generator', desc: 'Generate secure random UUIDs in your browser.', category: 'Developer Utilities', icon: ShieldCheck },
  { id: 'url-parser', name: 'URL Parser', desc: 'Inspect URL parts and query parameters.', category: 'API & Web', icon: Globe },
  { id: 'yaml-json', name: 'YAML ↔ JSON Converter', desc: 'Convert YAML configuration to JSON and back.', category: 'JSON & Data', icon: FileJson, tag: 'NEW' },
  { id: 'sql', name: 'SQL Formatter', desc: 'Format SQL queries for easier reading.', category: 'Formatters', icon: Braces, tag: 'NEW' },
  { id: 'api-test', name: 'API Request Tester', desc: 'Send HTTP requests and inspect responses.', category: 'API & Web', icon: Globe, tag: 'NEW' },
  { id: 'hmac', name: 'HMAC-SHA256 Generator', desc: 'Create keyed message signatures in your browser.', category: 'Security', icon: ShieldCheck, tag: 'NEW' },
]
const samples = {
  ...additionalSamples,
  json: '{\n  "name": "DevKit",\n  "version": 1,\n  "fast": true,\n  "features": ["format", "validate"]\n}',
  jwt: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkRldktpdCIsImlhdCI6MTUxNjIzOTAyMn0.signature',
  base64: 'SGVsbG8sIERldktpdCEg8J+Yig==',
  url: 'https://example.com/search?q=hello world&category=developer tools',
  regex: '\\b(dev|test)\\w*',
  timestamp: '1735689600',
  html: '<p>DevKit & tools</p>',
  'json-minify': '{ "project": "DevKit", "tools": 17 }',
  'json-escape': 'DevKit says: "Build useful things."',
  'json-csv': '[{"name":"Ada","role":"Engineer"},{"name":"Linus","role":"Developer"}]',
  'csv-json': 'name,role\nAda,Engineer\nLinus,Developer',
  'json-diff': '{ "name": "DevKit", "tools": 17 }',
  'word-count': 'Build useful tools with DevKit.',
  case: 'Build useful developer tools',
  dedupe: 'apple\nbanana\napple\norange\nbanana',
  uuid: 'Click generate to create UUIDs.',
  'url-parser': 'https://example.com:8080/search?q=devkit&category=tools#results',
  'yaml-json': 'name: DevKit\nversion: 1\nfeatures:\n  - format\n  - validate',
  sql: 'select users.name, orders.total from users join orders on users.id = orders.user_id where orders.total > 100 order by orders.total desc;',
  'api-test': 'https://jsonplaceholder.typicode.com/todos/1',
  hmac: 'message to sign'
}
function decodeBase64(value) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(normalized)
  const bytes = Uint8Array.from(binary, c => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}
function ToolWorkspace({ tool }) {
  const [input, setInput] = useState(samples[tool.id])
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [mode, setMode] = useState(tool.id === 'timestamp' ? 'to-date' : tool.id === 'yaml-json' ? 'yaml-to-json' : 'encode')
  const [copied, setCopied] = useState(false)
  const [testText, setTestText] = useState(tool.id === 'json-diff' ? '{\n  "name": "DevKit",\n  "tools": 18\n}' : tool.id === 'api-test' ? '{\n  "title": "DevKit API test"\n}' : tool.id === 'json-schema' ? '{\n  "type": "object",\n  "required": ["name"],\n  "properties": { "name": { "type": "string" } }\n}' : ['json-path','json-pointer'].includes(tool.id) ? '{\n  "users": [{ "name": "Ada" }, { "name": "Linus" }]\n}' : tool.id === 'text-diff' ? 'DevKit helps developers.\nBuild better tools.' : tool.id === 'date-calculator' ? '7' : tool.id === 'timezone' ? 'Asia/Kolkata' : tool.id === 'query-builder' ? 'q=developer tools\npage=2' : 'Build with DevKit. Test your regex here.')
  const [flags, setFlags] = useState('gi')
  const [method, setMethod] = useState('GET')
  const [headersText, setHeadersText] = useState('{"Accept":"application/json"}')
  const [secret, setSecret] = useState('')
  const [caseStyle, setCaseStyle] = useState('camel')
  const [processing, setProcessing] = useState(false)
  const process = async () => {
    setError(''); setOutput(''); setProcessing(true)
    try {
      if (tool.id === 'json') setOutput(JSON.stringify(JSON.parse(input), null, 2))
      if (tool.id === 'word-count') setOutput(JSON.stringify(countText(input), null, 2))
      if (tool.id === 'case') setOutput(convertCase(input, caseStyle))
      if (tool.id === 'dedupe') setOutput(removeDuplicateLines(input))
      if (tool.id === 'uuid') setOutput(Array.from({ length: 5 }, generateUuid).join('\\n'))
      if (tool.id === 'jwt') {
        const parts = input.trim().split('.')
        if (parts.length !== 3) throw new Error('A JWT must contain three dot-separated parts.')
        setOutput(JSON.stringify({ header: JSON.parse(decodeBase64(parts[0])), payload: JSON.parse(decodeBase64(parts[1])), note: 'This decodes the token locally. It does not verify its signature.' }, null, 2))
      }
      if (tool.id === 'base64') setOutput(mode === 'encode' ? btoa(String.fromCharCode(...new TextEncoder().encode(input))) : decodeBase64(input.trim()))
      if (tool.id === 'url') setOutput(mode === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input))
      if (tool.id === 'regex') {
        validateRegexInputs(input, flags, testText)
        const result = await runRegexInWorker(input, flags, testText)
        setOutput(JSON.stringify({ count: result.matches.length, matches: result.matches, timedOut: result.timedOut }, null, 2))
      }
      if (tool.id === 'html') {
        if (mode === 'encode') setOutput(input.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\"/g, '&quot;').replace(/'/g, '&#39;'))
        else setOutput(new DOMParser().parseFromString(input, 'text/html').documentElement.textContent || '')
      }
      if (tool.id === 'json-minify') setOutput(JSON.stringify(JSON.parse(input)));
      if (tool.id === 'json-escape') setOutput(mode === 'encode' ? JSON.stringify(input).slice(1, -1) : JSON.parse('"' + input.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"'));
      if (tool.id === 'json-csv') {
        const rows = JSON.parse(input);
        if (!Array.isArray(rows) || rows.some(row => !row || typeof row !== 'object' || Array.isArray(row))) throw new Error('Enter an array of JSON objects.');
        const headers = [...new Set(rows.flatMap(row => Object.keys(row)))];
        const quote = value => { const s = value == null ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s };
        setOutput([headers.map(quote).join(','), ...rows.map(row => headers.map(key => quote(row[key])).join(','))].join('\n'));
      }
      if (tool.id === 'csv-json') {
        const rows = parseCsv(input)
        if (rows.length < 2) throw new Error('Include a header row and at least one data row.')
        setOutput(JSON.stringify(csvToObjects(rows), null, 2))
      }
      if (tool.id === 'json-diff') {
        const changes = compareJson(JSON.parse(input), JSON.parse(testText))
        setOutput(JSON.stringify({ different: changes.length > 0, changeCount: changes.length, changes }, null, 2))
      }
      if (tool.id === 'url-parser') {
        const u = new URL(input)
        const parameters = {}
        for (const [key, value] of u.searchParams) {
          if (Object.hasOwn(parameters, key)) parameters[key] = Array.isArray(parameters[key]) ? [...parameters[key], value] : [parameters[key], value]
          else parameters[key] = value
        }
        setOutput(JSON.stringify({ href: u.href, origin: u.origin, protocol: u.protocol, hostname: u.hostname, port: u.port, pathname: u.pathname, search: u.search, hash: u.hash, parameters }, null, 2))
      }
      if (tool.id === 'yaml-json') setOutput(mode === 'yaml-to-json' ? JSON.stringify(parseYaml(input), null, 2) : stringifyYaml(JSON.parse(input)));
      if (tool.id === 'sql') setOutput(formatSql(input, { language: 'sql', tabWidth: 2, keywordCase: 'upper' }));
      if (tool.id === 'api-test') {
        const url = new URL(input.trim())
        if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Use an HTTP or HTTPS URL.')
        const headerObject = JSON.parse(headersText || '{}')
        if (!headerObject || Array.isArray(headerObject) || typeof headerObject !== 'object') throw new Error('Headers must be a JSON object.')
        const headers = new Headers(headerObject)
        const controller = new AbortController()
        const startedAt = performance.now()
        const timeout = setTimeout(() => controller.abort(), 15000)
        try {
          const response = await fetch(url, { method, headers, signal: controller.signal, ...(method === 'GET' || method === 'HEAD' ? {} : { body: testText }) })
          const reader = response.body?.getReader()
          const decoder = new TextDecoder()
          let responseBody = '', received = 0, truncated = false
          if (reader) {
            while (true) {
              const { done, value } = await reader.read()
              if (done) break
              received += value.byteLength
              if (received > 1024 * 1024) {
                const remaining = Math.max(0, 1024 * 1024 - (received - value.byteLength))
                responseBody += decoder.decode(value.slice(0, remaining), { stream: true })
                truncated = true
                await reader.cancel()
                break
              }
              responseBody += decoder.decode(value, { stream: true })
            }
            responseBody += decoder.decode()
          }
          let body = responseBody
          try { body = JSON.parse(responseBody) } catch {}
          setOutput(JSON.stringify({ status: response.status, statusText: response.statusText, ok: response.ok, durationMs: Math.round(performance.now() - startedAt), responseBytesRead: received, truncated, headers: Object.fromEntries(response.headers.entries()), body }, null, 2))
        } finally {
          clearTimeout(timeout)
        }
      }
      if (tool.id === 'hmac') {
        if (!secret) throw new Error('Enter a secret key.');
        const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
        const signature = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(input)));
        const hex = Array.from(signature, byte => byte.toString(16).padStart(2, '0')).join('');
        const base64 = btoa(String.fromCharCode(...signature));
        setOutput(JSON.stringify({ algorithm: 'HMAC-SHA256', hex, base64 }, null, 2));
      }
      if (additionalTools.some(item => item.id === tool.id)) setOutput(await runAdditionalTool(tool.id,input,testText))
      if (tool.id === 'timestamp') {
        if (mode === 'to-date') {
          if (!/^\\d+(\\.\\d+)?$/.test(input.trim())) throw new Error('Enter a Unix timestamp in seconds or milliseconds.')
          const raw = Number(input.trim())
          const date = new Date(raw < 1e12 ? raw * 1000 : raw)
          if (Number.isNaN(date.getTime())) throw new Error('Timestamp is outside the supported date range.')
          setOutput(JSON.stringify({ local: date.toString(), utc: date.toISOString(), unixSeconds: Math.floor(date.getTime() / 1000), unixMilliseconds: date.getTime() }, null, 2))
        } else {
          const date = new Date(input.trim())
          if (!input.trim() || Number.isNaN(date.getTime())) throw new Error('Enter a valid date, such as 2026-12-14T10:30:00Z.')
          setOutput(JSON.stringify({ unixSeconds: Math.floor(date.getTime() / 1000), unixMilliseconds: date.getTime(), isoUtc: date.toISOString() }, null, 2))
        }
      }
    } catch (e) {
      if (e.name === 'AbortError') setError('Request timed out after 15 seconds. Check the URL or try again.')
      else if (tool.id === 'api-test' && (e instanceof TypeError || /fetch/i.test(e.message || ''))) setError('The request could not be completed. This may be a network or CORS restriction; check the URL and the destination server’s CORS policy.')
      else setError(e.message || 'Could not process this input.')
    } finally { setProcessing(false) }
  }
  const copy = async () => { if (!output) return; try { await navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { setError('Clipboard access is unavailable. Select and copy the output manually.') } }
  return <section className="workspace">
    <div className="workspace-head"><div><div className="eyebrow">DEVKIT TOOL / {tool.category.toUpperCase()}</div><h2>{tool.name}</h2><p>{tool.desc}</p></div><span className="local-pill"><LockKeyhole size={13}/> Runs locally</span></div>
    {tool.id === 'yaml-json' && <div className="mode-switch"><button className={mode === 'yaml-to-json' ? 'selected' : ''} onClick={() => setMode('yaml-to-json')}>YAML → JSON</button><button className={mode === 'json-to-yaml' ? 'selected' : ''} onClick={() => setMode('json-to-yaml')}>JSON → YAML</button></div>}
    {(tool.id === 'base64' || tool.id === 'url' || tool.id === 'html' || tool.id === 'json-escape') && <div className="mode-switch"><button className={mode === 'encode' ? 'selected' : ''} onClick={() => setMode('encode')}>Encode</button><button className={mode === 'decode' ? 'selected' : ''} onClick={() => setMode('decode')}>Decode</button></div>}
    {tool.id === 'case' && <div className="regex-options case-options"><label htmlFor="case-style">OUTPUT CASE</label><select id="case-style" value={caseStyle} onChange={e => setCaseStyle(e.target.value)}><option value="camel">camelCase</option><option value="pascal">PascalCase</option><option value="snake">snake_case</option><option value="kebab">kebab-case</option><option value="title">Title Case</option><option value="upper">UPPER CASE</option><option value="lower">lower case</option></select></div>}
    {tool.id === 'timestamp' && <div className="mode-switch"><button className={mode === 'to-date' ? 'selected' : ''} onClick={() => setMode('to-date')}>Unix → Date</button><button className={mode === 'to-unix' ? 'selected' : ''} onClick={() => setMode('to-unix')}>Date → Unix</button></div>}
    {tool.id === 'api-test' && <div className="regex-options"><label>HTTP METHOD<select value={method} onChange={e => setMethod(e.target.value)}><option>GET</option><option>POST</option><option>PUT</option><option>PATCH</option><option>DELETE</option><option>HEAD</option></select></label><label>HEADERS (JSON)<textarea aria-label="Request headers as JSON" value={headersText} onChange={e => setHeadersText(e.target.value)} rows={3}/></label>{method !== 'GET' && method !== 'HEAD' && <label>REQUEST BODY<textarea aria-label="Request body" value={testText} onChange={e => setTestText(e.target.value)} rows={3}/></label>}</div>}
    {tool.id === 'hmac' && <div className="regex-options"><label>SECRET KEY<input type="password" value={secret} onChange={e => setSecret(e.target.value)} autoComplete="off" /></label></div>}
    {tool.id === 'json-diff' && <div className="regex-options"><label>COMPARE WITH<textarea aria-label="Second JSON document to compare" value={testText} onChange={e => setTestText(e.target.value)} rows={3}/></label></div>}
    {['json-schema','json-path','json-pointer','text-diff','date-calculator','timezone','query-builder'].includes(tool.id) && <div className="regex-options"><label>{tool.id === 'json-schema' ? 'JSON SCHEMA' : ['json-path','json-pointer'].includes(tool.id) ? 'JSON DOCUMENT' : tool.id === 'text-diff' ? 'COMPARE TEXT' : tool.id === 'date-calculator' ? 'DAYS TO ADD / SUBTRACT' : tool.id === 'timezone' ? 'IANA TIME ZONE' : 'QUERY PARAMETERS (key=value)'}<textarea aria-label="Additional input" value={testText} onChange={e=>setTestText(e.target.value)} rows={4}/></label></div>}
    {tool.id === 'regex' && <div className="regex-options"><label>FLAGS<input value={flags} onChange={e => setFlags(e.target.value)} placeholder="gim" /></label><label>TEST STRING<textarea aria-label="Text to test against the regular expression" value={testText} onChange={e => setTestText(e.target.value)} rows={3} /></label></div>}
    <div className="editor-grid">
      <div className="editor-panel"><div className="editor-top"><span><span className="dot"/> {tool.id === 'regex' ? 'REGEX PATTERN' : tool.id === 'timestamp' ? 'TIMESTAMP / DATE' : tool.id === 'sql' ? 'SQL QUERY' : tool.id === 'yaml-json' ? (mode === 'yaml-to-json' ? 'YAML INPUT' : 'JSON INPUT') : tool.id === 'hmac' ? 'MESSAGE' : tool.id === 'api-test' ? 'REQUEST URL' : tool.id === 'case' ? 'SOURCE TEXT' : tool.id === 'json-path' ? 'JSONPATH EXPRESSION' : tool.id === 'json-pointer' ? 'JSON POINTER' : tool.id === 'password-generator' ? 'PASSWORD LENGTH' : tool.id === 'random-number' ? 'MIN, MAX, COUNT' : tool.id === 'ip-subnet' ? 'IPV4 / CIDR' : 'INPUT'}</span><button onClick={() => {setInput('');setOutput('');setError('')}}>Clear</button></div><textarea aria-label={tool.id === 'api-test' ? 'Request URL' : tool.id === 'regex' ? 'Regular expression pattern' : 'Input text'} spellCheck="false" value={input} onChange={e => setInput(e.target.value)} placeholder={tool.id === 'regex' ? 'Enter a regular expression, e.g. \\b\\w+\\b' : 'Paste or type your input here...'} /></div>
      <div className="editor-panel output-panel"><div className="editor-top"><span>OUTPUT</span><button onClick={copy} disabled={!output}>{copied ? <Check size={14}/> : <Copy size={14}/>} {copied ? 'Copied' : 'Copy'}</button></div><pre role="status" aria-live="polite" aria-atomic="true">{output || <span className="placeholder">Your result will appear here...</span>}</pre></div>
    </div>
    {error && <div className="error-box">{error}</div>}
    <div className="workspace-actions"><button className="primary-btn" onClick={process} disabled={processing}>{processing ? 'Working…' : tool.id === 'json' ? 'Format & validate' : tool.id === 'jwt' ? 'Decode token' : tool.id === 'timestamp' ? 'Convert timestamp' : tool.id === 'regex' ? 'Test regex' : tool.id === 'sql' ? 'Format SQL' : tool.id === 'api-test' ? 'Send request' : tool.id === 'hmac' ? 'Generate signature' : tool.id === 'yaml-json' ? 'Convert' : tool.id === 'uuid' ? 'Generate 5 UUIDs' : tool.id === 'word-count' ? 'Count text' : tool.id === 'case' ? 'Convert case' : tool.id === 'dedupe' ? 'Remove duplicates' : additionalTools.some(item => item.id === tool.id) ? 'Run tool' : mode === 'encode' ? 'Encode' : 'Decode'} {!processing && <ArrowUpRight size={16}/>}</button><span> <LockKeyhole size={13}/> {tool.id === 'api-test' ? 'Sent directly to the URL above.' : 'Your input never leaves this device.'}</span></div>
    {tool.id === 'api-test' && <p className="security-note">Browser security may block requests to servers that do not allow cross-origin (CORS) access. This tool does not bypass CORS or server authentication.</p>}
    {tool.id === 'jwt' && <p className="security-note">Security note: Never share live access tokens. Decoding reveals claims but does not prove that a token is authentic.</p>}
  </section>
}
const toolGuides = {
  'xml-format': { purpose: 'Validate XML syntax and pretty-print nested elements. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'XML Formatter & Validator example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'html-format': { purpose: 'Format HTML markup with readable indentation. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'HTML Formatter example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'css-format': { purpose: 'Format CSS rules and declarations for readability. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'CSS Formatter example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'css-minify': { purpose: 'Minify CSS by removing comments and unnecessary whitespace. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'CSS Minifier example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'html-minify': { purpose: 'Minify HTML markup while preserving text and protected elements. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'HTML Minifier example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'jsonl': { purpose: 'Validate and format newline-delimited JSON records. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'JSON Lines Validator example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'json-schema': { purpose: 'Validate JSON data against common JSON Schema rules. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'JSON Schema Validator example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'json-path': { purpose: 'Query JSON objects and arrays with common JSONPath expressions. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'JSONPath Tester example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'json-pointer': { purpose: 'Resolve an RFC 6901 JSON Pointer against a JSON document. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'JSON Pointer Evaluator example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'text-diff': { purpose: 'Compare two text blocks and inspect added and removed lines. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'Text Diff Checker example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'sort-lines': { purpose: 'Sort text lines alphabetically or numerically. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'Line Sorter example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'line-numbers': { purpose: 'Add line numbers to pasted text. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'Line Numbering Tool example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'reverse-text': { purpose: 'Reverse text by Unicode character. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'Text Reverser example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'slugify': { purpose: 'Convert titles and phrases into clean URL slugs. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'URL Slug Generator example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'color-converter': { purpose: 'Convert HEX and RGB color values. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'Color Converter example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'px-rem': { purpose: 'Convert CSS pixel and rem values using a configurable root size. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'PX to REM Converter example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'aspect-ratio': { purpose: 'Calculate display dimensions and simplify aspect ratios. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'Aspect Ratio Calculator example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'date-calculator': { purpose: 'Add or subtract days from a date. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'Date Calculator example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'timezone': { purpose: 'View a date and time in another IANA time zone. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'Time Zone Converter example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'password-generator': { purpose: 'Generate cryptographically random passwords locally. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'Password Generator example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'random-number': { purpose: 'Generate cryptographically random integers within a range. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'Random Number Generator example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'hash-generator': { purpose: 'Generate a SHA-256 hash from text using browser cryptography. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'SHA-256 Hash Generator example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'query-builder': { purpose: 'Build an encoded URL query string from key-value pairs. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'URL Query Builder example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'ip-subnet': { purpose: 'Calculate IPv4 network, broadcast, and usable host details from CIDR. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'IPv4 Subnet Calculator example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  'curl-converter': { purpose: 'Extract method, URL, headers, and body from a cURL command. This browser utility processes input locally.', steps: ['Enter the input in the editor.', 'Run the tool and review the output.', 'Copy the result into your development workflow.'], example: 'cURL Request Parser example input', result: 'A converted or calculated result appears in the output panel.', faq: 'Review the result before using it in production. Processing happens in your browser.' },
  json: { purpose: 'Check whether JSON is valid, then format nested objects and arrays with readable indentation. This is useful when inspecting API responses, request bodies, and application settings.', steps: ['Paste a JSON object or array into the input editor.', 'Select Format & Validate to parse the input and catch syntax errors.', 'Copy the formatted JSON or correct the location reported by the parser.'], example: '{"user":{"id":42,"active":true},"roles":["admin","editor"]}', result: '{\n  "user": {\n    "id": 42,\n    "active": true\n  },\n  "roles": [\n    "admin",\n    "editor"\n  ]\n}', faq: 'The formatter parses JSON before printing it, so comments, trailing commas, and unquoted keys are rejected because they are not part of standard JSON.' },
  jwt: { purpose: 'Inspect the Base64URL-encoded header and payload of a three-part JWT. This helps debug claims such as subject, issuer, audience, and expiry during authentication development.', steps: ['Paste the complete token with its three dot-separated parts.', 'Decode the token to view its header and payload as JSON.', 'Check claims such as exp and iss against your application expectations.'], example: 'header.payload.signature', result: 'Decoded header and payload JSON. The signature is not verified.', faq: 'No. Decoding only reveals encoded data; it does not validate the signature, issuer, audience, or expiry. Never treat decoded claims as proof that a token is trusted.' },
  base64: { purpose: 'Convert UTF-8 text to Base64 or back to readable text. Base64 is an encoding format, not encryption, and should not be used to protect secrets.', steps: ['Enter the text or Base64 value in the editor.', 'Choose Encode or Decode.', 'Run the conversion and copy the resulting text.'], example: 'Hello, DevKit!', result: 'SGVsbG8sIERldktpdCE=', faq: 'Base64 does not encrypt data. Anyone who has the encoded value can decode it, so do not use it as a way to hide passwords or tokens.' },
  url: { purpose: 'Encode or decode a URL component so reserved characters are represented safely when included in a query parameter or form value.', steps: ['Paste the URL component or encoded value.', 'Choose Encode or Decode.', 'Copy the converted component into your URL or application.'], example: 'hello world & tools', result: 'hello%20world%20%26%20tools', faq: 'Use component encoding for individual query values. Encoding an entire URL is different and can also encode separators such as question marks and ampersands.' },
  regex: { purpose: 'Try a JavaScript regular expression against sample text and inspect each match. The tester runs patterns in a worker with input limits to reduce the risk of a slow expression freezing the page.', steps: ['Enter a regular expression without surrounding slash characters.', 'Set JavaScript flags such as g, i, or m and enter test text.', 'Run the test and inspect the match list and indexes.'], example: 'Pattern: \\b(dev|test)\\w*\\nText: developer testing', result: 'Matches: developer, testing', faq: 'This tool uses JavaScript regular expression syntax. Patterns that take too long are stopped by the worker timeout.' },
  timestamp: { purpose: 'Translate Unix epoch values into human-readable date and time values. Use seconds for common ten-digit timestamps and milliseconds for common thirteen-digit timestamps.', steps: ['Enter a Unix timestamp or date value.', 'Choose whether the input is seconds or milliseconds and select the conversion direction.', 'Compare the UTC and local date-time results.'], example: '1735689600 (seconds)', result: '2025-01-01 00:00:00 UTC', faq: 'Unix timestamps commonly use seconds, while JavaScript Date values use milliseconds. A seconds value multiplied by 1,000 becomes milliseconds.' },
  html: { purpose: 'Represent special characters with HTML entities or decode entities into plain text. Encoding text helps prevent characters such as angle brackets from being interpreted as markup when displayed as text.', steps: ['Paste the text or entity string.', 'Choose Encode or Decode.', 'Run the conversion and copy the resulting text.'], example: '<p>Tom & Jerry</p>', result: '&lt;p&gt;Tom &amp; Jerry&lt;/p&gt;', faq: 'Entity encoding is not a substitute for context-aware output escaping or sanitization when rendering untrusted HTML. Avoid inserting untrusted markup directly into a page.' },
  'json-minify': { purpose: 'Remove JSON formatting whitespace to produce a compact representation while preserving the parsed values. Invalid JSON is reported instead of being silently altered.', steps: ['Paste a valid JSON object or array.', 'Run the minifier.', 'Copy the compact JSON for a request, config, or fixture.'], example: '{\n  "name": "DevKit",\n  "enabled": true\n}', result: '{"name":"DevKit","enabled":true}', faq: 'Minification removes insignificant formatting whitespace; it does not compress, encrypt, or change the underlying JSON values.' },
  'json-escape': { purpose: 'Escape a plain string so quotes, backslashes, and control characters can be represented inside JSON, or decode an escaped JSON string back to text.', steps: ['Paste the original or escaped string.', 'Choose Escape or Unescape.', 'Run the conversion and copy the string value.'], example: 'He said: "hello"', result: 'He said: \\"hello\\"', faq: 'This utility works on a string value, not an entire JSON document. Use the JSON Formatter to validate and format a complete object or array.' },
  'json-csv': { purpose: 'Turn an array of JSON objects into a CSV table. The combined object keys become column headings, and values containing commas, quotes, or line breaks are quoted.', steps: ['Paste an array containing JSON objects.', 'Run the conversion to build CSV headers and rows.', 'Copy the CSV into a spreadsheet or data-processing workflow.'], example: '[{"name":"Ada","role":"Engineer"},{"name":"Linus","role":"Developer"}]', result: 'name,role\nAda,Engineer\nLinus,Developer', faq: 'The input should be an array of objects. Nested object and array values are serialized as JSON text within their CSV cell.' },
  'csv-json': { purpose: 'Convert a CSV table into JSON objects by treating the first row as column headers. Quoted commas, escaped quotes, and embedded line breaks are supported.', steps: ['Paste CSV with a header row followed by data rows.', 'Run the converter and review the generated objects.', 'Copy the JSON output into your application or API test.'], example: 'name,role\nAda,Engineer\nLinus,Developer', result: '[{"name":"Ada","role":"Engineer"},{"name":"Linus","role":"Developer"}]', faq: 'The first row supplies property names. Keep fields containing commas or line breaks inside double quotes, and escape a literal quote by doubling it.' },
  'json-diff': { purpose: 'Compare two JSON values recursively and report additions, removals, and changed values with their paths. This is useful for comparing API responses, config revisions, and test fixtures.', steps: ['Paste the original JSON in the left editor.', 'Paste the updated JSON in the comparison editor.', 'Run the comparison and inspect each reported path and change type.'], example: 'Before: {"status":"pending","count":2}\nAfter:  {"status":"ready","count":3}', result: 'Two changed paths: status and count.', faq: 'Object key order does not affect the comparison. Array items are compared by their index, so inserting an item can cause later positions to be reported as changed.' },
  'word-count': { purpose: 'Measure words, Unicode characters, characters excluding whitespace, and lines. This helps check text limits for documentation, issue descriptions, and content fields.', steps: ['Paste or type the text to measure.', 'Run the counter.', 'Review the word, character, and line totals.'], example: 'Build useful tools.\nShip with confidence.', result: 'Words: 6 · Lines: 2', faq: 'Character counts use Unicode code points, so many emoji count as one character even when their underlying UTF-16 representation uses multiple code units.' },
  case: { purpose: 'Convert identifiers and phrases into naming styles commonly used in source code, including camelCase, PascalCase, snake_case, and kebab-case.', steps: ['Enter a phrase or existing identifier.', 'Choose the target naming style.', 'Run the conversion and copy the result into your code.'], example: 'HTTP response code', result: 'httpResponseCode (camelCase)\nHttpResponseCode (PascalCase)\nhttp_response_code (snake_case)', faq: 'The converter splits common word boundaries, spaces, punctuation, and acronym transitions. Always review domain-specific abbreviations after conversion.' },
  dedupe: { purpose: 'Remove repeated lines from pasted text while keeping the first occurrence of each line in its original position. Useful for cleaning logs, lists, and copied identifiers.', steps: ['Paste the multiline text.', 'Run Remove Duplicates.', 'Copy the de-duplicated lines in their original order.'], example: 'apple\nbanana\napple\norange\nbanana', result: 'apple\nbanana\norange', faq: 'The first occurrence is kept and later identical lines are removed. Line order is preserved; whitespace differences make lines distinct.' },
  uuid: { purpose: 'Generate random version 4 UUID identifiers using cryptographic randomness provided by the browser. Use them for test records, fixtures, and sample resources.', steps: ['Open the UUID Generator.', 'Generate a batch of five UUID v4 values.', 'Copy an identifier into your test data or development workflow.'], example: 'Generate 5 UUIDs', result: 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx', faq: 'UUID v4 values are random identifiers, not passwords or access tokens. Uniqueness is probabilistic, so do not use them as a replacement for authorization.' },
  'url-parser': { purpose: 'Split an absolute URL into its protocol, origin, host, port, path, query string, and fragment. Repeated query keys are retained for inspection.', steps: ['Paste a complete absolute URL.', 'Run the parser.', 'Inspect the structured fields and query parameter values.'], example: 'https://example.com:8080/search?q=devkit&tag=api#top', result: 'protocol: https: · hostname: example.com · port: 8080 · pathname: /search', faq: 'The parser expects an absolute URL with a scheme such as https://. Relative paths need a base URL before they can be parsed.' },
  'yaml-json': { purpose: 'Convert YAML configuration into JSON or JSON data into YAML. Useful when moving settings between tools, services, and application environments.', steps: ['Paste YAML or JSON into the editor.', 'Choose YAML to JSON or JSON to YAML.', 'Run the conversion and review the resulting structure.'], example: 'name: DevKit\nfeatures:\n  - format\n  - validate', result: '{\n  "name": "DevKit",\n  "features": ["format", "validate"]\n}', faq: 'YAML supports features that do not map perfectly to JSON, such as comments and some scalar types. Review converted values when configuration semantics matter.' },
  sql: { purpose: 'Reformat SQL with consistent indentation and keyword casing so joins, filters, and nested clauses are easier to scan during code review and debugging.', steps: ['Paste a SQL statement or query.', 'Run the formatter.', 'Review and copy the consistently indented SQL.'], example: 'select id,name from users where active = 1 order by name;', result: 'SELECT\n  id,\n  name\nFROM users\nWHERE active = 1\nORDER BY name;', faq: 'Formatting changes whitespace and keyword casing, not query intent. Review dialect-specific syntax and always test queries against the target database.' },
  'api-test': { purpose: 'Send a browser-based HTTP request and inspect the response status, headers, duration, and body. The tool is useful for quick endpoint checks without installing a separate client.', steps: ['Enter an HTTP or HTTPS endpoint and choose a method.', 'Add JSON headers and a request body when the method requires one.', 'Send the request and inspect the response details.'], example: 'GET https://jsonplaceholder.typicode.com/todos/1', result: 'A JSON response with the todo resource, if the server permits browser CORS access.', faq: 'The browser enforces CORS. If a server does not allow your page origin, the browser may block access to the response; this tool does not bypass CORS or authentication.' },
  hmac: { purpose: 'Compute an HMAC-SHA256 message authentication code from a message and secret key using Web Crypto. This can help compare signatures when integrating APIs and webhook verification.', steps: ['Enter the message to sign.', 'Enter the shared secret key in the secret field.', 'Generate the HMAC and copy the required output encoding.'], example: 'Message: hello\nSecret: devkit-demo-key', result: 'A 256-bit HMAC shown as hexadecimal and Base64.', faq: 'HMAC requires the same secret key and exact message bytes on both sides. Do not paste production secrets into shared devices or untrusted environments.' }
}

function ToolSeoContent({ tool, onChoose }) {
  const guide = toolGuides[tool.id] || {
    purpose: `${tool.desc} This utility is part of DevKit's browser-based developer toolbox and is designed for quick, focused development tasks.`,
    steps: ['Enter or paste a representative value in the input area.', 'Choose the operation and adjust any available options.', 'Run the tool, inspect the output, and copy the result into your workflow.'],
    example: `Example task: use ${tool.name} with a small test value before applying it to project data.`,
    result: `A processed result from ${tool.name}, ready for you to review and reuse.`,
    faq: `The exact output depends on the input and options you choose. Review generated or converted content before using it in production.`
  }
  const related = tools.filter(item => item.id !== tool.id && (item.category === tool.category || ['json', 'url', 'api-test'].includes(item.id))).slice(0, 3)
  return <section className="tool-seo-content">
    <div className="eyebrow">DEVKIT TOOL GUIDE</div>
    <h2>What does the {tool.name} do?</h2>
    <p>{guide.purpose} DevKit provides this free utility without an account. The transformation runs in your browser unless the tool sends a request to a destination you specify.</p>
    <h3>How to use this tool</h3>
    <ol>{guide.steps.map(step => <li key={step}>{step}</li>)}</ol>
    <h3>Example input</h3>
    <pre className="tool-example"><code>{guide.example}</code></pre>
    <h3>Example result</h3>
    <pre className="tool-example"><code>{guide.result}</code></pre>
    <h3>Frequently asked questions</h3>
    <details><summary>Is the {tool.name} free?</summary><p>Yes. You can use this DevKit tool without creating an account or installing software.</p></details>
    <details><summary>Does this tool upload my input?</summary><p>Most tools process data locally in your browser. The API Request Tester sends requests to the endpoint you enter, and browser CORS rules still apply.</p></details>
    <details><summary>What should I know before using it?</summary><p>{guide.faq}</p></details>
    <div className="related-tools"><h3>Related developer tools</h3><div>{related.map(item => <a key={item.id} href={`/tools/${item.id}`} onClick={e => { e.preventDefault(); onChoose(item) }}>{item.name} <ArrowUpRight size={13}/></a>)}</div></div>
  </section>
}

export default function App() {
  const findRouteTool = () => {
    const path = window.location.pathname.replace(/\/+$/, '')
    return tools.find(tool => path === `/tools/${tool.id}`) || null
  }
  const [active, setActive] = useState(findRouteTool)
  const [query, setQuery] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const filtered = useMemo(() => tools.filter(t => (t.name + t.desc + t.category).toLowerCase().includes(query.toLowerCase())), [query])
  useEffect(() => {
    const syncRoute = () => setActive(findRouteTool())
    window.addEventListener('popstate', syncRoute)
    return () => window.removeEventListener('popstate', syncRoute)
  }, [])
  useEffect(() => {
    document.body.classList.add('app-ready')
    const title = active ? `${active.name} — Free Online Developer Tool | DevKit` : 'DevKit — Free Online Developer Tools'
    const description = active ? active.id === 'api-test' ? 'Send HTTP requests to a destination you choose and inspect responses in your browser. Request details are sent to that endpoint; browser CORS rules apply.' : `Use DevKit's free ${active.name.toLowerCase()} to ${active.desc.toLowerCase()} Processed locally in your browser.` : 'Free, fast, privacy-first developer tools. Format JSON, decode JWTs, convert data and debug APIs directly in your browser.'
    document.title = title
    let meta = document.querySelector('meta[name="description"]')
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta) }
    meta.content = description
    let canonical = document.querySelector('link[rel="canonical"]')
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical) }
    canonical.href = `https://devkit-tools.netlify.app${active ? `/tools/${active.id}` : '/'}`
  }, [active])
  const choose = t => {
    window.history.pushState({}, '', `/tools/${t.id}`)
    setActive(t)
    setMobileOpen(false)
    window.scrollTo({top: 0, behavior: 'smooth'})
  }
  const goHome = () => {
    window.history.pushState({}, '', '/')
    setActive(null)
    window.scrollTo({top: 0, behavior: 'smooth'})
  }
  return <div className="app-shell">
    {!active && <>
      <header className="topbar"><a className="brand" href="#" onClick={() => setActive(null)}><span className="brand-mark"><Code2 size={20}/></span>dev<span>kit</span><i>.</i></a><nav><a href="#tools">Tools</a><a href="#why">Why DevKit</a><a href="https://github.com/sputw/devkit" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13}/></a></nav><button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X/> : <Menu/>}</button><a className="top-cta" href="#tools">Explore tools <ArrowUpRight size={14}/></a></header>
      {mobileOpen && <div className="mobile-nav"><a href="#tools" onClick={() => setMobileOpen(false)}>Tools</a><a href="#why" onClick={() => setMobileOpen(false)}>Why DevKit</a><a href="https://github.com/sputw/devkit">GitHub</a></div>}
    </>}
    <main>
      {!active ? <>
        <section className="hero"><div className="hero-copy"><div className="availability"><span/> YOUR EVERYDAY DEVELOPER TOOLBOX</div><h1>Less busywork.<br/><span>More building.</span></h1><p className="hero-sub">The little tools that make a developer's day easier. Fast, free, and private by design.</p><div className="hero-actions"><a className="primary-btn" href="#tools">Explore all tools <ArrowUpRight size={16}/></a><a className="text-link" href="#why">Why DevKit? <ChevronRight size={15}/></a></div><div className="hero-proof"><span><Zap size={15}/> Instant results</span><span><LockKeyhole size={15}/> Browser-based</span><span><Sparkles size={15}/> Free to use</span></div></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="code-window"><div className="window-bar"><div><b/><b/><b/></div><span>devkit / playground</span><span>•••</span></div><div className="code-content"><div className="code-line"><em>const</em> <strong>developer</strong> = {'{'}</div><div className="code-line indent"><i>focus</i>: <q>"building"</q>,</div><div className="code-line indent"><i>busywork</i>: <mark>false</mark>,</div><div className="code-line indent"><i>coffee</i>: <mark>true</mark></div><div className="code-line">{'}'}</div><div className="code-line blank"> </div><div className="code-line"><em>devkit</em>.<strong>makeLifeEasier</strong>()<span className="cursor"/></div></div><div className="window-status"><span><i/> All systems ready</span><span>UTF-8&nbsp; • &nbsp;JavaScript</span></div></div><div className="float-chip chip-a"><Braces size={16}/> JSON ready</div><div className="float-chip chip-b"><ShieldCheck size={16}/> Local by default</div><div className="hero-glow"/></div></section>
        <section className="stats-strip"><div><strong>{tools.length}</strong><span>Useful tools</span></div><div><strong>0</strong><span>Sign-ups required</span></div><div><strong>Local</strong><span>Processing by default</span></div><div><strong>∞</strong><span>Things to build</span></div></section>
        <section className="tools-section" id="tools"><div className="section-heading"><div><div className="eyebrow">THE TOOLBOX</div><h2>Small tools. <span>Big time-savers.</span></h2><p>Pick a tool and get straight to work. No account, no friction.</p></div><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a tool..." /></div></div><div className="tool-grid">{filtered.map(t => <a className="tool-card" key={t.id} href={`/tools/${t.id}`} onClick={e => { e.preventDefault(); choose(t) }}><div className="tool-card-top"><span className="tool-icon"><t.icon size={21}/></span>{t.tag && <span className="tool-tag">{t.tag}</span>}<ArrowUpRight className="card-arrow" size={17}/></div><h3>{t.name}</h3><p>{t.desc}</p><span className="card-category">{t.category}</span></a>)}</div>{filtered.length === 0 && <div className="empty-search">No tools match “{query}”. Try another search.</div>}<div className="coming-soon"><span className="coming-icon"><Terminal size={19}/></span><div><strong>More tools are on the way</strong><p>GraphQL tools, cron helpers, diff utilities and more.</p></div><span className="soon-label">IN THE WORKS</span></div></section>
        <section className="why-section" id="why"><div className="why-intro"><div className="eyebrow">BUILT FOR YOUR FLOW</div><h2>Tools should help you build.<br/><span>Not get in the way.</span></h2><p>DevKit keeps everyday developer tasks simple. Open a tool, do the work, get back to what matters.</p></div><div className="why-grid"><div><Zap/><h3>Instant by design</h3><p>No server round-trips. Results appear as soon as you run a tool.</p></div><div><LockKeyhole/><h3>Private by default</h3><p>Most tools process input locally in your browser. The API Request Tester sends the request URL, headers, and body you provide to the destination server.</p></div><div><Globe/><h3>Ready anywhere</h3><p>A clean, responsive toolbox that works on desktop and mobile.</p></div></div></section>
      </> : <><button className="back-link" onClick={goHome}>← All tools</button><ToolWorkspace key={active.id} tool={active}/><ToolSeoContent tool={active} onChoose={choose}/></>}
    </main>
    {!active && <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><Code2 size={17}/></span>dev<span>kit</span><i>.</i></a><span>Made for developers, with less fuss.</span><a href="https://github.com/sputw/devkit" target="_blank" rel="noreferrer"><Github size={15}/> Open source on GitHub <ArrowUpRight size={13}/></a></footer>}
  </div>
}
