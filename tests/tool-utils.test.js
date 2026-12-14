import test from 'node:test'
import assert from 'node:assert/strict'
import { parseCsv, csvToObjects, compareJson, validateRegexInputs } from '../src/utils.js'

test('parses quoted CSV fields, escaped quotes, embedded newlines, CRLF and BOM', () => {
  const rows = parseCsv('\\uFEFFname,note,city\\r\\nAda,"said ""hello""",London\\r\\nLinus,"line one\\r\\nline two",Helsinki\\r\\n')
  assert.deepEqual(rows, [
    ['name', 'note', 'city'],
    ['Ada', 'said "hello"', 'London'],
    ['Linus', 'line one\\r\\nline two', 'Helsinki'],
  ])
  assert.deepEqual(csvToObjects(rows)[1], { name: 'Linus', note: 'line one\\r\\nline two', city: 'Helsinki' })
})

test('rejects malformed CSV quoting and invalid headers/rows', () => {
  assert.throws(() => parseCsv('name,note\\nAda,"unfinished'), /unclosed quoted field/)
  assert.throws(() => parseCsv('name,note\\nAda,ab"cd'), /Unexpected quote/)
  assert.throws(() => parseCsv('name,note\\nAda,"ok"x'), /after a quoted field/)
  assert.throws(() => csvToObjects([['name', 'name'], ['Ada', 'A']]), /duplicate/)
  assert.throws(() => csvToObjects([['name', ''], ['Ada', 'A']]), /empty/)
  assert.throws(() => csvToObjects([['name'], ['Ada', 'extra']]), /more values/)
})

test('handles blank rows, empty values and missing trailing CSV values', () => {
  const rows = parseCsv('name,role\\r\\n\\r\\nAda,Engineer\\r\\nLinus,\\r\\n')
  assert.deepEqual(csvToObjects(rows), [{ name: 'Ada', role: 'Engineer' }, { name: 'Linus', role: '' }])
})

test('reports nested object and array additions, removals and changes', () => {
  const changes = compareJson(
    { user: { name: 'Ada', active: true }, tags: ['a', 'b'], keep: null },
    { user: { name: 'Grace', role: 'admin' }, tags: ['a', 'c', 'd'], keep: null },
  )
  assert.deepEqual(changes, [
    { path: '$["user"]["name"]', type: 'changed', before: 'Ada', after: 'Grace' },
    { path: '$["user"]["active"]', type: 'removed', before: true },
    { path: '$["user"]["role"]', type: 'added', after: 'admin' },
    { path: '$["tags"][1]', type: 'changed', before: 'b', after: 'c' },
    { path: '$["tags"][2]', type: 'added', after: 'd' },
  ])
})

test('distinguishes JSON types and handles equal structures', () => {
  assert.deepEqual(compareJson({ value: 1 }, { value: '1' }), [
    { path: '$["value"]', type: 'changed', before: 1, after: '1' },
  ])
  assert.deepEqual(compareJson({ a: [1, 2] }, { a: [1, 2] }), [])
})

test('validates regex size, flags and duplicate flags before worker execution', () => {
  assert.doesNotThrow(() => validateRegexInputs('\\w+', 'gi', 'developer'))
  assert.throws(() => validateRegexInputs('x'.repeat(501), '', ''), /too long/)
  assert.throws(() => validateRegexInputs('x', 'gg', ''), /non-duplicate/)
  assert.throws(() => validateRegexInputs('x', 'uv', ''), /cannot be used together/)
  assert.throws(() => validateRegexInputs('x', '', 'x'.repeat(100001)), /too long/)
})
