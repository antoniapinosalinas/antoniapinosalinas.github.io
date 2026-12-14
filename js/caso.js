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

// Piezas del caso: arquetipos en pestañas, mapa con quiebres, onboarding paso a paso y tarjetas que se dan vuelta.
(function () {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const base = '../img/casos/autodeterminacion/';

  // una imagen "se dibuja" de izquierda a derecha cuando aparece en pantalla
  function dibujar(img) {
    if (quieto) return;
    img.classList.remove('dibujar');
    void img.offsetWidth; // reinicia la animación
    img.classList.add('dibujar');
  }

  // ---------- arquetipos ----------
  const tabs = Array.from(document.querySelectorAll('.pestanas [role="tab"]'));
  const jm = document.getElementById('jm-img');
  const jmGrande = document.getElementById('jm-grande');
  const mapas = {
    camila: { src: 'jm-camila.webp', w: 2400, h: 1282, alt: 'Journey map de Camila: sus momentos, cómo se siente en cada paso, qué piensa, qué hace y qué le cuesta, con los quiebres marcados en naranjo.' },
    matias: { src: 'jm-matias.webp', w: 2400, h: 1282, alt: 'Journey map de Matías: sus momentos, cómo se siente en cada paso, qué piensa, qué hace y qué le cuesta, con los quiebres marcados en naranjo.' },
    tomas: { src: 'jm-tomas.webp', w: 1812, h: 1594, alt: 'Journey map de Tomás: antes de acercarse, lo descubre, lo deja para después, duda si declarar y sigue afuera, con lo que le cuesta y las oportunidades.' }
  };
  // se cargan antes para que el cambio sea inmediato
  Object.keys(mapas).forEach(function (k) { const i = new Image(); i.src = base + mapas[k].src; });

  function elegir(tab, foco) {
    tabs.forEach(function (t) {
      const si = t === tab;
      t.setAttribute('aria-selected', si ? 'true' : 'false');
      t.tabIndex = si ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !si;
    });
    if (foco) tab.focus();
    const m = mapas[tab.id.slice(2)];
    if (jm && m) {
      jm.src = base + m.src; jm.width = m.w; jm.height = m.h; jm.alt = m.alt;
      jmGrande.href = base + m.src;
      dibujar(jm);
    }
  }
  tabs.forEach(function (t, n) {
    t.addEventListener('click', function () { elegir(t, false); });
    t.addEventListener('keydown', function (e) {
      let i = null;
      if (e.key === 'ArrowRight') i = (n + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') i = (n - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') i = 0;
      else if (e.key === 'End') i = tabs.length - 1;
      if (i === null) return;
      e.preventDefault();
      elegir(tabs[i], true);
    });
  });

  if (jm && 'IntersectionObserver' in window && !quieto) {
    jm.style.clipPath = 'inset(0 100% 0 0)';
    const io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { jm.style.clipPath = ''; dibujar(jm); io.disconnect(); }
    }, { rootMargin: '0px 0px -20% 0px' });
    io.observe(jm);
  }

  // ---------- quiebres del mapa ----------
  const qBotones = Array.from(document.querySelectorAll('.q-boton'));
  const qPuntos = Array.from(document.querySelectorAll('.punto-mapa'));
  const qItems = Array.from(document.querySelectorAll('.q-item'));
  function quiebre(q) {
    qBotones.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.q === q ? 'true' : 'false'); });
    qPuntos.forEach(function (p) { p.classList.toggle('activo', p.dataset.q === q); });
    qItems.forEach(function (it) { it.hidden = it.dataset.q !== q; });
  }
  qBotones.forEach(function (b) { b.addEventListener('click', function () { quiebre(b.dataset.q); }); });
  qPuntos.forEach(function (p) {
    p.addEventListener('click', function () {
      quiebre(p.dataset.q);
      const b = qBotones.find(function (x) { return x.dataset.q === p.dataset.q; });
      // en celular el detalle queda bajo el mapa: se acerca para que se vea
      const d = document.querySelector('.q-detalle');
      if (d && d.getBoundingClientRect().top > innerHeight - 120) d.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'nearest' });
      if (b) b.blur();
    });
  });
  if (qBotones.length) quiebre('1');

  // ---------- onboarding ----------
  const pasos = [
    ['Bienvenida', 'Cuatro preguntas cortas. Se pueden saltar y no pide diagnóstico.', 'Pantalla de bienvenida del onboarding.'],
    ['La información', 'Texto claro, lectura fácil, pictogramas o escuchar. Se puede elegir más de una.', 'Pantalla «¿Cómo prefieres la información?» con cuatro opciones: texto claro, lectura fácil, con pictogramas y escuchar.'],
    ['Cuánto ver', 'Un paso a la vez o todo el proceso de una vez.', 'Pantalla que pregunta cuánto mostrar: un paso a la vez o todo el proceso.'],
    ['Colores', 'Suaves, alto contraste o como en su dispositivo. Sin animaciones ni sonidos automáticos.', 'Pantalla de colores con tres opciones: suaves, alto contraste o como en mi dispositivo.'],
    ['Tu momento', 'Aún no entra, ya está en el programa o prefiere no decir. Solo cambia el orden de los temas.', 'Pantalla «Tu momento» con tres opciones: aún no entro, ya estoy en PUCV Inclusiva o prefiero no decir.'],
    ['Así quedó tu web', 'Un resumen con la opción de cambiar cada cosa. Se guarda solo en ese navegador, sin cuenta.', 'Pantalla «Así quedó tu web» con el resumen de lo elegido y botones para cambiar cada cosa.']
  ];
  const obImg = document.getElementById('ob-img');
  if (obImg) {
    pasos.forEach(function (p, n) { const i = new Image(); i.src = base + 'onboarding-' + (n + 1) + '.webp'; });
    const obPaso = document.getElementById('ob-paso');
    const obTitulo = document.getElementById('ob-titulo');
    const obDesc = document.getElementById('ob-desc');
    const atras = document.getElementById('ob-atras');
    const sig = document.getElementById('ob-sig');
    const puntos = Array.from(document.querySelectorAll('.ob-puntos span'));
    let paso = 0;
    function mostrar(n) {
      const conFoco = document.activeElement;
      paso = Math.max(0, Math.min(pasos.length - 1, n));
      obImg.src = base + 'onboarding-' + (paso + 1) + '.webp';
      obImg.alt = pasos[paso][2];
      obImg.classList.remove('cambia'); void obImg.offsetWidth; obImg.classList.add('cambia');
      obPaso.textContent = 'paso ' + (paso + 1) + ' de ' + pasos.length;
      obTitulo.textContent = pasos[paso][0];
      obDesc.textContent = pasos[paso][1];
      puntos.forEach(function (s, i) { s.classList.toggle('si', i <= paso); });
      atras.disabled = paso === 0;
      sig.disabled = paso === pasos.length - 1;
      // si el botón con foco se desactiva, el foco pasa al otro
      if ((conFoco === sig || conFoco === atras) && conFoco.disabled) (conFoco === sig ? atras : sig).focus();
    }
    atras.addEventListener('click', function () { mostrar(paso - 1); });
    sig.addEventListener('click', function () { mostrar(paso + 1); });
    mostrar(0);
  }

  // ---------- tarjetas ----------
  document.querySelectorAll('.carta').forEach(function (c) {
    c.addEventListener('click', function () {
      c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    });
  });
})();
