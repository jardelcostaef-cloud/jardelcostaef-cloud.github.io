/* Gordinho do iPhone — app.js | desenvolvido por @flowbotics.ia */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  root.classList.remove("no-js");
  var WA = "5587996288072";
  var STORE = { lat: -8.6616219, lng: -36.3225193 };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function waLink(msg) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg); }
  function openSafe(url) { var a = d.createElement("a"); a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; d.body.appendChild(a); a.click(); a.remove(); }

  /* header ao rolar + barra fixa no celular */
  var hdr = $(".hdr"), mbar = $("#mbar"), hero = $("#inicio");
  function onScroll() {
    var y = window.scrollY || 0;
    if (hdr) hdr.classList.toggle("is-scrolled", y > 8);
    if (mbar && hero) mbar.classList.toggle("is-on", y > hero.offsetHeight * 0.6);
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* revelar ao rolar */
  var rv = $$(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add("in"); });

  /* carrossel da vitrine */
  var slides = $$(".slide"), dots = $$(".dot"), cur = 0, timer;
  function go(i) {
    cur = (i + slides.length) % slides.length;
    slides.forEach(function (s, k) { var on = k === cur; s.classList.toggle("is-on", on); s.tabIndex = on ? 0 : -1; });
    dots.forEach(function (b, k) { var on = k === cur; b.classList.toggle("is-on", on); if (on) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
  }
  function play() { if (reduce || slides.length < 2) return; clearInterval(timer); timer = setInterval(function () { if (!d.hidden) go(cur + 1); }, 4200); }
  dots.forEach(function (b, k) { b.addEventListener("click", function () { go(k); play(); }); });
  var stage = $("#carrossel");
  if (stage) {
    stage.addEventListener("mouseenter", function () { clearInterval(timer); });
    stage.addEventListener("mouseleave", play);
    var sx = null;
    stage.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener("touchend", function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); play(); } sx = null; }, { passive: true });
  }
  play();

  /* filtro + busca de produtos */
  var tabs = $$(".tab"), prods = $$(".prod"), q = $("#busca"), empty = $("#vazio"), filt = "all";
  function norm(s) { return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim(); }
  function apply() {
    var term = norm(q ? q.value : ""), n = 0;
    prods.forEach(function (p) {
      var ok = (filt === "all" || p.getAttribute("data-cat") === filt) && (!term || norm(p.getAttribute("data-k")).indexOf(term) > -1);
      p.hidden = !ok; if (ok) n++;
    });
    if (empty) empty.classList.toggle("is-on", n === 0);
    var g = $("#grade"); if (g) g.scrollLeft = 0;
  }
  function setFilter(f) { filt = f; tabs.forEach(function (t) { t.setAttribute("aria-pressed", String(t.getAttribute("data-f") === f)); }); apply(); }
  tabs.forEach(function (t) { t.addEventListener("click", function () { setFilter(t.getAttribute("data-f")); }); });
  if (q) q.addEventListener("input", apply);
  $$("[data-go]").forEach(function (a) { a.addEventListener("click", function () { setFilter(a.getAttribute("data-go")); }); });

  /* simulador de troca -> WhatsApp */
  var form = $("#form-troca");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var clean = function (v) { return String(v || "").replace(/[<>]/g, "").slice(0, 40).trim(); };
    var tenho = clean($("#f-tenho").value), quero = clean($("#f-quero").value), bat = clean($("#f-bat").value);
    if (!tenho) { $("#f-tenho").focus(); return; }
    var msg = "Olá, Gordinho do iPhone! Quero avaliar meu iPhone na troca.\n\n" +
      "• Meu aparelho: " + tenho + "\n" +
      "• Saúde da bateria: " + (bat || "não sei") + "\n" +
      "• Quero: " + (quero || "quero sugestões");
    openSafe(waLink(msg));
  });

  /* mapa: só carrega o Google Maps quando o cliente pede (mais rápido e privado) */
  var fac = $("#map-load");
  if (fac) fac.addEventListener("click", function () {
    var f = d.createElement("iframe");
    f.src = fac.getAttribute("data-src");
    f.title = "Mapa da loja Gordinho do iPhone em Lajedo-PE";
    f.loading = "lazy";
    f.referrerPolicy = "no-referrer-when-downgrade";
    f.setAttribute("allowfullscreen", "");
    fac.replaceWith(f);
  });

  /* aberto agora? (horário de Recife) */
  var st = $("#status");
  try {
    var parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Recife", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    var get = function (t) { var p = parts.filter(function (x) { return x.type === t; })[0]; return p ? p.value : ""; };
    var dow = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
    var mins = (parseInt(get("hour"), 10) % 24) * 60 + parseInt(get("minute"), 10);
    var open = dow >= 1 && dow <= 6 && mins >= 540 && mins < 1080;
    var row = $('.hours tr[data-d="' + dow + '"]'); if (row) row.classList.add("today");
    if (st) {
      var txt;
      if (open) txt = "Aberto agora · fecha às 18h";
      else if (dow >= 1 && dow <= 6 && mins < 540) txt = "Fechado · abre hoje às 9h";
      else if (dow === 6 || dow === 0) txt = "Fechado · abre segunda às 9h";
      else txt = "Fechado · abre amanhã às 9h";
      st.classList.add(open ? "open" : "closed");
      $("span", st).textContent = txt;
    }
  } catch (err) { /* mantém o texto padrão */ }

  /* distância até a loja (geolocalização, nada é enviado a servidor) */
  var bd = $("#btn-dist"), out = $("#dist");
  function km(a, b) {
    var R = 6371, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r;
    var h = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  if (bd && out) bd.addEventListener("click", function () {
    if (!("geolocation" in navigator)) { out.textContent = "Seu navegador não permite localização. Use um dos botões de rota acima."; return; }
    out.textContent = "Buscando sua localização…";
    navigator.geolocation.getCurrentPosition(function (p) {
      var me = { lat: p.coords.latitude, lng: p.coords.longitude };
      var dist = km(me, STORE) * 1.3; /* fator de rua */
      var txt = dist < 1 ? Math.round(dist * 1000) + " m" : dist.toFixed(dist < 10 ? 1 : 0).replace(".", ",") + " km";
      var walk = dist < 2.5 ? " · uns " + Math.max(1, Math.round(dist / 4.8 * 60)) + " min a pé" : "";
      var car = " · cerca de " + Math.max(1, Math.round(dist / (dist < 8 ? 25 : 60) * 60)) + " min de carro";
      out.textContent = "";
      var b = d.createElement("b"); b.textContent = txt; out.appendChild(d.createTextNode("Você está a ~")); out.appendChild(b);
      out.appendChild(d.createTextNode(" da loja" + walk + car + "."));
      var g = $('.routes a[href*="google.com/maps/dir"]');
      if (g) g.href = "https://www.google.com/maps/dir/?api=1&origin=" + me.lat.toFixed(5) + "," + me.lng.toFixed(5) + "&destination=" + STORE.lat + "," + STORE.lng;
    }, function () {
      out.textContent = "Não foi possível pegar sua localização. Toque em Google Maps, Apple Mapas ou Waze para a rota.";
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  });
})();
