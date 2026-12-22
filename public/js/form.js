/* Bolster.AI — JHQ member signup page: "Create Your Account" form
   - Captures UTM / referrer data into hidden fields
   - Validates in the browser (the server checks again)
   - Submits to the form's action and shows the thank-you card
*/
(function () {
  "use strict";

  var form = document.getElementById("trial-form");
  if (!form) return;

  var success = document.getElementById("form-success");
  var statusEl = form.querySelector(".form-status");
  var submitBtn = form.querySelector('button[type="submit"]');
  var submitLabel = submitBtn.getAttribute("data-label") || submitBtn.textContent;
  var params = new URLSearchParams(window.location.search);

  /* ---------- Campaign tracking ----------
     Every signup fills all the tracking columns:
     - Tagged link (?utm_source=…): the tags as given; any tag left out is "none".
     - No tags, came from another website: source is that site (e.g. "linkedin.com"),
       medium is "organic" for search engines and "referral" for other sites.
     - No tags, no other website (typed, bookmarked, or opened from an app such as
       WhatsApp or email, which usually hide where the click came from): "direct" / "none".
     Campaign, content and term are only known from tags, so without tags they are "none". */
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  var SEARCH_ENGINES = /(^|\.)(google|bing|yahoo|duckduckgo|ecosia|yandex|baidu)\./;
  var bare = function (host) { return host.replace(/^www\./, ""); };

  var referrer = document.referrer || "";
  var referrerHost = "";
  try {
    if (referrer) referrerHost = bare(new URL(referrer).hostname);
  } catch (e) { /* not a web address: treat as no referrer */ }
  if (referrerHost === bare(window.location.hostname)) referrerHost = ""; /* reloads of this page */

  var tagged = UTM_KEYS.some(function (key) { return params.get(key); });
  var untagged = {
    utm_source: referrerHost || "direct",
    utm_medium: referrerHost ? (SEARCH_ENGINES.test(referrerHost) ? "organic" : "referral") : "none"
  };
  UTM_KEYS.forEach(function (key) {
    var input = form.elements[key];
    if (!input) return;
    var value = (params.get(key) || "").trim();
    input.value = value || (tagged ? "none" : untagged[key] || "none");
  });
  form.elements.landing_page.value = window.location.origin + window.location.pathname;
  form.elements.referrer.value = referrer || "none";

  /* ---------- Service Type: a dropdown of checkboxes ----------
     "All" ticks every service except "Other" (which needs its own text), and stays
     in step when the services are ticked one by one. The closed box shows the picked
     names, e.g. "RFR, Demands", or "All", or "Select" when nothing is picked. */
  var serviceGroup = document.getElementById("service-type");
  var multi = serviceGroup.querySelector("[data-multi]");
  var serviceBtn = document.getElementById("service-type-btn");
  var serviceList = document.getElementById("service-type-list");
  var serviceValue = serviceBtn.querySelector(".multi-value");
  var allBox = document.getElementById("service-all");
  var serviceBoxes = Array.prototype.slice.call(form.querySelectorAll('input[name="service_type"]'));
  var namedBoxes = serviceBoxes.filter(function (box) { return box.value !== "Other"; });
  var otherBox = serviceBoxes.filter(function (box) { return box.value === "Other"; })[0];

  function syncAll() {
    var count = namedBoxes.filter(function (box) { return box.checked; }).length;
    allBox.checked = count === namedBoxes.length;
    allBox.indeterminate = count > 0 && count < namedBoxes.length;
  }

  /* "Other": show a text box for the service, required only while it is shown */
  var otherField = document.getElementById("service-other-field");
  var otherInput = form.elements.service_other;
  function showOther(focus) {
    var on = !!(otherBox && otherBox.checked);
    otherField.hidden = !on;
    otherInput.disabled = !on;
    otherInput.required = on;
    if (!on) setFieldError(otherInput, "");
    if (on && focus) otherInput.focus();
  }

  function servicesMessage() {
    return serviceBoxes.some(function (box) { return box.checked; }) ? "" : "Please select at least one option.";
  }
  function validateServices() {
    var msg = servicesMessage();
    setFieldError(serviceGroup, msg);
    return !msg;
  }

  function showPicked() {
    var label = function (box) { return box.getAttribute("data-short") || box.value; };
    var picked = allBox.checked
      ? ["All"]
      : namedBoxes.filter(function (box) { return box.checked; }).map(label);
    if (otherBox && otherBox.checked) picked.push(label(otherBox));
    serviceValue.textContent = picked.length ? picked.join(", ") : serviceValue.getAttribute("data-placeholder");
    serviceValue.classList.toggle("is-empty", !picked.length);
  }

  function setOpen(open, focusButton) {
    serviceList.hidden = !open;
    serviceBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (!open && focusButton) serviceBtn.focus();
  }
  serviceBtn.addEventListener("click", function () {
    var open = serviceList.hidden;
    setOpen(open);
    if (open) allBox.focus();
  });
  /* closes on Escape, on a click elsewhere, and when focus moves on past the list */
  multi.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !serviceList.hidden) {
      event.preventDefault();
      setOpen(false, true);
    }
  });
  document.addEventListener("click", function (event) {
    if (!serviceList.hidden && !multi.contains(event.target)) setOpen(false);
  });
  multi.addEventListener("focusout", function (event) {
    if (event.relatedTarget && !multi.contains(event.relatedTarget)) setOpen(false);
  });

  allBox.addEventListener("change", function () {
    namedBoxes.forEach(function (box) { box.checked = allBox.checked; });
    allBox.indeterminate = false;
  });
  namedBoxes.forEach(function (box) { box.addEventListener("change", syncAll); });
  if (otherBox) otherBox.addEventListener("change", function () { showOther(false); });
  serviceList.addEventListener("change", function () {
    showPicked();
    if (serviceGroup.classList.contains("has-error")) validateServices();
  });
  syncAll();
  showPicked();
  showOther(false);

  /* ---------- Validation ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  /* names: letters (any language), with spaces, full stops, apostrophes and hyphens between */
  var NAME_RE = /^\p{L}[\p{L}\p{M}\s.'’-]*$/u;
  /* phone: any length (Indian, US and other numbers); only digits and + ( ) - . and spaces */
  var PHONE_RE = /^[\d\s()+.-]*\d[\d\s()+.-]*$/;

  function messageFor(input) {
    var v = input.value.trim();
    if (!v) {
      if (!input.required) return "";
      return "This field is required.";
    }
    if (input.type === "email" && !EMAIL_RE.test(v)) return "Please enter a valid email address.";
    if ((input.name === "first_name" || input.name === "last_name") && !NAME_RE.test(v)) return "Please use letters only.";
    if (input.type === "tel" && !PHONE_RE.test(v)) return "Please enter a valid phone number.";
    return "";
  }

  function setFieldError(input, msg) {
    var field = input.closest(".field");
    var errorEl = field && field.querySelector(".field-error");
    if (field) field.classList.toggle("has-error", !!msg);
    if (errorEl) errorEl.textContent = msg || "";
    input.setAttribute("aria-invalid", msg ? "true" : "false");
  }

  function validateField(input) {
    var msg = messageFor(input);
    setFieldError(input, msg);
    return !msg;
  }

  /* every visible field is checked; Phone Number is optional but must be valid when filled in */
  var checked = Array.prototype.slice.call(form.querySelectorAll('.field input:not([type="checkbox"])'));
  checked.forEach(function (input) {
    input.addEventListener("blur", function () {
      if (input.value || input.closest(".field").classList.contains("has-error")) validateField(input);
    });
    input.addEventListener("change", function () {
      if (input.closest(".field").classList.contains("has-error")) validateField(input);
    });
  });

  /* ---------- Submission ---------- */
  function payload() {
    var data = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (el.name && !el.disabled && el.type !== "checkbox") data[el.name] = el.value;
    });
    /* the ticked services, e.g. ["Medical Summary", "Other"] */
    data.service_type = serviceBoxes.filter(function (box) { return box.checked; }).map(function (box) { return box.value; });
    return data;
  }

  function setStatus(text, isError) {
    statusEl.textContent = text;
    statusEl.classList.toggle("is-error", !!isError);
  }

  function showSuccess() {
    form.hidden = true;
    success.hidden = false;
    success.classList.add("is-playing");
    success.focus();
  }

  function setBusy(busy) {
    submitBtn.disabled = busy;
    submitBtn.setAttribute("aria-busy", busy ? "true" : "false");
    submitBtn.textContent = busy ? "Sending…" : submitLabel;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    setStatus("");

    var firstInvalid = null;
    checked.forEach(function (input) {
      if (input === otherInput) return; /* checked after the services, in page order */
      if (!validateField(input) && !firstInvalid) firstInvalid = input;
    });
    if (!validateServices() && !firstInvalid) firstInvalid = serviceBtn;
    if (!validateField(otherInput) && !firstInvalid) firstInvalid = otherInput;
    if (firstInvalid) {
      setStatus("Please complete the highlighted fields.", true);
      firstInvalid.focus();
      return;
    }

    setBusy(true);
    fetch(form.getAttribute("action"), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload())
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) {
          return { status: res.status, body: body };
        });
      })
      .then(function (r) {
        if (r.status >= 200 && r.status < 300 && r.body.ok) {
          showSuccess();
          return;
        }
        if (r.body && r.body.fields) {
          var first = null;
          Object.keys(r.body.fields).forEach(function (name) {
            var input = name === "service_type" ? serviceGroup : form.elements[name];
            if (input && input.nodeType === 1) {
              setFieldError(input, r.body.fields[name]);
              if (!first) first = input;
            }
          });
          if (first) (first === serviceGroup ? serviceBtn : first).focus();
        }
        setStatus((r.body && r.body.error) || "Something went wrong sending your request. Please try again.", true);
      })
      .catch(function () {
        setStatus("We couldn't send your request. Please check your connection and try again.", true);
      })
      .then(function () {
        setBusy(false);
      });
  });
})();
