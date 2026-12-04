/* Checklist "Incluso em todos os planos" — Jardel Costa Nutri
   Adaptado de um componente de checklist animado: anéis desenham, ✓ marcam em sequência,
   a barra enche até 100% e o selo "Tudo incluso" aparece. Roda uma vez, quando o quadro
   entra na tela. Sem JavaScript ou com "reduzir movimento", a lista já aparece completa. */
(function () {
  'use strict';
  var box = document.getElementById('incluso');
  if (!box || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var rows = [].slice.call(box.querySelectorAll('.ck-row'));
  var fill = box.querySelector('.ck-fill');
  var pct = box.querySelector('.ck-pct');
  var stamp = box.querySelector('.ck-stamp');
  var N = rows.length;
  if (!N || !fill || !pct || !stamp) return;

  // Se o quadro já está à vista (ex.: recarregou no meio da página), deixa pronto.
  if (box.getBoundingClientRect().top < window.innerHeight * 0.85) return;

  box.classList.add('ck-armed');
  pct.textContent = '0%';

  var START = 350, STEP = 420, COUNT = 400;

  function count(from, to) {
    var t0 = performance.now();
    function tick(now) {
      var p = Math.min(1, (now - t0) / COUNT);
      pct.textContent = Math.round(from + (to - from) * p) + '%';
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function run() {
    var done = 0;
    rows.forEach(function (row, i) {
      setTimeout(function () {
        row.classList.add('ck-on');
        var from = done / N * 100;
        done = i + 1;
        var to = done / N * 100;
        fill.style.transform = 'scaleX(' + (to / 100) + ')';
        count(from, to);
      }, START + i * STEP);
    });
    setTimeout(function () { stamp.classList.add('ck-pop'); }, START + N * STEP + 200);
  }

  var io = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    run();
  }, { threshold: 0.45 });
  io.observe(box);
})();
