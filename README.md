# 🏪 Sistema POS - BarBox

Sistema de Punto de Venta completo con React + TypeScript + Vite

## 🚀 Inicio Rápido

```bash
npm install
npm run dev
```

**Login**: `cajero01` / `123456`

## ✅ Características

- Autenticación de cajeros
- Gestión completa de clientes
- Scanner de códigos de barras
- Carrito en tiempo real
- Múltiples métodos de pago
- Generación de facturas
- Pedidos e-commerce
- **Mock data completo** (funciona sin backend)

## 🔧 Configuración

### Modo Mock (sin backend)
```env
VITE_USE_MOCK=true
```

### Modo Producción (con backend)
```env
VITE_USE_MOCK=false
VITE_API_URL=http://tu-backend:3000
```

## 📦 Stack

- React 18 + TypeScript
- Vite + Tailwind CSS
- React Router v6
- Axios + React Hot Toast

## 📁 Estructura

```
src/
├── components/pos/    # Componentes UI
├── pages/pos/         # Páginas
├── services/api/      # Servicios HTTP
├── services/mock/     # Datos mock
├── context/           # Estado global
├── hooks/             # Hooks personalizados
├── types/             # TypeScript types
└── utils/             # Utilidades
```

## 🎯 Flujo

1. Login → 2. Cliente → 3. Productos → 4. Pago → 5. Factura

## ⌨️ Atajos

- `F1` - Cliente
- `F2` - Productos  
- `F12` - Pago

Ver documentación completa en el código.
