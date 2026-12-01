# Outlet Hogar

Catálogo online de muebles, electrodomésticos y tecnología, con venta por WhatsApp y financiación propia. Los productos se sincronizan solos con el catálogo del proveedor; las fotos se sirven con el sello de Outlet Hogar encima y el nombre del proveedor no aparece en ningún lado de la tienda.

## Stack

- **Next.js 15** (App Router) + **React 19** + TypeScript
- **TailwindCSS** y CSS Modules (componentes de la home)
- **Prisma + PostgreSQL** (Neon)
- **sharp** para procesar las fotos (sello, historias)
- **cheerio** para leer el catálogo del proveedor
- Deploy en **Vercel**, con un cron diario de sincronización

---

## Instalación

### 1. Dependencias

```bash
npm install
```

(`postinstall` corre `prisma generate` solo.)

### 2. Variables de entorno

Crear `.env.local` en la raíz:

```env
DATABASE_URL="postgresql://usuario:clave@host/base?sslmode=require"
ADMIN_PASSWORD="una-clave-segura"
NEXT_PUBLIC_WHATSAPP="549XXXXXXXXXX"
NEXT_PUBLIC_BASE_URL="http://localhost:3000"
```

| Variable | Para qué sirve |
|----------|----------------|
| `DATABASE_URL` | Conexión a PostgreSQL |
| `ADMIN_PASSWORD` | Contraseña del panel `/admin` y de las rutas de administración (header `x-api-key`) |
| `NEXT_PUBLIC_WHATSAPP` | Número de respaldo si todavía no hay configuración cargada |
| `NEXT_PUBLIC_BASE_URL` | URL pública del sitio |
| `DEBUG_SELLO` | Opcional: escribe en consola las medidas que toma el sello al ubicar el logo |

> Nunca subas `.env.local` a git. En Vercel las variables se cargan desde el panel del proyecto.

### 3. Base de datos

```bash
npx prisma db push
npm run seed
```

`seed` carga la configuración inicial (márgenes, cuotas, WhatsApp).

### 4. Desarrollo

```bash
npm run dev
```

Queda en [http://localhost:3000](http://localhost:3000) (escucha en `0.0.0.0`, así que también se puede abrir desde el celular en la misma red).

---

## Secciones del sitio

| Ruta | Qué es |
|------|--------|
| `/` | Home: carrusel, categorías, ofertas, combos, zona de cobertura, banner de financiación |
| `/catalogo` | Catálogo completo con búsqueda, filtros y ficha de cada producto |
| `/iphone-usados` | iPhone usados con garantía y cuotas propias |
| `/vendedor/[codigo]` | Panel de cada vendedor externo |
| `/admin` | Panel de administración (pide `ADMIN_PASSWORD`) |

### Panel de administración

- Márgenes de ganancia, cuotas e interés
- Números de WhatsApp (principal y secundario)
- Alta, edición y baja de vendedores
- Precios, disponibilidad y ocultar productos a mano
- Subir fotos propias (se guardan en la base, tabla `FotoSubida`)
- Sincronización manual con el proveedor y logs

---

## Cómo funciona

### Vendedores y links

Cada vendedor tiene un link `?v=<codigo>`. El [middleware](middleware.ts) guarda ese código en una cookie por 30 días, y todas las consultas de ese visitante van al WhatsApp de ese vendedor ([lib/whatsapp.ts](lib/whatsapp.ts)).

- Sin código: los leads van al número principal (en el catálogo se alterna con el secundario).
- `?v=1` / `?v=2`: números de la Configuración.
- Si el vendedor es de otra localidad (no El Trébol), la página muestra su **Punto de venta** con el nombre del encargado y de su socia/o, si tiene.

### Precios y financiación

Toda la lógica está en [lib/calculos.ts](lib/calculos.ts):

- **Contado:** costo × `margen_ganancia` (configurable, 1,35 por defecto).
- **Financiado:** costo × margen según el tramo de precio (1,90 / 1,75 / 1,62).
- **Entrega inicial:** porcentaje del costo según el tramo (50% / 48% / 60%).
- **Cuotas:** 12 semanales, 6 quincenales o 3 mensuales sobre el saldo.

Los iPhone usados tienen su propio esquema (16 semanales / 8 quincenales / 4 mensuales) y se cargan a mano en [lib/data/iphonesUsados.ts](lib/data/iphonesUsados.ts). Ahí solo van datos públicos: nada de costos.

### Sincronización con el proveedor

[lib/sincronizar.ts](lib/sincronizar.ts) lee las categorías del proveedor, suma productos nuevos, actualiza precios, stock y códigos de artículo, y oculta lo que ya no está. **Nunca borra productos** y **nunca vuelve a mostrar uno ocultado a mano** (`oculto_manual`).

- **Automática:** Vercel llama a `/api/cron/sincronizar` todos los días a las 9:00 UTC (6:00 en Argentina). Las categorías están divididas en 3 grupos para entrar en el límite de 60 segundos; lo que no llega a hacerse sigue al otro día. Cada grupo corre como mucho una vez cada 6 horas, salvo que se fuerce con `x-api-key`.
- **Completa desde la compu** (sin límite de tiempo, lee todos los códigos):

  ```bash
  npx ts-node --project tsconfig.scripts.json scripts/sincronizar-completo.ts
  ```

### Fotos

Todas las imágenes pasan por `/api/imagen`, que descarga la foto del proveedor y le tapa el logo con el sello de Outlet Hogar ([lib/selloViena.ts](lib/selloViena.ts)). **Nunca se debe mostrar la URL original de una foto del proveedor en el frontend.**

Las fotos subidas desde el admin quedan como `/subidas/<id>-<marca>` y las propias del proyecto en `public/imagenes/`.

### Historias para Instagram

- `/api/historia/[id]`: historia de un producto (código, precio de contado y cuotas).
- `/api/historia-iphone/[id]`: historia de un iPhone usado.

Las dos usan la estética negra y dorada de [lib/historiaEstilo.tsx](lib/historiaEstilo.tsx).

---

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Servidor de producción |
| `npm run seed` | Configuración inicial en la base |
| `npm run scraper` | Scraper viejo (reemplazado por `sincronizar-completo.ts`) |
| `npm run logo` | Aplicar el logo a las imágenes |
| `npm run recuperar` | Recuperar imágenes faltantes |

Los scripts de `scripts/` que empiezan con `_` son herramientas de un solo uso (revisiones, respaldos, auditorías) y no forman parte de la app.

---

## Deploy en Vercel

1. Conectar el repo de GitHub en Vercel.
2. Cargar las variables de entorno (`DATABASE_URL`, `ADMIN_PASSWORD`, `NEXT_PUBLIC_WHATSAPP`, `NEXT_PUBLIC_BASE_URL`).
3. Cada push a `main` despliega solo. El cron de [vercel.json](vercel.json) queda activo.

---

## Estructura

```
├── app/
│   ├── page.tsx                  → Home
│   ├── catalogo/                 → Catálogo
│   ├── iphone-usados/            → iPhone usados
│   ├── vendedor/[codigo]/        → Panel del vendedor
│   ├── admin/                    → Panel de administración
│   └── api/
│       ├── productos/            → Lista y detalle de productos
│       ├── categorias/           → Categorías
│       ├── configuracion/        → Configuración (márgenes, WhatsApp)
│       ├── imagen/               → Fotos con sello
│       ├── historia/[id]/        → Historia de producto
│       ├── historia-iphone/[id]/ → Historia de iPhone
│       ├── cron/sincronizar/     → Sincronización diaria
│       ├── sync/                 → Sincronización manual y logs
│       └── admin/                → Productos, vendedores, fotos, stock
├── components/
│   ├── home/                     → Secciones de la home (JSX + CSS Modules)
│   ├── CatalogoCliente.tsx       → Grilla del catálogo con filtros
│   ├── ModalProducto.tsx         → Ficha del producto
│   ├── TarjetaProducto.tsx       → Tarjeta de producto
│   └── PanelVendedor.tsx         → Panel del vendedor
├── lib/
│   ├── calculos.ts               → Precios y financiación
│   ├── whatsapp.ts               → Vendedores, números y punto de venta
│   ├── sincronizar.ts            → Sincronización con el proveedor
│   ├── viena.ts                  → Lectura del catálogo del proveedor
│   ├── selloViena.ts             → Sello sobre las fotos
│   ├── historiaEstilo.tsx        → Estilo de las historias
│   ├── prisma.ts                 → Cliente de Prisma
│   └── data/                     → Combos, productos destacados, iPhone usados
├── prisma/
│   ├── schema.prisma             → Producto, Configuracion, Vendedor, FotoSubida, LogSincronizacion
│   └── seed.ts
├── public/                       → Logos, sello, imágenes propias
├── middleware.ts                 → Cookie del vendedor (?v=)
└── vercel.json                   → Cron diario
```
