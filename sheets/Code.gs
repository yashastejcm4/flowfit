/** @OnlyCurrentDoc */
/**
 * Flowfit → Google Sheets receiver.
 * Paste into Extensions → Apps Script of your Flowfit Log sheet, then
 * Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
 * Copy the web app link into Flowfit → Profile → Settings → Google Sheets.
 *
 * Flowfit sends rows grouped by tab. Column A is a stable ID, so sending the
 * same row twice updates it instead of adding a duplicate.
 */
function doGet(e) {
  if (e && e.parameter && e.parameter.a === 'reels') return json_(reelScores_());
  return json_({ ok: true, app: 'Flowfit', sheet: SpreadsheetApp.getActiveSpreadsheet().getName() });
}

/**
 * Shared video picks: for every exercise and video, how many phones said right / wrong,
 * how many times it was watched and the average % watched. The app ranks videos with this.
 */
function reelScores_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Reels');
  if (!sh || sh.getLastRow() < 2) return { ok: true, k: {} };
  var v = sh.getDataRange().getValues(), h = v[0], col = {};
  h.forEach(function (name, i) { col[name] = i; });
  var K = col['Exercise key'], V = col['Video'], C = col['Channel'], VO = col['Vote'], P = col['Watched %'];
  if (K == null || V == null) return { ok: true, k: {} };
  var out = {};
  for (var r = 1; r < v.length; r++) {
    var k = String(v[r][K] || ''), id = String(v[r][V] || '');
    if (!k || !id) continue;
    var o = (out[k] = out[k] || {}), x = (o[id] = o[id] || { u: 0, d: 0, n: 0, w: 0, ch: '' });
    if (C != null && v[r][C]) x.ch = String(v[r][C]);
    var vote = VO != null ? String(v[r][VO] || '') : '';
    if (vote === 'right') x.u++;
    else if (vote === 'wrong') x.d++;
    else if (P != null && v[r][P] !== '') { x.w = (x.w * x.n + Number(v[r][P] || 0)) / (x.n + 1); x.n++; }
  }
  Object.keys(out).forEach(function (k) { Object.keys(out[k]).forEach(function (id) { out[k][id].w = Math.round(out[k][id].w); }); });
  return { ok: true, k: out };
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var body = JSON.parse(e.postData.contents);
    if (!body || body.app !== 'Flowfit' || !Array.isArray(body.tabs)) throw new Error('Not a Flowfit sync');
    var ss = SpreadsheetApp.getActiveSpreadsheet(), written = {};
    body.tabs.forEach(function (t) { written[t.name] = upsert_(ss, t.name, t.header, t.rows || []); });
    return json_({ ok: true, written: written });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

function upsert_(ss, name, header, rows) {
  if (!/^[A-Za-z ]{1,30}$/.test(name)) throw new Error('Bad tab name');
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  var width = header.length;
  if (sh.getLastRow() === 0 || sh.getRange(1, 1, 1, width).getValues()[0].join('') !== header.join('')) {
    sh.getRange(1, 1, 1, width).setValues([header]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  if (!rows.length) return 0;
  var last = sh.getLastRow(), index = {};
  if (last > 1) sh.getRange(2, 1, last - 1, 1).getValues().forEach(function (r, i) { index[String(r[0])] = i + 2; });
  var fresh = [];
  rows.forEach(function (r) {
    var row = r.slice(0, width);
    while (row.length < width) row.push('');
    var id = String(row[0]), at = index[id];
    if (at > 0) sh.getRange(at, 1, 1, width).setValues([row]);
    else if (at < 0) fresh[-at - 1] = row;
    else { fresh.push(row); index[id] = -fresh.length; }
  });
  if (fresh.length) sh.getRange(sh.getLastRow() + 1, 1, fresh.length, width).setValues(fresh);
  return rows.length;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
