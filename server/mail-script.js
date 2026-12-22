/* Sends Flowfit's 6-digit codes from your Gmail. Paste into script.google.com (see SETUP.md). It can only send this one message. */
const SECRET = 'PASTE-MAIL-SECRET-HERE';
function doPost(e) {
  const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  try {
    const b = JSON.parse(e.postData.contents);
    if (b.secret !== SECRET || !/^\d{6}$/.test(b.code) || !/^[^\s@,;<>]+@[^\s@,;<>]+$/.test(b.to)) return out({ ok: false });
    const what = b.kind === 'reset' ? 'reset your Flowfit password' : 'finish your Flowfit account';
    const text = `${b.code} is your code to ${what}.\n\nIt works for 10 minutes. If you didn’t ask for this, ignore this email.`;
    MailApp.sendEmail({ to: b.to, subject: `${b.code} is your Flowfit code`, name: 'Flowfit', body: text,
      htmlBody: `<div style="font-family:Arial,sans-serif;max-width:420px;margin:24px auto;color:#161616"><p style="font-size:15px;margin:0 0 14px">Your code to ${what}:</p><p style="font-size:34px;font-weight:700;letter-spacing:6px;margin:0 0 14px">${b.code}</p><p style="font-size:13px;color:#666;margin:0">It works for 10 minutes. If you didn’t ask for this, ignore this email.</p></div>` });
    return out({ ok: true });
  } catch (err) { return out({ ok: false }) }
}
