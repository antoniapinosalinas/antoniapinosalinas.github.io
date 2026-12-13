# Portafolio · Antonia Pino

Web del portafolio: diseño de interacción y servicios, con foco en accesibilidad cognitiva.
Se publica con GitHub Pages en https://antoniapinosalinas.github.io

## Qué hay en cada carpeta

- `index.html`: el inicio. Arriba va la historia animada (el ojo, la persona, el quiebre, el lápiz y la puerta) y abajo la línea de crayón que conecta "sobre mí", los proyectos y el contacto.
- `caso/`: una página por caso. `autodeterminacion.html` es la plantilla: un artículo de una columna con la píldora flotante que muestra en qué parte vas.
- `css/base.css`: colores y letras de todo el sitio.
- `css/inicio.css` y `js/inicio.js`: la animación del inicio y la línea que se dibuja al bajar.
- `css/caso.css` y `js/caso.js`: la plantilla de caso y la píldora.
- `img/dibujos/`: los dibujos. Por ahora son provisorios (hechos con la IA de Figma).

## Cambios frecuentes

**Cambiar la letra escrita a mano.** En `css/base.css` cambia `--mano`. Si la letra es de Google Fonts, agrégala también al enlace de fuentes en el `<head>` de `index.html` y de cada caso.

**Reemplazar un dibujo por uno hecho a mano.** Escanéalo con fondo transparente (PNG) y guárdalo en `img/dibujos/` con el mismo nombre. Si cambia la extensión (de `.svg` a `.png`), cámbiala también donde aparece en `index.html`.

**Agregar un caso.** Copia `caso/autodeterminacion.html` con otro nombre, cambia los textos y enlázalo desde su tarjeta en `index.html`.

## Accesibilidad

- Con "reducir movimiento" activado en el sistema, la historia aparece ya terminada y la línea completa.
- La animación del inicio tiene botón para pausar y para verla de nuevo.
- La píldora de los casos se puede usar con teclado y cada punto dice a qué parte lleva.

## Letras

Roboto Mono, Inter y Gloria Hallelujah, de Google Fonts.
