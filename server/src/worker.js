/* Flowfit server: accounts, online backup, workout rows and AI. The Claude key lives here and nowhere else. */
import { PLANS, GROUP, GROUP_NAME, CAP_USER, CAP_ALL, MODEL, PRICE, SAVE } from './plans.js';
import { TABLES } from './tables.js';
import OWNER from './owner.html';

const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const rand = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha = async t => hex(await crypto.subtle.digest('SHA-256', enc.encode(t)));
async function hmac(key, t) {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(t)));
}
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0 };
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization,content-type,x-rev,x-parts,x-force,x-ai', 'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS', 'Access-Control-Expose-Headers': 'x-rev,x-at', 'Access-Control-Max-Age': '86400' };
const json = (o, status = 200, h = {}) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...CORS, ...h } });
class Err extends Error { constructor(status, code, msg) { super(msg); this.status = status; this.code = code } }
const no = (status, code, msg) => { throw new Err(status, code, msg) };
const now = () => Date.now();
/* days and months are counted in Indian time */
const dayOf = (t = now()) => new Date(t + 19800000).toISOString().slice(0, 10);
const mailOk = v => typeof v === 'string' && v.length <= 80 && /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>".]{2,}$/.test(v);
const clean = v => String(v || '').trim().toLowerCase();

/* stops reading as soon as it is too long, so nobody can fill the memory */
async function readBytes(req, max) {
  const L = []; let n = 0; if (req.body) for await (const c of req.body) { n += c.length; if (n > max) no(413, 'big', 'That is too much data.'); L.push(c) }
  const out = new Uint8Array(n); let i = 0; for (const c of L) { out.set(c, i); i += c.length } return out;
}
const readMax = async (req, max) => new TextDecoder().decode(await readBytes(req, max));
async function body(req, max = 20000) {
  const n = +req.headers.get('content-length') || 0; if (n > max) no(413, 'big', 'That is too much data.');
  const t = await readMax(req, max);
  try { const j = JSON.parse(t); if (j && typeof j === 'object') return j } catch (e) { }
  no(400, 'bad', 'That request was not readable.');
}
/* counts tries in a time window. Over the limit = stop */
async function limit(env, k, max, secs, add = 1) {
  const t = now(); let r = await env.DB.prepare('SELECT n,expires FROM hits WHERE k=?').bind(k).first();
  /* already over: refuse without writing, so a flood can't use up the database */
  if (!r || r.expires < t || r.n < max) r = await env.DB.prepare('INSERT INTO hits(k,n,expires) VALUES(?1,?4,?2) ON CONFLICT(k) DO UPDATE SET n=CASE WHEN expires<?3 THEN ?4 ELSE n+?4 END, expires=CASE WHEN expires<?3 THEN ?2 ELSE expires END RETURNING n,expires').bind(k, t + secs * 1000, t, add).first(); else r.n++;
  if (r.n > max) { const m = Math.max(1, Math.ceil((r.expires - t) / 60000)); no(429, 'slow', `Too many tries. Try again in ${m > 90 ? Math.round(m / 60) + ' hours' : m + ' min'}.`) }
}
/* one home or phone has millions of IPv6 addresses, so the first half counts as one */
const ipOf = req => { const ip = req.headers.get('cf-connecting-ip') || 'local'; if (!ip.includes(':')) return ip; const [a, b] = ip.split('::'), L = a ? a.split(':') : [], R = b ? b.split(':') : []; if (b !== undefined) while (L.length + R.length < 8) L.push('0'); return [...L, ...R].slice(0, 4).join(':') };
/* Cloudflare's own fast counter: a flood from one address stops here and never reaches the database */
const seenBy = new Map();
/* the same thing in memory, for a server that was set up in the browser without that counter */
function memGate(k, max) { const t = now(); if (seenBy.size > 5000) seenBy.clear(); const x = seenBy.get(k); if (!x || x.t < t) { seenBy.set(k, { n: 1, t: t + 60000 }); return true } return ++x.n <= max }
const gate = async (g, k, max) => { let ok = true; if (g) { try { ok = (await g.limit({ key: k })).success } catch (e) { } } else ok = memGate(max + k, max); if (!ok) no(429, 'slow', 'Too many tries. Wait a minute and try again.') };
/* what the owner can change in the app */
async function settings(env) { const r = await env.DB.prepare('SELECT k,v FROM settings').all(), o = Object.fromEntries(r.results.map(x => [x.k, x.v])); return { signups: o.signups !== 'off', cap: +o.cap || CAP_ALL } }
/* only Plus is saved online. Free stays on the phone */
const saves = u => !!u.admin || u.plan !== 'free' && !!PLANS[u.plan];
const passHash = (env, salt, pw) => hmac(env.PEPPER, 'pw:' + salt + ':' + pw);
/* the phone never sends the password itself, only a slow hash of it (64 hex characters) */
const pwOk = v => typeof v === 'string' && /^[0-9a-f]{64}$/.test(v);

async function newSession(env, uid) {
  const token = rand(32), t = now();
  await env.DB.batch([env.DB.prepare('INSERT INTO sessions(hash,uid,created,seen) VALUES(?,?,?,?)').bind(await sha(token), uid, t, t),
    env.DB.prepare('DELETE FROM sessions WHERE uid=?1 AND hash NOT IN (SELECT hash FROM sessions WHERE uid=?1 ORDER BY seen DESC LIMIT 8)').bind(uid)]);
  return token;
}
async function who(req, env) {
  const m = /^Bearer ([0-9a-f]{64})$/.exec(req.headers.get('authorization') || ''); if (!m) no(401, 'signin', 'Please sign in.');
  const h = await sha(m[1]), u = await env.DB.prepare('SELECT u.*,s.seen AS sseen FROM sessions s JOIN users u ON u.id=s.uid WHERE s.hash=? AND u.active=1').bind(h).first();
  if (!u) no(401, 'signin', 'Please sign in again.');
  if (now() - u.sseen > 200 * 864e5) { await env.DB.prepare('DELETE FROM sessions WHERE hash=?').bind(h).run(); no(401, 'signin', 'Please sign in again.') }
  if (now() - u.sseen > 36e5) await env.DB.batch([env.DB.prepare('UPDATE sessions SET seen=? WHERE hash=?').bind(now(), h), env.DB.prepare('UPDATE users SET seen=? WHERE id=?').bind(now(), u.id)]);
  if (u.blocked) no(403, 'blocked', 'This account is paused. Ask the person who gave you Flowfit.');
  u.hash = h; return u;
}
const isAdmin = u => { if (!u.admin) no(403, 'admin', 'Only the owner can do this.') };
async function useOf(env, uid) {
  const d = dayOf(), m = d.slice(0, 7), r = await env.DB.prepare("SELECT grp,SUM(CASE WHEN day=?2 THEN n ELSE 0 END) d,SUM(n) m FROM usage WHERE uid=?1 AND day BETWEEN ?3 AND ?4 GROUP BY grp").bind(uid, d, m + '-01', m + '-31').all(), o = {};
  for (const x of r.results) o[x.grp] = [x.d, x.m]; return o;
}
async function me(env, u) {
  const plan = PLANS[u.plan] ? u.plan : 'free', b = await env.DB.prepare('SELECT rev,at FROM backups WHERE uid=? AND part=0').bind(u.id).first();
  return { email: u.email, name: u.name, plan, wish: u.wish, admin: !!u.admin, save: saves(u), ai: plan !== 'free' && !!env.ANTHROPIC_KEY, limits: PLANS[plan], used: await useOf(env, u.id), backup: b ? { rev: b.rev, at: b.at } : null };
}

/* ---------- codes by email ---------- */
const mailOn = env => !!(env.MAIL_URL && env.MAIL_SECRET);
async function makeCode(env, email, kind, dev) {
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000, code = String(n).padStart(6, '0');
  await env.DB.prepare('INSERT INTO codes(email,kind,hash,dev,tries,expires) VALUES(?1,?2,?3,?4,0,?5) ON CONFLICT(email,kind) DO UPDATE SET hash=?3,dev=?4,tries=0,expires=?5')
    .bind(email, kind, await hmac(env.PEPPER, `code:${kind}:${email}:${code}`), dev, now() + (dev === '*' ? 24 * 36e5 : 6e5)).run();
  return code;
}
async function sendCode(env, email, kind, dev, name) {
  await limit(env, 'mail:' + email, 5, 3600); if (kind === 'verify') await limit(env, 'mailnew:' + dayOf(), 60, 86400);   /* the rest is kept for password resets */
  await limit(env, 'mailday:' + dayOf(), 90, 86400);
  const code = await makeCode(env, email, kind, dev); let ok = false;
  try { const r = await fetch(env.MAIL_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ secret: env.MAIL_SECRET, to: email, code, kind, name: name || '' }), redirect: 'follow' }); ok = r.ok && (await r.json()).ok === true } catch (e) { }
  if (!ok) no(502, 'mail', 'The email could not be sent. Try again in a minute.');
}
/* right code, right phone, not too old, not guessed: works once */
async function checkCode(env, email, kind, code, dev) {
  const bad = () => no(400, 'code', 'That code is wrong or too old. Check it, or ask for a new one.');
  if (!/^\d{6}$/.test(code || '')) bad();
  const c = await env.DB.prepare('UPDATE codes SET tries=tries+1 WHERE email=? AND kind=? RETURNING *').bind(email, kind).first();
  if (!c || c.expires < now() || c.tries > 5 || (c.dev !== '*' && c.dev !== dev)) bad();
  if (!same(c.hash, await hmac(env.PEPPER, `code:${kind}:${email}:${code}`))) bad();
  await env.DB.prepare('DELETE FROM codes WHERE email=? AND kind=?').bind(email, kind).run();
}
const devId = v => { v = String(v || ''); if (!/^[\w-]{8,40}$/.test(v)) no(400, 'bad', 'That request was not readable.'); return v };

/* ---------- accounts ---------- */
async function signup(req, env) {
  await limit(env, 'up:' + ipOf(req), 12, 3600);
  const b = await body(req), email = clean(b.email), name = String(b.name || '').trim().slice(0, 30), dev = devId(b.dev);
  if (!name) no(400, 'name', 'Enter your name.'); if (!mailOk(email)) no(400, 'email', 'Check your email address.'); if (!pwOk(b.pw)) no(400, 'pw', 'Choose a password with at least 8 characters.');
  const old = await env.DB.prepare('SELECT id,active FROM users WHERE email=?').bind(email).first();
  if (old && old.active) no(409, 'exists', 'This email already has an account. Sign in instead.');
  if (!old) { if (!(await settings(env)).signups) no(403, 'closed', 'Flowfit isn’t taking new people right now.'); await limit(env, 'upday:' + dayOf(), 200, 86400) }
  const salt = rand(16), pass = await passHash(env, salt, b.pw), wish = 'free', t = now(), on = mailOn(env) ? 0 : 1, id = old ? old.id : rand(9);
  await env.DB.prepare('INSERT INTO users(id,email,name,salt,pass,verified,active,wish,created,seen) VALUES(?1,?2,?3,?4,?5,0,?6,?7,?8,?8) ON CONFLICT(email) DO UPDATE SET name=?3,salt=?4,pass=?5,active=?6,seen=?8 WHERE active=0').bind(id, email, name, salt, pass, on, wish, t).run();
  if (!on) { await sendCode(env, email, 'verify', dev, name); return json({ ok: true, need: 'code' }) }
  const u = await env.DB.prepare('SELECT * FROM users WHERE email=?').bind(email).first();
  if (u.pass !== pass) no(409, 'exists', 'This email already has an account. Sign in instead.');
  return json({ ok: true, token: await newSession(env, u.id), me: await me(env, u) });
}
async function verify(req, env) {
  await limit(env, 'vf:' + ipOf(req), 40, 3600);
  const b = await body(req), email = clean(b.email);
  await checkCode(env, email, 'verify', b.code, devId(b.dev));
  const u = await env.DB.prepare('UPDATE users SET verified=1,active=1,seen=? WHERE email=? RETURNING *').bind(now(), email).first();
  return json({ ok: true, token: await newSession(env, u.id), me: await me(env, u) });
}
async function login(req, env) {
  const b = await body(req), email = clean(b.email), dev = devId(b.dev);
  await limit(env, 'in:' + ipOf(req), 40, 900); await limit(env, 'inmail:' + email.slice(0, 80), 10, 900);
  const u = mailOk(email) && pwOk(b.pw) ? await env.DB.prepare('SELECT * FROM users WHERE email=?').bind(email).first() : null;
  const h = await passHash(env, u ? u.salt : 'none', String(b.pw || '').slice(0, 64));
  if (!u || !same(h, u.pass)) no(401, 'login', 'Wrong email or password.');
  if (u.blocked) no(403, 'blocked', 'This account is paused. Ask the person who gave you Flowfit.');
  if (!u.active) { await sendCode(env, email, 'verify', dev, u.name); return json({ ok: true, need: 'code' }) }
  await env.DB.prepare('DELETE FROM hits WHERE k=?').bind('inmail:' + email).run();
  return json({ ok: true, token: await newSession(env, u.id), me: await me(env, u) });
}
async function forgot(req, env) {
  await limit(env, 'fg:' + ipOf(req), 12, 3600);
  const b = await body(req), email = clean(b.email), dev = devId(b.dev); if (!mailOk(email)) no(400, 'email', 'Check your email address.');
  if (!mailOn(env)) return json({ ok: true, by: 'owner' });
  /* the owner already made a code for this person: keep it instead of sending another */
  if (await env.DB.prepare("SELECT 1 FROM codes WHERE email=? AND kind='reset' AND dev='*' AND expires>?").bind(email, now()).first()) return json({ ok: true, by: 'owner' });
  const u = await env.DB.prepare('SELECT name,active FROM users WHERE email=?').bind(email).first();
  if (u && u.active) await sendCode(env, email, 'reset', dev, u.name);
  return json({ ok: true, by: 'mail' });   /* the same answer when there is no such account */
}
async function reset(req, env) {
  await limit(env, 'rs:' + ipOf(req), 40, 3600);
  const b = await body(req), email = clean(b.email); if (!pwOk(b.pw)) no(400, 'pw', 'Choose a password with at least 8 characters.');
  await checkCode(env, email, 'reset', b.code, devId(b.dev));
  const salt = rand(16), u = await env.DB.prepare('UPDATE users SET salt=?,pass=?,seen=? WHERE email=? RETURNING *').bind(salt, await passHash(env, salt, b.pw), now(), email).first();
  if (!u) no(400, 'code', 'That code is wrong or too old. Check it, or ask for a new one.');
  await env.DB.batch([env.DB.prepare('DELETE FROM sessions WHERE uid=?').bind(u.id), env.DB.prepare('DELETE FROM hits WHERE k=?').bind('inmail:' + email)]);
  if (u.blocked) no(403, 'blocked', 'This account is paused. Ask the person who gave you Flowfit.');
  return json({ ok: true, token: await newSession(env, u.id), me: await me(env, u) });
}
const checkPw = async (env, u, pw) => { await limit(env, 'pw:' + u.id, 10, 900); if (!pwOk(pw) || !same(await passHash(env, u.salt, pw), u.pass)) no(403, 'login', 'That password is wrong.') };
async function password(req, env, u) {
  const b = await body(req); if (!pwOk(b.pw)) no(400, 'pw', 'Choose a password with at least 8 characters.'); await checkPw(env, u, b.old);
  const salt = rand(16); await env.DB.batch([env.DB.prepare('UPDATE users SET salt=?,pass=? WHERE id=?').bind(salt, await passHash(env, salt, b.pw), u.id), env.DB.prepare('DELETE FROM sessions WHERE uid=? AND hash<>?').bind(u.id, u.hash)]);
  return json({ ok: true });
}
const wipe = (env, id) => ['sessions', 'usage', 'backups', 'rows'].map(t => env.DB.prepare(`DELETE FROM ${t} WHERE uid=?`).bind(id));
async function remove(req, env, u) {
  const b = await body(req); await checkPw(env, u, b.pw);
  await env.DB.batch([...wipe(env, u.id), env.DB.prepare('DELETE FROM codes WHERE email=?').bind(u.email), env.DB.prepare('DELETE FROM users WHERE id=?').bind(u.id)]);
  return json({ ok: true });
}
async function profile(req, env, u) {
  const b = await body(req), name = b.name == null ? u.name : String(b.name).trim().slice(0, 30) || u.name, wish = b.wish === 'plus' || b.wish === 'free' ? b.wish : u.wish;
  await env.DB.prepare('UPDATE users SET name=?,wish=? WHERE id=?').bind(name, wish, u.id).run(); u.name = name; u.wish = wish; return json({ ok: true, me: await me(env, u) });
}

/* ---------- backup: the newest copy of all the app data ---------- */
const PART = 1500000, MAX_BACKUP = SAVE.backup;
const paid = u => { if (!saves(u)) no(402, 'plan', 'Saving online is part of Plus.') };
async function backupPut(req, env, u) {
  paid(u); await limit(env, 'bk:' + u.id, 60, 3600);
  const base = +req.headers.get('x-rev') || 0, force = req.headers.get('x-force') === '1';
  if ((+req.headers.get('content-length') || 0) > MAX_BACKUP) no(413, 'big', 'The backup is too big.');
  const buf = (await readBytes(req, MAX_BACKUP)).buffer; if (!buf.byteLength || buf.byteLength > MAX_BACKUP) no(413, 'big', 'The backup is too big.');
  const cur = await env.DB.prepare('SELECT rev,at FROM backups WHERE uid=? AND part=0').bind(u.id).first();
  if (cur && cur.rev !== base && !force) return json({ ok: false, code: 'newer', error: 'Another phone saved newer data.', rev: cur.rev, at: cur.at }, 409);
  const rev = (cur ? cur.rev : 0) + 1, at = now(), parts = Math.ceil(buf.byteLength / PART), q = [env.DB.prepare('DELETE FROM backups WHERE uid=?').bind(u.id)];
  for (let i = 0; i < parts; i++)q.push(env.DB.prepare('INSERT INTO backups(uid,part,rev,parts,at,body) VALUES(?,?,?,?,?,?)').bind(u.id, i, rev, parts, at, buf.slice(i * PART, (i + 1) * PART)));
  await env.DB.batch(q); return json({ ok: true, rev, at });
}
async function backupGet(env, u) {
  const r = await env.DB.prepare('SELECT rev,at,body FROM backups WHERE uid=? ORDER BY part').bind(u.id).all(); if (!r.results.length) no(404, 'none', 'There is no backup yet.');
  const a = r.results.map(x => new Uint8Array(x.body)), out = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { out.set(x, i); i += x.length }
  return new Response(out, { headers: { 'Content-Type': 'application/octet-stream', 'Cache-Control': 'no-store', 'X-Rev': String(r.results[0].rev), 'X-At': String(r.results[0].at), ...CORS } });
}

/* ---------- rows: workouts, sets, targets... ---------- */
const TABS = ['Workouts', 'Sets', 'Targets', 'Coach', 'Body', 'Decisions', 'Events', 'Model', 'Scorecard', 'Insights', 'Notes', 'Reels'];
async function rowsPut(req, env, u) {
  paid(u); await limit(env, 'rw:' + u.id, 240, 3600);
  const b = await body(req, 1800000), q = [], at = now(); let n = 0, size = 0;
  for (const t of Array.isArray(b.tabs) ? b.tabs.slice(0, 20) : []) {
    if (!TABS.includes(t.name) || !Array.isArray(t.rows)) continue;
    const L = t.rows.filter(r => Array.isArray(r) && r.length && r.length < 80 && r[0] != null && r[0] !== '').slice(0, 1000).map(r => [String(r[0]).slice(0, 120), r]).filter(r => JSON.stringify(r[1]).length <= 40000); if (!L.length) continue; n += L.length;
    const text = JSON.stringify(L); size += text.length;
    q.push(env.DB.prepare("INSERT INTO rows(uid,tab,id,at,body) SELECT ?1,?2,json_extract(value,'$[0]'),?3,json_extract(value,'$[1]') FROM json_each(?4) WHERE true ON CONFLICT(uid,tab,id) DO UPDATE SET at=excluded.at,body=excluded.body").bind(u.id, t.name, at, text));
  }
  if (q.length) {
    /* once a day: is this person's space full? */
    const d = dayOf(); if (!await env.DB.prepare('SELECT 1 FROM hits WHERE k=?').bind('rwn:' + u.id + d).first()) { const s = await env.DB.prepare('SELECT COALESCE(SUM(LENGTH(body)),0) s FROM rows WHERE uid=?').bind(u.id).first(); if (s.s > SAVE.space) no(413, 'full', 'Your online space is full.') }
    await limit(env, 'rwb:' + u.id + d, SAVE.dayBytes, 86400, size); await limit(env, 'rwn:' + u.id + d, SAVE.dayRows, 86400, n); await env.DB.batch(q);
  }
  return json({ ok: true, n });
}
/* video votes from everyone together (right, wrong, times watched, how much of it), so good ones come first. No names. */
async function reels(env) {
  const r = await env.DB.prepare("SELECT json_extract(body,'$[4]') k,json_extract(body,'$[5]') v,MAX(json_extract(body,'$[6]')) ch,SUM(json_extract(body,'$[16]')='right') u,SUM(json_extract(body,'$[16]')='wrong') d,SUM(COALESCE(json_extract(body,'$[16]'),'')='' AND COALESCE(json_extract(body,'$[11]'),'')<>'') n,AVG(CASE WHEN COALESCE(json_extract(body,'$[16]'),'')='' AND COALESCE(json_extract(body,'$[11]'),'')<>'' THEN json_extract(body,'$[11]') END) w FROM rows WHERE uid IN (SELECT id FROM users WHERE plan<>'free') AND tab='Reels' GROUP BY k,v LIMIT 5000").all(), k = {};
  for (const x of r.results) if (x.k && x.v) (k[x.k] = k[x.k] || {})[x.v] = { u: x.u || 0, d: x.d || 0, n: x.n || 0, w: Math.round(x.w || 0), ch: x.ch || '' };
  return json({ ok: true, k });
}

/* ---------- AI: checks the plan and the limits, then asks Claude ---------- */
const costOf = u => { const p = PRICE; return ((u.input_tokens || 0) * p[0] + (u.output_tokens || 0) * p[1] + (u.cache_creation_input_tokens || 0) * p[2] + (u.cache_read_input_tokens || 0) * p[3]) / 1e6 };
function aiBody(b, food) {
  const o = { model: MODEL, messages: b.messages, max_tokens: Math.min(Math.max(1, +b.max_tokens || 1200), food ? 6000 : 2500) };
  /* how hard Haiku thinks. Thinking counts towards max_tokens, so food gets more room */
  if (food && ['low', 'medium', 'high'].includes(b.effort)) o.output_config = { effort: b.effort };
  if (!Array.isArray(b.messages) || !b.messages.length || b.messages.length > 60) no(400, 'bad', 'That request was not readable.');
  if (typeof b.system === 'string' && b.system) o.system = b.system; if (Array.isArray(b.tools) && b.tools.length === 1) { o.tools = b.tools; o.tool_choice = { type: 'auto' } } if (b.stream === true) o.stream = true;
  let text = (o.system || '').length + (o.tools ? JSON.stringify(o.tools).length : 0), pics = 0;
  for (const m of b.messages) { if (m.role !== 'user' && m.role !== 'assistant') no(400, 'bad', 'That request was not readable.');
    if (typeof m.content === 'string') text += m.content.length;
    else if (Array.isArray(m.content)) for (const c of m.content) { if (c.type === 'text') text += String(c.text || '').length; else if (c.type === 'image' && food && c.source && c.source.type === 'base64') pics++; else no(400, 'bad', 'That request was not readable.') }
    else no(400, 'bad', 'That request was not readable.') }
  if (text > 90000 || pics > 4) no(413, 'big', 'That is too much for one question.');
  return o;
}
async function ai(req, env, u, ctx) {
  const kind = req.headers.get('x-ai') || '', g = Object.hasOwn(GROUP, kind) ? GROUP[kind] : null; if (!g) no(400, 'bad', 'That request was not readable.');
  const plan = PLANS[u.plan] || PLANS.free, [dMax, mMax] = plan[g];
  if (!dMax) no(402, 'plan', 'This is part of Plus.'); if (!env.ANTHROPIC_KEY) no(503, 'off', 'AI is not set up yet.');
  const b = aiBody(await body(req, 7000000), g === 'food'), day = dayOf(), mon = day.slice(0, 7), cap = (await settings(env)).cap;
  const s = await env.DB.prepare("SELECT COALESCE(SUM(cost),0) mine,COALESCE(SUM(CASE WHEN grp=?4 THEN n END),0) m,COALESCE((SELECT cost FROM usage WHERE uid='*' AND day=?5 AND grp='all'),0) every FROM usage WHERE uid=?1 AND day BETWEEN ?2 AND ?3").bind(u.id, mon + '-01', mon + '-31', g, mon).first();
  if (s.every >= cap) no(429, 'cap', 'AI is resting for this month. Your built-in coach still works.');
  if (s.mine >= CAP_USER && !u.admin) no(429, 'cap', 'You have used all your AI for this month. It starts again on the 1st.');
  if (s.m >= mMax && !u.admin) no(429, 'month', `You have used all ${mMax} ${GROUP_NAME[g]}s for this month. It starts again on the 1st.`.replace('coachings', 'coaching calls'));
  const c = await env.DB.prepare('INSERT INTO usage(uid,day,grp,n) VALUES(?1,?2,?3,1) ON CONFLICT(uid,day,grp) DO UPDATE SET n=n+1 RETURNING n').bind(u.id, day, g).first();
  const back = () => env.DB.prepare('UPDATE usage SET n=MAX(0,n-1) WHERE uid=? AND day=? AND grp=?').bind(u.id, day, g).run();
  if (c.n > dMax && !u.admin) { await back(); no(429, 'day', `You have used all ${dMax} ${GROUP_NAME[g]}s for today. More tomorrow.`.replace('coachings', 'coaching calls')) }
  /* the row '*' holds what everyone together spent this month, so it never has to be added up again */
  const pay = x => { const c = costOf(x); return env.DB.batch([env.DB.prepare('UPDATE usage SET cost=cost+? WHERE uid=? AND day=? AND grp=?').bind(c, u.id, day, g), env.DB.prepare("INSERT INTO usage(uid,day,grp,n,cost) VALUES('*',?1,'all',1,?2) ON CONFLICT(uid,day,grp) DO UPDATE SET n=n+1,cost=cost+?2").bind(mon, c)]) };
  let r; try { r = await fetch((env.AI_URL || 'https://api.anthropic.com') + '/v1/messages', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-api-key': env.ANTHROPIC_KEY, 'anthropic-version': '2023-06-01' }, body: JSON.stringify(b) }) } catch (e) { await back(); no(502, 'ai', 'AI could not be reached. Try again shortly.') }
  if (!r.ok) { await back(); const t = await r.text(); console.log('claude', r.status, t.slice(0, 300)); no(r.status === 429 || r.status === 529 ? 503 : 502, 'ai', r.status === 429 || r.status === 529 ? 'AI is busy. Try again in a minute.' : 'AI could not answer this time.') }
  if (!b.stream) { const j = await r.json(); await pay(j.usage || {}); return json({ content: j.content, stop_reason: j.stop_reason }) }
  /* streaming: pass every piece on at once, and add up the cost at the end */
  const use = {}, dec = new TextDecoder(); let rest = '';
  const ts = new TransformStream({ transform(chunk, ctl) { ctl.enqueue(chunk); rest += dec.decode(chunk, { stream: true }); const L = rest.split('\n'); rest = L.pop(); for (const l of L) if (l.startsWith('data:') && l.includes('"usage"')) { try { const j = JSON.parse(l.slice(5)); Object.assign(use, (j.message && j.message.usage) || j.usage) } catch (e) { } } } });
  ctx.waitUntil(r.body.pipeTo(ts.writable).catch(() => { }).then(() => pay(use)));
  return new Response(ts.readable, { headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', ...CORS } });
}

/* ---------- owner ---------- */
async function claim(req, env, u) {
  await limit(env, 'ad:' + u.id, 5, 3600); await limit(env, 'adip:' + ipOf(req), 10, 3600);
  const b = await body(req); if (!env.OWNER_CODE || !same(await sha(String(b.code || '').trim().toUpperCase()), await sha(env.OWNER_CODE))) no(403, 'code', 'That owner code is wrong.');
  await env.DB.prepare("UPDATE users SET admin=1,plan='plus',wish='plus' WHERE id=?").bind(u.id).run(); u.admin = 1; u.plan = 'plus'; return json({ ok: true, me: await me(env, u) });
}
async function people(env) {
  const m = dayOf().slice(0, 7), set = await settings(env), r = await env.DB.batch([
    env.DB.prepare('SELECT id,email,name,plan,wish,blocked,admin,verified,active,created,seen FROM users ORDER BY seen DESC LIMIT 500'),
    env.DB.prepare('SELECT uid,SUM(n) n,SUM(cost) cost FROM usage WHERE day BETWEEN ? AND ? GROUP BY uid').bind(m + '-01', m + '-31'),
    env.DB.prepare("SELECT uid,COUNT(*) n,MAX(json_extract(body,'$[1]')) last FROM rows WHERE uid IN (SELECT id FROM users) AND tab='Workouts' GROUP BY uid"),
    env.DB.prepare('SELECT uid,at,SUM(LENGTH(body)) size FROM backups GROUP BY uid'),
    env.DB.prepare("SELECT cost FROM usage WHERE uid='*' AND day=? AND grp='all'").bind(m)]);
  const by = L => Object.fromEntries(L.results.map(x => [x.uid, x])), a = by(r[1]), w = by(r[2]), b = by(r[3]);
  return json({ ok: true, mail: mailOn(env), cap: set.cap, signups: set.signups, disk: (r[4].meta && r[4].meta.size_after) || 0, spent: r[4].results[0] ? r[4].results[0].cost : 0, people: r[0].results.map(x => ({ ...x, ai: a[x.id] ? a[x.id].n : 0, cost: a[x.id] ? a[x.id].cost : 0, workouts: w[x.id] ? w[x.id].n : 0, last: w[x.id] ? w[x.id].last : null, saved: b[x.id] ? b[x.id].at : null, size: b[x.id] ? b[x.id].size : 0 })) });
}
async function adminSettings(req, env) {
  const b = await body(req), q = [], put = (k, v) => q.push(env.DB.prepare('INSERT INTO settings(k,v) VALUES(?1,?2) ON CONFLICT(k) DO UPDATE SET v=?2').bind(k, String(v)));
  if (typeof b.signups === 'boolean') put('signups', b.signups ? 'on' : 'off'); if (b.cap !== undefined) { const c = +b.cap; if (!(c >= 5 && c <= 200)) no(400, 'bad', 'Choose between $5 and $200.'); put('cap', c) }
  if (q.length) await env.DB.batch(q); return json({ ok: true, ...await settings(env) });
}
async function adminSet(req, env, u) {
  const b = await body(req), t = await env.DB.prepare('SELECT * FROM users WHERE id=?').bind(String(b.id || '')).first(); if (!t) no(404, 'none', 'That person is not there any more.');
  if (b.plan !== undefined) { if (!PLANS[b.plan]) no(400, 'bad', 'There is no such plan.'); await env.DB.prepare('UPDATE users SET plan=? WHERE id=?').bind(b.plan, t.id).run() }
  if (b.blocked !== undefined) { if (t.id === u.id) no(400, 'self', 'You can’t block yourself.'); const q = [env.DB.prepare('UPDATE users SET blocked=? WHERE id=?').bind(b.blocked ? 1 : 0, t.id)]; if (b.blocked) q.push(env.DB.prepare('DELETE FROM sessions WHERE uid=?').bind(t.id)); await env.DB.batch(q) }
  if (b.reset) return json({ ok: true, code: await makeCode(env, t.email, 'reset', '*') });
  if (b.remove) { if (t.id === u.id) no(400, 'self', 'You can’t remove yourself here.'); await env.DB.batch([...wipe(env, t.id), env.DB.prepare('DELETE FROM users WHERE id=?').bind(t.id)]) }
  return json({ ok: true });
}
/* everyone's rows, a page at a time, for studying the data */
async function adminRows(url, env) {
  const tab = url.searchParams.get('tab') || '', since = +url.searchParams.get('since') || 0, off = Math.max(0, +url.searchParams.get('off') || 0), uid = url.searchParams.get('uid') || '';
  if (!TABS.includes(tab)) return json({ ok: true, tabs: TABS });
  const r = await env.DB.prepare(`SELECT u.name who,r.body FROM users u CROSS JOIN rows r ON r.uid=u.id WHERE r.tab=?1 AND r.at>=?2 ${uid ? 'AND r.uid=?4' : ''} ORDER BY r.uid,r.id LIMIT 1000 OFFSET ?3`).bind(...[tab, since, off, ...(uid ? [uid] : [])]).all();
  return json({ ok: true, rows: r.results.map(x => [x.who, ...JSON.parse(x.body)]), more: r.results.length === 1000 });
}

/* a read-only look at the owner's own training rows, for the coach review. Off until the secret REVIEW_KEY is saved.
   It opens nothing else: no other people, no emails, no changes */
async function review(req, url, env) {
  const key = String(env.REVIEW_KEY || '').trim(), got = (/^Bearer (.+)$/.exec(req.headers.get('authorization') || '') || [])[1] || '';
  if (key.length < 24 || await sha(got) !== await sha(key)) no(401, 'signin', 'Please sign in.');
  const o = await env.DB.prepare('SELECT id FROM users WHERE admin=1 AND active=1 ORDER BY created LIMIT 1').first(); if (!o) no(404, 'none', 'There is nothing here.');
  url.searchParams.set('uid', o.id); return await adminRows(url, env);
}

/* ---------- setup: makes its own tables, and says what is still missing ---------- */
let made = null;
const tables = env => made || (made = (async () => { try { await env.DB.prepare('SELECT 1 FROM settings LIMIT 1').first() } catch (e) { await env.DB.batch(TABLES.map(t => env.DB.prepare(t))) } })().catch(e => { made = null; throw e }));
async function status(req, env) {
  let db = false; if (env.DB && env.DB.prepare) try { await tables(env); db = true } catch (e) { console.log('db', e && e.message) }
  const pep = !!env.PEPPER && String(env.PEPPER).length >= 20, own = !!env.OWNER_CODE && String(env.OWNER_CODE).trim().length >= 12, s = { ok: true, app: 'Flowfit', ready: db && pep, owner: own, mail: mailOn(env), ai: !!env.ANTHROPIC_KEY };
  if (!(req.headers.get('accept') || '').includes('text/html')) return json(s);
  const row = (on, name, yes, not, must) => `<li class="${on ? 'y' : must ? 'n' : 'o'}"><i>${on ? '✓' : must ? '!' : '–'}</i><div><b>${name}</b><span>${on ? yes : not}</span></div></li>`;
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Flowfit server</title><style>body{margin:0;background:#0b0b0c;color:#f2f2f2;font:16px/1.5 system-ui,sans-serif}main{max-width:460px;margin:0 auto;padding:48px 20px}h1{font-size:24px;margin:0 0 24px}ul{list-style:none;margin:0;padding:0}li{display:flex;gap:14px;padding:14px 0;border-top:1px solid #26262a}i{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:700;background:#26262a}.y i{background:#dcf25b;color:#111}.n i{background:#ff8f7d;color:#111}span{display:block;color:#a5a5ab;font-size:14px}a{color:#dcf25b}</style><main><h1>${s.ready ? 'Your Flowfit server is ready' : 'Almost there'}</h1><ul>${row(db, 'Database', 'Connected', 'Add a D1 binding named DB', 1)}${row(pep, 'PEPPER', 'Saved', 'Add this secret', 1)}${row(own, 'OWNER_CODE', 'Saved', 'Add this secret', 1)}${row(s.ai, 'Claude key', 'Saved', 'AI is off until you add ANTHROPIC_KEY')}${row(s.mail, 'Email codes', 'Set up', 'Off. Accounts work without a code')}</ul><p><a href="/owner">Open the owner page</a></p></main></html>`, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'" } });
}
/* once a day: throw away old codes, counters and sign-ins. Runs with the first request of the day */
async function tidy(env) { const t = now(); await env.DB.batch([env.DB.prepare('DELETE FROM codes WHERE expires<?').bind(t), env.DB.prepare('DELETE FROM hits WHERE expires<?').bind(t), env.DB.prepare('DELETE FROM sessions WHERE seen<?').bind(t - 200 * 864e5), env.DB.prepare('DELETE FROM users WHERE active=0 AND created<?').bind(t - 7 * 864e5)]) }
let tidied = '';
async function tidyDaily(env) {
  const d = dayOf(); if (tidied === d) return; tidied = d;
  try { const r = await env.DB.prepare("INSERT INTO settings(k,v) VALUES('tidied',?1) ON CONFLICT(k) DO UPDATE SET v=?1 WHERE v<>?1").bind(d).run(); if (r.meta.changes) await tidy(env) } catch (e) { console.log('tidy', e && e.message) }
}

const OPEN = { '/signup': signup, '/verify': verify, '/login': login, '/forgot': forgot, '/reset': reset };
export default {
  async fetch(req, env, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const url = new URL(req.url), p = url.pathname, m = req.method;
    try {
      await gate(env.GATE_ALL, ipOf(req), 300); if (m === 'POST' && Object.hasOwn(OPEN, p) || p === '/review/rows') await gate(env.GATE_OPEN, ipOf(req), 30);
      if (p === '/' && m === 'GET') return await status(req, env);
      if (p === '/owner' && m === 'GET') { const n = rand(12); return new Response(OWNER.replaceAll('NONCE', n), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': `default-src 'none'; connect-src 'self'; style-src 'nonce-${n}'; script-src 'nonce-${n}'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'` } }) }
      if (!env.PEPPER || !env.DB) no(503, 'setup', 'The server is not set up yet.');
      await tables(env); ctx.waitUntil(tidyDaily(env));
      if (m === 'POST' && Object.hasOwn(OPEN, p)) return await OPEN[p](req, env);
      if (p === '/review/rows' && m === 'GET') return await review(req, url, env);
      const u = await who(req, env), k = m + ' ' + p;
      switch (k) {
        case 'GET /me': return json({ ok: true, me: await me(env, u) });
        case 'POST /logout': await env.DB.prepare('DELETE FROM sessions WHERE hash=?').bind(u.hash).run(); return json({ ok: true });
        case 'POST /password': return await password(req, env, u);
        case 'POST /profile': return await profile(req, env, u);
        case 'POST /delete': return await remove(req, env, u);
        case 'GET /backup': return await backupGet(env, u);
        case 'PUT /backup': return await backupPut(req, env, u);
        case 'POST /rows': return await rowsPut(req, env, u);
        case 'GET /reels': return await reels(env);
        case 'POST /ai': return await ai(req, env, u, ctx);
        case 'POST /owner': return await claim(req, env, u);
        case 'GET /admin/people': isAdmin(u); return await people(env);
        case 'POST /admin/set': isAdmin(u); return await adminSet(req, env, u);
        case 'POST /admin/settings': isAdmin(u); return await adminSettings(req, env);
        case 'GET /admin/rows': isAdmin(u); return await adminRows(url, env);
      }
      no(404, 'none', 'There is nothing here.');
    } catch (e) {
      if (e instanceof Err) return json({ ok: false, code: e.code, error: e.message }, e.status);
      console.log('error', p, e && e.stack || e); return json({ ok: false, code: 'server', error: 'Something went wrong. Try again in a minute.' }, 500);
    }
  },
};
