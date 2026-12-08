/**
 * CATÁLOGO DE FRAGANCIAS — PUPILO PARFUMS
 * -----------------------------------------------------------------------------
 * Doble capa pensada para todo tipo de público:
 *  - Principiantes: scentSummary ("A qué huele"), vibe, occasions, duration/sillage
 *  - Conocedores: concentration, family, pyramid (top/heart/base), accords (%), seasons
 */

export type VibeId = 'dulce' | 'fresco' | 'amaderado' | 'oriental';
export type GenderCategory = 'Unisex' | 'Masculino' | 'Femenino';

export interface Accord {
  name: string;
  intensity: number; // 0-100
}

export interface Perfume {
  id: string;
  name: string;
  house: string;
  tagline: string;
  /** Explicación humana en 1 frase para quien NO sabe de perfumes */
  scentSummary: string;
  vibe: VibeId;
  vibeLabel: string;
  family: string;
  familyId: 'ambar-oriental' | 'gourmand-dulce' | 'amaderada-oud' | 'fresca-citrica' | 'floral-especiada';
  gender: GenderCategory;
  concentration: 'Extrait de Parfum' | 'Eau de Parfum';
  volumeMl: number;
  /** Precio orientativo de referencia (la venta y stock se confirman en WhatsApp) */
  referencePrice: string;
  badge?: string;
  featured: boolean;
  image: string;
  imageAlt: string;
  occasions: string[];
  seasons: ('Primavera' | 'Verano' | 'Otoño' | 'Invierno')[];
  /** Escala 1 a 5 para lectura inmediata */
  longevityScore: 1 | 2 | 3 | 4 | 5;
  longevityLabel: string;
  sillageScore: 1 | 2 | 3 | 4 | 5;
  sillageLabel: string;
  pyramid: {
    top: string[];
    heart: string[];
    base: string[];
  };
  accords: Accord[];
  beginnerTip: string;
}

export const VIBE_FILTERS: { id: VibeId | 'todos'; label: string; hint: string }[] = [
  { id: 'todos', label: 'Todas las sensaciones', hint: 'Colección completa' },
  { id: 'dulce', label: 'Dulce & Seductor', hint: 'Vainilla, praliné y especias cálidas' },
  { id: 'fresco', label: 'Fresco & Limpio', hint: 'Cítricos luminosos y almizcle suave' },
  { id: 'amaderado', label: 'Elegante Amaderado', hint: 'Cedro, sándalo y presencia pulcra' },
  { id: 'oriental', label: 'Intenso Oriental / Oud', hint: 'Ámbar dorado, resinas y carácter árabe' },
];

export const PERFUMES: Perfume[] = [
  {
    id: 'oud-al-pupilo',
    name: 'Oud Al-Pupilo',
    house: 'Colección Dubái Privée',
    tagline: 'Resina dorada, madera ahumada y presencia imperial',
    scentSummary: 'Madera cálida con toque de miel especiada: elegante, profundo y con mucha personalidad.',
    vibe: 'oriental',
    vibeLabel: 'Intenso Oriental / Oud',
    family: 'Ámbar Amaderada Oud',
    familyId: 'amaderada-oud',
    gender: 'Unisex',
    concentration: 'Extrait de Parfum',
    volumeMl: 100,
    referencePrice: '58 €',
    badge: 'Más Pedido',
    featured: true,
    image: '/images/perfume-oud.webp',
    imageAlt: 'Frasco de cristal ahumado con tapón dorado del perfume Oud Al-Pupilo sobre piedra oscura',
    occasions: ['Noche', 'Eventos', 'Clima frío'],
    seasons: ['Otoño', 'Invierno'],
    longevityScore: 5,
    longevityLabel: 'Extrema (10–12 h+)',
    sillageScore: 5,
    sillageLabel: 'Envolvente (se nota al entrar)',
    pyramid: {
      top: ['Azafrán de Persia', 'Nuez moscada', 'Bergamota seca'],
      heart: ['Oud camboyano suave', 'Rosa negra', 'Pachulí noble'],
      base: ['Ámbar gris', 'Sándalo cremoso', 'Almizcle dorado'],
    },
    accords: [
      { name: 'Oud & Maderas', intensity: 94 },
      { name: 'Ámbar cálido', intensity: 86 },
      { name: 'Especiado noble', intensity: 74 },
      { name: 'Balsámico', intensity: 62 },
    ],
    beginnerTip: 'Ideal si buscas un perfume que destaque en cenas o eventos nocturnos con solo 2–3 atomizaciones.',
  },
  {
    id: 'ambar-vainilla-real',
    name: 'Ámbar & Vainilla Real',
    house: 'Maison Orientale',
    tagline: 'Gourmand cremoso de canela, dátiles y praliné dorado',
    scentSummary: 'Vainilla cálida con canela dulce y un fondo acaramelado adictivo que genera cumplidos.',
    vibe: 'dulce',
    vibeLabel: 'Dulce & Seductor',
    family: 'Gourmand Especiada',
    familyId: 'gourmand-dulce',
    gender: 'Unisex',
    concentration: 'Eau de Parfum',
    volumeMl: 100,
    referencePrice: '45 €',
    badge: 'Imán de Cumplidos',
    featured: true,
    image: '/images/perfume-gourmand.webp',
    imageAlt: 'Frasco facetado color miel dorada del perfume Ámbar y Vainilla Real con tapón metálico',
    occasions: ['Citas', 'Noche', 'Clima frío'],
    seasons: ['Otoño', 'Invierno', 'Primavera'],
    longevityScore: 5,
    longevityLabel: 'Extrema (9–11 h)',
    sillageScore: 4,
    sillageLabel: 'Alta y envolvente',
    pyramid: {
      top: ['Canela de Ceilán', 'Nuez moscada', 'Bergamota'],
      heart: ['Dátiles confitados', 'Praliné', 'Nardos suaves'],
      base: ['Vainilla bourbon', 'Haba tonka', 'Madera de benjuí', 'Ámbar'],
    },
    accords: [
      { name: 'Vainilla dulce', intensity: 96 },
      { name: 'Especiado cálido', intensity: 84 },
      { name: 'Ámbar acaramelado', intensity: 78 },
      { name: 'Amaderado suave', intensity: 52 },
    ],
    beginnerTip: 'Apuesta segura si te encantan los aromas dulces, cálidos y acogedores que duran todo el día en la ropa.',
  },
  {
    id: 'brisa-citrica-dorada',
    name: 'Brisa Cítrica Dorada',
    house: 'Atelier Al-Andalus',
    tagline: 'Frescura luminosa de neroli, bergamota y almizcle blanco',
    scentSummary: 'Cítrico limpio y chispeante, sensación de recién salido de la ducha con elegancia duradera.',
    vibe: 'fresco',
    vibeLabel: 'Fresco & Limpio',
    family: 'Cítrica Aromática Almizclada',
    familyId: 'fresca-citrica',
    gender: 'Unisex',
    concentration: 'Eau de Parfum',
    volumeMl: 100,
    referencePrice: '42 €',
    badge: 'Uso Diario',
    featured: true,
    image: '/images/perfume-fresh.webp',
    imageAlt: 'Frasco translúcido esmerilado con tapón oro champán del perfume Brisa Cítrica Dorada',
    occasions: ['Uso Diario', 'Oficina', 'Clima cálido'],
    seasons: ['Primavera', 'Verano'],
    longevityScore: 4,
    longevityLabel: 'Alta (7–8 h)',
    sillageScore: 3,
    sillageLabel: 'Moderada y pulcra',
    pyramid: {
      top: ['Bergamota de Calabria', 'Pomelo blanco', 'Jengibre fresco'],
      heart: ['Té blanco', 'Neroli luminoso', 'Cardamomo verde'],
      base: ['Almizcle blanco', 'Ambroxan limpio', 'Cedro claro'],
    },
    accords: [
      { name: 'Cítrico fresco', intensity: 92 },
      { name: 'Almizcle limpio', intensity: 80 },
      { name: 'Aromático', intensity: 68 },
      { name: 'Amaderado ligero', intensity: 45 },
    ],
    beginnerTip: 'Perfecto para oficina, verano o para quienes prefieren aromas limpios que nunca empalagan.',
  },
  {
    id: 'rosa-azafran-elixir',
    name: 'Rosa & Azafrán Elixir',
    house: 'Maison Damascena',
    tagline: 'Pétalos aterciopelados de rosa turca envueltos en oro y almizcle',
    scentSummary: 'Floral cremoso y moderno con un punto dulce-especiado, cero clásico y sumamente sofisticado.',
    vibe: 'dulce',
    vibeLabel: 'Dulce & Seductor',
    family: 'Floral Ámbar Especiada',
    familyId: 'floral-especiada',
    gender: 'Femenino',
    concentration: 'Extrait de Parfum',
    volumeMl: 100,
    referencePrice: '54 €',
    badge: 'Edición Nicho',
    featured: true,
    image: '/images/perfume-floral.webp',
    imageAlt: 'Frasco cristal champán rosado con tapón negro y oro del perfume Rosa y Azafrán Elixir',
    occasions: ['Citas', 'Eventos', 'Uso Diario'],
    seasons: ['Primavera', 'Otoño', 'Invierno'],
    longevityScore: 5,
    longevityLabel: 'Extrema (9–11 h)',
    sillageScore: 4,
    sillageLabel: 'Alta y sedosa',
    pyramid: {
      top: ['Lichi fresco', 'Pimienta rosa', 'Mandarina dorada'],
      heart: ['Rosa damascena', 'Azafrán fino', 'Peonía aterciopelada'],
      base: ['Vainilla blanca', 'Cachemira', 'Almizcle suave'],
    },
    accords: [
      { name: 'Floral rosa', intensity: 94 },
      { name: 'Afrutado brillante', intensity: 76 },
      { name: 'Almizcle sedoso', intensity: 72 },
      { name: 'Vainilla suave', intensity: 65 },
    ],
    beginnerTip: 'Una rosa moderna y luminosa, nada pesada. Muy halagada en bodas, cenas y celebraciones.',
  },
  {
    id: 'azafran-rubi-intense',
    name: 'Azafrán Rubí Intense',
    house: 'Colección Dubái Privée',
    tagline: 'Ámbar cristalino, azafrán ardiente y resinas de lujo',
    scentSummary: 'Aire dulce ambarado con un brillo mineral único; reconocible al instante y ultra duradero.',
    vibe: 'oriental',
    vibeLabel: 'Intenso Oriental / Oud',
    family: 'Ámbar Especiada',
    familyId: 'ambar-oriental',
    gender: 'Unisex',
    concentration: 'Extrait de Parfum',
    volumeMl: 100,
    referencePrice: '62 €',
    badge: 'Alta Fijación',
    featured: false,
    image: '/images/perfume-spice.webp',
    imageAlt: 'Frasco rubí ámbar tallado con tapón dorado escultural del perfume Azafrán Rubí Intense',
    occasions: ['Eventos', 'Noche', 'Citas'],
    seasons: ['Otoño', 'Invierno', 'Primavera'],
    longevityScore: 5,
    longevityLabel: 'Extrema (10–12 h+)',
    sillageScore: 5,
    sillageLabel: 'Estela magnética',
    pyramid: {
      top: ['Azafrán rojo', 'Almendra amarga', 'Jazmín egipcio'],
      heart: ['Madera de ámbar', 'Ámbar gris mineral'],
      base: ['Resina de abeto', 'Cedro rojo', 'Azúcar tostado sutil'],
    },
    accords: [
      { name: 'Ámbar cristalino', intensity: 95 },
      { name: 'Especiado azafrán', intensity: 88 },
      { name: 'Amaderado resinoso', intensity: 75 },
      { name: 'Dulce etéreo', intensity: 68 },
    ],
    beginnerTip: 'Si buscas un perfume firma de gran estela que se sienta costoso y memorable, este es el indicado.',
  },
  {
    id: 'obsidiana-madera-blanca',
    name: 'Obsidiana & Madera Blanca',
    house: 'Atelier Al-Andalus',
    tagline: 'Cedro pulido, lavanda aromática y cuero limpio contemporáneo',
    scentSummary: 'Amaderado limpio, masculino-elegante y versátil: funciona igual de bien con traje o camiseta.',
    vibe: 'amaderado',
    vibeLabel: 'Elegante Amaderado',
    family: 'Amaderada Aromática',
    familyId: 'amaderada-oud',
    gender: 'Masculino',
    concentration: 'Eau de Parfum',
    volumeMl: 100,
    referencePrice: '48 €',
    badge: 'Versátil 365',
    featured: false,
    image: '/images/perfume-musk.webp',
    imageAlt: 'Frasco minimalista oscuro con reflejos dorados del perfume Obsidiana y Madera Blanca',
    occasions: ['Oficina', 'Uso Diario', 'Citas'],
    seasons: ['Primavera', 'Verano', 'Otoño', 'Invierno'],
    longevityScore: 4,
    longevityLabel: 'Alta (8–9 h)',
    sillageScore: 3,
    sillageLabel: 'Moderada elegante',
    pyramid: {
      top: ['Limón siciliano', 'Lavanda fresca', 'Pimienta negra'],
      heart: ['Iris empolvado', 'Salvia sclarea', 'Cardamomo'],
      base: ['Cedro del Atlas', 'Vetiver limpio', 'Sándalo', 'Cuero suave'],
    },
    accords: [
      { name: 'Amaderado noble', intensity: 91 },
      { name: 'Aromático limpio', intensity: 82 },
      { name: 'Especiado fresco', intensity: 69 },
      { name: 'Iris elegante', intensity: 58 },
    ],
    beginnerTip: 'El comodín perfecto para todo el año: pulcro, seguro y profesional sin resultar genérico.',
  },
];
