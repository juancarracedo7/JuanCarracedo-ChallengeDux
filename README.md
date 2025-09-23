🚀 ABM de Usuarios — Dux Challenge (Next.js + PrimeReact)

CRUD de usuarios hecho con Next 14 (App Router), React 18, TypeScript, PrimeReact y PrimeFlex.
Incluye SSR, Server Actions, paginado, búsqueda con debounce, filtros, modales, toasts y spinners.

# 🧰 Stack

⚡️ Next.js 14 (App Router)

⚛️ React 18 + TypeScript

💎 PrimeReact + PrimeIcons + PrimeFlex

🧪 (Opcional) ESLint/Prettier

# ✅ Requisitos

Node.js ≥ 18.17 (recomendado 20.x)

npm (o pnpm/yarn)

# 📦 Instalación & Puesta en Marcha

🔔 Importante: la app vive en la carpeta client/.

# 1) Clonar y entrar
git clone <TU_REPO_URL>
cd JuanCarracedo-ChallengeDux/client

# 2) Instalar dependencias
npm install

# 3) Variables de entorno(ver sección de variables)
.env
(ver sección de variables)

# 4) Dev server
npm run dev

http://localhost:3000

# 5) Build de producción (opcional)
npm run build

npm start


🔐 Variables de Entorno

Creá client/.env

# Obligatoria: sector numérico asignado por Dux (todas las requests lo usan)

SECTOR=1000

# Opcional: base de la API (si cambiara en el futuro)

API_BASE_URL=https://staging.duxsoftware.com.ar/api-test/personal


🗺️ Rutas Clave
Ruta	Descripción

/Home con link a /users (usa next/link)

/users	ABM completo