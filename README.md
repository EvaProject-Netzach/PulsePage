# Pulse - Plataforma E-Commerce D2C (`pulsegame.cl`)

Plataforma E-Commerce **Direct-to-Consumer (D2C)** desacoplada para la venta directa digital del videojuego indie en Pixel Art 2D **"Pulse"** (Steam Keys + descarga directa DRM-Free), optimizada para despliegue en **Windows Server**.

---

## 1. Arquitectura del Proyecto (Headless E-Commerce)

```text
PulsePage/
├── backend/                     # API RESTful (Node.js + Express + SQLite)
│   ├── src/
│   │   ├── server.js            # Endpoints REST, Helmet, CORS y validación
│   │   ├── db.js                # Esquema SQLite y datos semilla (pulse_store.db)
│   │   ├── services/
│   │   │   └── recommendationEngine.js  # Motor KNN + Clustering K-Means
│   │   └── utils/
│   │       └── security.js      # Sanitización, Steam Keys y tokenización simulada
│   ├── .env.example
│   └── package.json
│
└── frontend/                    # SPA (React + Vite + Tailwind CSS)
    ├── public/assets/           # Assets locales Pixel-Art (sin dependencias externas)
    ├── src/
    │   ├── components/          # Navbar, Hero, Mecánicas, Galería, Catálogo, Carrito, Checkout
    │   ├── data/                # Catálogo fallback local
    │   ├── utils/               # Formateador de moneda CLP / USD
    │   ├── App.jsx
    │   └── index.css
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

### Decisiones Técnicas para Entorno Académico y Windows Server
- **Arquitectura Desacoplada (Headless):** El frontend en React/Vite consume la API REST del backend (`/api/products`, `/api/recommendations`, `/api/orders`), permitiendo escalar o servir los estáticos desde **IIS** o **Nginx** mientras Node.js ejecuta la lógica de negocio.
- **Persistencia Portable (`SQLite`):** Al iniciar, `backend/src/db.js` genera automáticamente `backend/pulse_store.db` con las 3 ediciones semilla (*Estándar*, *Deluxe*, *Supporter Pack*), eliminando la necesidad de instalar motores externos (MySQL/PostgreSQL) en Windows Server.
- **Motor de Recomendación y Segmentación:** `POST /api/recommendations` construye un vector de 4 dimensiones a partir de los intereses y carrito del usuario, asigna un segmento mediante **K-Means** (*Jugador Casual*, *Explorador Narrativo*, *Coleccionista*) y recomienda una edición con **KNN** (distancia euclidiana).
- **Seguridad y Fulfillment Automatizado:** Uso de `helmet`, CORS configurado, cálculo autoritativo de precios en el servidor, sanitización de entradas, tokenización de pago simulada y generación criptográfica de Steam Keys únicas (`PULSE-XXXX-XXXX-XXXX`).

---

## 2. Requisitos Previos en Windows Server

1. **Node.js LTS (v20.x o v22.x)** instalado en el servidor: [https://nodejs.org/](https://nodejs.org/)
2. *(Opcional para producción)* **IIS** con URL Rewrite / ARR, o **PM2** (`npm install -g pm2`) para mantener el servicio Node.js activo en segundo plano.

---

## 3. Instalación y Arranque Paso a Paso (Windows Server / PowerShell)

### Paso 1: Levantar el Backend (Puerto `3001`)
Abre una terminal PowerShell en la carpeta raíz del proyecto:

```powershell
cd backend
copy .env.example .env
npm install
npm start
```
> Al arrancar, verás `[Pulse E-Commerce API] Running on http://localhost:3001` y se creará automáticamente `backend/pulse_store.db`.

### Paso 2: Levantar el Frontend (Desarrollo en Puerto `5173` o Build Estático)

#### Opción A - Modo Desarrollo (con proxy automático hacia `/api` en puerto `3001`):
En otra terminal PowerShell:
```powershell
cd frontend
npm install
npm run dev -- --host
```
Accede desde el navegador en `http://localhost:5173`.

#### Opción B - Compilación a Estáticos para Producción (IIS / Nginx / Preview):
```powershell
cd frontend
npm install
npm run build
```
Esto genera la carpeta `frontend/dist/`.
- Puedes probar el build compilado localmente con `npm run preview -- --port 4173`.
- En **Windows Server IIS**, apunta el sitio a `frontend/dist/` y configura una regla de Proxy Inverso (URL Rewrite + Application Request Routing) que redirija `/api/*` hacia `http://localhost:3001/api/{R:1}`.

---

## 4. Endpoints de la API REST

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Estado del servicio backend |
| `GET` | `/api/products` | Lista de ediciones desde SQLite |
| `POST` | `/api/recommendations` | Segmentación K-Means y recomendación KNN |
| `POST` | `/api/orders` | Registro de orden, tokenización simulada y generación de Steam Key |
| `GET` | `/api/orders/:id` | Consulta de resumen de orden |
