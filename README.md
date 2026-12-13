# Portafolio · Antonia Pino

Web del portafolio: diseño de interacción y servicios, con foco en accesibilidad cognitiva.
Se publica con GitHub Pages en https://antoniapinosalinas.github.io

## Qué hay en cada carpeta

- `index.html`: el inicio. Arriba va la historia animada, una curva de emociones como un journey map: el ojo observa, la curva baja hasta el quiebre y el lápiz dibuja el camino que sube. Hay una versión ancha para computador y una alta para celular. Abajo, la línea de crayón conecta "sobre mí", rodea cada proyecto y termina en el contacto.
- `caso/`: una página por caso. `autodeterminacion.html` es la plantilla: un artículo de una columna con la píldora flotante que muestra en qué parte vas.
- `css/base.css`: colores y letras de todo el sitio.
- `css/inicio.css` y `js/inicio.js`: la animación del inicio y la línea que se dibuja al bajar.
- `css/caso.css` y `js/caso.js`: la plantilla de caso y la píldora.
- `img/dibujos/`: los dibujos. Por ahora son provisorios. Las caras (`cara-1-neutra` a `cara-5-feliz`), el ojo (`ojo-contorno`, `ojo-pupila`, `ojo-cerrado`) y el lápiz (`lapiz-v2`) están dibujados a 68 x 68, 180 x 110, 60 x 60 y 90 x 90 px; el perrito, los audífonos y la flor son de la IA de Figma.

## Cambios frecuentes

**Cambiar la letra escrita a mano.** En `css/base.css` cambia `--mano`. Si la letra es de Google Fonts, agrégala también al enlace de fuentes en el `<head>` de `index.html` y de cada caso.

**Reemplazar un dibujo por uno hecho a mano.** Escanéalo con fondo transparente (PNG), con las mismas proporciones, y guárdalo en `img/dibujos/` con el mismo nombre. Las caras tienen que ir rellenas de blanco por dentro, para que la línea no se vea a través. Si cambia la extensión (de `.svg` a `.png`), cámbiala también donde aparece en `index.html`.

**Agregar un caso.** Copia `caso/autodeterminacion.html` con otro nombre, cambia los textos y, en `index.html`, cambia el `<div class="contenido">` de ese proyecto por `<a class="contenido" href="caso/...">`. La línea lo rodea sola.

## Accesibilidad

- Con "reducir movimiento" activado en el sistema, la historia aparece ya terminada y la línea completa.
- La animación del inicio tiene botón para pausar y para verla de nuevo.
- La píldora de los casos se puede usar con teclado y cada punto dice a qué parte lleva.

## Letras

Roboto Mono, Inter y Gloria Hallelujah, de Google Fonts.
