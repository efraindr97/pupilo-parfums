/**
 * CONFIGURACIÓN CENTRAL DE PUPILO PARFUMS
 * -----------------------------------------------------------------------------
 * Edita aquí el número de WhatsApp de Ventas, redes sociales, horarios y frases
 * del cargador. Los cambios se reflejan automáticamente en todo el sitio web.
 */

export interface NavItem {
  label: string;
  href: string;
  description: string;
}

export const SITE_CONFIG = {
  brandName: 'Pupilo Parfums',
  tagline: 'Alta Perfumería Árabe & Nicho · Asesoría Privada por WhatsApp',
  description:
    'Descubre fragancias árabes y nicho 100% originales con asesoría olfativa personalizada por WhatsApp. Sin carrito ni dudas: elige tu aroma ideal con Pupilo Parfums.',
  /**
   * Número de WhatsApp en formato internacional SIN signo "+" ni espacios.
   * Ejemplo España: "34600000000" | México: "5215500000000" | Colombia: "573000000000"
   */
  whatsappPhone: '34600123456',
  whatsappDisplay: '+34 600 123 456',
  defaultWhatsappMessage:
    'Hola Pupilo Parfums, me gustaría recibir asesoría personalizada para elegir mi próxima fragancia.',
  email: 'ventas@pupiloparfums.com',
  location: 'Envíos asegurados 24–48 h · Atención personalizada directa',
  hours: 'Lunes a Sábado · 10:00 – 20:00',
  socials: {
    instagram: 'https://instagram.com/pupiloparfums',
    tiktok: 'https://tiktok.com/@pupiloparfums',
    youtube: 'https://youtube.com/@pupiloparfums',
  },
} as const;

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Inicio',
    href: '/',
    description: 'Portada editorial y selección destacada',
  },
  {
    label: 'Catálogo',
    href: '/catalogo',
    description: 'Explora fragancias por sensación o familia olfativa',
  },
  {
    label: 'Familias Olfativas',
    href: '/familias-olfativas',
    description: 'Guía clara de notas, concentraciones y acordes',
  },
  {
    label: 'Asesoría VIP',
    href: '/asesoria-vip',
    description: 'Encuentra tu perfume ideal en 1 minuto',
  },
  {
    label: 'Contacto',
    href: '/contacto',
    description: 'Atención directa por WhatsApp y formulario',
  },
];

export const LOADER_PHRASES: string[] = [
  'Despertando las notas de salida…',
  'Equilibrando ámbar, oud y seda…',
  'Destapando tu próxima firma olfativa…',
  'Macerando una estela inolvidable…',
  'El aroma que se recuerda antes de entrar…',
];

export const TRUST_PILLARS = [
  {
    index: '01',
    title: 'Originales y Sellados',
    detail: 'Importación directa con precinto de origen garantizado.',
    icon: 'shield' as const,
  },
  {
    index: '02',
    title: 'Concierge Olfativo',
    detail: 'Te asesoramos uno a uno por WhatsApp para evitar compras a ciegas.',
    icon: 'sparkles' as const,
  },
  {
    index: '03',
    title: 'Pedido Directo P2P',
    detail: 'Sin carritos complejos: confirmas disponibilidad y envío al instante.',
    icon: 'whatsapp' as const,
  },
  {
    index: '04',
    title: 'Entrega Protegida',
    detail: 'Embalaje reforzado en 24–48 h para que cada frasco llegue impecable.',
    icon: 'package' as const,
  },
];
