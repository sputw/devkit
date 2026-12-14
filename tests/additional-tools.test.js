import test from 'node:test'
import assert from 'node:assert/strict'

import { additionalTools, runAdditionalTool } from '../src/additionalTools.js'
test('registers 25 additional developer utilities with unique slugs',()=>{assert.equal(additionalTools.length,25);assert.equal(new Set(additionalTools.map(x=>x.id)).size,25)})


test('additional date, color, network, and cURL tools handle sample inputs',async()=>{assert.match(await runAdditionalTool('color-converter','#fff'),/#ffffff/);assert.match(await runAdditionalTool('aspect-ratio','1920x1080'),/16:9/);assert.match(await runAdditionalTool('date-calculator','2026-12-14','7'),/2026-12-21/);assert.match(await runAdditionalTool('ip-subnet','192.168.1.10/24'),/192.168.1.0/);assert.match(await runAdditionalTool('curl-converter','curl -X POST https://api.example.com -H "Accept: application/json"'),/POST/)})
