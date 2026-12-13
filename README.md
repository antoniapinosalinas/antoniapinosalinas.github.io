# Portafolio · Antonia Pino

Web del portafolio: diseño de interacción y servicios, con foco en accesibilidad cognitiva.
Se publica con GitHub Pages en https://antoniapinosalinas.github.io

## Qué hay en cada carpeta

- `index.html`: el inicio. Arriba va la historia animada, una curva de emociones como un journey map: el ojo observa, la curva baja hasta el quiebre y el lápiz dibuja el camino que sube. Hay una versión ancha para computador y una alta para celular. Abajo, la línea de crayón conecta "sobre mí", rodea cada proyecto y termina en el contacto.
- `caso/`: una página por caso. `autodeterminacion.html` es la plantilla: un artículo de una columna con la píldora flotante que muestra en qué parte vas.
- `css/base.css`: colores y letras de todo el sitio.
- `css/inicio.css` y `js/inicio.js`: la animación del inicio y la línea que se dibuja al bajar.
- `css/caso.css` y `js/caso.js`: la plantilla de caso y la píldora.
- `img/dibujos/`: los dibujos. Las caras (`cara-1-neutra` a `cara-5-feliz`, con los rayos aparte en `cara-5-rayos`), el ojo (`ojo-contorno`, `ojo-pupila`, `ojo-cerrado`), el `?`, el perrito (`perrito-mano`) y las palabras de la frase (`frase-observar`, `frase-antes`, `frase-de`, `frase-disenar`) son escaneos de los dibujos de Antonia con crayón, en PNG con fondo transparente. El lápiz (`lapiz-v2.svg`) y la flor (`flor.svg`) siguen siendo provisorios.

## Cambios frecuentes

**Cambiar la letra escrita a mano.** En `css/base.css` cambia `--mano`. Si la letra es de Google Fonts, agrégala también al enlace de fuentes en el `<head>` de `index.html` y de cada caso.

**Reemplazar un dibujo por otro hecho a mano.** Escanéalo, recórtalo con fondo transparente (PNG) y guárdalo en `img/dibujos/` con el mismo nombre. Las caras tienen que ir rellenas de blanco por dentro, para que la línea no se vea a través. El inicio se genera con un script fuera de este repositorio que mide cada dibujo para ubicarlo; si cambia mucho de proporción, hay que volver a generarlo.

**Agregar un caso.** Copia `caso/autodeterminacion.html` con otro nombre, cambia los textos y, en `index.html`, cambia el `<div class="contenido">` de ese proyecto por `<a class="contenido" href="caso/...">`. La línea lo rodea sola.

## Accesibilidad

- Con "reducir movimiento" activado en el sistema, la historia aparece ya terminada y la línea completa.
- La animación del inicio tiene botón para pausar y para verla de nuevo.
- La píldora de los casos se puede usar con teclado y cada punto dice a qué parte lleva.

## Letras

Roboto Mono, Inter y Gloria Hallelujah, de Google Fonts.
