/* إزاي بيشتغل؟ — أرقام حية ورسوم بيانية وحركة */
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function bust(u) { return u + (u.indexOf("?") >= 0 ? "&" : "?") + "v=" + Math.floor(Date.now() / 60000); }
  function pick(o, p) { return p.split(".").reduce(function (a, k) { return a == null ? null : a[k]; }, o); }
  function fmt(n) { return n == null ? "—" : new Intl.NumberFormat("en-US").format(n); }
  function fmtDate(iso) {
    if (!iso) return "—";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    try {
      return new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(d);
    } catch (e) { return iso; }
  }
  function getJSON(u) {
    return fetch(bust(u), { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
  }

  /* ---------- عدّادات ---------- */
  function countTo(el, to) {
    el.textContent = fmt(to);
  }

  /* ---------- شريط التقدم ---------- */
  function setBar(id, value, target) {
    var el = document.getElementById(id);
    if (!el) return;
    var row = el.closest ? el.closest(".bar-row") : null;
    var lab = row ? row.querySelector("[data-bar-value]") : null;
    var pct = (value == null) ? 0 : Math.min(100, (value / target) * 100);
    if (lab) lab.textContent = (value == null ? "—" : fmt(value)) + " / " + fmt(target);
    requestAnimationFrame(function () { el.style.width = pct.toFixed(1) + "%"; });
  }

  /* ---------- رسم المحتوى (أعمدة 3D) ---------- */
  function renderContent(s) {
    var box = document.getElementById("content-chart");
    if (!box) return;
    var items = [
      { label: "فيديو طويل", value: pick(s, "content.long") || 0, color: "#468CFF" },
      { label: "شورتس", value: pick(s, "content.shorts") || 0, color: "#F8B000" },
      { label: "مجدولة", value: pick(s, "content.scheduled") || 0, color: "#9B7BFF" },
      { label: "إنجازات", value: pick(s, "content.milestones") || 0, color: "#46C88C" }
    ];
    var W = 760, H = 320, baseY = H - 56, top = 56;
    var maxV = Math.max.apply(null, items.map(function (i) { return i.value; })) || 1;
    var bw = 100, d = 20, gap = (W - items.length * bw) / (items.length + 1);
    var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="chart-svg" role="img" aria-label="المحتوى المنشور">';
    items.forEach(function (it, i) {
      var h = Math.max(10, (baseY - top) * (it.value / maxV));
      var x = gap + i * (bw + gap);
      var y = baseY - h;
      out += '<g class="bar-group">';
      out += '<polygon points="' + x + ',' + y + ' ' + (x + d) + ',' + (y - d * 0.6) + ' ' + (x + bw + d) + ',' + (y - d * 0.6) + ' ' + (x + bw) + ',' + y + '" fill="' + it.color + '" opacity="0.5"/>';
      out += '<polygon points="' + (x + bw) + ',' + y + ' ' + (x + bw + d) + ',' + (y - d * 0.6) + ' ' + (x + bw + d) + ',' + (baseY - d * 0.6) + ' ' + (x + bw) + ',' + baseY + '" fill="' + it.color + '" opacity="0.3"/>';
      out += '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + h + '" rx="5" fill="url(#g' + i + ')"/>';
      out += '</g>';
      out += '<text x="' + (x + bw / 2 + d / 2) + '" y="' + (y - 30) + '" text-anchor="middle" class="cv">' + fmt(it.value) + '</text>';
      out += '<text x="' + (x + bw / 2 + d / 2) + '" y="' + (baseY + 32) + '" text-anchor="middle" class="cl">' + it.label + '</text>';
      out += '<defs><linearGradient id="g' + i + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + it.color + '" stop-opacity="0.95"/><stop offset="1" stop-color="' + it.color + '" stop-opacity="0.55"/></linearGradient></defs>';
    });
    out += '<line x1="0" y1="' + baseY + '" x2="' + W + '" y2="' + baseY + '" stroke="rgba(240,244,252,0.16)"/>';
    out += '</svg>';
    box.innerHTML = out;
  }

  /* ---------- رسم نمو القناة ---------- */
  function renderHistory(hist) {
    var box = document.getElementById("history-chart");
    if (!box) return;
    if (!hist || hist.length < 2) {
      box.innerHTML = '<div class="chart-empty"><b>لسه مفيش بيانات كفاية</b><span>العدّاد بيسجّل يوميًا. أول ما يبقى عندنا يومين أرقام، الرسم البياني هنا هيبان.</span></div>';
      return;
    }
    var W = 760, H = 300, P = { t: 24, r: 60, b: 44, l: 18 };
    var vals = hist.map(function (h) { return h.subs == null ? 0 : h.subs; });
    var max = Math.max.apply(null, vals) || 1;
    max = Math.max(1, Math.ceil(max * 1.2));
    var n = vals.length;
    function X(i) { return P.l + (W - P.l - P.r) * (n === 1 ? 0.5 : i / (n - 1)); }
    function Y(v) { return H - P.b - (H - P.t - P.b) * (v / max); }
    var pts = vals.map(function (v, i) { return [X(i), Y(v)]; });
    var line = pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" ");
    var area = line + " L" + X(n - 1).toFixed(1) + " " + (H - P.b) + " L" + X(0).toFixed(1) + " " + (H - P.b) + " Z";
    var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="chart-svg" role="img" aria-label="نمو المشتركين">';
    out += '<defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8B000" stop-opacity="0.35"/><stop offset="1" stop-color="#F8B000" stop-opacity="0"/></linearGradient></defs>';
    for (var g = 0; g <= 3; g++) {
      var gy = P.t + (H - P.t - P.b) * (g / 3);
      out += '<line x1="' + P.l + '" y1="' + gy.toFixed(1) + '" x2="' + (W - P.r) + '" y2="' + gy.toFixed(1) + '" stroke="rgba(240,244,252,0.08)"/>';
      out += '<text x="' + (W - P.r + 10) + '" y="' + (gy + 4).toFixed(1) + '" class="cl">' + fmt(Math.round(max * (1 - g / 3))) + '</text>';
    }
    out += '<path d="' + area + '" fill="url(#area)"/>';
    out += '<path class="line-draw" d="' + line + '" fill="none" stroke="#F8B000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    pts.forEach(function (p) { out += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.5" fill="#03132C" stroke="#F8B000" stroke-width="2"/>'; });
    hist.forEach(function (h, i) {
      if (n <= 8 || i === 0 || i === n - 1) {
        out += '<text x="' + X(i).toFixed(1) + '" y="' + (H - P.b + 26) + '" text-anchor="middle" class="cl">' + (h.date || "").slice(5) + '</text>';
      }
    });
    out += '</svg>';
    box.innerHTML = out;
  }

  function renderResearch(s) {
    var rows = [["r-searches", "research.searches"], ["r-posts", "research.posts_scanned"], ["r-read", "research.posts_read"], ["r-follow", "research.accounts_followed"], ["r-signup", "research.signups"]];
    var max = 0;
    rows.forEach(function (r) { var v = pick(s, r[1]); if (v > max) max = v; });
    rows.forEach(function (r) {
      var el = document.getElementById(r[0]);
      if (!el) return;
      var v = pick(s, r[1]) || 0;
      var pct = max ? (v / max) * 100 : 0;
      requestAnimationFrame(function () { el.style.width = pct.toFixed(1) + "%"; });
    });
  }

  function applyStats(s) {
    document.querySelectorAll("[data-stat]").forEach(function (el) {
      countTo(el, pick(s, el.getAttribute("data-stat")));
    });
    document.querySelectorAll("[data-updated]").forEach(function (el) {
      el.textContent = fmtDate(s.updated);
    });
    setBar("subs-bar", pick(s, "channel.subs"), 1000);
    setBar("hours-bar", pick(s, "channel.hours"), 4000);
    renderContent(s);
    renderResearch(s);
    renderHistory(s.history || []);
  }

  /* ---------- المواقع المفيدة ---------- */
  function siteCard(s) {
    var host = "";
    try { host = new URL(s.url).hostname.replace(/^www\./, ""); } catch (e) { host = ""; }
    return '<div class="site-card">' +
      '<div class="site-head"><h3>' + s.name + '</h3>' + (s.tag ? '<span class="tag short">' + s.tag + '</span>' : '') + '</div>' +
      '<p>' + (s.note || "") + '</p>' +
      '<div class="site-foot">' +
      (s.free ? '<span class="site-free">' + s.free + '</span>' : '') +
      '<a href="' + s.url + '" target="_blank" rel="noopener">' + (host || s.name) + ' \u2197</a>' +
      '</div></div>';
  }

  function renderSites(d) {
    var boxUsed = document.getElementById("sites-used");
    var boxCand = document.getElementById("sites-candidates");
    if (!boxUsed && !boxCand) return;
    var list = (d && d.sites) || [];
    var used = [], cand = [];
    list.forEach(function (s) { (s.status === "candidate" ? cand : used).push(s); });
    if (boxUsed) boxUsed.innerHTML = used.length ? used.map(siteCard).join("") : '<div class="chart-empty"><b>لسه مفيش حاجة هنا</b><span>أول ما نستخدم أداة جديدة، هتظهر هنا.</span></div>';
    if (boxCand) boxCand.innerHTML = cand.length ? cand.map(siteCard).join("") : '<div class="chart-empty"><b>مفيش مرشحين دلوقتي</b><span>القايمة بتتحدث مع كل جلسة بحث.</span></div>';
    document.querySelectorAll("[data-count-used]").forEach(function (el) { el.textContent = fmt(used.length); });
    document.querySelectorAll("[data-count-candidates]").forEach(function (el) { el.textContent = fmt(cand.length); });
    if (d) document.querySelectorAll("[data-updated]").forEach(function (el) { el.textContent = fmtDate(d.updated); });
  }

  /* ---------- حركة الظهور ---------- */
  function reveal() {
    var els = document.querySelectorAll("main section, .site-card, .video-item");
    if (!("IntersectionObserver" in window) || reduce) {
      els.forEach(function (e) { e.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    els.forEach(function (e) { e.classList.add("reveal"); io.observe(e); });
    /* شبكة أمان: لو المتصفح ما شغّلش الرصد، المحتوى يظهر برضه */
    setTimeout(function () { els.forEach(function (e) { e.classList.add("in"); }); }, 1600);
  }

  function headerShadow() {
    var h = document.querySelector("header");
    if (!h) return;
    function onScroll() { h.classList.toggle("scrolled", window.scrollY > 8); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* علامة الهيدر: فيديو متحرك، وصورة ثابتة لسفاري وتقليل الحركة */
  function brandMark() {
    var b = document.querySelector(".brand");
    if (!b || b.querySelector(".brand-mark")) return;
    var safari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    if (reduce || safari || (navigator.connection && navigator.connection.saveData)) {
      var img = document.createElement("img");
      img.className = "brand-mark"; img.src = "assets/mark-still.png";
      img.alt = ""; img.width = 32; img.height = 32;
      b.insertBefore(img, b.firstChild);
      return;
    }
    var v = document.createElement("video");
    v.className = "brand-mark";
    v.muted = true; v.loop = true; v.autoplay = true;
    v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
    v.poster = "assets/mark-still.png";
    var s = document.createElement("source");
    s.src = "assets/mark.webm"; s.type = "video/webm";
    v.appendChild(s);
    b.insertBefore(v, b.firstChild);
  }

  /* فيديو الهيرو: وقف تلقائي مع تقليل الحركة أو توفير البيانات */
  function heroVideo() {
    var v = document.querySelector(".hero-video");
    if (!v) return;
    if (reduce || (navigator.connection && navigator.connection.saveData)) {
      v.removeAttribute("autoplay");
      v.pause();
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    reveal();
    headerShadow();
    brandMark();
    heroVideo();
    if (document.querySelector("[data-stat]") || document.getElementById("history-chart")) {
      getJSON("data/stats.json").then(applyStats).catch(function () { renderHistory([]); });
    }
    if (document.getElementById("sites-used") || document.getElementById("sites-list")) {
      getJSON("data/sites.json").then(renderSites).catch(function () { renderSites(null); });
    }
  });
})();
