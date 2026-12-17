// Arma el nombre, el rubro, el botón principal de WhatsApp y los botones flotantes a los costados.
import { perfil, contactos } from './config.js';

const ICONOS = {
  whatsapp: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.05 0C5.49 0 .16 5.33.16 11.89c0 2.09.55 4.14 1.59 5.95L.06 24l6.31-1.65a11.87 11.87 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.33 11.89-11.89 0-3.18-1.24-6.16-3.43-8.43ZM12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.87 9.87 0 0 1-1.51-5.27c0-5.45 4.44-9.89 9.89-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.9-9.88 9.9Zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z"/></svg>`,
  email: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  instagram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>`,
  tiktok: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1Z"/></svg>`,
  youtube: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z"/></svg>`,
  web: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"/></svg>`,
  etsy: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8.55 4.65c0-.32.04-.5.55-.5h6.16c1.08 0 1.66.9 2.08 2.66l.35 1.47h1.02l-.18-4.73.06-.69H4.83v1.04l.63.12c1.14.22 1.42.44 1.42 1.43v13.1c0 .99-.28 1.21-1.42 1.43l-.63.12v1.04h13.86l.28-5.17h-1.02l-.44 1.67c-.45 1.71-1.15 2.4-2.45 2.4H9.95c-.97 0-1.4-.35-1.4-1.36v-6.06h4.26c.96 0 1.28.4 1.54 1.68l.3 1.4h1.06V8.57h-1.06l-.26 1.27c-.26 1.22-.58 1.6-1.58 1.6H8.55V4.65Z"/></svg>`,
  cults: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
};

export function armarDatos() {
  document.getElementById('nombre').textContent = perfil.nombre;
  document.getElementById('rubro').textContent = perfil.rubro;

  const railLeft = document.getElementById('rail-left');
  const railRight = document.getElementById('rail-right');
  const contBotones = document.getElementById('botones');

  for (const c of contactos) {
    const a = document.createElement('a');
    a.href = c.url;
    a.setAttribute('aria-label', c.texto);
    a.title = c.texto;
    if (!c.url.startsWith('mailto:')) {
      a.target = '_blank';
      a.rel = 'noopener';
    }

    const svg = ICONOS[c.id] || ICONOS.web;

    if (c.destacado) {
      a.className = 'boton-wa';
      a.innerHTML = `<span class="ico">${svg}</span><span></span>`;
      a.lastChild.textContent = c.texto;
      contBotones.appendChild(a);
    } else {
      a.className = 'float-btn';
      a.innerHTML = `<span class="ico">${svg}</span><span class="txt"></span>`;
      a.lastChild.textContent = c.texto;
      const destino = c.lado === 'right' ? railRight : railLeft;
      destino.appendChild(a);
    }
  }
}
