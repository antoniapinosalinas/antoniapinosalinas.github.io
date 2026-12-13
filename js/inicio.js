// Inicio: escala la escena, dibuja la línea de crayón al bajar y maneja pausar / ver de nuevo.
(function () {
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
  const pagina = document.querySelector('.pagina');
  const svg = document.querySelector('.trazo');
  const path = svg && svg.querySelector('path');
  const hero = document.querySelector('.hero');

  // 1. La escena está dibujada a 1440 x 440 y se escala al ancho de la pantalla.
  //    En pantallas angostas se recorta un poco a los lados para que los dibujos se vean más grandes.
  function escalar() {
    document.querySelectorAll('.escena').forEach(function (e) {
      const w = e.clientWidth;
      const angosto = w < 700;
      const cx = angosto ? 100 : 0;
      const cw = angosto ? 1200 : 1440;
      const s = w / cw;
      e.style.setProperty('--s', s);
      e.style.setProperty('--x', (-cx * s) + 'px');
    });
  }

  // 2. La línea: pasa por la puerta de la historia, por cada punto del recorrido y termina en la flor.
  let muestras = [];
  let puntos = [];
  let largo = 0;
  let lista = false; // la línea espera a que termine la historia (o a que la persona baje)
  let espera;

  function trazar() {
    if (!path || !pagina) return;
    const r0 = pagina.getBoundingClientRect();
    const W = pagina.scrollWidth;
    const H = pagina.scrollHeight;
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);

    const angosto = innerWidth <= 820;
    const pts = [];
    const pines = document.querySelectorAll('.recorrido .pin');
    const ancla = document.querySelector('.ancla-puerta');
    const desdePuerta = !angosto && !!ancla;
    if (desdePuerta) {
      // en computador la línea sale de la puerta de la historia
      const r = ancla.getBoundingClientRect();
      pts.push([r.left - r0.left, r.top - r0.top]);
    } else if (pines.length && hero) {
      // en celular parte justo debajo de la presentación, en la columna de los puntos
      const rp = pines[0].getBoundingClientRect();
      const rh = hero.getBoundingClientRect();
      pts.push([rp.left - r0.left + rp.width / 2, rh.bottom - r0.top - 8]);
    }
    pines.forEach(function (p) {
      const r = p.getBoundingClientRect();
      pts.push([r.left - r0.left + r.width / 2, r.top - r0.top + r.height / 2]);
    });
    const flor = document.querySelector('.fin img');
    if (flor) {
      const r = flor.getBoundingClientRect();
      pts.push([r.left - r0.left + r.width / 2, r.top - r0.top + 10]);
    }
    if (pts.length < 2) return;

    const f = function (n) { return n.toFixed(1); };
    let d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
    let lado = 1;
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], x1 = pts[i][0], y1 = pts[i][1];
      const dy = y1 - y0;
      if (i === 1 && desdePuerta) {
        // baja desde la puerta y entra al primer punto desde arriba, sin pasar sobre los textos
        d += ' C' + f(x0) + ' ' + f(y0 + dy * 0.55) + ' ' + f(x1) + ' ' + f(y1 - dy * 0.45) + ' ' + f(x1) + ' ' + f(y1);
        continue;
      }
      // entre puntos se mueve poquito, para quedarse en el espacio entre las columnas
      const a = (angosto ? 14 : 42) * lado;
      d += ' C' + f(x0 + a) + ' ' + f(y0 + dy * 0.35) + ' ' + f(x1 + a) + ' ' + f(y0 + dy * 0.7) + ' ' + f(x1) + ' ' + f(y1);
      lado = -lado;
    }
    path.setAttribute('d', d);

    largo = path.getTotalLength();
    path.style.strokeDasharray = largo;
    muestras = [];
    const N = 600;
    let maxY = -Infinity;
    for (let i = 0; i <= N; i++) {
      const p = path.getPointAtLength(largo * i / N);
      maxY = Math.max(maxY, p.y);
      muestras.push([maxY, i / N]);
    }
    // en qué parte de la línea queda cada punto, para llenarlo de color cuando la línea llegue
    puntos = [];
    pines.forEach(function (p) {
      const r = p.getBoundingClientRect();
      const y = r.top - r0.top + r.height / 2 - 2;
      let parte = 1;
      for (let i = 0; i < muestras.length; i++) { if (muestras[i][0] >= y) { parte = muestras[i][1]; break; } }
      puntos.push([p, parte]);
    });
    avanzar();
  }

  // Dibuja la línea hasta un poco más abajo de la mitad de la pantalla.
  function llenar(parte) {
    puntos.forEach(function (x) { x[0].classList.toggle('lleno', parte >= x[1] - 0.002); });
  }

  function avanzar() {
    if (!muestras.length) return;
    if (sinMovimiento.matches) { path.style.strokeDashoffset = 0; llenar(1); return; }
    if (!lista) { path.style.strokeDashoffset = largo; llenar(0); return; }
    const objetivo = -pagina.getBoundingClientRect().top + innerHeight * 0.62;
    let parte = 0;
    for (let i = 0; i < muestras.length; i++) {
      if (muestras[i][0] <= objetivo) parte = muestras[i][1];
      else break;
    }
    // al llegar al final de la página la línea termina en la flor
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) parte = 1;
    path.style.strokeDashoffset = largo * (1 - parte);
    llenar(parte);
  }

  function esperarHistoria() {
    lista = false;
    clearTimeout(espera);
    espera = setTimeout(function () { lista = true; avanzar(); }, 8300);
    avanzar();
  }

  // 3. Lo que aparece al llegar.
  const revelar = document.querySelectorAll('.revela');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    revelar.forEach(function (el) { io.observe(el); });
  } else {
    revelar.forEach(function (el) { el.classList.add('visible'); });
  }

  // 4. La textura "hierve" solo mientras la historia está a la vista (ahorra batería).
  function hervir(si) {
    document.querySelectorAll('.escenario, .frase').forEach(function (el) {
      el.classList.toggle('hierve', si && !sinMovimiento.matches);
    });
  }
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { hervir(e[0].isIntersecting); }).observe(hero);
  }

  // 5. Pausar y ver de nuevo.
  const btnPausa = document.getElementById('pausar');
  const btnOtraVez = document.getElementById('de-nuevo');
  if (btnPausa) {
    btnPausa.addEventListener('click', function () {
      const anim = document.querySelector('.hero-anim');
      const pausar = !anim.classList.contains('pausado');
      anim.classList.toggle('pausado', pausar);
      btnPausa.setAttribute('aria-pressed', String(pausar));
      btnPausa.textContent = pausar ? 'seguir' : 'pausar';
    });
  }
  if (btnOtraVez) {
    btnOtraVez.addEventListener('click', function () {
      const anim = document.querySelector('.hero-anim');
      const nueva = anim.cloneNode(true);
      nueva.classList.remove('pausado');
      anim.replaceWith(nueva);
      if (btnPausa) { btnPausa.setAttribute('aria-pressed', 'false'); btnPausa.textContent = 'pausar'; }
      escalar();
      if (scrollY < 40) esperarHistoria();
    });
  }

  // Arranque y cambios de tamaño.
  let cuadro = 0;
  function todo() { escalar(); trazar(); }
  addEventListener('resize', function () {
    cancelAnimationFrame(cuadro);
    cuadro = requestAnimationFrame(todo);
  });
  let pendiente = false;
  addEventListener('scroll', function () {
    if (scrollY > 40) lista = true;
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(function () { pendiente = false; avanzar(); });
  }, { passive: true });
  if ('ResizeObserver' in window) {
    const recorrido = document.querySelector('.recorrido');
    if (recorrido) new ResizeObserver(function () { trazar(); }).observe(recorrido);
  }

  escalar();
  if (scrollY > 40 || sinMovimiento.matches) lista = true; else esperarHistoria();
  trazar();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(trazar);
  addEventListener('load', trazar);
})();
