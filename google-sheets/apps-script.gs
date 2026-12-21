/**
 * Bolster.AI JHQ landing page -> Google Sheet
 *
 * Paste this whole file into the Sheet's Apps Script editor
 * (Extensions > Apps Script), then follow README > "Google Sheets".
 *
 * Each "Start Your Trial" signup is added as a new row on the first tab.
 * The header row is created automatically the first time.
 * Requests must carry the secret saved in Project Settings > Script properties
 * under the name SECRET (the same value as GOOGLE_SHEETS_SECRET in the site's .env).
 */

var HEADERS = {
  submitted_at: "Submitted",
  first_name: "Attorney first name",
  last_name: "Attorney last name",
  work_email: "Work email",
  law_firm: "Law firm",
  phone: "Phone number",
  service_type: "Service type",
  utm_source: "UTM source",
  utm_medium: "UTM medium",
  utm_campaign: "UTM campaign",
  utm_content: "UTM content",
  utm_term: "UTM term",
  landing_page: "Landing page",
  referrer: "Referrer"
};

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var secret = PropertiesService.getScriptProperties().getProperty("SECRET");
    if (!secret || body.secret !== secret) return reply_({ ok: false, error: "not allowed" });

    var columns = Array.isArray(body.columns) ? body.columns : Object.keys(HEADERS);
    var lead = body.lead || {};

    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
      if (sheet.getLastRow() === 0) {
        sheet.appendRow(columns.map(function (c) { return HEADERS[c] || c; }));
        sheet.getRange(1, 1, 1, columns.length).setFontWeight("bold");
        sheet.setFrozenRows(1);
      }
      sheet.appendRow(columns.map(function (c) {
        var v = c === "submitted_at" && lead[c] ? new Date(lead[c]) : String(lead[c] == null ? "" : lead[c]);
        // Stop spreadsheet formula injection: text starting with = + - @ stays plain text.
        return typeof v === "string" && /^[=+\-@]/.test(v) ? "'" + v : v;
      }));
    } finally {
      lock.releaseLock();
    }
    return reply_({ ok: true });
  } catch (err) {
    return reply_({ ok: false, error: String(err && err.message || err) });
  }
}

/* Opening the web app link in a browser shows this, so you can check it is live. */
function doGet() {
  return reply_({ ok: true, service: "Bolster.AI JHQ landing page -> Google Sheet" });
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
