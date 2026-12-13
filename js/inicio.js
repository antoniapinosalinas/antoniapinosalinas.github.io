// Inicio: escala la escena, dibuja la línea de crayón al bajar (rodeando cada proyecto)
// y maneja pausar / ver de nuevo.
(function () {
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
  const pagina = document.querySelector('.pagina');
  const svg = document.querySelector('.trazo');
  const path = svg && svg.querySelector('.linea-trazo');
  const medidor = svg && svg.querySelector('.medidor');
  const hero = document.querySelector('.hero');
  const ESPERA = 8000; // lo que dura la historia antes de que la línea pueda empezar

  // 1. Hay dos escenas: una ancha (1200 x 450) para computador y una alta (600 x 640) para celular.
  //    La que se ve se escala para caber en el espacio que queda en la pantalla.
  function escalar() {
    document.querySelectorAll('.escena').forEach(function (e) {
      const w = e.clientWidth;
      const h = e.clientHeight;
      if (!w || !h) return; // la que no se está mostrando
      const ew = Number(e.dataset.w) || 1200;
      const eh = Number(e.dataset.h) || 450;
      const s = Math.min(w / ew, (h - 6) / eh, 1.15);
      e.style.setProperty('--s', s);
      e.style.setProperty('--x', ((w - ew * s) / 2) + 'px');
      e.style.setProperty('--y', Math.max(0, (h - eh * s) * 0.6) + 'px');
    });
  }

  // 2. La línea.
  let anclas = [];     // [y en la página, parte de la línea dibujada]
  let llenables = [];  // [elemento, parte en que la línea llega]
  let largo = 0;
  let lista = false;
  let espera;

  const f = function (n) { return n.toFixed(1); };
  const P = function (p) { return f(p[0]) + ' ' + f(p[1]); };
  // números "al azar" pero fijos, para que el temblor de la mano sea siempre el mismo
  function temblor(i) { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; }

  // curva suave que pasa por todos los puntos (Catmull-Rom); "antes" marca la dirección de llegada
  function porPuntos(pts, antes) {
    let s = '';
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = i === 0 ? antes : pts[i - 1];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      s += ' C' + P(c1) + ' ' + P(c2) + ' ' + P(p2);
    }
    return s;
  }

  // puntos de un borde, con un temblor perpendicular
  function borde(a, b, k, amp) {
    const pts = [];
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 130));
    const horizontal = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const j = temblor(k * 17 + i) * amp;
      pts.push(horizontal ? [x, y + j] : [x + j, y]);
    }
    return pts;
  }

  // vuelta a mano alrededor de un proyecto: la línea entra por la esquina de arriba que mira al centro,
  // recorre el borde de arriba, el lado de afuera y el de abajo, sube por el lado del centro,
  // hace un rulito sobre la esquina y sigue bajando por el centro, como cuando uno encierra algo con lápiz.
  function rodear(r, cerca, p, k) {
    const L = r.left - p, R = r.right + p, T = r.top - p, B = r.bottom + p;
    const c = p > 20 ? 34 : 18;
    const amp = p > 20 ? 3.5 : 2;
    const g = p > 20 ? 16 : 14; // distancia entre el borde y la línea que sigue bajando
    // se dibuja como si la caja estuviera a la izquierda de la línea (cerca = 'der') y se refleja si no
    const s = cerca === 'der' ? 1 : -1;
    const N = cerca === 'der' ? R : L;  // lado cercano a la línea
    const F = cerca === 'der' ? L : R;  // lado de afuera
    const X = function (dx, base) { return base - s * dx; }; // dx hacia adentro de la caja
    let pts = [[X(c, N), T]];
    pts = pts.concat(
      borde([X(c, N), T], [X(-c, F), T], k, amp),
      [[X(-c * 0.3, F), T + c * 0.3]],
      borde([F, T + c], [F, B - c], k + 1, amp),
      [[X(-c * 0.3, F), B - c * 0.3]],
      borde([X(-c, F), B], [X(c, N), B], k + 2, amp),
      [[X(c * 0.3, N), B - c * 0.3]],
      borde([N, B - c], [N, T + c], k + 3, amp),
      [[X(c * 0.2, N), T + c * 0.2], [X(c * 0.45, N), T - 10], [X(-6, N), T - 15], [X(-g - 2, N), T + 4], [X(-g, N), T + c + 6]]
    );
    const cierre = pts.length - 1;
    const bajada = borde([X(-g, N), T + c + 6], [X(-g, N), B], k + 4, amp * 0.6);
    pts = pts.concat(bajada, [[X(-g, N), B]]);
    return { pts: pts, T: T, B: B, cierre: cierre, antes: [X(c, N) + s * 40, T] };
  }

  function trazar() {
    if (!path || !pagina) return;
    const r0 = pagina.getBoundingClientRect();
    const W = pagina.scrollWidth;
    const H = pagina.scrollHeight;
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    const rel = function (el) {
      const r = el.getBoundingClientRect();
      return { left: r.left - r0.left, right: r.right - r0.left, top: r.top - r0.top, bottom: r.bottom - r0.top, width: r.width, height: r.height };
    };
    const centro = function (el) { const r = rel(el); return [r.left + r.width / 2, r.top + r.height / 2]; };

    const angosto = innerWidth <= 820;
    const flecha = document.querySelector('.baja svg');
    if (!flecha) return;
    const rf = rel(flecha);
    let cur = [rf.left + rf.width / 2, rf.bottom + 8];
    let d = 'M' + P(cur);
    const marcas = [{ d: d, y: cur[1] }];
    let lado = 1;     // para que el vaivén vaya alternando
    let primero = true;

    // llegar a la esquina de una caja doblando hacia su borde de arriba
    function entrar(b, antes) {
      const a = cur;
      const dy = b[1] - a[1];
      const c1 = [a[0], a[1] + dy * 0.5];
      d += ' C' + P(c1) + ' ' + P(antes) + ' ' + P(b);
      cur = b;
      primero = false;
    }

    // de un punto al siguiente
    function hacia(b, vertical) {
      const a = cur;
      const dy = b[1] - a[1];
      let c1, c2;
      if (primero && !angosto) {
        // sale de la flecha, baja y entra al primer punto desde arriba, sin pasar sobre los textos
        c1 = [a[0], a[1] + dy * 0.55];
        c2 = [b[0], b[1] - dy * 0.45];
      } else {
        const sw = (angosto ? 14 : 42) * lado;
        c1 = [a[0] + sw, a[1] + dy * 0.35];
        c2 = vertical ? [b[0], b[1] - dy * 0.45] : [b[0] + sw, a[1] + dy * 0.7];
        lado = -lado;
      }
      d += ' C' + P(c1) + ' ' + P(c2) + ' ' + P(b);
      cur = b;
      primero = false;
    }

    document.querySelectorAll('.recorrido .parada').forEach(function (par, k) {
      const pin = par.querySelector('.pin');
      if (pin) {
        const pc = centro(pin);
        hacia(pc, false);
        marcas.push({ d: d, y: pc[1], el: pin });
        return;
      }
      const caja = par.querySelector('.contenido');
      if (!caja) return;
      const cerca = angosto ? 'izq' : (par.classList.contains('izq') ? 'der' : 'izq');
      const v = rodear(rel(caja), cerca, angosto ? 12 : 30, k * 5 + 1);
      entrar(v.pts[0], v.antes);
      marcas.push({ d: d, y: v.T - 10 });
      // la vuelta se dibuja mientras la caja pasa por la pantalla; después baja rápido por el centro
      const vuelta = v.pts.slice(0, v.cierre + 1);
      d += porPuntos(vuelta, v.antes);
      marcas.push({ d: d, y: v.B - 10, el: par });
      d += porPuntos(v.pts.slice(v.cierre), v.pts[v.cierre - 1]);
      cur = v.pts[v.pts.length - 1];
      marcas.push({ d: d, y: v.B + 30 });
    });

    const flor = document.querySelector('.fin img');
    if (flor) {
      const rf2 = rel(flor);
      hacia([rf2.left + rf2.width / 2, rf2.top + 10], true);
      marcas.push({ d: d, y: rf2.top + 10 });
    }
    path.setAttribute('d', d);
    largo = path.getTotalLength();
    path.style.strokeDasharray = largo + ' ' + (largo + 20); // el espacio es más largo que la línea: no queda un puntito al final

    // en qué parte de la línea queda cada marca
    anclas = [];
    llenables = [];
    marcas.forEach(function (m) {
      medidor.setAttribute('d', m.d);
      const parte = largo ? Math.min(1, medidor.getTotalLength() / largo) : 0;
      anclas.push([m.y, parte]);
      if (m.el) llenables.push([m.el, parte]);
    });
    medidor.setAttribute('d', '');
    avanzar();
  }

  function parteEn(y) {
    if (!anclas.length || y <= anclas[0][0]) return 0;
    for (let i = 1; i < anclas.length; i++) {
      const a = anclas[i - 1], b = anclas[i];
      if (y <= b[0]) return a[1] + (b[1] - a[1]) * (y - a[0]) / Math.max(1, b[0] - a[0]);
    }
    return 1;
  }

  function llenar(parte) {
    llenables.forEach(function (x) { x[0].classList.toggle('lleno', parte >= x[1] - 0.002); });
  }

  // La línea se dibuja hasta un poco más abajo de la mitad de la pantalla.
  function avanzar() {
    if (!anclas.length) return;
    if (sinMovimiento.matches) { path.style.strokeDashoffset = 0; llenar(1); return; }
    if (!lista) { path.style.strokeDashoffset = largo; llenar(0); return; }
    let parte = parteEn(-pagina.getBoundingClientRect().top + innerHeight * 0.62);
    // al llegar al final de la página la línea termina en la flor
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) parte = 1;
    path.style.strokeDashoffset = largo * (1 - parte);
    llenar(parte);
  }

  function esperarHistoria() {
    lista = false;
    clearTimeout(espera);
    espera = setTimeout(function () { lista = true; avanzar(); }, ESPERA);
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
      hervir(true);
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
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(todo);
  addEventListener('load', todo);
})();
