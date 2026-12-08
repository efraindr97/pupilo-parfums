/**
 * GUÍA DE FAMILIAS OLFATIVAS Y CONCENTRACIONES — PUPILO PARFUMS
 * -----------------------------------------------------------------------------
 * Redactada para acercar la alta perfumería a principiantes y dar precisión a conocedores.
 */

export interface OlfactoryFamily {
  id: 'ambar-oriental' | 'gourmand-dulce' | 'amaderada-oud' | 'fresca-citrica' | 'floral-especiada';
  name: string;
  subtitle: string;
  vibeFilter: 'oriental' | 'dulce' | 'amaderado' | 'fresco';
  beginnerDescription: string;
  connoisseurNotes: string[];
  bestFor: string[];
  intensityLevel: string;
  signatureColor: string;
}

export const OLFACTORY_FAMILIES: OlfactoryFamily[] = [
  {
    id: 'ambar-oriental',
    name: 'Ámbar & Oriental',
    subtitle: 'El corazón magnético de la perfumería árabe',
    vibeFilter: 'oriental',
    beginnerDescription:
      'Aromas cálidos, envolventes y con mucho cuerpo. Sensación de lujo nocturno que permanece horas en piel y ropa.',
    connoisseurNotes: ['Ámbar gris', 'Azafrán', 'Benjuí', 'Incienso', 'Ládano'],
    bestFor: ['Noches frescas', 'Eventos formales', 'Quienes buscan estela protagonista'],
    intensityLevel: 'Alta – Extrema',
    signatureColor: '#C59B5F',
  },
  {
    id: 'gourmand-dulce',
    name: 'Gourmand & Dulce',
    subtitle: 'Vainilla, praliné y especias irresistibles',
    vibeFilter: 'dulce',
    beginnerDescription:
      'Notas deliciosas que recuerdan a vainilla cremosa, canela, dátiles o caramelo tostado, equilibradas con maderas para no empalagar.',
    connoisseurNotes: ['Vainilla bourbon', 'Haba tonka', 'Praliné', 'Canela', 'Dátil'],
    bestFor: ['Citas románticas', 'Otoño / Invierno', 'Imán de cumplidos'],
    intensityLevel: 'Alta',
    signatureColor: '#D4A56A',
  },
  {
    id: 'amaderada-oud',
    name: 'Amaderada & Oud',
    subtitle: 'Carácter noble, pulcro y atemporal',
    vibeFilter: 'amaderado',
    beginnerDescription:
      'Desde maderas limpias y elegantes de oficina hasta el preciado oud árabe ahumado. Aportan estructura, seriedad y distinción.',
    connoisseurNotes: ['Oud camboyano', 'Sándalo', 'Cedro del Atlas', 'Vetiver', 'Pachulí'],
    bestFor: ['Trabajo y reuniones', 'Todo el año', 'Personalidad sobria y segura'],
    intensityLevel: 'Moderada – Extrema',
    signatureColor: '#A9824D',
  },
  {
    id: 'fresca-citrica',
    name: 'Fresca & Cítrica',
    subtitle: 'Luminosidad limpia con fijación moderna',
    vibeFilter: 'fresco',
    beginnerDescription:
      'Sensación chispeante, aireada y recién duchada. Combina cítricos naturales con almizcles blancos para rendir incluso con calor.',
    connoisseurNotes: ['Bergamota', 'Pomelo blanco', 'Neroli', 'Té blanco', 'Ambroxan'],
    bestFor: ['Uso diario', 'Verano y primavera', 'Oficina y gimnasio'],
    intensityLevel: 'Ligera – Moderada',
    signatureColor: '#E2C799',
  },
  {
    id: 'floral-especiada',
    name: 'Floral Especiada',
    subtitle: 'Pétalos aterciopelados con giro oriental',
    vibeFilter: 'dulce',
    beginnerDescription:
      'Flores modernas (como la rosa damascena o el jazmín) iluminadas con frutas y especias finas: románticas, radiantes y sofisticadas.',
    connoisseurNotes: ['Rosa damascena', 'Jazmín egipcio', 'Pimienta rosa', 'Lichi', 'Iris'],
    bestFor: ['Celebraciones', 'Primavera / Otoño', 'Regalos inolvidables'],
    intensityLevel: 'Moderada – Alta',
    signatureColor: '#CFA07E',
  },
];

export const PYRAMID_STAGES = [
  {
    stage: '01 · Notas de Salida',
    timing: 'Primeros 15 – 30 minutos',
    beginner: 'Es la primera impresión al atomizar: fresca, brillante y llamativa.',
    connoisseur: 'Moléculas más volátiles (cítricos, especias altas, frutas) que abren la composición.',
  },
  {
    stage: '02 · Notas de Corazón',
    timing: 'De 30 minutos a 4 horas',
    beginner: 'Es la verdadera personalidad del perfume una vez se asienta en tu piel.',
    connoisseur: 'Cuerpo armónico central (flores nobles, praliné, maderas medias, resinas) que define la familia.',
  },
  {
    stage: '03 · Notas de Fondo',
    timing: 'De 4 horas hasta +12 horas',
    beginner: 'El rastro cálido que queda al final del día y en tu ropa al día siguiente.',
    connoisseur: 'Fijadores de alto peso molecular (oud, ámbar gris, vainilla, almizcle, sándalo) que garantizan longevidad.',
  },
];

export const CONCENTRATION_GUIDE = [
  {
    name: 'Extrait de Parfum',
    percentage: '20% – 35% esencia',
    duration: '10 – 12+ horas',
    summary: 'Máxima concentración y riqueza aromática. Con 2 o 3 atomizaciones basta para toda la jornada.',
  },
  {
    name: 'Eau de Parfum (EDP)',
    percentage: '15% – 20% esencia',
    duration: '7 – 10 horas',
    summary: 'El equilibrio ideal entre proyección elegante y gran duración para diario o noche.',
  },
  {
    name: 'Attar / Aceite Perfumado',
    percentage: 'Concentrado sin alcohol',
    duration: '8 – 12 horas en piel',
    summary: 'Tradición árabe pura. Se aplica en puntos de pulso y es perfecto para potenciar tu EDP favorito (*layering*).',
  },
];
