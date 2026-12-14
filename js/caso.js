// Página de caso: videos en loop que se pueden pausar, quiebres que se eligen,
// onboarding paso a paso, tarjetas que se dan vuelta y trazos a mano que se dibujan al llegar.
(function () {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hayIO = 'IntersectionObserver' in window;
  const base = '../img/casos/autodeterminacion/';

  // ---------- trazos a mano (subrayado de cada etapa y la frase rodeada) ----------
  const trazos = document.querySelectorAll('.parte h2, .rodea');
  if (hayIO && !quieto) {
    const io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -20% 0px' });
    trazos.forEach(function (t) { io.observe(t); });
  } else {
    trazos.forEach(function (t) { t.classList.add('visible'); });
  }

  // ---------- videos ----------
  // Corren en loop solo mientras se ven. Con "reducir movimiento" quedan quietos en el último cuadro.
  document.querySelectorAll('figure.video').forEach(function (fig) {
    const v = fig.querySelector('video');
    const b = fig.querySelector('.pausa');
    if (!v || !b) return;
    let pausadoAMano = quieto;
    let enPantalla = false;
    if (quieto) { v.poster = v.dataset.fin; v.removeAttribute('loop'); }
    function rotulo() { b.textContent = v.paused ? 'reproducir' : 'pausar'; }
    function seguir() {
      if (enPantalla && !pausadoAMano) {
        const p = v.play(); if (p && p.catch) p.catch(function () {});
      } else if (!v.paused) v.pause();
    }
    v.addEventListener('play', rotulo);
    v.addEventListener('pause', rotulo);
    b.addEventListener('click', function () {
      pausadoAMano = !v.paused;
      if (v.paused) { if (quieto) v.loop = true; v.play(); } else v.pause();
    });
    if (hayIO) {
      new IntersectionObserver(function (es) {
        enPantalla = es[0].isIntersecting;
        if (enPantalla && v.preload === 'none') v.preload = 'auto';
        seguir();
      }, { threshold: 0.25 }).observe(v);
    } else { enPantalla = true; seguir(); }
    rotulo();
  });

  // ---------- quiebres ----------
  const qLista = document.querySelector('.q-lista');
  const qBotones = Array.from(document.querySelectorAll('.q-boton'));
  const qItems = Array.from(document.querySelectorAll('.q-item'));
  qBotones.forEach(function (b) {
    b.addEventListener('click', function () {
      if (qLista) qLista.classList.remove('llaman');
      qBotones.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      qItems.forEach(function (it) { it.hidden = it.dataset.q !== b.dataset.q; });
    });
  });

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
  const cartas = document.querySelector('.cartas');
  document.querySelectorAll('.carta').forEach(function (c) {
    c.addEventListener('click', function () {
      if (cartas) cartas.classList.remove('llaman');
      c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    });
  });
})();
