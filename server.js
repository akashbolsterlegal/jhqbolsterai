/* Bolster.AI — JHQ member signup page: small server (no dependencies).
   - Serves the landing page (built from src/content.js) and the files in /public
   - POST /api/trial validates a signup and keeps it in data/trial-signups.csv and the
     Google Sheet (on Vercel, where files can't be written: the Google Sheet only)

   Run:  node server.js   (PORT env var optional, default 4310)
*/
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
require("./src/env").loadEnv(); /* reads .env before anything looks at process.env */
const { renderPage } = require("./src/render");
const sheets = require("./src/sheets");

const PORT = Number(process.env.PORT) || 4310;
const PUBLIC_DIR = path.join(__dirname, "public");
const DATA_DIR = process.env.DATA_DIR ? path.resolve(__dirname, process.env.DATA_DIR) : path.join(__dirname, "data");
const CSV_FILE = path.join(DATA_DIR, "trial-signups.csv");

/* Keep in step with serviceTypes in src/content.js */
const SERVICE_TYPES = ["Records for Retrieval (RFR)", "Medical Summary", "Demands", "Other"];
const OTHER = "Other"; /* the option that needs the "Please specify the service" box */
const NAMED_SERVICES = SERVICE_TYPES.filter((s) => s !== OTHER); /* what "All" stands for */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/* keep in step with public/js/form.js */
const NAME_RE = /^\p{L}[\p{L}\p{M}\s.'’-]*$/u; /* letters, with spaces . ' - between */
const PHONE_RE = /^[\d\s()+.-]*\d[\d\s()+.-]*$/; /* any length; digits and + ( ) - . spaces */
const CSV_COLUMNS = [
  "submitted_at", "first_name", "last_name", "work_email", "law_firm", "phone", "service_type",
  "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "landing_page", "referrer"
];

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8"
};

const SECURITY_HEADERS = {
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self' data: https://bolsterlegal.ai",
    "connect-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'"
  ].join("; "),
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin"
};

function send(res, status, headers, body) {
  res.writeHead(status, Object.assign({}, SECURITY_HEADERS, headers));
  res.end(body);
}

function sendJson(res, status, data) {
  send(res, status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }, JSON.stringify(data));
}

/* ---------- Page ----------
   Built once at start from src/content.js. Restart after changing content or styles:
   CSS and JS load with ?v=<start time>, so a restart also refreshes cached files. */
const PAGE_HTML = renderPage(Date.now().toString(36));

function servePage(req, res) {
  send(res, 200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" }, req.method === "HEAD" ? undefined : PAGE_HTML);
}

/* ---------- Static files ---------- */
function serveStatic(req, res, pathname) {
  let rel;
  try {
    rel = decodeURIComponent(pathname);
  } catch (e) {
    return send(res, 400, { "Content-Type": "text/plain; charset=utf-8" }, "Bad request");
  }
  if (rel.endsWith("/")) rel += "index.html";
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (file !== PUBLIC_DIR && !file.startsWith(PUBLIC_DIR + path.sep)) {
    return send(res, 403, { "Content-Type": "text/plain; charset=utf-8" }, "Forbidden");
  }
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, { "Content-Type": "text/plain; charset=utf-8" }, "Not found");
    const type = MIME[path.extname(file).toLowerCase()] || "application/octet-stream";
    send(res, 200, { "Content-Type": type, "Cache-Control": "no-cache" }, req.method === "HEAD" ? undefined : data);
  });
}

/* ---------- Signups ---------- */
function clean(value, max) {
  return String(value == null ? "" : value).replace(/[\r\n\t]+/g, " ").trim().slice(0, max);
}

function validate(body) {
  const lead = {
    first_name: clean(body.first_name, 120),
    last_name: clean(body.last_name, 120),
    work_email: clean(body.work_email, 200),
    law_firm: clean(body.law_firm, 160),
    phone: clean(body.phone, 100), /* no length rule; this only stops absurd input */
    /* the ticked Service Type checkboxes (a list; one value is accepted too) */
    service_type: [].concat(body.service_type == null ? [] : body.service_type).slice(0, 10).map((s) => clean(s, 60)),
    service_other: clean(body.service_other, 160),
    utm_source: clean(body.utm_source, 200),
    utm_medium: clean(body.utm_medium, 200),
    utm_campaign: clean(body.utm_campaign, 200),
    utm_content: clean(body.utm_content, 200),
    utm_term: clean(body.utm_term, 200),
    landing_page: clean(body.landing_page, 500),
    referrer: clean(body.referrer, 500)
  };
  const fields = {};
  if (!lead.first_name) fields.first_name = "This field is required.";
  else if (!NAME_RE.test(lead.first_name)) fields.first_name = "Please use letters only.";
  if (!lead.last_name) fields.last_name = "This field is required.";
  else if (!NAME_RE.test(lead.last_name)) fields.last_name = "Please use letters only.";
  if (!lead.work_email) fields.work_email = "This field is required.";
  else if (!EMAIL_RE.test(lead.work_email)) fields.work_email = "Please enter a valid email address.";
  if (!lead.law_firm) fields.law_firm = "This field is required.";
  if (lead.phone && !PHONE_RE.test(lead.phone)) fields.phone = "Please enter a valid phone number.";
  const services = SERVICE_TYPES.filter((s) => lead.service_type.includes(s)); /* page order, no repeats */
  const hasOther = services.includes(OTHER);
  if (!services.length || services.length !== new Set(lead.service_type).size) {
    fields.service_type = "Please select at least one option.";
  } else if (hasOther && !lead.service_other) fields.service_other = "This field is required.";
  /* Saved as one cell, e.g. "Medical Summary, Demands" or "All, Other: Deposition summaries":
     "All" when every service is ticked, and "Other" with what the visitor typed. */
  const named = services.filter((s) => s !== OTHER);
  const parts = named.length === NAMED_SERVICES.length ? ["All"] : named;
  if (hasOther) parts.push(lead.service_other ? OTHER + ": " + lead.service_other : OTHER);
  lead.service_type = parts.join(", ");
  delete lead.service_other;
  return { lead, fields };
}

/* CSV cell: quoted, and never starts with a character a spreadsheet would run as a formula */
function csvCell(value) {
  let v = String(value);
  if (/^[=+\-@]/.test(v)) v = "'" + v;
  return '"' + v.replace(/"/g, '""') + '"';
}

/* Vercel (and similar hosts) can't write files, so there the signups file is off and the
   Google Sheet is the only place signups are kept. */
const CSV_ENABLED = !process.env.VERCEL;

function appendCsv(row) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const header = fs.existsSync(CSV_FILE) ? "" : CSV_COLUMNS.join(",") + "\r\n";
  fs.appendFileSync(CSV_FILE, header + CSV_COLUMNS.map((c) => csvCell(row[c] || "")).join(",") + "\r\n", "utf8");
}

/* Keeps one signup: in the CSV file (where files can be written) and in the Google Sheet
   (when set up). The visitor's answer waits for both, so it is only "Thank you" when at
   least one of them really kept the signup. */
async function storeLead(lead) {
  const row = Object.assign({ submitted_at: new Date().toISOString() }, lead);
  let inCsv = false;
  let inSheet = false;
  if (CSV_ENABLED) {
    try {
      appendCsv(row);
      inCsv = true;
    } catch (err) {
      console.error("Could not save signup to the CSV file: " + err.message);
    }
  }
  if (sheets.enabled()) {
    try {
      await sheets.sendLead(CSV_COLUMNS, row);
      inSheet = true;
      console.log("Google Sheet: row added");
    } catch (err) {
      console.error("Google Sheet: " + err.message + (inCsv ? " | signup kept in " + path.relative(__dirname, CSV_FILE) : ""));
    }
  } else if (!CSV_ENABLED) {
    console.error("Google Sheet: not set up. Add GOOGLE_SHEETS_WEBHOOK_URL and GOOGLE_SHEETS_SECRET in the hosting settings.");
  }
  return inCsv || inSheet;
}

function handleTrial(req, res) {
  const chunks = [];
  let size = 0;
  let tooLarge = false;
  req.on("data", (chunk) => {
    size += chunk.length;
    if (size > 16 * 1024) tooLarge = true;
    else chunks.push(chunk);
  });
  req.on("end", () => {
    if (tooLarge) return sendJson(res, 413, { ok: false, error: "Request too large." });
    let body;
    try {
      body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
    } catch (e) {
      return sendJson(res, 400, { ok: false, error: "Invalid request." });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return sendJson(res, 400, { ok: false, error: "Invalid request." });
    }
    /* Honeypot: bots see success, nothing is stored */
    if (clean(body.company_website, 200)) return sendJson(res, 200, { ok: true });

    const { lead, fields } = validate(body);
    if (Object.keys(fields).length) {
      return sendJson(res, 422, { ok: false, error: "Please complete the highlighted fields.", fields });
    }
    storeLead(lead).then((stored) => {
      if (!stored) {
        return sendJson(res, 500, { ok: false, error: "Something went wrong sending your request. Please try again." });
      }
      sendJson(res, 200, { ok: true });
    });
  });
  req.on("error", () => sendJson(res, 400, { ok: false, error: "Invalid request." }));
}

/* ---------- Server ---------- */
const server = http.createServer((req, res) => {
  const pathname = (req.url || "/").split("?")[0];
  if (pathname === "/api/trial") {
    if (req.method !== "POST") return sendJson(res, 405, { ok: false, error: "Method not allowed." });
    return handleTrial(req, res);
  }
  if (req.method !== "GET" && req.method !== "HEAD") {
    return send(res, 405, { "Content-Type": "text/plain; charset=utf-8" }, "Method not allowed");
  }
  if (pathname === "/" || pathname === "/index.html") return servePage(req, res);
  serveStatic(req, res, pathname);
});

server.listen(PORT, () => {
  console.log("Bolster.AI JHQ signup page: http://localhost:" + PORT);
  console.log("Google Sheet: " + (sheets.enabled() ? "connected" : "not set up (signups go to the CSV file only)"));
  console.log("Signups file: " + (CSV_ENABLED ? path.relative(__dirname, CSV_FILE) : "off on this host (Google Sheet only)"));
});
