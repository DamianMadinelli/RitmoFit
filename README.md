# 🏋️ RitmoFit

Aplicación móvil para la gestión de clases de gimnasio. Permite a los usuarios explorar disciplinas, reservar clases, hacer check-in por QR, calificar a sus instructores y recibir notificaciones personalizadas. El proyecto está dividido en un **backend** Node.js/Express y un **frontend** React Native con Expo.

---

## Stack tecnológico

**Backend** (`/back`)

| Tecnología | Uso |
|---|---|
| Node.js + Express 5 | Servidor HTTP y API REST |
| MongoDB + Mongoose | Base de datos y ODM |
| JSON Web Tokens (JWT) | Autenticación con access token + refresh token |
| bcrypt | Hash de contraseñas |
| Nodemailer | Envío de OTPs por email |
| Cloudinary + Multer | Upload y almacenamiento de fotos |
| Swagger (swagger-jsdoc + swagger-ui-express) | Documentación interactiva de la API |

**Frontend** (`/front`)

| Tecnología | Uso |
|---|---|
| React Native + Expo 54 | App móvil multiplataforma |
| React Navigation (bottom tabs + native stack) | Navegación |
| React Native Paper | Componentes UI con tema claro/oscuro |
| Axios | Llamadas HTTP a la API |
| expo-notifications | Notificaciones push locales |
| expo-camera | Escáner QR para check-in |
| expo-local-authentication | Autenticación biométrica |
| expo-secure-store | Almacenamiento seguro de tokens |
| expo-image-picker | Selección de foto de perfil |
| expo-location | Geolocalización (mapa de sedes) |

---

## Estructura del proyecto

```
RitmoFit/
├── back/
│   ├── controllers/       # Lógica de cada recurso
│   ├── middleware/        # authMiddleware, uploadPhoto
│   ├── models/            # Esquemas Mongoose
│   ├── routes/            # Definición de endpoints (con anotaciones Swagger)
│   ├── scripts/           # Seeds y scripts de mantenimiento
│   ├── utils/             # mailer.js, otp.js
│   ├── swagger.js
│   └── server.js          # Punto de entrada
│
└── front/
    ├── App.jsx            # Providers y navegación raíz
    └── src/
        ├── config/        # BASE_URL y variables de entorno
        ├── features/      # Módulos por dominio (ver abajo)
        ├── layouts/       # MainLayout (contiene el BottomTabNavigator)
        ├── navigation/    # BottomTabNavigator
        ├── shared/        # Componentes, hooks, servicios y estilos globales
        └── theme/         # Configuración de React Native Paper
```

### Módulos del frontend

| Módulo | Pantallas principales |
|---|---|
| `login` | LoginScreen, RegisterScreen, ForgotPasswordScreen |
| `home` | HomeScreen (próximas clases + novedades), SucursalesScreen |
| `clases` | ClasesScreen (listado + filtros), ClaseDetail |
| `reservas` | AgendaScreen |
| `historial` | HistorialScreen (clases asistidas + calificaciones) |
| `perfil` | PerfilScreen, PerfilEditScreen |
| `qr` | QRScannerScreen |

---

## Modelos de datos

**User** — email, name, password, verified, photo, refreshToken, pendingEmail, alturaCm, pesoKg, edad, clasesAsistidas[], clasesAgendadas[]

**Clase** — sede, dirección, disciplina, fecha, hora, cuposTotales, cuposDisponibles, photo, instructor, duración, usuariosReservados[], calificaciones[]

**Reserva** — usuario, clase, estado (`confirmada` | `cancelada` | `expirada` | `asistida`), fechaReserva, fechaCheckin

**Sede** — nombre, dirección

**Notificacion** — titulo, descripción, disciplina, tipo (`motivacional` | `informativa` | `recordatorio`)

**NotificacionUsuario** — usuario, titulo, mensaje, tipo (`cambio_horario` | `cancelacion` | `recordatorio` | `general`), leida, clase, fechaCreación

**Calificacion** — userId, claseId, estrellas (1–5), comentario (max 100 chars), profesorId, disciplina

---

## API REST

La documentación completa con ejemplos está disponible en `/api/api-docs` (Swagger UI) una vez que el servidor esté corriendo.

### Autenticación — `/api/auth`

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/register` | — | Registra usuario y envía OTP por email |
| POST | `/validate-otp` | — | Valida OTP y devuelve JWT + refreshToken |
| POST | `/resend-otp` | — | Reenvía OTP a usuario no verificado |
| POST | `/login` | — | Login con email y password |
| POST | `/forgot-password` | — | Envía OTP de reseteo de contraseña |
| POST | `/reset-password` | — | Cambia contraseña con OTP |
| POST | `/refresh-token` | — | Renueva JWT usando el refreshToken |
| POST | `/logout` | — | Invalida el refreshToken |

### Clases — `/api/clase`

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/` | — | Lista clases con filtros opcionales (`sede`, `disciplina`, `fecha`) y paginación |
| GET | `/:id` | — | Detalle de clase (incluye promedio de calificaciones) |
| GET | `/:id/usuarios` | ✅ | Lista usuarios con reserva en la clase |
| POST | `/:id/reservar` | ✅ | Reserva un cupo |
| DELETE | `/:id/cancelar` | ✅ | Cancela la reserva del usuario autenticado |
| POST | `/:id/checkin` | ✅ | Registra asistencia (ventana de tiempo validada) |

### Reservas — `/api/reserva`

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| DELETE | `/:id/cancelar` | ✅ | Cancela una reserva por su ID |

### Perfil — `/api/profile`

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/profile` | ✅ | Datos del usuario autenticado |
| PUT | `/profile` | ✅ | Actualiza nombre, email, datos físicos y foto (multipart/form-data) |
| POST | `/confirm-email` | ✅ | Confirma cambio de email con OTP |
| GET | `/historial` | ✅ | Clases asistidas con filtros y paginación |
| GET | `/reservas` | ✅ | Reservas activas del usuario |

### Notificaciones — `/api/notificacion`

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/feed` | ✅ | Notificación aleatoria de disciplinas con ≥3 reservas (polling cada 6 min) |
| GET | `/mis-notificaciones` | ✅ | Notificaciones personalizadas (cambios de horario, recordatorios) |
| GET | `/estadisticas` | ✅ | Reservas por disciplina del usuario |
| POST | `/crear` | ✅ | Crea notificación (admin) |
| GET | `/todas` | ✅ | Lista todas las notificaciones del sistema |
| PUT | `/:id/leer` | ✅ | Marca notificación como leída |
| PUT | `/leer-todas` | ✅ | Marca todas como leídas |
| DELETE | `/:id` | ✅ | Elimina notificación |
| DELETE | `/tipo/:tipo` | ✅ | Elimina todas las notificaciones de un tipo |
| DELETE | `/limpiar-antiguas` | ✅ | Elimina notificaciones con más de 30 días |

### Calificaciones — `/api/calificacion`

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/` | ✅ | Crea calificación (1–5 estrellas + comentario opcional) |
| GET | `/clase/:claseId` | — | Calificaciones de una clase con estadísticas |
| GET | `/usuario/mis-calificaciones` | ✅ | Calificaciones del usuario autenticado |
| GET | `/profesor` | — | Calificaciones filtradas por instructor o disciplina |
| PUT | `/:calificacionId` | ✅ | Edita calificación propia |
| DELETE | `/:calificacionId` | ✅ | Elimina calificación propia |

### Sedes — `/api/sede`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/` | Lista todas las sedes |

### Health check — `GET /api/health`

---

## Funcionalidades destacadas

**Verificación OTP por email** — El registro y el cambio de email requieren validar un código de 6 dígitos enviado por Nodemailer. La contraseña olvidada sigue el mismo flujo.

**JWT con refresh token** — El access token de corta duración se renueva automáticamente usando el refresh token almacenado en MongoDB y en `expo-secure-store` en el cliente.

**Autenticación biométrica** — Si el dispositivo tiene huella o Face ID disponibles, se ofrece desbloqueo biométrico vía `expo-local-authentication`.

**Check-in por QR** — El usuario escanea un código QR en la sede usando la cámara del dispositivo. El backend valida la ventana de tiempo y marca la reserva como `asistida`.

**Recordatorios de clase** — Un servicio en el cliente verifica cada 2 minutos si hay clases confirmadas que empiezan en ≤ 60 minutos y dispara una notificación local. Se pausa automáticamente cuando la app va a background y evita duplicados con persistencia en AsyncStorage.

**Notificaciones de cambio de horario** — Al correr el script `cambiarHorarios.js`, el backend modifica los horarios y crea notificaciones personalizadas (`NotificacionUsuario`) para todos los usuarios afectados, accesibles en `/mis-notificaciones`.

**Novedades motivacionales** — El endpoint `/feed` devuelve una notificación aleatoria basada en las disciplinas en las que el usuario tiene 3 o más reservas confirmadas.

**Tema claro/oscuro** — La app usa `ThemeProvider` sobre React Native Paper para soportar modo oscuro siguiendo la preferencia del sistema.

**Fotos en Cloudinary** — Las fotos de perfil y de clases se suben vía Multer a Cloudinary. Los seeds pueden subir imágenes de disciplinas con `clasesSeedConFotos.js`.

---

## Instalación y configuración

### Requisitos

- Node.js ≥ 18
- pnpm ≥ 10 (`npm i -g pnpm`)
- MongoDB Atlas o instancia local
- Cuenta de Cloudinary
- Cuenta SMTP (Gmail u otro proveedor)
- Expo CLI y app Expo Go, o build nativa con EAS

### Backend

```bash
cd back
pnpm install
cp .env.example .env   # completar con tus valores
node server.js
```

Variables de entorno requeridas (`back/.env`):

```env
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/<db>
PORT=3100
JWT_SECRET=<secreto_largo_y_aleatorio>
SMTP_USER=<usuario_smtp>
SMTP_PASS=<contraseña_smtp>
CLOUDINARY_CLOUD_NAME=<cloud_name>
CLOUDINARY_API_KEY=<api_key>
CLOUDINARY_API_SECRET=<api_secret>
```

> ⚠️ **Nunca incluyas el `.env` en repositorios ni en archivos comprimidos compartidos.** El `.gitignore` ya lo excluye; verificá que aplique también a los archivos distribuidos.

### Frontend

```bash
cd front
pnpm install
cp .env.example .env   # completar BASE_URL
pnpm start             # abre Expo Dev Tools
```

Variables de entorno requeridas (`front/.env`):

```env
BASE_URL=http://<IP_LOCAL_DE_TU_MAQUINA>:3100
ANDROID_PACKAGE=com.tuempresa.ritmofit
EAS_PROJECT_ID=<id_del_proyecto_en_EAS>
```

> La `BASE_URL` debe usar la IP local de tu máquina (no `localhost`), ya que el dispositivo físico o el emulador no lo resuelven igual.

---

## Scripts de seed y mantenimiento

Ejecutar desde la carpeta `back/`:

```bash
# Cargar clases sin fotos
node scripts/cargarClases.js

# Cargar clases con fotos subidas a Cloudinary
node scripts/clasesSeedConFotos.js

# Cargar notificaciones motivacionales de ejemplo
node scripts/notificacionesSeed.js

# Simular cambio de horario y notificar a usuarios afectados
node scripts/cambiarHorarios.js

# Crear una clase ya expirada (para probar estados)
node crearClaseExpira.js
```

---

## Posibles mejoras

- Agregar roles (admin vs. usuario) para proteger los endpoints de creación y seeds
- Implementar tests unitarios e integración con Jest o Vitest
- Configurar notificaciones push remotas (Expo Push Notifications Service) para alertas en background
- Añadir paginación en calificaciones por instructor
- Panel de administración web para gestión de clases, sedes y notificaciones
- Reemplazar `origin: true` en CORS con una allowlist explícita para producción
