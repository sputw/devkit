import test from 'node:test'
import assert from 'node:assert/strict'
import { additionalTools, runAdditionalTool } from '../src/additionalTools.js'

test('registers 51 additional developer utilities with unique IDs', () => {
  assert.equal(additionalTools.length, 51)
  assert.equal(new Set(additionalTools.map(tool => tool.id)).size, 51)
})

test('existing additional tools handle representative inputs', async () => {
  assert.match(await runAdditionalTool('color-converter', '#fff'), /#ffffff/)
  assert.match(await runAdditionalTool('aspect-ratio', '1920x1080'), /16:9/)
  assert.match(await runAdditionalTool('date-calculator', '2026-12-14', '7'), /2026-12-21/)
  assert.match(await runAdditionalTool('ip-subnet', '192.168.1.10/24'), /192.168.1.0/)
  assert.match(await runAdditionalTool('curl-converter', 'curl -X POST https://api.example.com -H "Accept: application/json"'), /POST/)
})

test('API, security, SQL, networking, and code tools return useful output', async () => {
  assert.ok((await runAdditionalTool('http-status', '404')).includes('Not Found'))
  assert.ok((await runAdditionalTool('mime-lookup', '.json')).includes('application/json'))
  assert.ok((await runAdditionalTool('basic-auth', 'user:pass')).startsWith('Authorization: Basic '))
  assert.ok((await runAdditionalTool('bearer-header', 'abc')).includes('Bearer abc'))
  assert.ok((await runAdditionalTool('sql-in', "'open', 'closed', 4")).includes('IN ('))
  const nl = String.fromCharCode(10)
  assert.ok((await runAdditionalTool('sql-insert', 'users' + nl + '{"name":"Ada"}')).includes('INSERT INTO users'))
  assert.ok((await runAdditionalTool('json-typescript', '{"id":1,"name":"Ada"}')).includes('interface Root'))
  assert.ok((await runAdditionalTool('json-python', '{"id":1}')).includes('dataclass'))
  assert.ok((await runAdditionalTool('cron-validator', '*/15 9-17 * * 1-5')).includes('"valid": true'))
  assert.ok((await runAdditionalTool('ipv4-converter', '192.168.1.10')).includes('3232235786'))
  assert.ok((await runAdditionalTool('port-lookup', '443')).includes('HTTPS'))
  assert.ok((await runAdditionalTool('url-curl', 'https://example.com')).includes('curl -X GET'))
  assert.ok((await runAdditionalTool('fetch-snippet', 'GET https://example.com')).includes('fetch'))
})
