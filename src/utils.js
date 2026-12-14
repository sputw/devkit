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
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    return Promise.reject(new Error('Regex timeout must be a positive number of milliseconds.'))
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
  return new Promise((resolve, reject) => {
    let url
    let worker
    let timer
    let settled = false
    const cleanup = () => {
      if (timer !== undefined) clearTimeout(timer)
      if (worker) worker.terminate()
      if (url) URL.revokeObjectURL(url)
    }
    const fail = error => {
      if (settled) return
      settled = true
      cleanup()
      reject(error)
    }
    try {
      url = URL.createObjectURL(new Blob([workerSource], { type: 'text/javascript' }))
      worker = new Worker(url)
      timer = setTimeout(() => fail(new Error(`Regex execution exceeded ${timeoutMs} ms and was stopped. Try a simpler pattern or shorter test string.`)), timeoutMs)
      worker.onmessage = ({ data }) => {
        if (settled) return
        settled = true
        cleanup()
        if (data.error) reject(new Error(data.error))
        else resolve({ matches: data.matches, timedOut: false })
      }
      worker.onerror = () => fail(new Error('The isolated regex runner failed. Check your pattern and try again.'))
      worker.postMessage({ pattern, flags, text: testText })
    } catch {
      fail(new Error('The isolated regex runner could not start. Check browser worker support and try again.'))
    }
  })
}

export function parseCsv(source) {
  const text = source.replace(/^\uFEFF/, '')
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


export function countText(text) {
  const trimmed = text.trim()
  return {
    words: trimmed ? trimmed.split(/\s+/u).length : 0,
    characters: Array.from(text).length,
    charactersWithoutWhitespace: Array.from(text).filter(char => !/\s/u.test(char)).length,
    lines: text ? text.split(/\r\n|\r|\n/).length : 0,
  }
}

function splitWords(text) {
  return text
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .match(/[\p{L}\p{N}]+/gu) || []
}

export function convertCase(text, style = 'camel') {
  const words = splitWords(text).map(word => word.toLocaleLowerCase())
  if (style === 'upper') return words.join(' ').toLocaleUpperCase()
  if (style === 'lower') return words.join(' ').toLocaleLowerCase()
  if (style === 'title') return words.map(word => word.charAt(0).toLocaleUpperCase() + word.slice(1)).join(' ')
  if (style === 'snake') return words.join('_')
  if (style === 'kebab') return words.join('-')
  if (style === 'pascal') return words.map(word => word.charAt(0).toLocaleUpperCase() + word.slice(1)).join('')
  if (style === 'camel') return words.map((word, index) => index === 0 ? word : word.charAt(0).toLocaleUpperCase() + word.slice(1)).join('')
  throw new Error('Choose a supported case format.')
}

export function removeDuplicateLines(text) {
  const seen = new Set()
  return text.split(/\r\n|\r|\n/).filter(line => {
    if (seen.has(line)) return false
    seen.add(line)
    return true
  }).join('\n')
}

export function generateUuid() {
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}
