# Uber Clone Frontend — CS2031 DBP 2026-1

Frontend en React + TypeScript (Vite) para el backend del lab E2E.

## Cómo correr

```bash
npm install
npm run dev
```

Por defecto el frontend apunta al backend en `http://localhost:8080`. Si el backend
corre en otro puerto, crea un archivo `.env.local` con:

```
VITE_API_URL=http://localhost:<puerto>
```

## Pantallas implementadas (rúbrica)

| # | Pantalla | Ruta | Endpoints |
|---|---|---|---|
| 1 | Login / Registro con selector de rol, JWT en `localStorage`, redirección según rol | `/login` | `POST /auth/register` · `POST /auth/login` · `GET /users/me` |
| 2 | Dashboard pasajero: nombre, botón pedir viaje, lista con badges de estado | `/passenger` | `GET /users/me` · `GET /trips` |
| 3 | Solicitar viaje: conductores disponibles + formulario origen/destino, redirige al detalle | `/passenger/request` | `GET /drivers/available` · `POST /trips` |
| 4 | Detalle de viaje (pasajero): conductor asignado o "buscando conductor...", polling cada 4 s, formulario de calificación (1–5 ★ + comentario) si está COMPLETED sin rating | `/trips/:id` | `GET /trips/{id}` · `POST /trips/{id}/rate` |
| 5 | Dashboard conductor: su rating, viaje activo resaltado con "Completar viaje", lista de PENDING con "Aceptar" | `/driver` | `GET /users/me` · `GET /trips/pending` · `GET /trips/my` · `PATCH /trips/{id}/accept` |
| 6 | Detalle de viaje (conductor): datos del pasajero, botón "Completar viaje" si IN_PROGRESS, resumen tras completar | `/trips/:id` | `GET /trips/{id}` · `PATCH /trips/{id}/complete` |
| 7 | Historial: tabla de viajes con filtro por estado, para ambos roles | `/history` | `GET /trips` (PASSENGER) · `GET /trips/my` (DRIVER) |

## Estructura

```
src/
├── api/
│   ├── client.ts        # instancia de Axios + interceptores (token, 401 → login)
│   └── endpoints.ts     # una función por endpoint del backend
├── context/
│   └── AuthContext.tsx  # sesión: login, register, logout, usuario actual
├── components/          # Layout, ProtectedRoute, StatusBadge, StarRating
├── pages/               # una página por pantalla de la rúbrica
└── types.ts             # User, Trip, Role, TripStatus, DTOs
```

## Detalles de implementación

- **Interceptor de request**: agrega `Authorization: Bearer <token>` desde `localStorage` en cada llamada.
- **Interceptor de response**: si el backend devuelve `401` fuera de `/auth`, borra el token y redirige a `/login`.
- **Rutas protegidas por rol**: un pasajero que intenta entrar a `/driver` es redirigido a su dashboard (y viceversa).
- **Polling**: el detalle de viaje se refresca con `setInterval` cada 4 s mientras el estado sea `PENDING` o `IN_PROGRESS`; se detiene al llegar a `COMPLETED`.
- **Manejo de errores**: los mensajes `{ "error": "..." }` del backend (p. ej. `"Driver is not available"`) se muestran en pantalla.
- **Campos nullable** (`driver`, `acceptedAt`, `completedAt`, `passengerRating`) manejados con optional chaining y renders condicionales.
