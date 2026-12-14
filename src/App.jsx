import { useEffect, useMemo, useState } from 'react'
import { Braces, ShieldCheck, Binary, Link2, Search, ArrowUpRight, Github, Copy, Check, Sparkles, Zap, LockKeyhole, Menu, X, ChevronRight, Code2, Terminal, FileJson, Globe, Clock3, Regex, CodeXml } from 'lucide-react'
import { format as formatSql } from 'sql-formatter'
import { parse as parseYaml, stringify as stringifyYaml } from 'yaml'
import { parseCsv, csvToObjects, compareJson, validateRegexInputs, runRegexInWorker, countText, convertCase, removeDuplicateLines, generateUuid } from './utils.js'

const tools = [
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
  const [testText, setTestText] = useState(tool.id === 'json-diff' ? '{\n  "name": "DevKit",\n  "tools": 18\n}' : tool.id === 'api-test' ? '{\n  "title": "DevKit API test"\n}' : 'Build with DevKit. Test your regex here.')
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
    {tool.id === 'regex' && <div className="regex-options"><label>FLAGS<input value={flags} onChange={e => setFlags(e.target.value)} placeholder="gim" /></label><label>TEST STRING<textarea aria-label="Text to test against the regular expression" value={testText} onChange={e => setTestText(e.target.value)} rows={3} /></label></div>}
    <div className="editor-grid">
      <div className="editor-panel"><div className="editor-top"><span><span className="dot"/> {tool.id === 'regex' ? 'REGEX PATTERN' : tool.id === 'timestamp' ? 'TIMESTAMP / DATE' : tool.id === 'sql' ? 'SQL QUERY' : tool.id === 'yaml-json' ? (mode === 'yaml-to-json' ? 'YAML INPUT' : 'JSON INPUT') : tool.id === 'hmac' ? 'MESSAGE' : tool.id === 'api-test' ? 'REQUEST URL' : tool.id === 'case' ? 'SOURCE TEXT' : 'INPUT'}</span><button onClick={() => {setInput('');setOutput('');setError('')}}>Clear</button></div><textarea aria-label={tool.id === 'api-test' ? 'Request URL' : tool.id === 'regex' ? 'Regular expression pattern' : 'Input text'} spellCheck="false" value={input} onChange={e => setInput(e.target.value)} placeholder={tool.id === 'regex' ? 'Enter a regular expression, e.g. \\b\\w+\\b' : 'Paste or type your input here...'} /></div>
      <div className="editor-panel output-panel"><div className="editor-top"><span>OUTPUT</span><button onClick={copy} disabled={!output}>{copied ? <Check size={14}/> : <Copy size={14}/>} {copied ? 'Copied' : 'Copy'}</button></div><pre role="status" aria-live="polite" aria-atomic="true">{output || <span className="placeholder">Your result will appear here...</span>}</pre></div>
    </div>
    {error && <div className="error-box">{error}</div>}
    <div className="workspace-actions"><button className="primary-btn" onClick={process} disabled={processing}>{processing ? 'Working…' : tool.id === 'json' ? 'Format & validate' : tool.id === 'jwt' ? 'Decode token' : tool.id === 'timestamp' ? 'Convert timestamp' : tool.id === 'regex' ? 'Test regex' : tool.id === 'sql' ? 'Format SQL' : tool.id === 'api-test' ? 'Send request' : tool.id === 'hmac' ? 'Generate signature' : tool.id === 'yaml-json' ? 'Convert' : tool.id === 'uuid' ? 'Generate 5 UUIDs' : tool.id === 'word-count' ? 'Count text' : tool.id === 'case' ? 'Convert case' : tool.id === 'dedupe' ? 'Remove duplicates' : mode === 'encode' ? 'Encode' : 'Decode'} {!processing && <ArrowUpRight size={16}/>}</button><span> <LockKeyhole size={13}/> {tool.id === 'api-test' ? 'Sent directly to the URL above.' : 'Your input never leaves this device.'}</span></div>
    {tool.id === 'api-test' && <p className="security-note">Browser security may block requests to servers that do not allow cross-origin (CORS) access. This tool does not bypass CORS or server authentication.</p>}
    {tool.id === 'jwt' && <p className="security-note">Security note: Never share live access tokens. Decoding reveals claims but does not prove that a token is authentic.</p>}
  </section>
}
function ToolSeoContent({ tool, onChoose }) {
  const related = tools.filter(item => item.id !== tool.id && (item.category === tool.category || ['json', 'url', 'api-test'].includes(item.id))).slice(0, 3)
  return <section className="tool-seo-content">
    <div className="eyebrow">ABOUT THIS TOOL</div>
    <h2>What is the {tool.name}?</h2>
    <p>{tool.desc} DevKit provides this free online utility without requiring an account. Work directly in your browser and copy the result when you are done.</p>
    <h3>How to use the {tool.name.toLowerCase()}</h3>
    <ol><li>Paste or type your data into the input area above.</li><li>Choose the available operation or settings for your task.</li><li>Run the tool, review the result, and copy the output.</li></ol>
    <h3>Why use DevKit?</h3>
    <p>The tool is designed for quick developer workflows. Most processing happens locally in your browser, so your input is not uploaded to a DevKit application server. Network-based features, such as the API Request Tester, communicate with the destination you specify and remain subject to browser security rules.</p>
    <h3>Frequently asked questions</h3>
    <details><summary>Is the {tool.name} free?</summary><p>Yes. You can use this DevKit tool without creating an account.</p></details>
    <details><summary>Do I need to install anything?</summary><p>No. Open this page in a modern browser and use the tool directly.</p></details>
    <details><summary>Is my input uploaded?</summary><p>Most transformations run locally in your browser. Tools that make network requests will clearly depend on the destination service you enter.</p></details>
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
    const title = active ? `${active.name} — Free Online Developer Tool | DevKit` : 'DevKit — Free Online Developer Tools'
    const description = active ? `Use DevKit's free ${active.name.toLowerCase()} to ${active.desc.toLowerCase()} Fast, private and available in your browser.` : 'Free, fast, privacy-first developer tools. Format JSON, decode JWTs, convert data and debug APIs directly in your browser.'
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
        <section className="hero"><div className="hero-copy"><div className="availability"><span/> YOUR EVERYDAY DEVELOPER TOOLBOX</div><h1>Less busywork.<br/><span>More building.</span></h1><p className="hero-sub">The little tools that make a developer's day easier. Fast, free, and private by design.</p><div className="hero-actions"><a className="primary-btn" href="#tools">Explore all tools <ArrowUpRight size={16}/></a><a className="text-link" href="#why">Why DevKit? <ChevronRight size={15}/></a></div><div className="hero-proof"><span><Zap size={15}/> Instant results</span><span><LockKeyhole size={15}/> Browser-based</span><span><Sparkles size={15}/> Free to use</span></div></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="code-window"><div className="window-bar"><div><b/><b/><b/></div><span>devkit / playground</span><span>•••</span></div><div className="code-content"><div className="code-line"><em>const</em> <strong>developer</strong> = {'{'}</div><div className="code-line indent"><i>focus</i>: <q>"building"</q>,</div><div className="code-line indent"><i>busywork</i>: <mark>false</mark>,</div><div className="code-line indent"><i>coffee</i>: <mark>true</mark></div><div className="code-line">{'}'}</div><div className="code-line blank"> </div><div className="code-line"><em>devkit</em>.<strong>makeLifeEasier</strong>()<span className="cursor"/></div></div><div className="window-status"><span><i/> All systems ready</span><span>UTF-8&nbsp; • &nbsp;JavaScript</span></div></div><div className="float-chip chip-a"><Braces size={16}/> JSON ready</div><div className="float-chip chip-b"><ShieldCheck size={16}/> Private by design</div><div className="hero-glow"/></div></section>
        <section className="stats-strip"><div><strong>21</strong><span>Useful tools</span></div><div><strong>0</strong><span>Sign-ups required</span></div><div><strong>100%</strong><span>Browser-side processing</span></div><div><strong>∞</strong><span>Things to build</span></div></section>
        <section className="tools-section" id="tools"><div className="section-heading"><div><div className="eyebrow">THE TOOLBOX</div><h2>Small tools. <span>Big time-savers.</span></h2><p>Pick a tool and get straight to work. No account, no friction.</p></div><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a tool..." /></div></div><div className="tool-grid">{filtered.map(t => <a className="tool-card" key={t.id} href={`/tools/${t.id}`} onClick={e => { e.preventDefault(); choose(t) }}><div className="tool-card-top"><span className="tool-icon"><t.icon size={21}/></span>{t.tag && <span className="tool-tag">{t.tag}</span>}<ArrowUpRight className="card-arrow" size={17}/></div><h3>{t.name}</h3><p>{t.desc}</p><span className="card-category">{t.category}</span></a>)}</div>{filtered.length === 0 && <div className="empty-search">No tools match “{query}”. Try another search.</div>}<div className="coming-soon"><span className="coming-icon"><Terminal size={19}/></span><div><strong>More tools are on the way</strong><p>GraphQL tools, cron helpers, diff utilities and more.</p></div><span className="soon-label">IN THE WORKS</span></div></section>
        <section className="why-section" id="why"><div className="why-intro"><div className="eyebrow">BUILT FOR YOUR FLOW</div><h2>Tools should help you build.<br/><span>Not get in the way.</span></h2><p>DevKit keeps everyday developer tasks simple. Open a tool, do the work, get back to what matters.</p></div><div className="why-grid"><div><Zap/><h3>Instant by design</h3><p>No server round-trips. Results appear as soon as you run a tool.</p></div><div><LockKeyhole/><h3>Private by default</h3><p>Your data stays in your browser. We don't upload your inputs.</p></div><div><Globe/><h3>Ready anywhere</h3><p>A clean, responsive toolbox that works on desktop and mobile.</p></div></div></section>
      </> : <><button className="back-link" onClick={goHome}>← All tools</button><ToolWorkspace key={active.id} tool={active}/><ToolSeoContent tool={active} onChoose={choose}/></>}
    </main>
    {!active && <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><Code2 size={17}/></span>dev<span>kit</span><i>.</i></a><span>Made for developers, with less fuss.</span><a href="https://github.com/sputw/devkit" target="_blank" rel="noreferrer"><Github size={15}/> Open source on GitHub <ArrowUpRight size={13}/></a></footer>}
  </div>
}
