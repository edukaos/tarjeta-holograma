// Datos de contacto de la tarjeta. Cambiá solo este archivo para actualizarlos.
// lado: 'left' o 'right' define en qué costado del holograma flota cada botón.

export const perfil = {
  nombre: 'Edu González',
  rubro: 'Impresión 3D · Sublimación · Diseños digitales',
  marca: 'QUIRÓN 3D',
};

export const contactos = [
  {
    id: 'whatsapp',
    destacado: true,
    texto: 'Escribime por WhatsApp',
    url: 'https://wa.me/5493546453241?text=' + encodeURIComponent('Hola Edu! Vi tu tarjeta holograma'),
  },
  { id: 'email', lado: 'left', texto: 'Email', url: 'mailto:quironnet@gmail.com' },
  { id: 'instagram', lado: 'left', texto: 'Instagram', url: 'https://www.instagram.com/quironnet' },
  { id: 'tiktok', lado: 'left', texto: 'TikTok', url: 'https://www.tiktok.com/@quiron.net' },
  { id: 'youtube', lado: 'left', texto: 'YouTube', url: 'https://www.youtube.com/@quironnet' },
  { id: 'web', lado: 'right', texto: 'quiron3d.com', url: 'https://quiron3d.com' },
  { id: 'etsy', lado: 'right', texto: 'Etsy', url: 'https://www.etsy.com/shop/TiendaQuiron' },
  { id: 'cults', lado: 'right', texto: 'Cults3D', url: 'https://cults3d.com/es/usuarios/edukaos/modelos-3d' },
];
