# Nuri Task App

Aplicación web (PWA) de Nuri Task, pensada para construir hábitos y cumplir metas de una forma emocionalmente acompañada, sin presión y sin culpas.

## La visión

**Nuri Task** no es una app más de listas. El verdadero problema detrás de abandonar una meta no suele ser la falta de disciplina, sino la falta de motivación emocional. Por eso **Nuri**, un pequeño compañero, te guía con calidez en cada paso.

- **Acompañarte, no exigirte:** la idea no es que hagas más cosas, sino que te sientas mejor haciéndolas.
- **Hábitos sostenibles:** crear metas, dividirlas en tareas pequeñas, marcar avances y recibir apoyo.
- **Un proceso amable:** sin juicios por fallar, con mensajes cálidos y celebración de los progresos.

## Enfoque mobile-first

La experiencia está diseñada principalmente para smartphones. La interfaz es funcional en escritorio, pero algunas pantallas pueden no estar optimizadas para pantallas grandes. Para la mejor experiencia, usá el modo de vista móvil de las herramientas de desarrollo del navegador o accedé desde un dispositivo móvil.

## Funcionalidades

### Cuenta y acceso

- Registro e inicio de sesión con email y contraseña.
- Inicio de sesión con Google (`@react-oauth/google`).
- Verificación de email (pantallas de verificación y de verificación pendiente).
- Recuperación y restablecimiento de contraseña.
- Opción para agregar una contraseña a una cuenta que no tiene una.
- Sesión mediante cookies (el cliente Axios usa `withCredentials`); ante un 401 se limpia la sesión y se redirige al login.
- Rutas públicas, protegidas y de administración, con redirecciones automáticas.
- Onboarding de bienvenida que presenta las funcionalidades principales.

### Metas y tareas

- Metas: crear, listar, ver detalle, editar y eliminar, con jerarquía de submetas.
- Pausar y reanudar metas, y control del cupo de metas del usuario según el servidor.
- Tareas: crear, listar, ver detalle, editar, eliminar y marcar como completadas, con vinculación opcional a una meta.
- Listados paginados con carga incremental, búsqueda por texto y filtros en un bottom sheet reutilizable (chips, fechas y toggles) que se combinan en una sola petición al backend.
- Aviso al salir de un formulario con cambios sin guardar.

### Motivación y progreso

- Logros del usuario, ordenados por nivel (básicos y premium).
- Métricas con racha actual, mejor racha y progreso de logros (función premium).
- Moodboard / visual board con imágenes del usuario, subidas a Cloudinary (función premium).
- Mensajes y notificaciones con la estética de Nuri (toasts de logros y metas completadas).

### Notificaciones

- Listado paginado de notificaciones, con marcado como leídas y navegación a su destino.
- Notificaciones push mediante Web Push (clave VAPID) y service worker propio.

### Suscripción premium

- Pantalla de planes y flujo de pago con MercadoPago (redirección, retorno y verificación del pago).
- Las pantallas premium (Moodboard y Métricas) se muestran detrás de un `PremiumGate`.

### Administración

- Panel con estadísticas generales.
- Gestión de usuarios y de logros (listado con filtros, detalle, alta y edición).

### PWA y uso sin conexión

- Instalable como aplicación (`vite-plugin-pwa`, estrategia `injectManifest` con `src/sw.ts`).
- Precaché de los recursos estáticos y caché en ejecución: API con `NetworkFirst` (50 entradas, 24 horas) e imágenes de Cloudinary con `CacheFirst` (100 entradas, 30 días).
- Datos de logros, métricas y moodboard guardados localmente para consultarlos sin conexión, con banner de estado offline.

## Tecnologías

| Tecnología | Versión | Uso |
| --- | --- | --- |
| React / React DOM | ^19.1.1 | Interfaz |
| TypeScript | ~5.8.3 | Tipado estático |
| Vite | ^7.1.7 | Build y servidor de desarrollo |
| React Router DOM | ^6.30.1 | Enrutamiento (`createBrowserRouter`, carga diferida con `React.lazy`) |
| Tailwind CSS | ^3.4.17 | Estilos |
| Axios | ^1.12.2 | Cliente HTTP con interceptores |
| @react-oauth/google | ^0.13.5 | Login con Google |
| vite-plugin-pwa | ^1.2.0 | PWA y service worker |
| ESLint | ^9.36.0 | Linting (con `typescript-eslint`) |
| Prettier | 3.6.2 | Formato de código |

El estado global se maneja con Context API (`AuthContext`, `ToastContext`). Las imágenes del moodboard y del perfil se suben a Cloudinary y los pagos se procesan con MercadoPago a través del backend.

## Requisitos previos

- **Node.js** `^20.19.0` o `>=22.12.0` (requerido por Vite 7).
- **npm**.
- El **backend** de Nuri (`nuri-task-api`) corriendo. Por defecto, en desarrollo la app apunta a `http://localhost:3000`.

## Instalación y ejecución

```bash
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

### Variables de entorno

Creá un archivo `.env` en la raíz del proyecto. Todas son opcionales y tienen un valor por defecto en el código.

| Variable | Descripción | Valor por defecto |
| --- | --- | --- |
| `VITE_API_BASE_URL` | URL base del backend. Vacía en producción: las peticiones son relativas (`/api/...`) y las resuelve el rewrite de `vercel.json`. | En desarrollo `http://localhost:3000`; en producción vacía |
| `VITE_API_TIMEOUT` | Timeout de las peticiones, en milisegundos. | `10000` |
| `VITE_GOOGLE_CLIENT_ID` | Client ID de Google OAuth para el login con Google. | Vacío |
| `VITE_CLOUDINARY_CLOUD_NAME` | Cloud name de Cloudinary usado para subir imágenes. | Valor definido en `src/config/cloudinary.ts` |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Upload preset de Cloudinary para las subidas sin firma. | Valor definido en `src/config/cloudinary.ts` |
| `VITE_VAPID_PUBLIC_KEY` | Clave pública VAPID para suscribirse a las notificaciones push. | Valor definido en `src/config/env.ts` |
| `VITE_SUBSCRIPTION_PRICE` | Precio de la suscripción mostrado en la interfaz (debe coincidir con el monto configurado en el backend). | `15` |

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo de Vite. |
| `npm run build` | Chequeo de tipos con `tsc -b` y build de producción con Vite. |
| `npm run preview` | Sirve localmente el build de producción. |
| `npm run lint` | Ejecuta ESLint sobre el proyecto. |
| `npm run format` | Formatea el código con Prettier. |

## Estructura del proyecto

```
src/
├── assets/          # Ilustraciones de Nuri e íconos SVG
├── components/      # Componentes compartidos, layouts y route guards visuales
│   └── ui/          # Componentes de interfaz reutilizables (botones, inputs, tarjetas, bottom sheets, toasts)
├── config/          # Cliente Axios, variables de entorno y Cloudinary
├── context/         # AuthContext y ToastContext
├── hooks/           # Hooks (auth, fetch con y sin conexión, listas filtrables, notificaciones, subidas)
├── interfaces/      # Tipos e interfaces de TypeScript
├── pages/           # Pantallas
│   ├── achievements/  ├── admin/        ├── goals/
│   ├── metrics/       ├── moodboards/   ├── notifications/
│   ├── onboarding/    ├── status/       ├── subscription/
│   └── tasks/         └── user/         (más Home.tsx)
├── routes/          # Router y guards (ProtectedRoute, PublicRoute, AdminRoute)
├── services/        # Servicios que consumen la API
├── utils/           # Utilidades (almacenamiento offline, fechas, validaciones, etc.)
├── index.css        # Estilos globales y Tailwind
├── main.tsx         # Punto de entrada
└── sw.ts            # Service worker (precaché, caché en ejecución y push)
```

## Despliegue

La app se despliega en Vercel. `vercel.json` define:

- Un rewrite de `/api/:path*` hacia `https://nuri-task-api.vercel.app/api/:path*`, de modo que el frontend y la API comparten dominio.
- Un rewrite de cualquier otra ruta hacia `/index.html` (SPA).
- Cabeceras de seguridad (`X-Content-Type-Options`, `X-Frame-Options`, `X-XSS-Protection`) y caché inmutable para `/static/*`.

Aplicación desplegada: https://nuri-task-app.vercel.app/login

## Verificación

El proyecto no incluye tests automatizados. La verificación se hace con ESLint (`npm run lint`), Prettier (`npm run format`) y el chequeo de tipos de `tsc -b`, que forma parte de `npm run build`.

## Autores

Orellana Leonardo y Figueredo Sofia.
