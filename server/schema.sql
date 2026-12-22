-- Flowfit database (Cloudflare D1). Safe to run again: nothing is deleted.
CREATE TABLE IF NOT EXISTS users(
  id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, salt TEXT NOT NULL, pass TEXT NOT NULL,
  verified INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 0, admin INTEGER NOT NULL DEFAULT 0,
  plan TEXT NOT NULL DEFAULT 'free', wish TEXT NOT NULL DEFAULT 'free', blocked INTEGER NOT NULL DEFAULT 0,
  created INTEGER NOT NULL, seen INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY, uid TEXT NOT NULL, created INTEGER NOT NULL, seen INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessions_uid ON sessions(uid);
CREATE TABLE IF NOT EXISTS codes(email TEXT NOT NULL, kind TEXT NOT NULL, hash TEXT NOT NULL, dev TEXT NOT NULL, tries INTEGER NOT NULL DEFAULT 0, expires INTEGER NOT NULL, PRIMARY KEY(email,kind));
CREATE TABLE IF NOT EXISTS hits(k TEXT PRIMARY KEY, n INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS usage(uid TEXT NOT NULL, day TEXT NOT NULL, grp TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, cost REAL NOT NULL DEFAULT 0, PRIMARY KEY(uid,day,grp));
CREATE INDEX IF NOT EXISTS usage_day ON usage(day);
-- the whole app data of one person, compressed, in parts (a row can hold 2 MB)
CREATE TABLE IF NOT EXISTS backups(uid TEXT NOT NULL, part INTEGER NOT NULL, rev INTEGER NOT NULL, parts INTEGER NOT NULL, at INTEGER NOT NULL, body BLOB NOT NULL, PRIMARY KEY(uid,part));
-- every workout, set, target and so on as one row: what used to go to Google Sheets
CREATE TABLE IF NOT EXISTS rows(uid TEXT NOT NULL, tab TEXT NOT NULL, id TEXT NOT NULL, at INTEGER NOT NULL, body TEXT NOT NULL, PRIMARY KEY(uid,tab,id)) WITHOUT ROWID;
-- what the owner changes in the app: new sign-ups on or off, the monthly AI limit
CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY, v TEXT NOT NULL);
