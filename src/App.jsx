import { useMemo, useState } from 'react'
import { Braces, ShieldCheck, Binary, Link2, Search, ArrowUpRight, Github, Copy, Check, Sparkles, Zap, LockKeyhole, Menu, X, ChevronRight, Code2, Terminal, FileJson, Globe, Clock3, Regex, CodeXml } from 'lucide-react'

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
  'url-parser': 'https://example.com:8080/search?q=devkit&category=tools#results'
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
  const [mode, setMode] = useState(tool.id === 'timestamp' ? 'to-date' : 'encode')
  const [copied, setCopied] = useState(false)
  const [testText, setTestText] = useState(tool.id === 'json-diff' ? '{\n  "name": "DevKit",\n  "tools": 18\n}' : 'Build with DevKit. Test your regex here.')
  const [flags, setFlags] = useState('gi')
  const process = () => {
    setError(''); setOutput('')
    try {
      if (tool.id === 'json') setOutput(JSON.stringify(JSON.parse(input), null, 2))
      if (tool.id === 'jwt') {
        const parts = input.trim().split('.')
        if (parts.length !== 3) throw new Error('A JWT must contain three dot-separated parts.')
        setOutput(JSON.stringify({ header: JSON.parse(decodeBase64(parts[0])), payload: JSON.parse(decodeBase64(parts[1])), note: 'This decodes the token locally. It does not verify its signature.' }, null, 2))
      }
      if (tool.id === 'base64') setOutput(mode === 'encode' ? btoa(String.fromCharCode(...new TextEncoder().encode(input))) : decodeBase64(input.trim()))
      if (tool.id === 'url') setOutput(mode === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input))
      if (tool.id === 'regex') {
        const regex = new RegExp(input, flags.includes('g') ? flags : flags + 'g')
        const matches = Array.from(testText.matchAll(regex), match => ({ match: match[0], index: match.index, groups: match.slice(1) }))
        setOutput(JSON.stringify({ count: matches.length, matches }, null, 2))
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
        const parseCsv = text => { const rows=[]; let row=[], cell='', quoted=false; for(let i=0;i<text.length;i++){const ch=text[i]; if(ch==='"' && quoted && text[i+1]==='"'){cell+='"';i++} else if(ch==='"') quoted=!quoted; else if(ch===',' && !quoted){row.push(cell);cell=''} else if((ch==='\n'||ch==='\r')&&!quoted){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(v=>v!==''))rows.push(row);row=[];cell=''} else cell+=ch} row.push(cell);if(row.some(v=>v!==''))rows.push(row);return rows };
        const rows=parseCsv(input); if(rows.length<2) throw new Error('Include a header row and at least one data row.');
        const headers=rows[0]; setOutput(JSON.stringify(rows.slice(1).map(row=>Object.fromEntries(headers.map((h,i)=>[h,row[i] ?? '']))),null,2));
      }
      if (tool.id === 'json-diff') {
        const left=JSON.parse(input), right=JSON.parse(testText), changes=[];
        const walk=(a,b,path='$')=>{
          if (JSON.stringify(a) === JSON.stringify(b)) return;
          if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
            for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) walk(a[key], b[key], path + '.' + key);
          } else changes.push({path, before: a ?? null, after: b ?? null});
        };
        walk(left, right);
        setOutput(JSON.stringify({different: changes.length > 0, changes}, null, 2));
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
    } catch (e) { setError(e.message || 'Could not process this input.') }
  }
  const copy = async () => { if (!output) return; await navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500) }
  return <section className="workspace">
    <div className="workspace-head"><div><div className="eyebrow">DEVKIT TOOL / {tool.category.toUpperCase()}</div><h2>{tool.name}</h2><p>{tool.desc}</p></div><span className="local-pill"><LockKeyhole size={13}/> Runs locally</span></div>
    {(tool.id === 'base64' || tool.id === 'url' || tool.id === 'html' || tool.id === 'json-escape') && <div className="mode-switch"><button className={mode === 'encode' ? 'selected' : ''} onClick={() => setMode('encode')}>Encode</button><button className={mode === 'decode' ? 'selected' : ''} onClick={() => setMode('decode')}>Decode</button></div>}
    {tool.id === 'timestamp' && <div className="mode-switch"><button className={mode === 'to-date' ? 'selected' : ''} onClick={() => setMode('to-date')}>Unix → Date</button><button className={mode === 'to-unix' ? 'selected' : ''} onClick={() => setMode('to-unix')}>Date → Unix</button></div>}
    {tool.id === 'json-diff' && <div className="regex-options"><label>COMPARE WITH<textarea value={testText} onChange={e => setTestText(e.target.value)} rows={3}/></label></div>}
    {tool.id === 'regex' && <div className="regex-options"><label>FLAGS<input value={flags} onChange={e => setFlags(e.target.value)} placeholder="gim" /></label><label>TEST STRING<textarea value={testText} onChange={e => setTestText(e.target.value)} rows={3} /></label></div>}
    <div className="editor-grid">
      <div className="editor-panel"><div className="editor-top"><span><span className="dot"/> {tool.id === 'regex' ? 'REGEX PATTERN' : tool.id === 'timestamp' ? 'TIMESTAMP / DATE' : 'INPUT'}</span><button onClick={() => {setInput('');setOutput('');setError('')}}>Clear</button></div><textarea spellCheck="false" value={input} onChange={e => setInput(e.target.value)} placeholder={tool.id === 'regex' ? 'Enter a regular expression, e.g. \\b\\w+\\b' : 'Paste or type your input here...'} /></div>
      <div className="editor-panel output-panel"><div className="editor-top"><span>OUTPUT</span><button onClick={copy} disabled={!output}>{copied ? <Check size={14}/> : <Copy size={14}/>} {copied ? 'Copied' : 'Copy'}</button></div><pre>{output || <span className="placeholder">Your result will appear here...</span>}</pre></div>
    </div>
    {error && <div className="error-box">{error}</div>}
    <div className="workspace-actions"><button className="primary-btn" onClick={process}>{tool.id === 'json' ? 'Format & validate' : tool.id === 'jwt' ? 'Decode token' : tool.id === 'timestamp' ? 'Convert timestamp' : tool.id === 'regex' ? 'Test regex' : mode === 'encode' ? 'Encode' : 'Decode'} <ArrowUpRight size={16}/></button><span> <LockKeyhole size={13}/> Your input never leaves this device.</span></div>
    {tool.id === 'jwt' && <p className="security-note">Security note: Never share live access tokens. Decoding reveals claims but does not prove that a token is authentic.</p>}
  </section>
}
export default function App() {
  const [active, setActive] = useState(null)
  const [query, setQuery] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const filtered = useMemo(() => tools.filter(t => (t.name + t.desc + t.category).toLowerCase().includes(query.toLowerCase())), [query])
  const choose = t => { setActive(t); setMobileOpen(false); window.scrollTo({top: 0, behavior: 'smooth'}) }
  return <div className="app-shell">
    {!active && <>
      <header className="topbar"><a className="brand" href="#" onClick={() => setActive(null)}><span className="brand-mark"><Code2 size={20}/></span>dev<span>kit</span><i>.</i></a><nav><a href="#tools">Tools</a><a href="#why">Why DevKit</a><a href="https://github.com/sputw/devkit" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13}/></a></nav><button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X/> : <Menu/>}</button><a className="top-cta" href="#tools">Explore tools <ArrowUpRight size={14}/></a></header>
      {mobileOpen && <div className="mobile-nav"><a href="#tools" onClick={() => setMobileOpen(false)}>Tools</a><a href="#why" onClick={() => setMobileOpen(false)}>Why DevKit</a><a href="https://github.com/sputw/devkit">GitHub</a></div>}
    </>}
    <main>
      {!active ? <>
        <section className="hero"><div className="hero-copy"><div className="availability"><span/> YOUR EVERYDAY DEVELOPER TOOLBOX</div><h1>Less busywork.<br/><span>More building.</span></h1><p className="hero-sub">The little tools that make a developer's day easier. Fast, free, and private by design.</p><div className="hero-actions"><a className="primary-btn" href="#tools">Explore all tools <ArrowUpRight size={16}/></a><a className="text-link" href="#why">Why DevKit? <ChevronRight size={15}/></a></div><div className="hero-proof"><span><Zap size={15}/> Instant results</span><span><LockKeyhole size={15}/> Browser-based</span><span><Sparkles size={15}/> Free to use</span></div></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="code-window"><div className="window-bar"><div><b/><b/><b/></div><span>devkit / playground</span><span>•••</span></div><div className="code-content"><div className="code-line"><em>const</em> <strong>developer</strong> = {'{'}</div><div className="code-line indent"><i>focus</i>: <q>"building"</q>,</div><div className="code-line indent"><i>busywork</i>: <mark>false</mark>,</div><div className="code-line indent"><i>coffee</i>: <mark>true</mark></div><div className="code-line">{'}'}</div><div className="code-line blank"> </div><div className="code-line"><em>devkit</em>.<strong>makeLifeEasier</strong>()<span className="cursor"/></div></div><div className="window-status"><span><i/> All systems ready</span><span>UTF-8&nbsp; • &nbsp;JavaScript</span></div></div><div className="float-chip chip-a"><Braces size={16}/> JSON ready</div><div className="float-chip chip-b"><ShieldCheck size={16}/> Private by design</div><div className="hero-glow"/></div></section>
        <section className="stats-strip"><div><strong>17</strong><span>Useful tools</span></div><div><strong>0</strong><span>Sign-ups required</span></div><div><strong>100%</strong><span>Browser-side processing</span></div><div><strong>∞</strong><span>Things to build</span></div></section>
        <section className="tools-section" id="tools"><div className="section-heading"><div><div className="eyebrow">THE TOOLBOX</div><h2>Small tools. <span>Big time-savers.</span></h2><p>Pick a tool and get straight to work. No account, no friction.</p></div><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a tool..." /></div></div><div className="tool-grid">{filtered.map(t => <button className="tool-card" key={t.id} onClick={() => choose(t)}><div className="tool-card-top"><span className="tool-icon"><t.icon size={21}/></span>{t.tag && <span className="tool-tag">{t.tag}</span>}<ArrowUpRight className="card-arrow" size={17}/></div><h3>{t.name}</h3><p>{t.desc}</p><span className="card-category">{t.category}</span></button>)}</div>{filtered.length === 0 && <div className="empty-search">No tools match “{query}”. Try another search.</div>}<div className="coming-soon"><span className="coming-icon"><Terminal size={19}/></span><div><strong>More tools are on the way</strong><p>YAML, SQL, API debugging, image utilities and more.</p></div><span className="soon-label">IN THE WORKS</span></div></section>
        <section className="why-section" id="why"><div className="why-intro"><div className="eyebrow">BUILT FOR YOUR FLOW</div><h2>Tools should help you build.<br/><span>Not get in the way.</span></h2><p>DevKit keeps everyday developer tasks simple. Open a tool, do the work, get back to what matters.</p></div><div className="why-grid"><div><Zap/><h3>Instant by design</h3><p>No server round-trips. Results appear as soon as you run a tool.</p></div><div><LockKeyhole/><h3>Private by default</h3><p>Your data stays in your browser. We don't upload your inputs.</p></div><div><Globe/><h3>Ready anywhere</h3><p>A clean, responsive toolbox that works on desktop and mobile.</p></div></div></section>
      </> : <><button className="back-link" onClick={() => setActive(null)}>← All tools</button><ToolWorkspace key={active.id} tool={active}/></>}
    </main>
    {!active && <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><Code2 size={17}/></span>dev<span>kit</span><i>.</i></a><span>Made for developers, with less fuss.</span><a href="https://github.com/sputw/devkit" target="_blank" rel="noreferrer"><Github size={15}/> Open source on GitHub <ArrowUpRight size={13}/></a></footer>}
  </div>
}
)=>{if(JSON.stringify(a)===JSON.stringify(b))return;if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){for(const key of new Set([...Object.keys(a),...Object.keys(b)]))walk(a[key],b[key],path+'.'+key)}else changes.push({path,before:a ?? null,after:b ?? null})};
        walk(left,right); setOutput(JSON.stringify({different:changes.length>0,changes},null,2));
      }
      if (tool.id === 'word-count') setOutput(JSON.stringify({characters:input.length,charactersWithoutSpaces:input.replace(/\s/g,'').length,words:(input.trim().match(/\S+/g)||[]).length,lines:input.length?input.split(/\r?\n/).length:0},null,2));
      if (tool.id === 'case') { const words=input.trim().replace(/([a-z0-9])([A-Z])/g,'$1 $2').split(/[^a-zA-Z0-9]+/).filter(Boolean); setOutput(JSON.stringify({lower:input.toLowerCase(),upper:input.toUpperCase(),camel:words.map((w,i)=>i?w[0].toUpperCase()+w.slice(1).toLowerCase():w.toLowerCase()).join(''),pascal:words.map(w=>w[0].toUpperCase()+w.slice(1).toLowerCase()).join(''),snake:words.map(w=>w.toLowerCase()).join('_'),kebab:words.map(w=>w.toLowerCase()).join('-')},null,2)); }
      if (tool.id === 'dedupe') setOutput([...new Set(input.split(/\r?\n/))].join('\n'));
      if (tool.id === 'uuid') setOutput(Array.from({length:10},()=>crypto.randomUUID()).join('\n'));
      if (tool.id === 'url-parser') { const u=new URL(input); setOutput(JSON.stringify({href:u.href,origin:u.origin,protocol:u.protocol,hostname:u.hostname,port:u.port,pathname:u.pathname,search:u.search,hash:u.hash,parameters:Object.fromEntries(u.searchParams)},null,2)); }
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
    } catch (e) { setError(e.message || 'Could not process this input.') }
  }
  const copy = async () => { if (!output) return; await navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500) }
  return <section className="workspace">
    <div className="workspace-head"><div><div className="eyebrow">DEVKIT TOOL / {tool.category.toUpperCase()}</div><h2>{tool.name}</h2><p>{tool.desc}</p></div><span className="local-pill"><LockKeyhole size={13}/> Runs locally</span></div>
    {(tool.id === 'base64' || tool.id === 'url' || tool.id === 'html') && <div className="mode-switch"><button className={mode === 'encode' ? 'selected' : ''} onClick={() => setMode('encode')}>Encode</button><button className={mode === 'decode' ? 'selected' : ''} onClick={() => setMode('decode')}>Decode</button></div>}
    {tool.id === 'timestamp' && <div className="mode-switch"><button className={mode === 'to-date' ? 'selected' : ''} onClick={() => setMode('to-date')}>Unix → Date</button><button className={mode === 'to-unix' ? 'selected' : ''} onClick={() => setMode('to-unix')}>Date → Unix</button></div>}
    {tool.id === 'regex' && <div className="regex-options"><label>FLAGS<input value={flags} onChange={e => setFlags(e.target.value)} placeholder="gim" /></label><label>TEST STRING<textarea value={testText} onChange={e => setTestText(e.target.value)} rows={3} /></label></div>}
    <div className="editor-grid">
      <div className="editor-panel"><div className="editor-top"><span><span className="dot"/> {tool.id === 'regex' ? 'REGEX PATTERN' : tool.id === 'timestamp' ? 'TIMESTAMP / DATE' : 'INPUT'}</span><button onClick={() => {setInput('');setOutput('');setError('')}}>Clear</button></div><textarea spellCheck="false" value={input} onChange={e => setInput(e.target.value)} placeholder={tool.id === 'regex' ? 'Enter a regular expression, e.g. \\b\\w+\\b' : 'Paste or type your input here...'} /></div>
      <div className="editor-panel output-panel"><div className="editor-top"><span>OUTPUT</span><button onClick={copy} disabled={!output}>{copied ? <Check size={14}/> : <Copy size={14}/>} {copied ? 'Copied' : 'Copy'}</button></div><pre>{output || <span className="placeholder">Your result will appear here...</span>}</pre></div>
    </div>
    {error && <div className="error-box">{error}</div>}
    <div className="workspace-actions"><button className="primary-btn" onClick={process}>{tool.id === 'json' ? 'Format & validate' : tool.id === 'jwt' ? 'Decode token' : tool.id === 'timestamp' ? 'Convert timestamp' : tool.id === 'regex' ? 'Test regex' : mode === 'encode' ? 'Encode' : 'Decode'} <ArrowUpRight size={16}/></button><span> <LockKeyhole size={13}/> Your input never leaves this device.</span></div>
    {tool.id === 'jwt' && <p className="security-note">Security note: Never share live access tokens. Decoding reveals claims but does not prove that a token is authentic.</p>}
  </section>
}
export default function App() {
  const [active, setActive] = useState(null)
  const [query, setQuery] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const filtered = useMemo(() => tools.filter(t => (t.name + t.desc + t.category).toLowerCase().includes(query.toLowerCase())), [query])
  const choose = t => { setActive(t); setMobileOpen(false); window.scrollTo({top: 0, behavior: 'smooth'}) }
  return <div className="app-shell">
    {!active && <>
      <header className="topbar"><a className="brand" href="#" onClick={() => setActive(null)}><span className="brand-mark"><Code2 size={20}/></span>dev<span>kit</span><i>.</i></a><nav><a href="#tools">Tools</a><a href="#why">Why DevKit</a><a href="https://github.com/sputw/devkit" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13}/></a></nav><button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X/> : <Menu/>}</button><a className="top-cta" href="#tools">Explore tools <ArrowUpRight size={14}/></a></header>
      {mobileOpen && <div className="mobile-nav"><a href="#tools" onClick={() => setMobileOpen(false)}>Tools</a><a href="#why" onClick={() => setMobileOpen(false)}>Why DevKit</a><a href="https://github.com/sputw/devkit">GitHub</a></div>}
    </>}
    <main>
      {!active ? <>
        <section className="hero"><div className="hero-copy"><div className="availability"><span/> YOUR EVERYDAY DEVELOPER TOOLBOX</div><h1>Less busywork.<br/><span>More building.</span></h1><p className="hero-sub">The little tools that make a developer's day easier. Fast, free, and private by design.</p><div className="hero-actions"><a className="primary-btn" href="#tools">Explore all tools <ArrowUpRight size={16}/></a><a className="text-link" href="#why">Why DevKit? <ChevronRight size={15}/></a></div><div className="hero-proof"><span><Zap size={15}/> Instant results</span><span><LockKeyhole size={15}/> Browser-based</span><span><Sparkles size={15}/> Free to use</span></div></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="code-window"><div className="window-bar"><div><b/><b/><b/></div><span>devkit / playground</span><span>•••</span></div><div className="code-content"><div className="code-line"><em>const</em> <strong>developer</strong> = {'{'}</div><div className="code-line indent"><i>focus</i>: <q>"building"</q>,</div><div className="code-line indent"><i>busywork</i>: <mark>false</mark>,</div><div className="code-line indent"><i>coffee</i>: <mark>true</mark></div><div className="code-line">{'}'}</div><div className="code-line blank"> </div><div className="code-line"><em>devkit</em>.<strong>makeLifeEasier</strong>()<span className="cursor"/></div></div><div className="window-status"><span><i/> All systems ready</span><span>UTF-8&nbsp; • &nbsp;JavaScript</span></div></div><div className="float-chip chip-a"><Braces size={16}/> JSON ready</div><div className="float-chip chip-b"><ShieldCheck size={16}/> Private by design</div><div className="hero-glow"/></div></section>
        <section className="stats-strip"><div><strong>07</strong><span>Useful tools</span></div><div><strong>0</strong><span>Sign-ups required</span></div><div><strong>100%</strong><span>Browser-side processing</span></div><div><strong>∞</strong><span>Things to build</span></div></section>
        <section className="tools-section" id="tools"><div className="section-heading"><div><div className="eyebrow">THE TOOLBOX</div><h2>Small tools. <span>Big time-savers.</span></h2><p>Pick a tool and get straight to work. No account, no friction.</p></div><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a tool..." /></div></div><div className="tool-grid">{filtered.map(t => <button className="tool-card" key={t.id} onClick={() => choose(t)}><div className="tool-card-top"><span className="tool-icon"><t.icon size={21}/></span>{t.tag && <span className="tool-tag">{t.tag}</span>}<ArrowUpRight className="card-arrow" size={17}/></div><h3>{t.name}</h3><p>{t.desc}</p><span className="card-category">{t.category}</span></button>)}</div>{filtered.length === 0 && <div className="empty-search">No tools match “{query}”. Try another search.</div>}<div className="coming-soon"><span className="coming-icon"><Terminal size={19}/></span><div><strong>More tools are on the way</strong><p>SQL formatter, HTML/CSS playground and more.</p></div><span className="soon-label">IN THE WORKS</span></div></section>
        <section className="why-section" id="why"><div className="why-intro"><div className="eyebrow">BUILT FOR YOUR FLOW</div><h2>Tools should help you build.<br/><span>Not get in the way.</span></h2><p>DevKit keeps everyday developer tasks simple. Open a tool, do the work, get back to what matters.</p></div><div className="why-grid"><div><Zap/><h3>Instant by design</h3><p>No server round-trips. Results appear as soon as you run a tool.</p></div><div><LockKeyhole/><h3>Private by default</h3><p>Your data stays in your browser. We don't upload your inputs.</p></div><div><Globe/><h3>Ready anywhere</h3><p>A clean, responsive toolbox that works on desktop and mobile.</p></div></div></section>
      </> : <><button className="back-link" onClick={() => setActive(null)}>← All tools</button><ToolWorkspace key={active.id} tool={active}/></>}
    </main>
    {!active && <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><Code2 size={17}/></span>dev<span>kit</span><i>.</i></a><span>Made for developers, with less fuss.</span><a href="https://github.com/sputw/devkit" target="_blank" rel="noreferrer"><Github size={15}/> Open source on GitHub <ArrowUpRight size={13}/></a></footer>}
  </div>
}
)=>{if(JSON.stringify(a)===JSON.stringify(b))return;if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){for(const key of new Set([...Object.keys(a),...Object.keys(b)]))walk(a[key],b[key],path+'.'+key)}else changes.push({path,before:a ?? null,after:b ?? null})};\n        walk(left,right); setOutput(JSON.stringify({different:changes.length>0,changes},null,2));\n      }\n      if (tool.id === 'timestamp') {\n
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
    } catch (e) { setError(e.message || 'Could not process this input.') }
  }
  const copy = async () => { if (!output) return; await navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500) }
  return <section className="workspace">
    <div className="workspace-head"><div><div className="eyebrow">DEVKIT TOOL / {tool.category.toUpperCase()}</div><h2>{tool.name}</h2><p>{tool.desc}</p></div><span className="local-pill"><LockKeyhole size={13}/> Runs locally</span></div>
    {(tool.id === 'base64' || tool.id === 'url' || tool.id === 'html' || tool.id === 'json-escape') && <div className="mode-switch"><button className={mode === 'encode' ? 'selected' : ''} onClick={() => setMode('encode')}>Encode</button><button className={mode === 'decode' ? 'selected' : ''} onClick={() => setMode('decode')}>Decode</button></div>}
    {tool.id === 'timestamp' && <div className="mode-switch"><button className={mode === 'to-date' ? 'selected' : ''} onClick={() => setMode('to-date')}>Unix → Date</button><button className={mode === 'to-unix' ? 'selected' : ''} onClick={() => setMode('to-unix')}>Date → Unix</button></div>}
    {tool.id === 'json-diff' && <div className="regex-options"><label>COMPARE WITH<textarea value={testText} onChange={e => setTestText(e.target.value)} rows={3}/></label></div>}
    {tool.id === 'regex' && <div className="regex-options"><label>FLAGS<input value={flags} onChange={e => setFlags(e.target.value)} placeholder="gim" /></label><label>TEST STRING<textarea value={testText} onChange={e => setTestText(e.target.value)} rows={3} /></label></div>}
    <div className="editor-grid">
      <div className="editor-panel"><div className="editor-top"><span><span className="dot"/> {tool.id === 'regex' ? 'REGEX PATTERN' : tool.id === 'timestamp' ? 'TIMESTAMP / DATE' : 'INPUT'}</span><button onClick={() => {setInput('');setOutput('');setError('')}}>Clear</button></div><textarea spellCheck="false" value={input} onChange={e => setInput(e.target.value)} placeholder={tool.id === 'regex' ? 'Enter a regular expression, e.g. \\b\\w+\\b' : 'Paste or type your input here...'} /></div>
      <div className="editor-panel output-panel"><div className="editor-top"><span>OUTPUT</span><button onClick={copy} disabled={!output}>{copied ? <Check size={14}/> : <Copy size={14}/>} {copied ? 'Copied' : 'Copy'}</button></div><pre>{output || <span className="placeholder">Your result will appear here...</span>}</pre></div>
    </div>
    {error && <div className="error-box">{error}</div>}
    <div className="workspace-actions"><button className="primary-btn" onClick={process}>{tool.id === 'json' ? 'Format & validate' : tool.id === 'jwt' ? 'Decode token' : tool.id === 'timestamp' ? 'Convert timestamp' : tool.id === 'regex' ? 'Test regex' : mode === 'encode' ? 'Encode' : 'Decode'} <ArrowUpRight size={16}/></button><span> <LockKeyhole size={13}/> Your input never leaves this device.</span></div>
    {tool.id === 'jwt' && <p className="security-note">Security note: Never share live access tokens. Decoding reveals claims but does not prove that a token is authentic.</p>}
  </section>
}
export default function App() {
  const [active, setActive] = useState(null)
  const [query, setQuery] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const filtered = useMemo(() => tools.filter(t => (t.name + t.desc + t.category).toLowerCase().includes(query.toLowerCase())), [query])
  const choose = t => { setActive(t); setMobileOpen(false); window.scrollTo({top: 0, behavior: 'smooth'}) }
  return <div className="app-shell">
    {!active && <>
      <header className="topbar"><a className="brand" href="#" onClick={() => setActive(null)}><span className="brand-mark"><Code2 size={20}/></span>dev<span>kit</span><i>.</i></a><nav><a href="#tools">Tools</a><a href="#why">Why DevKit</a><a href="https://github.com/sputw/devkit" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13}/></a></nav><button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X/> : <Menu/>}</button><a className="top-cta" href="#tools">Explore tools <ArrowUpRight size={14}/></a></header>
      {mobileOpen && <div className="mobile-nav"><a href="#tools" onClick={() => setMobileOpen(false)}>Tools</a><a href="#why" onClick={() => setMobileOpen(false)}>Why DevKit</a><a href="https://github.com/sputw/devkit">GitHub</a></div>}
    </>}
    <main>
      {!active ? <>
        <section className="hero"><div className="hero-copy"><div className="availability"><span/> YOUR EVERYDAY DEVELOPER TOOLBOX</div><h1>Less busywork.<br/><span>More building.</span></h1><p className="hero-sub">The little tools that make a developer's day easier. Fast, free, and private by design.</p><div className="hero-actions"><a className="primary-btn" href="#tools">Explore all tools <ArrowUpRight size={16}/></a><a className="text-link" href="#why">Why DevKit? <ChevronRight size={15}/></a></div><div className="hero-proof"><span><Zap size={15}/> Instant results</span><span><LockKeyhole size={15}/> Browser-based</span><span><Sparkles size={15}/> Free to use</span></div></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="code-window"><div className="window-bar"><div><b/><b/><b/></div><span>devkit / playground</span><span>•••</span></div><div className="code-content"><div className="code-line"><em>const</em> <strong>developer</strong> = {'{'}</div><div className="code-line indent"><i>focus</i>: <q>"building"</q>,</div><div className="code-line indent"><i>busywork</i>: <mark>false</mark>,</div><div className="code-line indent"><i>coffee</i>: <mark>true</mark></div><div className="code-line">{'}'}</div><div className="code-line blank"> </div><div className="code-line"><em>devkit</em>.<strong>makeLifeEasier</strong>()<span className="cursor"/></div></div><div className="window-status"><span><i/> All systems ready</span><span>UTF-8&nbsp; • &nbsp;JavaScript</span></div></div><div className="float-chip chip-a"><Braces size={16}/> JSON ready</div><div className="float-chip chip-b"><ShieldCheck size={16}/> Private by design</div><div className="hero-glow"/></div></section>
        <section className="stats-strip"><div><strong>17</strong><span>Useful tools</span></div><div><strong>0</strong><span>Sign-ups required</span></div><div><strong>100%</strong><span>Browser-side processing</span></div><div><strong>∞</strong><span>Things to build</span></div></section>
        <section className="tools-section" id="tools"><div className="section-heading"><div><div className="eyebrow">THE TOOLBOX</div><h2>Small tools. <span>Big time-savers.</span></h2><p>Pick a tool and get straight to work. No account, no friction.</p></div><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a tool..." /></div></div><div className="tool-grid">{filtered.map(t => <button className="tool-card" key={t.id} onClick={() => choose(t)}><div className="tool-card-top"><span className="tool-icon"><t.icon size={21}/></span>{t.tag && <span className="tool-tag">{t.tag}</span>}<ArrowUpRight className="card-arrow" size={17}/></div><h3>{t.name}</h3><p>{t.desc}</p><span className="card-category">{t.category}</span></button>)}</div>{filtered.length === 0 && <div className="empty-search">No tools match “{query}”. Try another search.</div>}<div className="coming-soon"><span className="coming-icon"><Terminal size={19}/></span><div><strong>More tools are on the way</strong><p>YAML, SQL, API debugging, image utilities and more.</p></div><span className="soon-label">IN THE WORKS</span></div></section>
        <section className="why-section" id="why"><div className="why-intro"><div className="eyebrow">BUILT FOR YOUR FLOW</div><h2>Tools should help you build.<br/><span>Not get in the way.</span></h2><p>DevKit keeps everyday developer tasks simple. Open a tool, do the work, get back to what matters.</p></div><div className="why-grid"><div><Zap/><h3>Instant by design</h3><p>No server round-trips. Results appear as soon as you run a tool.</p></div><div><LockKeyhole/><h3>Private by default</h3><p>Your data stays in your browser. We don't upload your inputs.</p></div><div><Globe/><h3>Ready anywhere</h3><p>A clean, responsive toolbox that works on desktop and mobile.</p></div></div></section>
      </> : <><button className="back-link" onClick={() => setActive(null)}>← All tools</button><ToolWorkspace key={active.id} tool={active}/></>}
    </main>
    {!active && <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><Code2 size={17}/></span>dev<span>kit</span><i>.</i></a><span>Made for developers, with less fuss.</span><a href="https://github.com/sputw/devkit" target="_blank" rel="noreferrer"><Github size={15}/> Open source on GitHub <ArrowUpRight size={13}/></a></footer>}
  </div>
}
)=>{if(JSON.stringify(a)===JSON.stringify(b))return;if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){for(const key of new Set([...Object.keys(a),...Object.keys(b)]))walk(a[key],b[key],path+'.'+key)}else changes.push({path,before:a ?? null,after:b ?? null})};
        walk(left,right); setOutput(JSON.stringify({different:changes.length>0,changes},null,2));
      }
      if (tool.id === 'word-count') setOutput(JSON.stringify({characters:input.length,charactersWithoutSpaces:input.replace(/\s/g,'').length,words:(input.trim().match(/\S+/g)||[]).length,lines:input.length?input.split(/\r?\n/).length:0},null,2));
      if (tool.id === 'case') { const words=input.trim().replace(/([a-z0-9])([A-Z])/g,'$1 $2').split(/[^a-zA-Z0-9]+/).filter(Boolean); setOutput(JSON.stringify({lower:input.toLowerCase(),upper:input.toUpperCase(),camel:words.map((w,i)=>i?w[0].toUpperCase()+w.slice(1).toLowerCase():w.toLowerCase()).join(''),pascal:words.map(w=>w[0].toUpperCase()+w.slice(1).toLowerCase()).join(''),snake:words.map(w=>w.toLowerCase()).join('_'),kebab:words.map(w=>w.toLowerCase()).join('-')},null,2)); }
      if (tool.id === 'dedupe') setOutput([...new Set(input.split(/\r?\n/))].join('\n'));
      if (tool.id === 'uuid') setOutput(Array.from({length:10},()=>crypto.randomUUID()).join('\n'));
      if (tool.id === 'url-parser') { const u=new URL(input); setOutput(JSON.stringify({href:u.href,origin:u.origin,protocol:u.protocol,hostname:u.hostname,port:u.port,pathname:u.pathname,search:u.search,hash:u.hash,parameters:Object.fromEntries(u.searchParams)},null,2)); }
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
    } catch (e) { setError(e.message || 'Could not process this input.') }
  }
  const copy = async () => { if (!output) return; await navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500) }
  return <section className="workspace">
    <div className="workspace-head"><div><div className="eyebrow">DEVKIT TOOL / {tool.category.toUpperCase()}</div><h2>{tool.name}</h2><p>{tool.desc}</p></div><span className="local-pill"><LockKeyhole size={13}/> Runs locally</span></div>
    {(tool.id === 'base64' || tool.id === 'url' || tool.id === 'html') && <div className="mode-switch"><button className={mode === 'encode' ? 'selected' : ''} onClick={() => setMode('encode')}>Encode</button><button className={mode === 'decode' ? 'selected' : ''} onClick={() => setMode('decode')}>Decode</button></div>}
    {tool.id === 'timestamp' && <div className="mode-switch"><button className={mode === 'to-date' ? 'selected' : ''} onClick={() => setMode('to-date')}>Unix → Date</button><button className={mode === 'to-unix' ? 'selected' : ''} onClick={() => setMode('to-unix')}>Date → Unix</button></div>}
    {tool.id === 'regex' && <div className="regex-options"><label>FLAGS<input value={flags} onChange={e => setFlags(e.target.value)} placeholder="gim" /></label><label>TEST STRING<textarea value={testText} onChange={e => setTestText(e.target.value)} rows={3} /></label></div>}
    <div className="editor-grid">
      <div className="editor-panel"><div className="editor-top"><span><span className="dot"/> {tool.id === 'regex' ? 'REGEX PATTERN' : tool.id === 'timestamp' ? 'TIMESTAMP / DATE' : 'INPUT'}</span><button onClick={() => {setInput('');setOutput('');setError('')}}>Clear</button></div><textarea spellCheck="false" value={input} onChange={e => setInput(e.target.value)} placeholder={tool.id === 'regex' ? 'Enter a regular expression, e.g. \\b\\w+\\b' : 'Paste or type your input here...'} /></div>
      <div className="editor-panel output-panel"><div className="editor-top"><span>OUTPUT</span><button onClick={copy} disabled={!output}>{copied ? <Check size={14}/> : <Copy size={14}/>} {copied ? 'Copied' : 'Copy'}</button></div><pre>{output || <span className="placeholder">Your result will appear here...</span>}</pre></div>
    </div>
    {error && <div className="error-box">{error}</div>}
    <div className="workspace-actions"><button className="primary-btn" onClick={process}>{tool.id === 'json' ? 'Format & validate' : tool.id === 'jwt' ? 'Decode token' : tool.id === 'timestamp' ? 'Convert timestamp' : tool.id === 'regex' ? 'Test regex' : mode === 'encode' ? 'Encode' : 'Decode'} <ArrowUpRight size={16}/></button><span> <LockKeyhole size={13}/> Your input never leaves this device.</span></div>
    {tool.id === 'jwt' && <p className="security-note">Security note: Never share live access tokens. Decoding reveals claims but does not prove that a token is authentic.</p>}
  </section>
}
export default function App() {
  const [active, setActive] = useState(null)
  const [query, setQuery] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const filtered = useMemo(() => tools.filter(t => (t.name + t.desc + t.category).toLowerCase().includes(query.toLowerCase())), [query])
  const choose = t => { setActive(t); setMobileOpen(false); window.scrollTo({top: 0, behavior: 'smooth'}) }
  return <div className="app-shell">
    {!active && <>
      <header className="topbar"><a className="brand" href="#" onClick={() => setActive(null)}><span className="brand-mark"><Code2 size={20}/></span>dev<span>kit</span><i>.</i></a><nav><a href="#tools">Tools</a><a href="#why">Why DevKit</a><a href="https://github.com/sputw/devkit" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13}/></a></nav><button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X/> : <Menu/>}</button><a className="top-cta" href="#tools">Explore tools <ArrowUpRight size={14}/></a></header>
      {mobileOpen && <div className="mobile-nav"><a href="#tools" onClick={() => setMobileOpen(false)}>Tools</a><a href="#why" onClick={() => setMobileOpen(false)}>Why DevKit</a><a href="https://github.com/sputw/devkit">GitHub</a></div>}
    </>}
    <main>
      {!active ? <>
        <section className="hero"><div className="hero-copy"><div className="availability"><span/> YOUR EVERYDAY DEVELOPER TOOLBOX</div><h1>Less busywork.<br/><span>More building.</span></h1><p className="hero-sub">The little tools that make a developer's day easier. Fast, free, and private by design.</p><div className="hero-actions"><a className="primary-btn" href="#tools">Explore all tools <ArrowUpRight size={16}/></a><a className="text-link" href="#why">Why DevKit? <ChevronRight size={15}/></a></div><div className="hero-proof"><span><Zap size={15}/> Instant results</span><span><LockKeyhole size={15}/> Browser-based</span><span><Sparkles size={15}/> Free to use</span></div></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="code-window"><div className="window-bar"><div><b/><b/><b/></div><span>devkit / playground</span><span>•••</span></div><div className="code-content"><div className="code-line"><em>const</em> <strong>developer</strong> = {'{'}</div><div className="code-line indent"><i>focus</i>: <q>"building"</q>,</div><div className="code-line indent"><i>busywork</i>: <mark>false</mark>,</div><div className="code-line indent"><i>coffee</i>: <mark>true</mark></div><div className="code-line">{'}'}</div><div className="code-line blank"> </div><div className="code-line"><em>devkit</em>.<strong>makeLifeEasier</strong>()<span className="cursor"/></div></div><div className="window-status"><span><i/> All systems ready</span><span>UTF-8&nbsp; • &nbsp;JavaScript</span></div></div><div className="float-chip chip-a"><Braces size={16}/> JSON ready</div><div className="float-chip chip-b"><ShieldCheck size={16}/> Private by design</div><div className="hero-glow"/></div></section>
        <section className="stats-strip"><div><strong>07</strong><span>Useful tools</span></div><div><strong>0</strong><span>Sign-ups required</span></div><div><strong>100%</strong><span>Browser-side processing</span></div><div><strong>∞</strong><span>Things to build</span></div></section>
        <section className="tools-section" id="tools"><div className="section-heading"><div><div className="eyebrow">THE TOOLBOX</div><h2>Small tools. <span>Big time-savers.</span></h2><p>Pick a tool and get straight to work. No account, no friction.</p></div><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a tool..." /></div></div><div className="tool-grid">{filtered.map(t => <button className="tool-card" key={t.id} onClick={() => choose(t)}><div className="tool-card-top"><span className="tool-icon"><t.icon size={21}/></span>{t.tag && <span className="tool-tag">{t.tag}</span>}<ArrowUpRight className="card-arrow" size={17}/></div><h3>{t.name}</h3><p>{t.desc}</p><span className="card-category">{t.category}</span></button>)}</div>{filtered.length === 0 && <div className="empty-search">No tools match “{query}”. Try another search.</div>}<div className="coming-soon"><span className="coming-icon"><Terminal size={19}/></span><div><strong>More tools are on the way</strong><p>SQL formatter, HTML/CSS playground and more.</p></div><span className="soon-label">IN THE WORKS</span></div></section>
        <section className="why-section" id="why"><div className="why-intro"><div className="eyebrow">BUILT FOR YOUR FLOW</div><h2>Tools should help you build.<br/><span>Not get in the way.</span></h2><p>DevKit keeps everyday developer tasks simple. Open a tool, do the work, get back to what matters.</p></div><div className="why-grid"><div><Zap/><h3>Instant by design</h3><p>No server round-trips. Results appear as soon as you run a tool.</p></div><div><LockKeyhole/><h3>Private by default</h3><p>Your data stays in your browser. We don't upload your inputs.</p></div><div><Globe/><h3>Ready anywhere</h3><p>A clean, responsive toolbox that works on desktop and mobile.</p></div></div></section>
      </> : <><button className="back-link" onClick={() => setActive(null)}>← All tools</button><ToolWorkspace key={active.id} tool={active}/></>}
    </main>
    {!active && <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><Code2 size={17}/></span>dev<span>kit</span><i>.</i></a><span>Made for developers, with less fuss.</span><a href="https://github.com/sputw/devkit" target="_blank" rel="noreferrer"><Github size={15}/> Open source on GitHub <ArrowUpRight size={13}/></a></footer>}
  </div>
}
