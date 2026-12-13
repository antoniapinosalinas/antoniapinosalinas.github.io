// Píldora flotante: muestra en qué parte del caso vas y deja saltar a cualquier parte.
(function () {
  const pildora = document.querySelector('.pildora');
  if (!pildora) return;
  const partes = Array.from(document.querySelectorAll('.parte'));
  const items = Array.from(pildora.querySelectorAll('.puntos li'));
  const avance = pildora.querySelector('.puntos');
  const actual = pildora.querySelector('.actual');
  const cuenta = pildora.querySelector('.cuenta');
  const corta = pildora.querySelector('.corta');
  const total = partes.length;
  let antes = -2;

  function nombre(i) {
    const h = partes[i].querySelector('h2');
    return h ? h.textContent.trim() : '';
  }

  function revisar() {
    const linea = innerHeight * 0.45;
    let i = -1;
    partes.forEach(function (p, n) { if (p.getBoundingClientRect().top <= linea) i = n; });
    // al llegar al final, la última parte queda marcada
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = total - 1;
    if (i === antes) return;
    antes = i;

    pildora.classList.toggle('ver', i >= 0);
    items.forEach(function (li, n) {
      li.classList.toggle('hecho', n < i);
      li.classList.toggle('aqui', n === i);
      const a = li.querySelector('a');
      if (n === i) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
    });
    if (i >= 0) {
      actual.textContent = nombre(i);
      cuenta.textContent = (i + 1) + ' de ' + total;
      corta.textContent = (i + 1) + '/' + total;
      const a0 = items[0].querySelector('a');
      const ai = items[i].querySelector('a');
      const largo = (ai.getBoundingClientRect().left - a0.getBoundingClientRect().left);
      avance.style.setProperty('--avance', Math.max(0, largo) + 'px');
    }
  }

  let pendiente = false;
  function pedir() {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(function () { pendiente = false; revisar(); });
  }
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', function () { antes = -2; pedir(); });
  revisar();

  // la parte clave del hallazgo se rodea a mano al llegar a ella
  const rodeos = document.querySelectorAll('.rodea');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -25% 0px' });
    rodeos.forEach(function (r) { io.observe(r); });
  } else {
    rodeos.forEach(function (r) { r.classList.add('visible'); });
  }
})();
