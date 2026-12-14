import test from 'node:test'
import assert from 'node:assert/strict'
import { additionalTools, runAdditionalTool } from '../src/additionalTools.js'

test('registers 77 additional developer utilities with unique IDs', () => {
  assert.equal(additionalTools.length, 77)
  assert.equal(new Set(additionalTools.map(tool => tool.id)).size, 77)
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

test('new protocol, SQL, networking and code-generation tools',async()=>{
 const nl=String.fromCharCode(10);
 assert.ok((await runAdditionalTool('openapi-inspector','{"openapi":"3.0.3","info":{"title":"A","version":"1"},"paths":{"/x":{"get":{}}} }')).includes('"operationCount": 1'));
 assert.equal(await runAdditionalTool('http-header-builder','Set-Cookie: a=1\nSet-Cookie: b=2\nAccept: application/json'),'Set-Cookie: a=1\nSet-Cookie: b=2\nAccept: application/json');
 await assert.rejects(runAdditionalTool('http-header-builder','X-Test: bad\u0000value'), /control characters/);
 await assert.rejects(runAdditionalTool('http-header-builder',''), /at least one header/);
 assert.ok((await runAdditionalTool('cookie-parser','sid=abc; theme=dark')).includes('"theme"'));
 assert.ok((await runAdditionalTool('set-cookie-inspector','sid=abc; HttpOnly; Secure')).includes('"httpOnly": true'));
 assert.ok((await runAdditionalTool('oauth-scope-formatter','openid profile openid')).includes('openid profile'));
 assert.ok((await runAdditionalTool('jwt-base64url','{"sub":"123"}')).length>5);
 assert.ok((await runAdditionalTool('sql-placeholder','SELECT * FROM t WHERE a=? AND b=?')).includes('$2'));
 assert.ok((await runAdditionalTool('sql-update','users'+nl+'{"name":"Ada"}'+nl+'id = ?')).includes('UPDATE users'));
 assert.ok((await runAdditionalTool('sql-delete','users'+nl+'id = ?')).includes('DELETE FROM users'));
 assert.ok((await runAdditionalTool('sql-select','users'+nl+'id,name')).includes('SELECT id, name'));
 assert.ok((await runAdditionalTool('sql-type-mapper','{"id":1}')).includes('BIGINT'));
 assert.ok((await runAdditionalTool('json-rust','{"id":1}')).includes('pub struct Root'));
 assert.ok((await runAdditionalTool('json-swift','{"name":"Ada"}')).includes('Codable'));
 assert.ok((await runAdditionalTool('json-dart','{"active":true}')).includes('class Root'));
 assert.ok((await runAdditionalTool('json-ruby','{"id":1}')).includes('Struct.new'));
 assert.ok((await runAdditionalTool('json-cpp','{"id":1,"meta":{"ok":true},"tags":["a"]}')).includes('nlohmann::json'));
 assert.ok((await runAdditionalTool('json-swift','{"tags":["a"]}')).includes('JSONValue'));
 assert.ok((await runAdditionalTool('json-scala','{"tags":["a"]}')).includes('List[String]'));
 assert.ok((await runAdditionalTool('json-scala','{"id":1}')).includes('case class Root'));
 assert.ok((await runAdditionalTool('json-elixir','{"id":1}')).includes('defmodule Root'));
 assert.equal(await runAdditionalTool('regex-escape','a.b'),'a\\.b');
 assert.ok((await runAdditionalTool('regex-js-literal','abc'+nl+'gi')).includes('/abc/gi'));
 assert.ok((await runAdditionalTool('uuid-validator','550e8400-e29b-41d4-a716-446655440000')).includes('"version": 4'));
 assert.ok((await runAdditionalTool('mac-formatter','a4:5e:60:12:34:56')).includes('a4:5e:60:12:34:56'));
 assert.ok((await runAdditionalTool('ip-classifier','192.168.1.10')).includes('private'));
 assert.ok((await runAdditionalTool('ipv6-compressor','2001:0db8:0000:0000:0000:ff00:0042:8329')).includes('2001:db8::ff00:42:8329'));
 assert.ok((await runAdditionalTool('http-method-lookup','PATCH')).includes('partial modification'));
});

test('SQL placeholder conversion ignores literals, identifiers, and comments', async () => {
 const sql = "SELECT '?', \"?\", `?`, [ ? ], $$?$$, $tag$?$tag$, value FROM t WHERE a = ? AND b = '?' -- ?\n/* ? */ AND c = ?";
 const result = JSON.parse(await runAdditionalTool('sql-placeholder', sql));
 assert.equal(result.parameterCount, 2);
 assert.match(result.query, /a = \$1/);
 assert.match(result.query, /c = \$2/);
 assert.match(result.query, /'\?'[\s\S]*-- \?[\s\S]*\/\* \? \*\//);
 await assert.rejects(runAdditionalTool('sql-placeholder', "SELECT '?' -- ?"), /No question-mark placeholders/);
 await assert.rejects(runAdditionalTool('sql-placeholder', "SELECT 'unfinished ?"), /Unterminated SQL/);
});

test('JSON language converters handle nested, nullable, and awkward JSON fields', async () => {
 const sample = JSON.stringify({
  'user-id': 7,
  'class': 'engineer',
  'profile data': { active: true, tags: ['api', 'backend'], scores: [1, 2.5] },
  'items-list': [{ id: 1 }, { id: 2 }],
  optional: null,
  'foo-bar': 'first',
  foo_bar: 'second'
 });
 const rust = await runAdditionalTool('json-rust', sample);
 assert.match(rust, /pub struct ProfileData/);
 assert.match(rust, /pub profileData: ProfileData/);
 assert.match(rust, /serde\(rename = "user-id"\)/);
 const swift = await runAdditionalTool('json-swift', sample);
 assert.match(swift, /struct ProfileData: Codable/);
 assert.match(swift, /case profileData = "profile data"/);
 assert.doesNotMatch(swift, /\[Any\]|\[String: Any\]|Any\?/);
 const dart = await runAdditionalTool('json-dart', sample);
 assert.match(dart, /Root\(\{required this\.userId/);
 assert.match(dart, /class ProfileData/);
 const cpp = await runAdditionalTool('json-cpp', sample);
 assert.match(cpp, /struct ProfileData/);
 const scala = await runAdditionalTool('json-scala', sample);
 assert.match(scala, /case class ProfileData/);
 assert.match(scala, /List\[/);
 const ruby = await runAdditionalTool('json-ruby', sample);
 assert.match(ruby, /ProfileData = Struct/);
 assert.match(ruby, /foo_bar_2/);
 const elixir = await runAdditionalTool('json-elixir', sample);
 assert.match(elixir, /defmodule Root.ProfileData/);
 assert.match(elixir, /foo_bar_2/);
 const go = await runAdditionalTool('json-go', sample);
 assert.match(go, /import "encoding\/json"/);
 const java = await runAdditionalTool('json-java', sample);
 assert.match(java, /@JsonProperty\("profile data"\) ProfileData profile_data/);
 const csharp = await runAdditionalTool('json-csharp', sample);
 assert.match(csharp, /\[property: JsonPropertyName\("profile data"\)\] ProfileData Profile_data/);
 const kotlin = await runAdditionalTool('json-kotlin', sample);
 assert.match(kotlin, /@JsonProperty\("profile data"\) val profile_data: ProfileData/);
});

test('JSON converters include language-appropriate parse and serialization examples', async () => {
 const sample = '{"id":7,"name":"Ada","active":true}';
 const checks = [
  ['json-typescript', 'JSON.parse(jsonText)', 'JSON.stringify(value'],
  ['json-go', 'json.Unmarshal', 'json.MarshalIndent'],
  ['json-python', 'json.loads(json_text)', 'json.dumps'],
  ['json-java', 'mapper.readValue', 'writeValueAsString'],
  ['json-csharp', 'JsonSerializer.Deserialize', 'JsonSerializer.Serialize'],
  ['json-kotlin', 'mapper.readValue', 'writeValueAsString'],
  ['json-php', 'json_decode', 'json_encode'],
  ['json-zod', 'RootSchema.parse', 'JSON.stringify'],
  ['json-rust', 'serde_json::from_str', 'serde_json::to_string_pretty'],
  ['json-swift', 'JSONDecoder().decode', 'JSONEncoder().encode'],
  ['json-dart', 'jsonDecode(jsonText)', 'JsonEncoder.withIndent'],
  ['json-ruby', 'JSON.parse', 'JSON.pretty_generate'],
  ['json-cpp', 'nlohmann::json::parse', '.dump(2)'],
  ['json-scala', 'mapper.readValue', 'writeValueAsString'],
  ['json-elixir', 'Jason.decode', 'Jason.encode']
 ];
 for (const [id, parse, serialize] of checks) {
  const output = await runAdditionalTool(id, sample);
  assert.ok(output.includes(parse), id + ' should include a parsing example');
  assert.ok(output.includes(serialize), id + ' should include a serialization example');
 }
});

test('original JSON converters infer nested models, mixed arrays, and null values safely', async () => {
 const sample=JSON.stringify({profile:{name:'Ada',active:true,preferences:{theme:'dark'}},mixed:[1,'two',false,null,{enabled:true}],scores:[1,2.5,3],optional:null});
 const checks=[
  ['json-typescript','interface Profile','Array<number | string | boolean | Mixed | null>'],
  ['json-go','type Profile struct','[]interface{}'],
  ['json-python','class Profile:','list[Any | None]'],
  ['json-java','record Profile(','List<Object>'],
  ['json-csharp','record Profile(','List<JsonElement>'],
  ['json-kotlin','data class Profile(','List<Any?>'],
  ['json-php','class Profile','array'],
  ['json-zod','ProfileSchema','z.union(']
 ];
 for(const [id,nested,mixed] of checks){const output=await runAdditionalTool(id,sample);assert.ok(output.includes(nested),id+' should generate a nested model');assert.ok(output.includes(mixed),id+' should represent mixed-type arrays');}
});

test('original JSON converters generate named nested models and object-array item models', async () => {
 const sample=JSON.stringify({
  user:{id:7,profile:{displayName:'Ada',verified:true}},
  orders:[{orderId:1,total:12.5,shipping:{city:'Pune'}},{orderId:2,total:18,shipping:{city:'Delhi',postalCode:'110001'}}]
 });
 const checks=[
  ['json-typescript','interface User','interface Profile','interface Order','interface Shipping','"profile": Profile'],
  ['json-go','type User struct','type Profile struct','type Order struct','type Shipping struct','Profile Profile'],
  ['json-python','class User:','class Profile:','class Order:','class Shipping:','profile: Profile'],
  ['json-java','record User(','record Profile(','record Order(','record Shipping(','Profile profile'],
  ['json-csharp','record User(','record Profile(','record Order(','record Shipping(','Profile Profile'],
  ['json-kotlin','data class User(','data class Profile(','data class Order(','data class Shipping(','val profile: Profile'],
  ['json-php','class User','class Profile','class Order','class Shipping','Profile $profile'],
  ['json-zod','UserSchema','ProfileSchema','OrderSchema','ShippingSchema','"profile": ProfileSchema']
 ];
 for(const [id,...needles] of checks){const output=await runAdditionalTool(id,sample);for(const needle of needles)assert.ok(output.includes(needle),id+' should include '+needle);}
});

test('remaining JSON converters generate named nested models and object-array item models', async () => {
 const sample=JSON.stringify({
  user:{id:7,profile:{displayName:'Ada',verified:true}},
  orders:[{orderId:1,total:12.5,shipping:{city:'Pune'}},{orderId:2,total:18,shipping:{city:'Delhi',postalCode:'110001'}}]
 });
 const checks=[
  ['json-rust','pub struct User','pub struct Profile','pub struct Order','pub struct Shipping','pub profile: Profile'],
  ['json-swift','struct User: Codable','struct Profile: Codable','struct Order: Codable','struct Shipping: Codable','let profile: Profile'],
  ['json-dart','class User','class Profile','class Order','class Shipping','Profile profile;'],
  ['json-ruby','User = Struct','Profile = Struct','Order = Struct','Shipping = Struct',':profile'],
  ['json-cpp','struct User','struct Profile','struct Order','struct Shipping','Profile profile{};'],
  ['json-scala','case class User','case class Profile','case class Order','case class Shipping','profile: Profile'],
  ['json-elixir','defmodule Root.User','defmodule Root.Profile','defmodule Root.Order','defmodule Root.Shipping',':profile']
 ];
 for(const [id,...needles] of checks){const output=await runAdditionalTool(id,sample);for(const needle of needles)assert.ok(output.includes(needle),id+' should include '+needle);}
});


test('JSON converters keep generated field names unique and avoid language keywords', async () => {
 const sample=JSON.stringify({
  'foo-bar':1,
  foo_bar:2,
  class:'keyword',
  profile:{'foo-bar':true,foo_bar:false,class:'nested'},
  records:[{age:21,name:'Ada'},{name:'Linus'}]
 });
 const checks=[
  ['json-go','Foo_bar','Foo_bar_2'],
  ['json-python','foo_bar','foo_bar_2'],
  ['json-java','foo_bar','foo_bar_2'],
  ['json-csharp','Foo_bar','Foo_bar_2'],
  ['json-kotlin','foo_bar','foo_bar_2'],
  ['json-php','foo_bar','foo_bar_2']
 ];
 for(const [id,first,second] of checks){
  const output=await runAdditionalTool(id,sample);
  assert.ok(output.includes(first),id+' should retain a safe field identifier');
  assert.ok(output.includes(second),id+' should disambiguate colliding identifiers');
  if(id==='json-go'||id==='json-csharp')assert.ok(output.includes('Class'), id+' uses PascalCase, so this keyword is not reserved');
  else assert.ok(output.includes('class_'),id+' should escape a reserved field name');
 }
 const python=await runAdditionalTool('json-python',sample);
 assert.ok(python.indexOf('name: str')<python.indexOf('age: int | None'), 'Python dataclass required fields must precede defaulted optional fields');
});

test('remaining JSON converters infer optional fields across object-array samples', async () => {
 const sample=JSON.stringify({records:[{age:21,name:'Ada'},{name:'Linus'}]});
 const cases=[
  ['json-rust','Option<i64>','serde(default)'],
  ['json-swift','age: Int?','name: String'],
  ['json-dart','int? age','this.age'],
  ['json-scala','age: Option[Long]','name: String']
 ];
 for(const [id,optional,marker] of cases){
  const output=await runAdditionalTool(id,sample);
  assert.ok(output.includes(optional),id+' should mark fields missing from sample records as optional');
  assert.ok(output.includes(marker),id+' should retain the required model field or default behavior');
 }
});


test('random number generator respects requested bounds across negative and full-width ranges', async () => {
  const values = (await runAdditionalTool('random-number', '-10,10,100')).split('\n').map(Number)
  assert.equal(values.length, 100)
  assert.ok(values.every(value => Number.isInteger(value) && value >= -10 && value <= 10))
  const fullWidth = (await runAdditionalTool('random-number', '0,4294967295,5')).split('\n').map(Number)
  assert.equal(fullWidth.length, 5)
  assert.ok(fullWidth.every(value => Number.isInteger(value) && value >= 0 && value <= 4294967295))
})
import { normalizeHtmlText } from '../src/additionalTools.js'

test('HTML text normalization collapses runs without trimming meaningful boundary spaces', () => {
  assert.equal(normalizeHtmlText('Hello   '), 'Hello ')
  assert.equal(normalizeHtmlText('   world'), ' world')
  assert.equal(normalizeHtmlText('  one\n   two  '), ' one two ')
})

test('IPv4 classifier distinguishes public, private, and special-use ranges', async () => {
  for (const [ip, classification] of [
    ['8.8.8.8', 'public'], ['10.0.0.1', 'private'], ['172.16.0.1', 'private'],
    ['192.168.1.1', 'private'], ['127.0.0.1', 'loopback'], ['169.254.1.1', 'link-local'],
    ['224.0.0.1', 'multicast'], ['100.64.0.1', 'special-use'], ['192.0.2.1', 'special-use'],
    ['198.51.100.10', 'special-use'], ['203.0.113.7', 'special-use'],
    ['240.0.0.1', 'special-use'], ['255.255.255.255', 'limited-broadcast']
  ]) {
    const result = JSON.parse(await runAdditionalTool('ip-classifier', ip))
    assert.equal(result.classification, classification, ip)
  }
  await assert.rejects(runAdditionalTool('ip-classifier', '192.168.001.1'), /leading zeros/)
  await assert.rejects(runAdditionalTool('ip-classifier', '256.1.1.1'), /octets/)
})


test('HTTP header analyzer rejects malformed lines and preserves repeated headers', async () => {
  const output = JSON.parse(await runAdditionalTool('header-analyzer',
    'HTTP/1.1 200 OK\nSet-Cookie: a=1\nSet-Cookie: b=2\nContent-Security-Policy: default-src \'self\''))
  assert.deepEqual(output.headers['set-cookie'], ['a=1', 'b=2'])
  assert.ok(!output.missingSecurityHeaders.includes('content-security-policy'))
  await assert.rejects(runAdditionalTool('header-analyzer', 'Broken Header'), /Invalid HTTP header/)
  await assert.rejects(runAdditionalTool('header-analyzer', 'X-Test: bad\u0000value'), /control characters/)
})

test('JWT tools reject invalid payload shapes and handle extreme expiry claims safely', async () => {
  await assert.rejects(runAdditionalTool('jwt-hmac', 'secret\n[]'), /payload must be a JSON object/)
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url')
  const token = 'eyJhbGciOiJub25lIn0.' + encode({ exp: 1e100 }) + '.'
  const result = JSON.parse(await runAdditionalTool('jwt-expiry', token))
  assert.equal(result.expiresAt, null)
  assert.equal(result.expiryDateOutOfRange, true)
  assert.equal(result.signatureVerified, false)
  await assert.rejects(runAdditionalTool('jwt-expiry', 'a.' + encode([]) + '.c'), /payload must be a JSON object/)
})


test('SQL IN builder handles quoted commas, escaped quotes, and numeric values', async () => {
  assert.equal(
    await runAdditionalTool('sql-in', "'open', 'closed', 4, 'O''Reilly', 'a,b', -2.5"),
    "IN ('open', 'closed', 4, 'O''Reilly', 'a,b', -2.5)"
  )
  assert.equal(await runAdditionalTool('sql-in', 'alpha, beta'), "IN ('alpha', 'beta')")
  await assert.rejects(runAdditionalTool('sql-in', "'unfinished"), /Unterminated quoted/)
  await assert.rejects(runAdditionalTool('sql-in', 'one,,two'), /Empty values/)
  await assert.rejects(runAdditionalTool('sql-in', "'value'x"), /Unexpected characters/)
})


test('IPv4 conversion and subnet calculator enforce strict dotted-decimal input and CIDR edges', async () => {
  const converted = JSON.parse(await runAdditionalTool('ipv4-converter', '255.255.255.255'))
  assert.equal(converted.integer, 4294967295)
  assert.equal(converted.hex, '0xffffffff')
  assert.equal(converted.binary, '11111111.11111111.11111111.11111111')
  for (const invalid of ['192..1.1', '192.168.1', '192.168.001.1', '256.1.1.1']) {
    await assert.rejects(runAdditionalTool('ipv4-converter', invalid))
    await assert.rejects(runAdditionalTool('ip-subnet', invalid + '/24'))
  }
  const zero = JSON.parse(await runAdditionalTool('ip-subnet', '192.168.1.1/0'))
  assert.equal(zero.network, '0.0.0.0')
  assert.equal(zero.broadcast, '255.255.255.255')
  assert.equal(zero.totalAddresses, 4294967296)
  const pointToPoint = JSON.parse(await runAdditionalTool('ip-subnet', '192.0.2.10/31'))
  assert.equal(pointToPoint.usableHosts, 2)
  assert.equal(pointToPoint.firstUsable, '192.0.2.10')
  assert.equal(pointToPoint.lastUsable, '192.0.2.11')
  const single = JSON.parse(await runAdditionalTool('ip-subnet', '192.0.2.10/32'))
  assert.equal(single.usableHosts, 1)
  assert.equal(single.firstUsable, '192.0.2.10')
  assert.equal(single.lastUsable, '192.0.2.10')
})


test('date calculator rejects normalized invalid dates and out-of-range arithmetic', async () => {
  await assert.rejects(runAdditionalTool('date-calculator', '2026-02-30', '1'), /real calendar date/)
  await assert.rejects(runAdditionalTool('date-calculator', '14-12-2026', '1'), /YYYY-MM-DD/)
  await assert.rejects(runAdditionalTool('date-calculator', '2026-12-14', '9007199254740992'), /whole number/)
  assert.match(await runAdditionalTool('date-calculator', '2024-02-28', '1'), /2024-02-29/)
  assert.match(await runAdditionalTool('date-calculator', '2024-03-01', '-1'), /2024-02-29/)
})


test('MAC formatter accepts supported notations and rejects arbitrary ignored characters', async () => {
  for (const value of ['a4:5e:60:12:34:56', 'a4-5e-60-12-34-56', 'a45e.6012.3456', 'a45e60123456']) {
    const result = JSON.parse(await runAdditionalTool('mac-formatter', value))
    assert.equal(result.colon, 'a4:5e:60:12:34:56')
  }
  await assert.rejects(runAdditionalTool('mac-formatter', 'zz:a4:5e:60:12:34:56'), /48-bit MAC/)
  await assert.rejects(runAdditionalTool('mac-formatter', 'a4:5e:60:12:34'), /48-bit MAC/)
  await assert.rejects(runAdditionalTool('mac-formatter', 'a4:5e:60:12:34:5g'), /48-bit MAC/)
})
