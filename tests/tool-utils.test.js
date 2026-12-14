import test from 'node:test'
import assert from 'node:assert/strict'
import { parseCsv, csvToObjects, compareJson, validateRegexInputs } from '../src/utils.js'

test('parses quoted CSV fields, escaped quotes, embedded newlines, CRLF and BOM', () => {
  const rows = parseCsv('\uFEFFname,note,city\r\nAda,"said ""hello""",London\r\nLinus,"line one\r\nline two",Helsinki\r\n')
  assert.deepEqual(rows, [
    ['name', 'note', 'city'],
    ['Ada', 'said "hello"', 'London'],
    ['Linus', 'line one\r\nline two', 'Helsinki'],
  ])
  assert.deepEqual(csvToObjects(rows)[1], { name: 'Linus', note: 'line one\r\nline two', city: 'Helsinki' })
})

test('rejects malformed CSV quoting and invalid headers/rows', () => {
  assert.throws(() => parseCsv('name,note\nAda,"unfinished'), /unclosed quoted field/)
  assert.throws(() => parseCsv('name,note\nAda,ab"cd'), /Unexpected quote/)
  assert.throws(() => parseCsv('name,note\nAda,"ok"x'), /after a quoted CSV field/)
  assert.throws(() => csvToObjects([['name', 'name'], ['Ada', 'A']]), /duplicate/)
  assert.throws(() => csvToObjects([['name', ''], ['Ada', 'A']]), /empty/)
  assert.throws(() => csvToObjects([['name'], ['Ada', 'extra']]), /more values/)
})

test('handles blank rows, empty values and missing trailing CSV values', () => {
  const rows = parseCsv('name,role\r\n\r\nAda,Engineer\r\nLinus,\r\n')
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


import { countText, convertCase, removeDuplicateLines, generateUuid } from '../src/utils.js'

test('counts Unicode text, whitespace, words and lines accurately', () => {
  assert.deepEqual(countText('Hello  world\nDevKit 🚀'), {
    words: 4,
    characters: 21,
    charactersWithoutWhitespace: 17,
    lines: 2,
  })
  assert.deepEqual(countText(''), { words: 0, characters: 0, charactersWithoutWhitespace: 0, lines: 0 })
  assert.equal(countText('one\r\ntwo\rthree').lines, 3)
})

test('converts common developer naming cases including acronyms', () => {
  assert.equal(convertCase('hello world', 'camel'), 'helloWorld')
  assert.equal(convertCase('HTTP response code', 'pascal'), 'HttpResponseCode')
  assert.equal(convertCase('myURLParser', 'snake'), 'my_url_parser')
  assert.equal(convertCase('some_value_here', 'kebab'), 'some-value-here')
  assert.equal(convertCase('devkit tools', 'title'), 'Devkit Tools')
  assert.equal(convertCase('DevKit Tools', 'upper'), 'DEV KIT TOOLS')
  assert.equal(convertCase('DevKit Tools', 'lower'), 'dev kit tools')
  assert.throws(() => convertCase('hello', 'unknown'), /supported case/)
})

test('removes duplicate lines while preserving first occurrence and order', () => {
  assert.equal(removeDuplicateLines('alpha\nbeta\nalpha\ngamma\nbeta'), 'alpha\nbeta\ngamma')
  assert.equal(removeDuplicateLines('same\r\nsame\r\n'), 'same\n')
  assert.equal(removeDuplicateLines(''), '')
})

test('generates RFC 4122 version 4 UUIDs', () => {
  const values = Array.from({ length: 20 }, generateUuid)
  assert.equal(new Set(values).size, values.length)
  for (const value of values) assert.match(value, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
})

import { additionalTools, runAdditionalTool } from '../src/additionalTools.js'
test('registers 25 additional developer utilities with unique slugs',()=>{assert.equal(additionalTools.length,25);assert.equal(new Set(additionalTools.map(x=>x.id)).size,25)})
test('additional JSON utilities validate JSONL, schema, JSONPath and JSON Pointer',async()=>{assert.equal((await runAdditionalTool('jsonl','{"a":1}\\n{"b":2}')).split('\\n').length,2);assert.match(await runAdditionalTool('json-schema','{"name":"Ada"}','{"type":"object","required":["name"]}'),/"valid": true/);assert.equal(await runAdditionalTool('json-path','$.users[*].name','{"users":[{"name":"Ada"},{"name":"Linus"}]}'),'[\n  "Ada",\n  "Linus"\n]');assert.equal(await runAdditionalTool('json-pointer','/users/0/name','{"users":[{"name":"Ada"}]}'),'"Ada"')})
test('additional text and CSS utilities return useful transformations',async()=>{assert.equal(await runAdditionalTool('slugify','Crème Brûlée Tools'),'creme-brulee-tools');assert.equal(await runAdditionalTool('px-rem','24px'),'1.5rem');assert.equal(await runAdditionalTool('sort-lines','b\\nA\\na'),'A\\na\\nb');assert.equal(await runAdditionalTool('css-minify','a { color: red; margin: 0; }'),'a{color:red;margin:0}')})
test('additional date, color, network, and cURL tools handle sample inputs',async()=>{assert.match(await runAdditionalTool('color-converter','#fff'),/#ffffff/);assert.match(await runAdditionalTool('aspect-ratio','1920x1080'),/16:9/);assert.match(await runAdditionalTool('date-calculator','2026-12-14','7'),/2026-12-21/);assert.match(await runAdditionalTool('ip-subnet','192.168.1.10/24'),/192.168.1.0/);assert.match(await runAdditionalTool('curl-converter','curl -X POST https://api.example.com -H "Accept: application/json"'),/POST/)})
