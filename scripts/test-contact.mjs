// Exercises the real /api/contact handler (functions/api/contact.ts) against a
// local mock webhook, so delivery, validation and failure paths are all proven.
// Run: node scripts/test-contact.mjs
import http from 'node:http';
import assert from 'node:assert/strict';
import { onRequestPost, onRequest } from '../functions/api/contact.ts';

const received = [];
let failNext = false;
const server = http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    if (failNext) { res.writeHead(500).end('no'); return; }
    received.push(JSON.parse(body));
    res.writeHead(200).end('ok');
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const hook = `http://127.0.0.1:${server.address().port}/hook`;

const post = (payload, env = { CONTACT_WEBHOOK_URL: hook }) =>
  onRequestPost({ env, request: new Request('https://censusbold.co.zw/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: typeof payload === 'string' ? payload : JSON.stringify(payload) }) });

const good = { name: 'Test Person', email: 'test@example.com', company: 'Example Ltd', phone: '+263 77 000 0000', projectType: 'Digital Marketing', budget: 'Not sure yet', contactMethod: 'Email', message: 'We would like help planning a product launch campaign.' };
const results = [];
const check = async (name, fn) => { try { await fn(); results.push(`ok    ${name}`); } catch (e) { results.push(`FAIL  ${name}: ${e.message}`); process.exitCode = 1; } };

await check('valid enquiry is delivered and returns ok:true', async () => {
  const r = await post(good); const j = await r.json();
  assert.equal(r.status, 200); assert.equal(j.ok, true);
  assert.equal(received.length, 1); assert.equal(received[0].email, good.email); assert.equal(received[0].phone, good.phone); assert.equal(received[0].contactMethod, 'Email');
});
await check('empty body returns 400 with the same field errors as the previous endpoint', async () => {
  const r = await post({}); const j = await r.json();
  assert.equal(r.status, 400); assert.equal(j.ok, false);
  assert.deepEqual(Object.keys(j.fields).sort(), ['email', 'message', 'name']);
});
await check('invalid email is rejected', async () => {
  const r = await post({ ...good, email: 'nope' }); const j = await r.json();
  assert.equal(r.status, 400); assert.ok(j.fields.email);
});
await check('malformed JSON returns 400', async () => {
  const r = await post('{not json'); assert.equal(r.status, 400);
});
await check('honeypot submissions are accepted silently and NOT delivered', async () => {
  const before = received.length;
  const r = await post({ ...good, website: 'http://spam.example' }); const j = await r.json();
  assert.equal(j.ok, true); assert.equal(received.length, before);
});
await check('no delivery configured returns 503, never a false success', async () => {
  const r = await post(good, {}); const j = await r.json();
  assert.equal(r.status, 503); assert.equal(j.ok, false);
});
await check('delivery failure returns 502, never a false success', async () => {
  failNext = true;
  const r = await post(good); const j = await r.json();
  failNext = false;
  assert.equal(r.status, 502); assert.equal(j.ok, false);
});
await check('GET is rejected with 405', async () => {
  const r = await onRequest({ env: {}, request: new Request('https://censusbold.co.zw/api/contact') });
  assert.equal(r.status, 405);
});

console.log(results.join('\n'));
server.close();
