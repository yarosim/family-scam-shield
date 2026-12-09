/* First-party visit notes. Reads utm_* from the query string and document.referrer,
   keeps them in sessionStorage for this tab, and copies them into hidden fields
   named utm and source on every form. No cookies and no third-party requests. */
(function () {
  var STORAGE_KEY = "fss_visit";
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  var MAX_VALUE = 200;
  var MAX_REFERRER = 500;

  function clean(value, max) {
    return String(value == null ? "" : value).replace(/[\u0000-\u001F\u007F]/g, "").slice(0, max);
  }

  function readStore() {
    try {
      var parsed = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
      if (parsed && typeof parsed === "object") return parsed;
    } catch (e) { /* ignore a broken store */ }
    return {};
  }

  function writeStore(data) {
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) { /* private mode */ }
  }

  var params = new URLSearchParams(window.location.search);
  var found = {};
  UTM_KEYS.forEach(function (key) {
    var value = params.get(key);
    if (value) found[key] = clean(value, MAX_VALUE);
  });

  var stored = readStore();
  if (!stored.utm || typeof stored.utm !== "object") stored.utm = {};
  if (Object.keys(found).length) {
    UTM_KEYS.forEach(function (key) {
      if (found[key]) stored.utm[key] = found[key];
    });
  }
  if (!Object.prototype.hasOwnProperty.call(stored, "referrer")) {
    stored.referrer = clean(document.referrer || "", MAX_REFERRER);
  }
  writeStore(stored);

  var utmParams = new URLSearchParams();
  UTM_KEYS.forEach(function (key) {
    if (stored.utm[key]) utmParams.set(key, stored.utm[key]);
  });
  var utmValue = utmParams.toString();
  var sourceValue = stored.referrer || "";

  function ensure(form, name) {
    var field = form.querySelector('input[type="hidden"][name="' + name + '"]');
    if (!field) {
      field = document.createElement("input");
      field.type = "hidden";
      field.name = name;
      form.appendChild(field);
    }
    return field;
  }

  document.querySelectorAll("form").forEach(function (form) {
    ensure(form, "utm").value = utmValue;
    ensure(form, "source").value = sourceValue;
  });
})();
