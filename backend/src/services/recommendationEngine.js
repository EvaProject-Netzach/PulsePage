const PLAYER_CENTROIDS = [
  {
    segment: 'Jugador Casual',
    description:
      'Buscas vivir el ciclo de 7 días de forma directa, centrándote en las decisiones clave y los finales principales.',
    centroid: [0.6, 0.25, 0.15, 0.3],
    defaultReason: 'Ideal para comenzar tu primer ciclo de 7 días sin distracciones.'
  },
  {
    segment: 'Explorador Narrativo',
    description:
      'Te atraen las historias ramificadas, el humor negro y descubrir cada ruta "What IF?" con su atmósfera audiovisual completa.',
    centroid: [0.92, 0.78, 0.55, 0.65],
    defaultReason:
      'Incluye la Banda Sonora Original y el Artbook Digital para profundizar en cada decisión y final.'
  },
  {
    segment: 'Coleccionista',
    description:
      'Valoras el arte pixel-art en detalle, el apoyo directo al estudio indie y las piezas de edición limitada.',
    centroid: [0.88, 0.95, 0.96, 0.95],
    defaultReason:
      'Reúne todos los extras digitales, wallpapers animados y tu nombre en los créditos de Pulse.'
  }
];

function euclideanDistance(vecA, vecB) {
  let sum = 0;
  for (let i = 0; i < vecA.length; i += 1) {
    const diff = (vecA[i] ?? 0) - (vecB[i] ?? 0);
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}

function buildUserVector({ selectedProductId, cartProductIds = [], interests = [] }) {
  // Base vector: [narrativeDepth, musicArtAffinity, collectorAffinity, budgetLevel]
  const vector = [0.65, 0.4, 0.3, 0.45];

  const normalizedInterests = Array.isArray(interests)
    ? interests.map((i) => String(i).toLowerCase())
    : [];

  if (normalizedInterests.includes('narrative') || normalizedInterests.includes('anxiety')) {
    vector[0] = Math.min(1, vector[0] + 0.25);
  }
  if (normalizedInterests.includes('ost') || normalizedInterests.includes('music')) {
    vector[1] = Math.min(1, vector[1] + 0.4);
  }
  if (normalizedInterests.includes('art') || normalizedInterests.includes('gallery')) {
    vector[1] = Math.min(1, vector[1] + 0.35);
    vector[2] = Math.min(1, vector[2] + 0.25);
  }
  if (normalizedInterests.includes('collector') || normalizedInterests.includes('credits')) {
    vector[2] = Math.min(1, vector[2] + 0.55);
    vector[3] = Math.min(1, vector[3] + 0.4);
  }

  const activeIds = new Set([
    ...(Array.isArray(cartProductIds) ? cartProductIds : []),
    ...(selectedProductId ? [selectedProductId] : [])
  ]);

  if (activeIds.has('standard')) {
    vector[0] = Math.max(vector[0], 0.7);
    vector[1] = Math.max(vector[1], 0.55);
    vector[3] = Math.max(vector[3], 0.55);
  }
  if (activeIds.has('deluxe')) {
    vector[1] = Math.max(vector[1], 0.85);
    vector[2] = Math.max(vector[2], 0.78);
    vector[3] = Math.max(vector[3], 0.82);
  }
  if (activeIds.has('supporter')) {
    vector[2] = 0.96;
    vector[3] = 0.95;
  }

  return vector;
}

export function computeRecommendation(products, input = {}) {
  const userVector = buildUserVector(input);
  const cartIds = new Set(Array.isArray(input.cartProductIds) ? input.cartProductIds : []);

  // 1. K-Means Cluster Assignment
  let bestCluster = PLAYER_CENTROIDS[1];
  let minClusterDist = Infinity;

  for (const cluster of PLAYER_CENTROIDS) {
    const dist = euclideanDistance(userVector, cluster.centroid);
    if (dist < minClusterDist) {
      minClusterDist = dist;
      bestCluster = cluster;
    }
  }

  const confidence = Number(Math.max(0.62, Math.min(0.98, 1 - minClusterDist / 2)).toFixed(2));

  // 2. KNN Product Recommendation (k=1 nearest neighbor, preferring upgrade not yet in cart)
  const candidates = products.filter((p) => !cartIds.has(p.id));
  const pool = candidates.length > 0 ? candidates : products;

  let bestProduct = pool[0];
  let minProductDist = Infinity;

  for (const product of pool) {
    const dist = euclideanDistance(userVector, product.featureVector);
    if (dist < minProductDist) {
      minProductDist = dist;
      bestProduct = product;
    }
  }

  const similarityScore = Number(Math.max(0.55, Math.min(0.99, 1 - minProductDist / 2)).toFixed(2));

  return {
    algorithm: {
      clustering: 'K-Means (k=3 segmentos)',
      recommendation: 'KNN (k=1 distancia euclidiana)'
    },
    segment: bestCluster.segment,
    segmentDescription: bestCluster.description,
    confidence,
    recommendedProduct: {
      id: bestProduct.id,
      name: bestProduct.name,
      priceClp: bestProduct.priceClp,
      priceUsd: bestProduct.priceUsd,
      badge: bestProduct.badge
    },
    reason: bestCluster.defaultReason,
    similarityScore
  };
}
