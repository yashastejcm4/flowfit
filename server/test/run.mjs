/* Runs the real server in Cloudflare's local runtime, with a stand-in for email and for Claude. */
import { spawn, execFileSync } from 'node:child_process'; import http from 'node:http'; import { writeFileSync, rmSync, readFileSync } from 'node:fs'; import { randomBytes, createHash } from 'node:crypto';
const dir = new URL('..', import.meta.url).pathname, keep = process.argv.includes('--keep');
const mails = [], asked = []; let aiMode = 'ok', mailFail = false;
const fake = http.createServer((q, r) => { let b = ''; q.on('data', c => b += c); q.on('end', () => { const j = b ? JSON.parse(b) : {};
  if (q.url === '/last') { r.end(JSON.stringify(mails.at(-1) || {})); return }
  if (q.url === '/mail') { mails.push(j); r.end(JSON.stringify({ ok: !mailFail })); return }
  asked.push({ j, key: q.headers['x-api-key'] });
  if (aiMode === 'busy') { r.statusCode = 529; r.end('{}'); return } if (aiMode === 'bad') { r.statusCode = 400; r.end('{"error":{"message":"secret detail"}}'); return }
  const usage = { input_tokens: aiMode === 'dear' ? 9e6 : 1000, output_tokens: 200 };
  if (j.stream) { r.setHeader('Content-Type', 'text/event-stream'); r.write(`event: message_start\ndata: {"type":"message_start","message":{"usage":{"input_tokens":1000,"output_tokens":1}}}\n\n`); for (const w of ['Train ', 'legs.']) r.write(`data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"${w}"}}\n\n`); r.end(`data: {"type":"message_delta","usage":{"output_tokens":200}}\n\n`); return }
  r.end(JSON.stringify({ content: j.tools ? [{ type: 'tool_use', name: j.tools[0].name, input: { ok: true } }] : [{ type: 'text', text: '{"name":"Rice","grams":200,"kcal":260,"protein":5,"carbs":57,"fat":1}' }], stop_reason: 'end_turn', usage })) }) });
await new Promise(r => fake.listen(8797, r));
rmSync(dir + '.wrangler', { recursive: true, force: true });
const vars = on => writeFileSync(dir + '.dev.vars', `PEPPER=${'p'.repeat(40)}\nOWNER_CODE=ABCD-EFGH-JKLM\nANTHROPIC_KEY=sk-ant-test\nAI_URL=http://127.0.0.1:8797\n` + (on ? 'MAIL_URL=http://127.0.0.1:8797/mail\nMAIL_SECRET=shh\n' : ''));
const env = { ...process.env, NO_PROXY: '*', HTTPS_PROXY: '', HTTP_PROXY: '', https_proxy: '', http_proxy: '', WRANGLER_SEND_METRICS: 'false', CI: '1' };
vars(true); execFileSync('npx', ['wrangler', 'd1', 'execute', 'flowfit', '--local', '--file', 'schema.sql', '--yes'], { cwd: dir, env, stdio: 'pipe' });
let srv; const U = 'http://127.0.0.1:8798';
async function start() { srv = spawn('node', ['node_modules/wrangler/bin/wrangler.js', 'dev', '--local', '--port', '8798', '--ip', '127.0.0.1', '--show-interactive-dev-session=false'], { cwd: dir, env, stdio: 'pipe' }); let log = ''; srv.stdout.on('data', d => log += d); srv.stderr.on('data', d => log += d); for (let i = 0; i < 80; i++) { try { const r = await fetch(U); if (r.ok) return } catch (e) { } await new Promise(r => setTimeout(r, 400)) } console.log(log); process.exit(1) }
const stop = () => new Promise(r => { srv.once('exit', r); srv.kill('SIGINT') });
await start(); if (process.argv.includes('--serve')) { console.log('serving'); await new Promise(() => { }) }
let ok = 0, bad = 0; const T = (n, c, x) => { c ? ok++ : (bad++, console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x).slice(0, 300))) };
let ipn = 1; const call = async (m, p, b, tok, h = {}) => { const r = await fetch(U + p, { method: m, headers: { ...(tok ? { authorization: 'Bearer ' + tok } : {}), ...(b && !(b instanceof Uint8Array) ? { 'content-type': 'application/json' } : {}), 'cf-connecting-ip': '10.0.0.' + ipn, ...h }, body: b ? (b instanceof Uint8Array ? b : JSON.stringify(b)) : undefined }); const t = r.headers.get('content-type') || ''; return { s: r.status, h: r.headers, ...(t.includes('json') ? await r.json() : { raw: new Uint8Array(await r.arrayBuffer()) }) } };
const pw = t => createHash('sha256').update(t).digest('hex'), D = 'device-aaaa', D2 = 'device-bbbb';
let r = await call('GET', '/'); T('ready', r.ready && r.mail && r.ai, r);
/* sign up */
r = await call('POST', '/signup', { name: 'Yash', email: ' Yash@Gmail.com ', pw: pw('hunter22'), dev: D }); T('signup needs code', r.need === 'code' && !r.token, r); T('mail sent', mails.length === 1 && mails[0].to === 'yash@gmail.com' && /^\d{6}$/.test(mails[0].code));
r = await call('POST', '/login', { email: 'yash@gmail.com', pw: pw('hunter22'), dev: D }); T('login before code asks for code', r.need === 'code', r);
let code = mails.at(-1).code, wrong = code === '111111' ? '222222' : '111111';
T('old code replaced', (await call('POST', '/verify', { email: 'yash@gmail.com', code: mails[0].code === code ? wrong : mails[0].code, dev: D })).s === 400);
T('wrong phone', (await call('POST', '/verify', { email: 'yash@gmail.com', code, dev: D2 })).s === 400);
r = await call('POST', '/verify', { email: 'yash@gmail.com', code, dev: D }); T('verify', r.s === 200 && r.token.length === 64 && r.me.plan === 'free' && r.me.ai === false, r); const A = r.token;
T('code works once', (await call('POST', '/verify', { email: 'yash@gmail.com', code, dev: D })).s === 400);
T('second signup refused', (await call('POST', '/signup', { name: 'X', email: 'yash@gmail.com', pw: pw('other'), dev: D })).code === 'exists');
for (const [n, b] of [['no name', { name: ' ', email: 'a@b.co', pw: pw('x'), dev: D }], ['bad mail', { name: 'a', email: 'a@b', pw: pw('x'), dev: D }], ['plain password', { name: 'a', email: 'a@b.co', pw: 'hunter22', dev: D }]]) T(n, (await call('POST', '/signup', b)).s === 400);
/* guessing codes */
ipn = 2; await call('POST', '/signup', { name: 'Eve', email: 'eve@x.com', pw: pw('evil1234'), dev: D }); code = mails.at(-1).code; wrong = code === '111111' ? '222222' : '111111'; for (let i = 0; i < 5; i++)await call('POST', '/verify', { email: 'eve@x.com', code: wrong, dev: D }); T('5 wrong tries kill the code', (await call('POST', '/verify', { email: 'eve@x.com', code, dev: D })).s === 400);
/* sign in */
ipn = 3; T('wrong password', (await call('POST', '/login', { email: 'yash@gmail.com', pw: pw('nope'), dev: D })).error === 'Wrong email or password.'); T('unknown email says the same', (await call('POST', '/login', { email: 'no@gmail.com', pw: pw('nope'), dev: D })).error === 'Wrong email or password.');
r = await call('POST', '/login', { email: 'yash@gmail.com', pw: pw('hunter22'), dev: D2 }); T('login', r.token && r.token !== A, r); const A2 = r.token;
for (let i = 0; i < 11; i++)r = await call('POST', '/login', { email: 'victim@x.com', pw: pw('g' + i), dev: D }); T('guessing passwords is stopped', r.s === 429 && /min/.test(r.error), r);
T('no token', (await call('GET', '/me')).s === 401); T('fake token', (await call('GET', '/me', null, 'a'.repeat(64))).s === 401);
/* rows */
r = await call('POST', '/rows', { tabs: [{ name: 'Workouts', header: ['ID', 'Date'], rows: [['w1', '2026-12-22', 'x'], ['w2', '2026-12-21']] }, { name: 'Sets', rows: [['s1', "Bobby'); DROP TABLE users;--", 40]] }, { name: 'users', rows: [['h', 1]] }] }, A); T('rows', r.n === 3, r); r = await call('POST', '/rows', { tabs: [{ name: 'Workouts', rows: [['w1', '2026-12-22', 'changed']] }] }, A); T('row updated', r.n === 1);
await call('POST', '/rows', { tabs: [{ name: 'Reels', rows: [['r1', '', '', 'Bench', 'bench', 'vid1', 'Jeff', '', 1, '', 30, '', '', '', '', '', 'right', 1, ''], ['r2', '', '', 'Bench', 'bench', 'vid1', 'Jeff', '', 1, 20, 30, 80, '', '', '', '', '', 1, '']] }] }, A); r = await call('GET', '/reels', null, A); T('video votes', r.k.bench.vid1.u === 1 && r.k.bench.vid1.n === 1 && r.k.bench.vid1.w === 80 && r.k.bench.vid1.ch === 'Jeff', r);
/* backup */
T('no backup yet', (await call('GET', '/backup', null, A)).s === 404); const big = new Uint8Array(randomBytes(3400000)); r = await call('PUT', '/backup', big, A, { 'x-rev': '0' }); T('backup saved', r.rev === 1, r);
r = await call('GET', '/backup', null, A2); T('backup same bytes on another phone', r.raw && r.raw.length === big.length && Buffer.compare(Buffer.from(r.raw), Buffer.from(big)) === 0 && r.h.get('x-rev') === '1');
r = await call('PUT', '/backup', new Uint8Array([1, 2]), A2, { 'x-rev': '0' }); T('older phone can’t overwrite', r.s === 409 && r.code === 'newer' && r.rev === 1, r); r = await call('PUT', '/backup', new Uint8Array([1, 2]), A2, { 'x-rev': '0', 'x-force': '1' }); T('unless asked to', r.rev === 2); r = await call('GET', '/backup', null, A); T('small backup leaves no old parts', r.raw.length === 2);
/* AI on Free */
const q = { messages: [{ role: 'user', content: 'hi' }], max_tokens: 99999, model: 'smart' }, aiC = (k, b, t) => call('POST', '/ai', b, t, { 'x-ai': k });
r = await aiC('chat', q, A); T('Free has no AI', r.s === 402 && !asked.length, r);
/* owner */
T('not the owner', (await call('GET', '/admin/people', null, A)).s === 403); T('wrong owner code', (await call('POST', '/owner', { code: 'nope' }, A)).s === 403); r = await call('POST', '/owner', { code: 'abcd-efgh-jklm' }, A); T('owner', r.me.admin && r.me.ai, r);
ipn = 4; r = await call('POST', '/signup', { name: 'Sunny', email: 'sunny@x.com', pw: pw('sunny123'), dev: D }); r = await call('POST', '/verify', { email: 'sunny@x.com', code: mails.at(-1).code, dev: D }); const S = r.token; r = await call('POST', '/profile', { wish: 'plus', plan: 'plus', admin: 1 }, S); T('a person can only wish for Plus', r.me.wish === 'plus' && r.me.plan === 'free' && !r.me.admin, r);
r = await call('GET', '/admin/people', null, A); const sid = r.people.find(x => x.email === 'sunny@x.com').id; T('people', r.people.length >= 2 && r.people.find(x => x.email === 'yash@gmail.com').workouts === 2 && !JSON.stringify(r).includes('pass') && !JSON.stringify(r).includes('salt'), r);
T('others can’t change plans', (await call('POST', '/admin/set', { id: sid, plan: 'plus' }, S)).s === 403); T('Plus on', (await call('POST', '/admin/set', { id: sid, plan: 'plus' }, A)).ok); T('odd plan', (await call('POST', '/admin/set', { id: sid, plan: 'gold' }, A)).s === 400);
r = await call('GET', '/me', null, S); T('AI is on for Sunny', r.me.ai && r.me.limits.food[0] === 15, r);
/* AI on Plus */
r = await aiC('chat', q, S); T('AI answers', r.content && !r.usage, r); T('Haiku, key and size are set by the server', asked.at(-1).j.model === 'claude-haiku-5-5' && asked.at(-1).key === 'sk-ant-test' && asked.at(-1).j.max_tokens === 2500, asked.at(-1)); r = await aiC('trainer', q, A); T('owner may use Sonnet', asked.at(-1).j.model === 'claude-sonnet-5-5'); r = await aiC('food', q, A); T('food is always Haiku', asked.at(-1).j.model === 'claude-haiku-5-5');
r = await aiC('chat', { ...q, stream: true }, S); T('streaming', new TextDecoder().decode(r.raw).includes('legs.')); await new Promise(z => setTimeout(z, 300)); r = await call('GET', '/me', null, S); T('counted', r.me.used.ask[0] === 2, r.me);
T('odd kind', (await aiC('constructor', q, S)).s === 400); T('picture only for food', (await aiC('chat', { messages: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', data: 'x' } }] }] }, S)).s === 400); T('too long', (await aiC('chat', { messages: [{ role: 'user', content: 'x'.repeat(95000) }] }, S)).s === 413); T('no system role', (await aiC('chat', { messages: [{ role: 'system', content: 'x' }] }, S)).s === 400);
aiMode = 'busy'; r = await aiC('chat', q, S); T('busy', r.s === 503 && /busy/.test(r.error), r); aiMode = 'bad'; r = await aiC('chat', q, S); T('Claude’s message stays on the server', r.s === 502 && !JSON.stringify(r).includes('secret'), r); aiMode = 'ok'; r = await call('GET', '/me', null, S); T('failed ones don’t count', r.me.used.ask[0] === 2, r.me.used);
for (let i = 0; i < 9; i++)r = await aiC('chat', q, S); T('daily limit', r.s === 429 && r.code === 'day' && /10 questions/.test(r.error), r); r = await aiC('report', q, S); await aiC('report', q, S); r = await aiC('report', q, S); T('report limit', r.code === 'day', r); T('coach still works', (await aiC('trainer', q, S)).content);
{ const L = await Promise.all(Array.from({ length: 22 }, () => aiC('food', q, S))); T('limit holds when asked all at once', L.filter(x => x.content).length === 15, L.map(x => x.s)) }
aiMode = 'dear'; await aiC('trainer', q, S); aiMode = 'ok'; r = await aiC('trainer', q, S); T('money limit for one person', r.code === 'cap', r);
/* owner tools */
r = await call('POST', '/admin/set', { id: sid, reset: 1 }, A); T('owner makes a reset code', /^\d{6}$/.test(r.code)); { const c = r.code; T('forgot keeps the owner’s code', (await call('POST', '/forgot', { email: 'sunny@x.com', dev: D2 })).by === 'owner'); r = { code: c } } r = await call('POST', '/reset', { email: 'sunny@x.com', code: r.code, pw: pw('newpass99'), dev: D2 }); T('reset with it', r.token, r); const S2 = r.token; T('reset signs out other phones', (await call('GET', '/me', null, S)).s === 401);
r = await call('GET', '/admin/rows?tab=Workouts', null, A); T('data for studying', r.rows.length === 2 && r.rows[0][0] === 'Yash' && r.rows[0][3] === 'changed', r); T('data is private', (await call('GET', '/admin/rows?tab=Workouts', null, S2)).s === 403);
await call('POST', '/admin/set', { id: sid, blocked: true }, A); T('blocked', (await call('GET', '/me', null, S2)).s === 401); r = await call('POST', '/login', { email: 'sunny@x.com', pw: pw('newpass99'), dev: D }); T('blocked can’t sign in', r.code === 'blocked', r); await call('POST', '/admin/set', { id: sid, blocked: false }, A); r = await call('POST', '/login', { email: 'sunny@x.com', pw: pw('newpass99'), dev: D }); T('unblocked', r.token); const S3 = r.token;
/* passwords */
ipn = 5; r = await call('POST', '/forgot', { email: 'sunny@x.com', dev: D }); const n0 = mails.length; T('forgot', r.ok && mails.at(-1).kind === 'reset'); r = await call('POST', '/forgot', { email: 'nobody@x.com', dev: D }); T('forgot says the same for a stranger', r.ok && r.by === 'mail' && mails.length === n0);
T('verify code can’t reset', (await call('POST', '/verify', { email: 'sunny@x.com', code: mails.at(-1).code, dev: D })).s === 400); T('change needs the old one', (await call('POST', '/password', { old: pw('zzz'), pw: pw('another1') }, S3)).s === 403); T('change', (await call('POST', '/password', { old: pw('newpass99'), pw: pw('another1') }, S3)).ok); T('still signed in', (await call('GET', '/me', null, S3)).ok);
mailFail = true; r = await call('POST', '/forgot', { email: 'sunny@x.com', dev: D }); T('mail trouble is told', r.s === 502, r); mailFail = false;
T('delete needs the password', (await call('POST', '/delete', { pw: pw('zzz') }, S3)).s === 403); T('delete', (await call('POST', '/delete', { pw: pw('another1') }, S3)).ok); T('gone', (await call('POST', '/login', { email: 'sunny@x.com', pw: pw('another1'), dev: D })).s === 401);
T('sign out', (await call('POST', '/logout', {}, A2)).ok && (await call('GET', '/me', null, A2)).s === 401); T('not json', (await fetch(U + '/login', { method: 'POST', body: 'x' })).status === 400); T('nothing here', (await call('GET', '/zzz', null, A)).s === 404); T('preflight', (await fetch(U + '/ai', { method: 'OPTIONS' })).status === 204);
/* without email set up */
await stop(); vars(false); await start(); ipn = 6; r = await call('POST', '/signup', { name: 'Ravi', email: 'ravi@x.com', pw: pw('ravi1234'), dev: D }); T('no email set up: account at once', r.token && r.me.plan === 'free', r); r = await call('POST', '/forgot', { email: 'ravi@x.com', dev: D }); T('forgot: ask the owner', r.by === 'owner'); r = await call('POST', '/signup', { name: 'Thief', email: 'ravi@x.com', pw: pw('thief123'), dev: D }); T('can’t take over an account', r.code === 'exists');
console.log(`${ok} passed, ${bad} failed`); if (!keep) { await stop(); process.exit(bad ? 1 : 0) }
