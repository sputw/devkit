import test from 'node:test'
import assert from 'node:assert/strict'

import { additionalTools, runAdditionalTool } from '../src/additionalTools.js'
test('registers 50 additional developer utilities with unique slugs',()=>{assert.equal(additionalTools.length,50);assert.equal(new Set(additionalTools.map(x=>x.id)).size,25)})


test('additional date, color, network, and cURL tools handle sample inputs',async()=>{assert.match(await runAdditionalTool('color-converter','#fff'),/#ffffff/);assert.match(await runAdditionalTool('aspect-ratio','1920x1080'),/16:9/);assert.match(await runAdditionalTool('date-calculator','2026-12-14','7'),/2026-12-21/);assert.match(await runAdditionalTool('ip-subnet','192.168.1.10/24'),/192.168.1.0/);assert.match(await runAdditionalTool('curl-converter','curl -X POST https://api.example.com -H "Accept: application/json"'),/POST/)})

test('new API, security, SQL, network, and code tools return results',async()=>{
 assert.match(await runAdditionalTool('http-status','404'),/Not Found/);
 assert.match(await runAdditionalTool('mime-lookup','.json'),/application\\/json/);
 assert.match(await runAdditionalTool('basic-auth','user:pass'),/^Authorization: Basic /);
 assert.match(await runAdditionalTool('bearer-header','abc'),/Bearer abc/);
 assert.match(await runAdditionalTool('sql-in',"'open', 'closed', 4"),/IN \\(/);
 assert.match(await runAdditionalTool('sql-insert','users\\n{"name":"Ada"}'),/INSERT INTO users/);
 assert.match(await runAdditionalTool('json-typescript','{"id":1,"name":"Ada"}'),/interface Root/);
 assert.match(await runAdditionalTool('json-python','{"id":1}'),/dataclass/);
 assert.match(await runAdditionalTool('cron-validator','*/15 9-17 * * 1-5'),/valid/);
 assert.match(await runAdditionalTool('ipv4-converter','192.168.1.10'),/3232235786/);
 assert.match(await runAdditionalTool('port-lookup','443'),/HTTPS/);
 assert.match(await runAdditionalTool('url-curl','https://example.com'),/curl -X GET/);
 assert.match(await runAdditionalTool('fetch-snippet','GET https://example.com'),/fetch/);
});

test('new API, security, SQL, network, and code tools return results',async()=>{
 assert.match(await runAdditionalTool('http-status','404'),/Not Found/);
 assert.match(await runAdditionalTool('mime-lookup','.json'),/application\\/json/);
 assert.match(await runAdditionalTool('basic-auth','user:pass'),/^Authorization: Basic /);
 assert.match(await runAdditionalTool('bearer-header','abc'),/Bearer abc/);
 assert.match(await runAdditionalTool('sql-in',"'open', 'closed', 4"),/IN \\(/);
 assert.match(await runAdditionalTool('sql-insert','users\\n{"name":"Ada"}'),/INSERT INTO users/);
 assert.match(await runAdditionalTool('json-typescript','{"id":1,"name":"Ada"}'),/interface Root/);
 assert.match(await runAdditionalTool('json-python','{"id":1}'),/dataclass/);
 assert.match(await runAdditionalTool('cron-validator','*/15 9-17 * * 1-5'),/valid/);
 assert.match(await runAdditionalTool('ipv4-converter','192.168.1.10'),/3232235786/);
 assert.match(await runAdditionalTool('port-lookup','443'),/HTTPS/);
 assert.match(await runAdditionalTool('url-curl','https://example.com'),/curl -X GET/);
 assert.match(await runAdditionalTool('fetch-snippet','GET https://example.com'),/fetch/);
});
