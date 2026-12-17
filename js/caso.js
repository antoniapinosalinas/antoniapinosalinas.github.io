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

  // ---------- journeys que se corren solos ----------
  // La ventana muestra una parte; mientras el video se dibuja de izquierda a derecha,
  // la ventana avanza con él. Si la persona la mueve a mano, se respeta hasta la próxima vuelta.
  document.querySelectorAll('.panea').forEach(function (fig) {
    const caja = fig.querySelector('.desliza');
    const v = fig.querySelector('video');
    if (!caja || !v) return;
    let aMano = false, previo = 0, raf = 0;
    function tramo(t) { // 0 al 15 % quieto, avanza hasta el 85 %, después quieto
      const d = v.duration || 1, x = (t / d - 0.15) / 0.7;
      const k = Math.min(1, Math.max(0, x));
      return k * k * (3 - 2 * k);
    }
    function paso() {
      raf = 0;
      if (v.paused) return;
      if (v.currentTime < previo - 1) aMano = false; // empezó otra vuelta
      previo = v.currentTime;
      if (!aMano) {
        const max = caja.scrollWidth - caja.clientWidth;
        caja.scrollLeft = max * tramo(v.currentTime);
      }
      raf = requestAnimationFrame(paso);
    }
    v.addEventListener('play', function () { if (!raf) raf = requestAnimationFrame(paso); });
    ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(function (ev) {
      caja.addEventListener(ev, function () { aMano = true; }, { passive: true });
    });
  });

  // ---------- journey paso a paso ----------
  document.querySelectorAll('.recorre').forEach(function (fig) {
    const pasos = Array.from(fig.querySelectorAll('.jp-paso'));
    const foco = fig.querySelector('.jp-foco');
    const atras = fig.querySelector('.jp-atras');
    const sig = fig.querySelector('.jp-sig');
    const donde = fig.querySelector('.jp-donde');
    const n = pasos.length;
    let i = -1;
    function ir(k) {
      const conFoco = document.activeElement;
      i = Math.max(-1, Math.min(n - 1, k));
      fig.classList.toggle('activo', i >= 0);
      pasos.forEach(function (p, j) { p.hidden = j !== i; });
      if (i >= 0) {
        // columnas del journey: parten en x 324 y miden 312 (en un ancho de 3186)
        foco.style.left = ((324 + 312 * i) / 3186 * 100).toFixed(2) + '%';
        donde.textContent = 'paso ' + (i + 1) + ' de ' + n + ': ' + pasos[i].querySelector('h4').textContent;
        sig.textContent = i === n - 1 ? 'ver todo de nuevo' : 'siguiente →';
      } else {
        donde.textContent = n + ' pasos, de antes a retomar';
        sig.textContent = 'recorrer paso a paso →';
      }
      atras.disabled = i < 0;
      if (conFoco === atras && atras.disabled) sig.focus();
    }
    sig.addEventListener('click', function () { ir(i === n - 1 ? -1 : i + 1); });
    atras.addEventListener('click', function () { ir(i - 1); });
    fig.addEventListener('keydown', function (e) {
      if (e.target.closest('.jp-control') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault(); ir(i + (e.key === 'ArrowRight' ? 1 : -1));
      }
    });
    ir(-1);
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
  // ---------- pestañas de arquetipos ----------
  const tablist = document.querySelector('.arq-tabs');
  if (tablist) {
    const tabs = Array.from(tablist.querySelectorAll('[role=tab]'));
    const paneles = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    paneles.forEach(function (p, i) { p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', tabs[i].id); p.tabIndex = -1; });
    function elegir(i, foco) {
      tabs.forEach(function (t, k) {
        const si = k === i;
        t.setAttribute('aria-selected', si ? 'true' : 'false');
        t.tabIndex = si ? 0 : -1;
        paneles[k].hidden = !si;
        if (!si) paneles[k].querySelectorAll('video').forEach(function (v) { v.pause(); });
      });
      if (foco) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { elegir(i, false); });
      t.addEventListener('keydown', function (e) {
        let n = null;
        if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); elegir(n, true); }
      });
    });
    tablist.hidden = false;
    elegir(0, false);
  }

  // ---------- riel de etapas (izquierda) ----------
  const riel = document.querySelector('.riel');
  if (riel) {
    const links = Array.from(riel.querySelectorAll('a'));
    const secciones = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    const quedan = riel.querySelector('.riel-quedan');
    riel.hidden = false;
    let pendiente = false;
    function actualizar() {
      pendiente = false;
      const ref = window.innerHeight * 0.4;
      const tops = secciones.map(function (s) { return s.getBoundingClientRect().top - ref; });
      let i = -1;
      tops.forEach(function (t, k) { if (t <= 0) i = k; });
      riel.classList.toggle('ver', i >= 0);
      let lleno = 0;
      if (i >= 0) {
        if (i < secciones.length - 1) {
          const tramo = tops[i + 1] - tops[i];
          lleno = (i + Math.min(1, Math.max(0, -tops[i] / tramo))) / (secciones.length - 1);
        } else lleno = 1;
      }
      riel.style.setProperty('--lleno', (lleno * 100).toFixed(1) + '%');
      links.forEach(function (a, k) {
        if (k === i) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
        a.parentNode.classList.toggle('hecha', k < i);
      });
      const faltan = secciones.length - 1 - i;
      quedan.textContent = i < 0 ? '' : faltan === 0 ? 'última etapa' : faltan === 1 ? 'queda 1 etapa' : 'quedan ' + faltan + ' etapas';
    }
    window.addEventListener('scroll', function () { if (!pendiente) { pendiente = true; requestAnimationFrame(actualizar); } }, { passive: true });
    window.addEventListener('resize', actualizar);
    actualizar();
  }

  // ---------- ver en grande ----------
  const lupa = document.querySelector('.lupa');
  if (lupa && lupa.showModal) {
    const img = lupa.querySelector('img');
    const zoom = lupa.querySelector('.lupa-zoom');
    const marco = lupa.querySelector('.lupa-marco');
    let opener = null;
    document.querySelectorAll('.ver-grande').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        opener = a;
        img.src = a.getAttribute('href');
        img.alt = a.dataset.alt || '';
        lupa.classList.remove('cerca');
        zoom.setAttribute('aria-pressed', 'false');
        zoom.textContent = 'acercar';
        lupa.showModal();
        marco.scrollTo(0, 0);
        marco.focus();
      });
    });
    zoom.addEventListener('click', function () {
      const cerca = !lupa.classList.contains('cerca');
      // mantener el centro de lo que se está mirando
      const cx = (marco.scrollLeft + marco.clientWidth / 2) / marco.scrollWidth;
      const cy = (marco.scrollTop + marco.clientHeight / 2) / marco.scrollHeight;
      lupa.classList.toggle('cerca', cerca);
      zoom.setAttribute('aria-pressed', cerca ? 'true' : 'false');
      zoom.textContent = cerca ? 'alejar' : 'acercar';
      marco.scrollTo(cx * marco.scrollWidth - marco.clientWidth / 2, cy * marco.scrollHeight - marco.clientHeight / 2);
    });
    lupa.querySelector('.lupa-cerrar').addEventListener('click', function () { lupa.close(); });
    lupa.addEventListener('click', function (e) { if (e.target === lupa) lupa.close(); });
    lupa.addEventListener('close', function () { img.removeAttribute('src'); if (opener) opener.focus(); });
  }
})();
