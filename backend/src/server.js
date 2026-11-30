import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import {
  initDatabase,
  getAllProducts,
  getProductsByIds,
  createOrderRecord,
  getOrderById,
  logAnalyticsEvent
} from './db.js';
import { computeRecommendation } from './services/recommendationEngine.js';
import {
  sanitizeText,
  isValidEmail,
  generateSteamKey,
  generateOrderId,
  generateDrmFreeToken,
  tokenizePaymentSimulation
} from './utils/security.js';

initDatabase();

const app = express();
const PORT = Number(process.env.PORT) || 3001;

const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim());

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      return callback(null, true); // Permissive for local Windows Server / IIS reverse proxy
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

app.use(express.json({ limit: '100kb' }));

app.get('/', (_req, res) => {
  res.json({
    service: 'Pulse E-Commerce API',
    status: 'running',
    frontendUrl: 'http://localhost:5173',
    endpoints: ['/api/health', '/api/products', '/api/recommendations', '/api/orders']
  });
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'pulse-ecommerce-api',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/products', (_req, res) => {
  try {
    const products = getAllProducts();
    res.json({ products });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'No se pudo obtener el catálogo de productos.' });
  }
});

app.post('/api/recommendations', (req, res) => {
  try {
    const { selectedProductId, cartProductIds, interests } = req.body ?? {};
    const products = getAllProducts();

    const safeInput = {
      selectedProductId: selectedProductId ? sanitizeText(String(selectedProductId), 40) : null,
      cartProductIds: Array.isArray(cartProductIds)
        ? cartProductIds.map((id) => sanitizeText(String(id), 40))
        : [],
      interests: Array.isArray(interests)
        ? interests.map((item) => sanitizeText(String(item), 40))
        : []
    };

    const recommendation = computeRecommendation(products, safeInput);

    logAnalyticsEvent('recommendation_served', {
      input: safeInput,
      segment: recommendation.segment,
      recommendedProductId: recommendation.recommendedProduct.id
    });

    res.json(recommendation);
  } catch (error) {
    console.error('Error computing recommendation:', error);
    res.status(500).json({ error: 'No se pudo calcular la recomendación.' });
  }
});

app.post('/api/orders', (req, res) => {
  try {
    const {
      customerEmail,
      paymentMethod,
      currency = 'CLP',
      items,
      playerSegment
    } = req.body ?? {};

    const cleanEmail = sanitizeText(String(customerEmail || ''), 120).toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        error: 'Ingresa un correo electrónico válido para recibir tu Steam Key.'
      });
    }

    const allowedMethods = new Set(['webpay', 'card', 'paypal']);
    const cleanMethod = sanitizeText(String(paymentMethod || ''), 20).toLowerCase();
    if (!allowedMethods.has(cleanMethod)) {
      return res.status(400).json({
        error: 'Método de pago inválido. Selecciona Webpay Plus, Tarjeta o PayPal.'
      });
    }

    const cleanCurrency = currency === 'USD' ? 'USD' : 'CLP';

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        error: 'Tu carrito está vacío. Agrega al menos una edición de Pulse.'
      });
    }

    const requestedIds = items.map((item) => sanitizeText(String(item.productId || item.id || ''), 40));
    const matchedProducts = getProductsByIds(requestedIds);

    if (matchedProducts.length === 0) {
      return res.status(400).json({
        error: 'Los productos seleccionados no existen en el catálogo.'
      });
    }

    // Authoritative server-side price calculation
    const quantityById = new Map();
    for (const item of items) {
      const id = sanitizeText(String(item.productId || item.id || ''), 40);
      const qty = Math.max(1, Math.min(10, Number.parseInt(item.quantity, 10) || 1));
      quantityById.set(id, (quantityById.get(id) || 0) + qty);
    }

    const uniqueProducts = getProductsByIds([...quantityById.keys()]);
    let totalAmount = 0;
    const normalizedItems = uniqueProducts.map((product) => {
      const quantity = quantityById.get(product.id) || 1;
      const unitPrice = cleanCurrency === 'USD' ? product.priceUsd : product.priceClp;
      totalAmount += unitPrice * quantity;
      return {
        productId: product.id,
        name: product.name,
        quantity,
        unitPrice
      };
    });

    if (cleanCurrency === 'USD') {
      totalAmount = Number(totalAmount.toFixed(2));
    }

    const orderId = generateOrderId();
    const steamKey = generateSteamKey();
    const drmFreeToken = generateDrmFreeToken();
    const paymentSecurity = tokenizePaymentSimulation(cleanMethod);
    const cleanSegment = sanitizeText(String(playerSegment || 'Explorador Narrativo'), 60);
    const createdAt = new Date().toISOString();

    createOrderRecord({
      id: orderId,
      customer_email: cleanEmail,
      payment_method: cleanMethod,
      payment_token_masked: paymentSecurity.tokenMasked,
      currency: cleanCurrency,
      total_amount: totalAmount,
      items_json: JSON.stringify(normalizedItems),
      steam_key: steamKey,
      drm_free_token: drmFreeToken,
      player_segment: cleanSegment,
      created_at: createdAt
    });

    logAnalyticsEvent('order_completed', {
      orderId,
      currency: cleanCurrency,
      totalAmount,
      paymentMethod: cleanMethod,
      playerSegment: cleanSegment
    });

    return res.status(201).json({
      orderId,
      customerEmail: cleanEmail,
      paymentMethod: cleanMethod,
      paymentSecurity,
      currency: cleanCurrency,
      totalAmount,
      items: normalizedItems,
      fulfillment: {
        steamKey,
        drmFreeDownloadUrl: `/api/downloads/${orderId}?token=${drmFreeToken}`,
        drmFreeFilename: 'Pulse_v1.0_DRMFree_Win64.zip',
        status: 'DELIVERED_INSTANT'
      },
      createdAt
    });
  } catch (error) {
    console.error('Error creating order:', error);
    return res.status(500).json({
      error: 'Ocurrió un error al procesar tu orden. Intenta nuevamente.'
    });
  }
});

app.get('/api/orders/:id', (req, res) => {
  const cleanId = sanitizeText(req.params.id, 32);
  const order = getOrderById(cleanId);
  if (!order) {
    return res.status(404).json({ error: 'Orden no encontrada.' });
  }
  return res.json({
    orderId: order.id,
    currency: order.currency,
    totalAmount: order.total_amount,
    paymentMethod: order.payment_method,
    paymentTokenMasked: order.payment_token_masked,
    items: JSON.parse(order.items_json),
    createdAt: order.created_at
  });
});

app.listen(PORT, () => {
  console.log(`[Pulse E-Commerce API] Running on http://localhost:${PORT}`);
});
