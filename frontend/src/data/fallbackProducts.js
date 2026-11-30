export const FALLBACK_PRODUCTS = [
  {
    id: 'standard',
    slug: 'edicion-estandar',
    name: 'Edición Estándar',
    subtitle: 'El ciclo completo de 7 días',
    description:
      'Vive la historia completa de Pulse: 7 días para pagar la renta, decenas de ramas estúpidas, humor negro y múltiples finales sin intermediarios.',
    priceClp: 3990,
    priceUsd: 4.49,
    badge: null,
    isPopular: false,
    features: [
      'Juego base completo (Windows / macOS / Linux)',
      'Steam Key oficial activable al instante',
      'Descarga directa DRM-Free sin restricciones',
      'Múltiples finales y árbol narrativo completo'
    ]
  },
  {
    id: 'deluxe',
    slug: 'edicion-deluxe',
    name: 'Edición Deluxe',
    subtitle: 'Inmersión audiovisual completa',
    description:
      'La forma recomendada de experimentar Pulse. Incluye la banda sonora original (OST) y el artbook digital con bocetos, sprites y pixel-arts en calidad original.',
    priceClp: 5990,
    priceUsd: 6.49,
    badge: 'Más Popular',
    isPopular: true,
    features: [
      'Todo lo incluido en la Edición Estándar',
      'Banda Sonora Original (OST) en FLAC y MP3',
      'Artbook Digital con sprites y pixel-arts en calidad original',
      'Acceso anticipado a notas del director'
    ]
  },
  {
    id: 'supporter',
    slug: 'supporter-pack',
    name: 'Supporter Pack',
    subtitle: 'Para coleccionistas del desarrollo indie',
    description:
      'Apoya directamente al estudio independiente detrás de Pulse y llévate piezas exclusivas junto a tu nombre inmortalizado en el juego.',
    priceClp: 9990,
    priceUsd: 10.99,
    badge: 'Edición Coleccionista',
    isPopular: false,
    features: [
      'Todo lo incluido en la Edición Deluxe',
      'Wallpaper Pack animado (Desktop & Mobile)',
      'Tu nombre en los créditos de agradecimientos',
      'Pack de avatares y sprites Pixel-Art exclusivos'
    ]
  }
];
