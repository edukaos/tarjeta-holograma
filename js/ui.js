// Arma el nombre, el rubro y los botones de contacto desde config.js
import { perfil, contactos } from './config.js';

export function armarDatos() {
  document.getElementById('nombre').textContent = perfil.nombre;
  document.getElementById('rubro').textContent = perfil.rubro;

  const nav = document.getElementById('botones');
  for (const c of contactos) {
    const a = document.createElement('a');
    a.className = 'boton' + (c.destacado ? ' destacado' : '');
    a.href = c.url;
    if (!c.url.startsWith('mailto:')) { a.target = '_blank'; a.rel = 'noopener'; }
    a.innerHTML = `<span class="ico" aria-hidden="true">${c.icono}</span><span></span>`;
    a.lastChild.textContent = c.texto;
    nav.appendChild(a);
  }
}
