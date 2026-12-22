"use strict";
/* Builds the landing page HTML from src/content.js. No inline styles (CSP).
   Every word on the page comes from src/content.js (the Word file's copy). */

const { jhq, page } = require("./content");

/* ---------- helpers ---------- */
const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/* *accent words* become <em> (brand gradient); "\n" becomes a line break */
const rich = (s) => esc(s).replace(/\*([^*]+)\*/g, "<em>$1</em>").replace(/ ?\n ?/g, "<br>");

const logo = (w, h, extra) =>
  `<img src="${esc(page.logo)}" alt="${esc(page.logoAlt)}" width="${w}" height="${h}"${extra || ""}>`;

/* ---------- header ---------- */
function header() {
  const links = page.nav
    .map((n, k) => `<a href="${esc(n.href)}"${k === 0 ? ' class="is-active" aria-current="location"' : ""}>${esc(n.label)}</a>`)
    .join("");
  const menuLinks = page.nav.map((n) => `<a href="${esc(n.href)}">${esc(n.label)}</a>`).join("");
  return `
  <header class="site-header">
    <div class="container header-inner">
      <span class="brand">${logo(184, 40, ' fetchpriority="high"')}</span>
      <nav class="header-nav" aria-label="Main">${links}</nav>
      <div class="header-actions">
        <a class="btn btn-primary btn-sm header-cta" href="#create-account">${esc(page.headerCta)}</a>
        <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu" data-menu-btn>
          <span aria-hidden="true"></span><span aria-hidden="true"></span>
        </button>
      </div>
    </div>
    <nav class="mobile-menu" id="mobile-menu" aria-label="Main menu" data-menu>
      ${menuLinks}
      <a class="btn btn-primary btn-block mobile-menu-cta" href="#create-account">${esc(page.headerCta)}</a>
    </nav>
  </header>`;
}

/* ---------- account form ---------- */
function formCard() {
  const f = page.form;
  const fl = f.fields;
  /* Service Type: a dropdown of checkboxes. "All" first, a line, the services,
     a line, then "Other". */
  const check = (id, name, value, label, short, description) => `
                        <label class="check" for="${id}">
                          <input id="${id}" type="checkbox"${name ? ` name="${name}"` : ""} value="${esc(value)}"${short ? ` data-short="${esc(short)}"` : ""}>
                          <span class="check-box" aria-hidden="true"></span>
                          <span class="check-text">${esc(label)}${description ? `<small>${esc(description)}</small>` : ""}</span>
                        </label>`;
  const line = `
                        <span class="multi-line" aria-hidden="true"></span>`;
  const options =
    check("service-all", "", "All", fl.serviceType.all) +
    line +
    f.serviceTypes
      .map((d, k) => (d.value === "Other" ? line : "") + check("service-" + (k + 1), "service_type", d.value, d.value, d.short, d.description))
      .join("");
  return `
              <div class="form-card" id="create-account">
                <form id="trial-form" class="trial-form" action="/api/trial" method="post" novalidate>
                  <h2 class="form-title">${esc(f.title)}</h2>
                  <p class="form-sub">${esc(f.sub)}</p>

                  <div class="form-row">
                    <div class="field">
                      <label for="first-name">${esc(fl.firstName.label)}</label>
                      <input id="first-name" name="first_name" type="text" autocomplete="given-name" maxlength="120" required>
                      <span class="field-error" aria-live="polite"></span>
                    </div>
                    <div class="field">
                      <label for="last-name">${esc(fl.lastName.label)}</label>
                      <input id="last-name" name="last_name" type="text" autocomplete="family-name" maxlength="120" required>
                      <span class="field-error" aria-live="polite"></span>
                    </div>
                  </div>

                  <div class="field">
                    <label for="work-email">${esc(fl.email.label)}</label>
                    <input id="work-email" name="work_email" type="email" autocomplete="email" maxlength="200" required>
                    <span class="field-error" aria-live="polite"></span>
                  </div>

                  <div class="form-row">
                    <div class="field">
                      <label for="law-firm">${esc(fl.lawFirm.label)}</label>
                      <input id="law-firm" name="law_firm" type="text" autocomplete="organization" maxlength="160" required>
                      <span class="field-error" aria-live="polite"></span>
                    </div>
                    <div class="field">
                      <label for="phone">${esc(fl.phone.label)}</label>
                      <input id="phone" name="phone" type="tel" autocomplete="tel">
                      <span class="field-error" aria-live="polite"></span>
                    </div>
                  </div>

                  <div class="field field-multi" id="service-type">
                    <span class="field-label" id="service-type-label">${esc(fl.serviceType.label)}</span>
                    <div class="multi" data-multi>
                      <button class="multi-btn" id="service-type-btn" type="button" aria-expanded="false" aria-controls="service-type-list" aria-labelledby="service-type-label service-type-btn">
                        <span class="multi-value is-empty" data-placeholder="${esc(fl.serviceType.placeholder)}">${esc(fl.serviceType.placeholder)}</span>
                      </button>
                      <div class="multi-list" id="service-type-list" role="group" aria-labelledby="service-type-label" hidden>${options}
                      </div>
                    </div>
                    <span class="field-error" aria-live="polite"></span>
                  </div>

                  <!-- Shown only when "Other" is picked (form.js) -->
                  <div class="field" id="service-other-field" hidden>
                    <label for="service-other">${esc(fl.serviceOther.label)}</label>
                    <input id="service-other" name="service_other" type="text" maxlength="160" disabled>
                    <span class="field-error" aria-live="polite"></span>
                  </div>

                  <!-- Spam honeypot: leave empty -->
                  <div class="hp-field" aria-hidden="true">
                    <label for="company-website">Company website</label>
                    <input id="company-website" name="company_website" type="text" tabindex="-1" autocomplete="off">
                  </div>

                  <input type="hidden" name="utm_source">
                  <input type="hidden" name="utm_medium">
                  <input type="hidden" name="utm_campaign">
                  <input type="hidden" name="utm_content">
                  <input type="hidden" name="utm_term">
                  <input type="hidden" name="landing_page">
                  <input type="hidden" name="referrer">

                  <p class="form-status" role="status" aria-live="polite"></p>
                  <button class="btn btn-primary btn-block" type="submit" data-label="${esc(f.submit)}">${esc(f.submit)}</button>
                  <p class="form-note">${esc(f.note)}</p>
                </form>

                <!-- Thank-you card: paper plane sends, then tick -->
                <div class="form-success" id="form-success" tabindex="-1" hidden>
                  <div class="sent" aria-hidden="true">
                    <svg class="sent-art" width="200" height="110" viewBox="0 0 200 110" fill="none" focusable="false">
                      <path class="sent-trail" d="M8 96 C 44 36, 78 104, 100 55" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 8"/>
                      <circle class="sent-circle" cx="100" cy="55" r="30"/>
                      <path class="sent-tick" d="M86 56 l10 10 l19 -22" pathLength="1" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    <svg class="sent-plane" width="26" height="26" viewBox="0 0 26 26" focusable="false">
                      <path d="M2 3 L24 13 L2 23 L7 13 Z"/>
                    </svg>
                  </div>
                  <h2 class="success-title">${esc(f.successTitle)}</h2>
                  <p class="success-text">${esc(f.successText)}</p>
                </div>
              </div>`;
}

/* ---------- hero ---------- */
function hero() {
  const h = jhq.hero;
  /* "|" in the offer label splits it into the white and red halves of the badge */
  const parts = h.eyebrow.split("|").map((s) => s.trim());
  const eyebrow =
    parts.length > 1
      ? `<span class="eb-a">${esc(parts[0])}</span> <span class="eb-b">${esc(parts.slice(1).join(" "))}</span>`
      : `<span class="eb-b">${esc(parts[0])}</span>`;
  return `
    <section class="hero" id="top" aria-labelledby="hero-title">
      <div class="container">
        <div class="hero-panel">
          <div class="hero-grid">
            <div class="hero-top">
              <p class="hero-eyebrow">${eyebrow}</p>
              <h1 id="hero-title">${rich(h.title)}</h1>
              <p class="hero-lead">${esc(h.lead)}</p>
            </div>
            <div class="hero-body">
              ${h.body.map((p) => `<p>${esc(p)}</p>`).join("\n              ")}
            </div>
            <div class="hero-offer">
              <p class="offer-title">${esc(h.offerTitle)}</p>
              <p class="offer-text">${esc(h.offerText)}</p>
              <a class="btn btn-dark hero-cta" href="#create-account">${esc(h.cta)}</a>
            </div>
            <div class="hero-form">${formCard()}
            </div>
          </div>
        </div>
      </div>
    </section>`;
}

/* ---------- MILO: the phrase folds down to M I L O and opens again (page.js) ---------- */
function milo() {
  const words = page.milo.words;
  const phrase = words.map((w) => w.lead + w.rest).join(" ");
  const visual = words
    .map(
      (w) =>
        `<span class="milo-word${w.lead ? "" : " milo-joiner"}">${w.lead ? `<span class="milo-lead">${esc(w.lead)}</span>` : ""}<span class="milo-rest">${esc(w.rest)}</span></span>`
    )
    .join("");
  return `
    <section class="milo" aria-label="${esc(phrase)}">
      <div class="container">
        <div class="milo-panel">
          <p class="milo-eyebrow">${esc(page.milo.eyebrow)}</p>
          <p class="milo-phrase" data-milo><span class="sr-only">${esc(phrase)}</span><span class="milo-words" aria-hidden="true">${visual}</span></p>
        </div>
      </div>
    </section>`;
}

/* ---------- about: benefits + mission ---------- */
function about() {
  const b = jhq.benefits;
  const m = jhq.mission;
  return `
    <section class="benefits" id="about" aria-labelledby="benefits-title">
      <div class="container">
        <h2 class="section-title" id="benefits-title" data-reveal>${rich(b.title)}</h2>
        <ul class="benefit-grid cols-${b.items.length}" data-stagger>
          ${b.items
            .map((i) => `<li class="benefit-card"><span class="benefit-bar" aria-hidden="true"></span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></li>`)
            .join("\n          ")}
        </ul>
        <div class="mission-panel" data-reveal>
          <h2>${esc(m.title)}</h2>
          <p>${esc(m.text)}</p>
        </div>
      </div>
    </section>`;
}

/* ---------- closing: member benefit ---------- */
function closing() {
  const c = jhq.closing;
  return `
    <section class="closing" id="member-benefit" aria-labelledby="closing-title">
      <div class="container">
        <div class="closing-copy" data-reveal>
          <h2 class="section-title" id="closing-title">${esc(c.title)}</h2>
          <p class="closing-sub">${esc(c.sub)}</p>
          <div class="member-benefit">
            <h3>${esc(c.benefitTitle)}</h3>
            <ul class="benefit-stats">${c.stats.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
            <p class="benefit-note">${esc(c.note)}</p>
          </div>
          <a class="btn btn-primary closing-cta" href="#create-account">${esc(c.cta)}</a>
        </div>
      </div>
    </section>`;
}

/* ---------- footer ---------- */
function footer() {
  const f = page.footer;
  return `
  <footer class="site-footer">
    <div class="container footer-grid">
      <div class="footer-brand">
        ${logo(160, 35, ' loading="lazy" decoding="async"')}
        <p>${esc(f.blurb)}</p>
      </div>
      <div>
        <p class="footer-label">${esc(f.quickLinksLabel)}</p>
        <ul class="footer-links">
          ${page.nav.map((l) => `<li><a href="${esc(l.href)}">${esc(l.label)}</a></li>`).join("")}
        </ul>
      </div>
      <div>
        <p class="footer-label">${esc(f.contactLabel)}</p>
        <ul class="footer-contact">
          <li><span class="footer-k">${esc(f.locationLabel)}</span>${esc(f.location)}</li>
          <li><span class="footer-k">${esc(f.phoneLabel)}</span><a href="${esc(f.phoneHref)}">${esc(f.phone)}</a></li>
          <li><span class="footer-k">${esc(f.emailLabel)}</span>${f.emails.map((e) => `<a href="mailto:${esc(e)}">${esc(e)}</a>`).join("")}</li>
        </ul>
      </div>
    </div>
    <div class="container">
      <div class="footer-bottom">
        <p>&copy; ${new Date().getFullYear()} ${esc(f.copyright)}</p>
        <p class="footer-powered">${rich(f.poweredBy)}</p>
      </div>
    </div>
  </footer>`;
}

/* ---------- page ---------- */
function renderPage(assetV) {
  const v = assetV ? "?v=" + encodeURIComponent(assetV) : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(jhq.hero.lead)}">
  <meta name="theme-color" content="#CA142E">
  <link rel="icon" href="${esc(page.icons.small)}" sizes="32x32">
  <link rel="icon" href="${esc(page.icons.large)}" sizes="192x192">
  <link rel="apple-touch-icon" href="${esc(page.icons.apple)}">
  <script src="/js/boot.js${v}"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preconnect" href="https://bolsterlegal.ai">
  <link href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400..700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/styles.css${v}">
</head>
<body>

  <a class="skip-link" href="#main">Skip to content</a>
${header()}

  <main id="main">
${hero()}
${milo()}
${about()}
${closing()}
  </main>
${footer()}

  <script src="/js/page.js${v}"></script>
  <script src="/js/form.js${v}"></script>
</body>
</html>
`;
}

module.exports = { renderPage };
