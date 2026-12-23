// Piezas de los casos cortos: el journey que se recorre por pasos y el prototipo por pantallas.
// Sin JavaScript se ve todo el contenido, uno debajo de otro.
(function () {
  function recorrer(raiz, botones, fichas, inicio) {
    const atras = raiz.querySelector('[data-atras]');
    const sig = raiz.querySelector('[data-sig]');
    const caja = fichas[0].parentNode;
    let i = inicio;
    function ver(k) {
      i = Math.max(0, Math.min(fichas.length - 1, k));
      fichas.forEach(function (f, j) { f.hidden = j !== i; });
      botones.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      const foco = document.activeElement;
      atras.disabled = i === 0;
      sig.disabled = i === fichas.length - 1;
      if (foco && foco.disabled) (foco === sig ? atras : sig).focus();
    }
    botones.forEach(function (b, j) { b.addEventListener('click', function () { ver(j); }); });
    atras.addEventListener('click', function () { ver(i - 1); });
    sig.addEventListener('click', function () { ver(i + 1); });
    raiz.querySelectorAll('[data-controles]').forEach(function (c) { c.hidden = false; });
    ver(inicio);
    caja.setAttribute('aria-live', 'polite');
  }
  document.querySelectorAll('.viaje').forEach(function (v) {
    recorrer(v, Array.from(v.querySelectorAll('.v-boton')), Array.from(v.querySelectorAll('.v-ficha')), Number(v.dataset.inicio || 0));
  });
  document.querySelectorAll('.proto').forEach(function (p) {
    recorrer(p, Array.from(p.querySelectorAll('.p-mini')), Array.from(p.querySelectorAll('.p-paso')), 0);
  });
})();
