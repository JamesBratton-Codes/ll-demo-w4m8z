/* Reads window.SITE_CONFIG (config.js) and fills the page. No dependencies. */
(function () {
  var c = window.SITE_CONFIG;
  if (!c) { console.error("config.js missing or invalid"); return; }

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ----- <head> / SEO -----
  var m = c.meta || {};
  var setMeta = function (attr, key, val) {
    if (!val) return;
    var el = $('meta[' + attr + '="' + key + '"]');
    if (!el) { el = document.createElement("meta"); el.setAttribute(attr, key); document.head.appendChild(el); }
    el.setAttribute("content", val);
  };
  document.title = m.title || c.brand;
  setMeta("name", "description", m.description);
  setMeta("name", "theme-color", m.themeColor);
  setMeta("property", "og:type", "website");
  setMeta("property", "og:site_name", c.brand);
  setMeta("property", "og:title", m.title);
  setMeta("property", "og:description", m.description);
  setMeta("property", "og:url", m.url);
  setMeta("property", "og:image", m.image);
  setMeta("name", "twitter:card", m.image ? "summary_large_image" : "summary");
  setMeta("name", "twitter:title", m.title);
  setMeta("name", "twitter:description", m.description);
  setMeta("name", "twitter:image", m.image);
  setMeta("name", "twitter:site", m.twitterHandle);
  if (m.url) {
    var link = $('link[rel="canonical"]');
    if (!link) { link = document.createElement("link"); link.rel = "canonical"; document.head.appendChild(link); }
    link.href = m.url;
  }

  // ----- text + images -----
  $$("[data-text]").forEach(function (el) { el.textContent = c[el.dataset.text] || ""; });
  $$("[data-bind]").forEach(function (el) {
    var src = c[el.dataset.bind];
    if (!src) { el.hidden = true; return; }
    el.src = src;
    if (el.dataset.alt) el.alt = c[el.dataset.alt] || "";
  });
  var bd = $("[data-backdrop]");
  if (bd && c.backdrop) bd.style.backgroundImage = "url('" + c.backdrop + "')";

  // CTAs
  var bindBtn = function (el, cfg) {
    if (!cfg || !cfg.label) { el.hidden = true; return; }
    el.textContent = cfg.label;
    el.href = cfg.href;
    if (/^https?:/.test(cfg.href)) { el.target = "_blank"; el.rel = "noopener noreferrer"; }
  };
  bindBtn($("[data-cta]"), c.cta);
  bindBtn($("[data-cta2]"), c.secondaryCta);

  // Mottos
  // Gold line icons, drawn with the text colour's stroke so they stay crisp at any size.
  var ICONS = {
    precision: '<path d="M4 20V4l16 16z"/><path d="M8 16v-4.5l4.5 4.5z"/><path d="M4 8h2M4 12h2M8 20v-2M12 20v-2"/>',
    time: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'
  };
  var mottos = $("[data-mottos]");
  (c.mottos || []).forEach(function (m) {
    if (typeof m === "string") m = { text: m };
    var li = document.createElement("li");
    if (m.icon && ICONS[m.icon]) {
      li.insertAdjacentHTML("beforeend",
        '<svg class="mottos__icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" ' +
        'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ICONS[m.icon] + "</svg>");
    }
    var span = document.createElement("span");
    span.textContent = m.text;
    li.appendChild(span);
    mottos.appendChild(li);
  });

  // Socials
  $$("[data-socials]").forEach(function (ul) {
    (c.socials || []).forEach(function (s) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = s.url; a.target = "_blank"; a.rel = "noopener noreferrer";
      a.setAttribute("aria-label", s.name); a.title = s.name;
      var img = document.createElement("img");
      img.src = s.icon; img.alt = ""; img.width = 20; img.height = 20;
      a.appendChild(img); li.appendChild(a); ul.appendChild(li);
    });
  });

  // Newest X post as a thin strip in the site's own style. Data: data/latest-post.json (GitHub job).
  var feed = $("[data-feed]");
  var lp = c.latestPost;
  if (feed && lp && lp.dataUrl) {
    fetch(lp.dataUrl + "?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        if (!d || !/^\d+$/.test(String(d.id))) throw new Error("no post id");
        var handle = d.handle || lp.handle;
        var a = document.createElement("a");
        a.className = "feed__link";
        a.href = "https://x.com/" + handle + "/status/" + d.id;
        a.target = "_blank"; a.rel = "noopener noreferrer";

        var label = document.createElement("span");
        label.className = "feed__label";
        a.setAttribute("aria-label", "Latest post on X from @" + handle);
        var logo = document.createElement("img");
        logo.className = "feed__logo";
        logo.src = "assets/icons/x.svg"; logo.alt = ""; logo.width = 14; logo.height = 14;
        label.appendChild(logo);
        var dash = document.createElement("span");
        dash.className = "feed__dash"; dash.setAttribute("aria-hidden", "true"); dash.textContent = "-";
        label.appendChild(dash);

        var text = document.createElement("span");
        text.className = "feed__text";
        text.textContent = (d.text || "New post from @" + handle).replace(/\s+/g, " ");

        var more = document.createElement("span");
        more.className = "feed__more";
        more.setAttribute("aria-hidden", "true");
        more.textContent = "→";

        a.appendChild(label); a.appendChild(text); a.appendChild(more);
        feed.appendChild(a);
        feed.hidden = false;
      })
      .catch(function () { /* no saved post yet: leave the strip hidden */ });
  }

  // Footer
  var f = $("[data-footer]");
  if (f) f.textContent = String(c.footer || "").replace("{year}", new Date().getFullYear());

  // Entrance animation
  var copy = $(".hero__copy");
  Array.prototype.forEach.call(copy.children, function (el, i) { el.style.setProperty("--i", i); });
  copy.classList.add("reveal");
  $(".hero__visual").classList.add("reveal-visual");
})();
