const MAX_REGEX_LENGTH = 500
const MAX_TEST_TEXT_LENGTH = 100000

export function validateRegexInputs(pattern, flags, testText) {
  if (pattern.length > MAX_REGEX_LENGTH) throw new Error(`Regex pattern is too long (maximum ${MAX_REGEX_LENGTH} characters).`)
  if (testText.length > MAX_TEST_TEXT_LENGTH) throw new Error(`Test text is too long (maximum ${MAX_TEST_TEXT_LENGTH.toLocaleString()} characters).`)
  if (!/^[dgimsuvy]*$/.test(flags) || new Set(flags).size !== flags.length) {
    throw new Error('Use valid, non-duplicate JavaScript regex flags (d, g, i, m, s, u, v, y).')
  }
  if (flags.includes('u') && flags.includes('v')) throw new Error('The u and v regex flags cannot be used together.')
}

export function runRegexInWorker(pattern, flags, testText, timeoutMs = 1000) {
  if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL.createObjectURL !== 'function') {
    return Promise.reject(new Error('This browser does not support the isolated regex runner.'))
  }
  const workerSource = `
    self.onmessage = ({ data }) => {
      try {
        const flags = data.flags.includes('g') ? data.flags : data.flags + 'g'
        const regex = new RegExp(data.pattern, flags)
        const matches = []
        for (const match of data.text.matchAll(regex)) {
          matches.push({ match: match[0], index: match.index, groups: match.slice(1) })
          if (matches.length >= 10000) break
        }
        self.postMessage({ matches })
      } catch (error) {
        self.postMessage({ error: error.message || 'Invalid regular expression.' })
      }
    }
  `
  const url = URL.createObjectURL(new Blob([workerSource], { type: 'text/javascript' }))
  const worker = new Worker(url)
  return new Promise((resolve, reject) => {
    const cleanup = () => { clearTimeout(timer); worker.terminate(); URL.revokeObjectURL(url) }
    const timer = setTimeout(() => { cleanup(); reject(new Error('Regex execution exceeded 1 second and was stopped. Try a simpler pattern or shorter test string.')) }, timeoutMs)
    worker.onmessage = ({ data }) => {
      cleanup()
      if (data.error) reject(new Error(data.error))
      else resolve({ matches: data.matches, timedOut: false })
    }
    worker.onerror = () => { cleanup(); reject(new Error('The isolated regex runner failed. Check your pattern and try again.')) }
    worker.postMessage({ pattern, flags, text: testText })
  })
}

export function parseCsv(source) {
  const text = source.replace(/^\\uFEFF/, '')
  const rows = []
  let row = [], cell = '', state = 'start'
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i]
    if (state === 'quoted') {
      if (char === '"') {
        if (text[i + 1] === '"') { cell += '"'; i += 1 }
        else state = 'after-quote'
      } else cell += char
      continue
    }
    if (state === 'after-quote') {
      if (char === ',') { row.push(cell); cell = ''; state = 'start' }
      else if (char === '\n' || char === '\r') {
        row.push(cell); rows.push(row); row = []; cell = ''; state = 'start'
        if (char === '\r' && text[i + 1] === '\n') i += 1
      } else throw new Error(`Unexpected character after a quoted CSV field at position ${i + 1}.`)
      continue
    }
    if (char === '"') {
      if (state !== 'start' || cell !== '') throw new Error(`Unexpected quote in an unquoted CSV field at position ${i + 1}.`)
      state = 'quoted'
    } else if (char === ',') {
      row.push(cell); cell = ''; state = 'start'
    } else if (char === '\n' || char === '\r') {
      row.push(cell)
      if (row.some(value => value !== '')) rows.push(row)
      row = []; cell = ''; state = 'start'
      if (char === '\r' && text[i + 1] === '\n') i += 1
    } else {
      cell += char
      state = 'unquoted'
    }
  }
  if (state === 'quoted') throw new Error('CSV contains an unclosed quoted field.')
  row.push(cell)
  if (row.some(value => value !== '') || rows.length === 0) rows.push(row)
  return rows
}

export function csvToObjects(rows) {
  if (!rows.length) throw new Error('CSV is empty.')
  const headers = rows[0].map(header => header.trim())
  if (headers.some(header => !header)) throw new Error('CSV headers cannot be empty.')
  if (new Set(headers).size !== headers.length) throw new Error('CSV contains duplicate column headers.')
  return rows.slice(1).map((row, rowIndex) => {
    if (row.length > headers.length) throw new Error(`Row ${rowIndex + 2} has more values than the header row.`)
    return Object.fromEntries(headers.map((header, index) => [header, row[index] ?? '']))
  })
}

export function compareJson(before, after) {
  const changes = []
  const walk = (left, right, path = '$', leftExists = true, rightExists = true) => {
    if (!leftExists || !rightExists) {
      changes.push({ path, type: !leftExists ? 'added' : 'removed', ...(leftExists ? { before: left } : {}), ...(rightExists ? { after: right } : {}) })
      return
    }
    if (Object.is(left, right)) return
    const leftArray = Array.isArray(left), rightArray = Array.isArray(right)
    const leftObject = left !== null && typeof left === 'object'
    const rightObject = right !== null && typeof right === 'object'
    if (leftArray && rightArray) {
      const length = Math.max(left.length, right.length)
      for (let index = 0; index < length; index += 1) {
        walk(left[index], right[index], `${path}[${index}]`, index < left.length, index < right.length)
      }
      return
    }
    if (!leftArray && !rightArray && leftObject && rightObject) {
      for (const key of new Set([...Object.keys(left), ...Object.keys(right)])) {
        walk(left[key], right[key], `${path}[${JSON.stringify(key)}]`, Object.hasOwn(left, key), Object.hasOwn(right, key))
      }
      return
    }
    if (typeof left !== typeof right || leftArray !== rightArray || left === null || right === null || leftObject !== rightObject) {
      changes.push({ path, type: 'changed', before: left, after: right })
      return
    }
    changes.push({ path, type: 'changed', before: left, after: right })
  }
  walk(before, after)
  return changes
}
