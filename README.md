# Tarjeta holograma — Edu · Quirón 3D

Tarjeta personal web con la figura 3D de Edu en estilo holograma (Three.js).

## Estructura
- `index.html` — la página
- `css/styles.css` — estilos
- `js/config.js` — **datos de contacto (editar acá)**
- `js/ui.js` — arma nombre y botones
- `js/hologram.js` — material holograma, glitches, base del proyector
- `js/main.js` — escena 3D, animaciones, girar con el dedo, tocar para saludar, giroscopio
- `assets/models/edu.glb` — modelo con rig y animaciones `Idle_espera` y `Saludo`
- `assets/img/` — logo y vista previa

## Verla en la compu
Abrir `index.html` con doble clic no funciona (los navegadores bloquean módulos desde archivos locales).
Hay que servirla, por ejemplo con `npx serve` dentro de esta carpeta, o publicarla en Cloudflare.

## Publicación
https://tarjeta.quiron3d.com (GitHub privado → Cloudflare)
