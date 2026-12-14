// Inicio: la historia (video stop motion hecho en Figma) con la frase escrita encima,
// la línea de crayón que se dibuja al bajar (rodeando cada proyecto) y pausar / ver de nuevo.
(function () {
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
  const pagina = document.querySelector('.pagina');
  const svg = document.querySelector('.trazo');
  const path = svg && svg.querySelector('.linea-trazo');
  const medidor = svg && svg.querySelector('.medidor');
  const hero = document.querySelector('.hero');
  const ESPERA = 18500; // lo que dura la historia antes de que la línea pueda empezar sola

  // 1. La historia: un video sin sonido (12 cuadros por segundo, como stop motion).
  //    En pantallas chicas se carga una versión más liviana. La frase se escribe encima, al final.
  const video = document.querySelector('.video-historia');
  const lineasFrase = Array.prototype.slice.call(document.querySelectorAll('.fl'));
  const btnPausa = document.getElementById('pausar');
  const btnOtraVez = document.getElementById('de-nuevo');
  let mirando = 0;

  function grande() {
    const caja = video && video.parentElement;
    return !!caja && caja.clientWidth * (window.devicePixelRatio || 1) > 1150;
  }
  // cuánto se ve de cada línea de la frase en el segundo t (a saltos de 1/12 s)
  function escribirFrase(t) {
    lineasFrase.forEach(function (el) {
      const desde = Number(el.dataset.desde), dura = Number(el.dataset.dura);
      let p = Math.max(0, Math.min(1, (t - desde) / dura));
      p = Math.floor(p * dura * 12) / Math.max(1, Math.round(dura * 12));
      if (t >= desde + dura) p = 1;
      el.style.clipPath = p >= 1 ? 'none' : 'inset(-12% ' + (100 - p * 100).toFixed(1) + '% -12% -4%)';
    });
  }
  function seguirFrase() {
    cancelAnimationFrame(mirando);
    const paso = function () {
      escribirFrase(video.ended ? 999 : video.currentTime);
      if (!video.paused && !video.ended) mirando = requestAnimationFrame(paso);
    };
    paso();
  }
  function marcarPausa(pausado) {
    if (!btnPausa) return;
    btnPausa.setAttribute('aria-pressed', String(pausado));
    btnPausa.textContent = pausado ? 'seguir' : 'pausar';
  }
  function reproducir() {
    if (!video) return;
    const r = video.play();
    if (r && r.catch) r.catch(function () { mostrarFinal(); });
    marcarPausa(false);
  }
  // sin animación (o si el navegador no deja reproducir): se ve el último cuadro con la frase completa
  function mostrarFinal() {
    if (!video) return;
    video.poster = grande() ? video.dataset.fin : video.dataset.finChico;
    escribirFrase(999);
    if (btnPausa) btnPausa.hidden = true;
  }
  if (video) {
    if (!grande()) video.poster = 'img/historia/primero-chica.webp';
    // MP4 (H.264) donde el navegador lo asegura (Safari, Chrome); si no, WebM
    const mp4 = video.canPlayType('video/mp4; codecs="avc1.640032"') === 'probably';
    const archivo = grande() ? video.dataset.grande : video.dataset.chico;
    video.src = mp4 ? archivo : archivo.replace(/\.mp4$/, '.webm');
    video.addEventListener('play', seguirFrase);
    video.addEventListener('seeked', seguirFrase);
    video.addEventListener('ended', function () {
      escribirFrase(999);
      if (btnPausa) btnPausa.hidden = true;
      lista = true; avanzar();
    });
    if (sinMovimiento.matches) mostrarFinal();
    else { escribirFrase(0); video.autoplay = true; reproducir(); }
  }
  function escalar() {}

  // 2. La línea.
  let anclas = [];     // [y en la página, parte de la línea dibujada]
  let llenables = [];  // [elemento, parte en que la línea llega]
  let largo = 0;
  let lista = false;
  let espera;
  let maximo = 0;      // la línea solo crece: lo dibujado se queda

  // El pincel: la línea se pinta con un trazo de crayón escaneado de Antonia (enderezado),
  // repitiéndolo a lo largo del camino. Mientras carga, se ve la línea simple del SVG.
  const pincel = { img: null, esc: 0.5, solape: 1.6, paso: 1, xs: null, ys: null, an: null, n: 0, hecho: 0, lienzos: [], alto: 1024 };
  const capa = document.createElement('div');
  capa.className = 'pincel';
  capa.setAttribute('aria-hidden', 'true');
  if (svg) svg.after(capa);
  const tira = new Image();
  tira.onload = function () { pincel.img = tira; trazar(); };
  tira.src = 'img/dibujos/trazo-crayon.png';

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
    prepararPincel(W, H);
    avanzar();
  }

  function prepararPincel(W, H) {
    if (!pincel.img || !largo) return;
    // puntos cada pincel.paso px a lo largo del camino (getPointAtLength es muy lento para esto)
    const fino = aplanar(path.getAttribute('d') || '');
    if (fino.length < 2) return;
    const total = fino[fino.length - 1][2];
    const n = Math.floor(total / pincel.paso) + 1;
    const xs = new Float32Array(n), ys = new Float32Array(n), an = new Float32Array(n);
    for (let i = 0, j = 1; i < n; i++) {
      const s = Math.min(total, i * pincel.paso);
      while (j < fino.length - 1 && fino[j][2] < s) j++;
      const a = fino[j - 1], b = fino[j];
      const t = b[2] > a[2] ? (s - a[2]) / (b[2] - a[2]) : 0;
      xs[i] = a[0] + (b[0] - a[0]) * t; ys[i] = a[1] + (b[1] - a[1]) * t;
    }
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 2), b = Math.min(n - 1, i + 2);
      an[i] = Math.atan2(ys[b] - ys[a], xs[b] - xs[a]);
    }
    pincel.xs = xs; pincel.ys = ys; pincel.an = an; pincel.n = n; pincel.hecho = 0;
    // lienzos en franjas, para no pedirle al navegador uno gigante
    const dpr = Math.min(window.devicePixelRatio || 1, W > 900 ? 1.5 : 2);
    capa.textContent = '';
    capa.style.width = W + 'px';
    capa.style.height = H + 'px';
    pincel.lienzos = [];
    for (let top = 0; top < H; top += pincel.alto) {
      const alto = Math.min(pincel.alto, H - top);
      const c = document.createElement('canvas');
      c.width = Math.ceil(W * dpr); c.height = Math.ceil(alto * dpr);
      c.style.cssText = 'position:absolute;left:0;top:' + top + 'px;width:' + W + 'px;height:' + alto + 'px';
      const ctx = c.getContext('2d');
      if (!ctx) { capa.textContent = ''; pincel.lienzos = []; return; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, -top * dpr);
      capa.appendChild(c);
      pincel.lienzos.push({ ctx: ctx, top: top, bottom: top + alto });
    }
    svg.classList.add('con-pincel');
    svg.classList.remove('cr');
  }

  // convierte el camino (solo M y C) en muchos puntitos con su largo acumulado
  function aplanar(d) {
    const tk = d.match(/[MC]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || [];
    const out = [];
    let i = 0, x = 0, y = 0, acc = 0;
    const num = function () { return parseFloat(tk[i++]); };
    while (i < tk.length) {
      const c = tk[i++];
      if (c === 'M') { x = num(); y = num(); out.push([x, y, acc]); }
      else if (c === 'C') {
        const x1 = num(), y1 = num(), x2 = num(), y2 = num(), x3 = num(), y3 = num();
        const cuerda = Math.hypot(x1 - x, y1 - y) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2);
        const m = Math.max(4, Math.ceil(cuerda / 3));
        let px = x, py = y;
        for (let k = 1; k <= m; k++) {
          const t = k / m, u = 1 - t;
          const qx = u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3;
          const qy = u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3;
          acc += Math.hypot(qx - px, qy - py);
          out.push([qx, qy, acc]);
          px = qx; py = qy;
        }
        x = x3; y = y3;
      } else break;
    }
    return out;
  }

  function pintarHasta(k) {
    if (!pincel.lienzos.length) return;
    k = Math.min(k, pincel.n);
    const img = pincel.img, esc = pincel.esc, TL = img.width, TH = img.height, h = TH * esc;
    const margen = h;
    for (let i = pincel.hecho; i < k; i++) {
      const x = pincel.xs[i], y = pincel.ys[i];
      const sx = ((i * pincel.paso) / esc) % TL;
      const sw = Math.min(pincel.paso / esc * pincel.solape, TL - sx);
      for (let j = 0; j < pincel.lienzos.length; j++) {
        const l = pincel.lienzos[j];
        if (y < l.top - margen || y > l.bottom + margen) continue;
        const ctx = l.ctx;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(pincel.an[i]);
        ctx.drawImage(img, sx, 0, sw, TH, 0, -h / 2, sw * esc, h);
        ctx.restore();
      }
    }
    pincel.hecho = Math.max(pincel.hecho, k);
  }

  function mostrar(parte) {
    maximo = Math.max(maximo, parte);
    path.style.strokeDashoffset = largo * (1 - maximo);
    if (pincel.lienzos.length) pintarHasta(Math.ceil(maximo * (pincel.n - 1)) + 1);
    llenar(maximo);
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
    if (sinMovimiento.matches) { mostrar(1); return; }
    if (!lista) { mostrar(0); return; }
    let parte = parteEn(-pagina.getBoundingClientRect().top + innerHeight * 0.62);
    // al llegar al final de la página la línea termina en la flor
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) parte = 1;
    mostrar(parte);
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

  // 4. La frase "tiembla" como stop motion solo mientras la historia está a la vista (ahorra batería).
  function hervir(si) {
    document.querySelectorAll('.hero-anim').forEach(function (el) {
      el.classList.toggle('vivo', si && !sinMovimiento.matches);
    });
  }
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { hervir(e[0].isIntersecting); }).observe(hero);
  }

  // 5. Pausar y ver de nuevo.
  if (btnPausa) {
    btnPausa.addEventListener('click', function () {
      if (!video) return;
      if (video.paused) reproducir(); else { video.pause(); marcarPausa(true); }
    });
  }
  if (btnOtraVez) {
    btnOtraVez.addEventListener('click', function () {
      if (!video) return;
      video.poster = grande() ? 'img/historia/primero.webp' : 'img/historia/primero-chica.webp';
      video.currentTime = 0;
      escribirFrase(0);
      if (btnPausa) btnPausa.hidden = false;
      reproducir();
      hervir(true);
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
