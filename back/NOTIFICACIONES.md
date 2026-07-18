# Sistema de Notificaciones de Cambio de Horario

## Resumen
Se implementó un sistema completo de notificaciones personalizadas por usuario para informar sobre cambios de horario en las clases.

## Archivos Creados/Modificados

### 1. Nuevo Modelo: `modelNotificacionUsuario.js`
- Notificaciones personalizadas por usuario
- Campos: usuario, titulo, mensaje, tipo, leida, clase, fechaCreacion
- Tipos: cambio_horario, cancelacion, recordatorio, general

### 2. Script: `cambiarHorarios.js`
- Busca usuario por email
- Encuentra sus reservas confirmadas
- Modifica horarios de las clases
- **Crea notificaciones para TODOS los usuarios afectados de cada clase**

### 3. Controller: `notificacionController.js`
Nuevas funciones:
- `obtenerMisNotificaciones()`: GET /api/notificacion/mis-notificaciones
- `marcarComoLeida()`: PUT /api/notificacion/:id/leer
- `marcarTodasComoLeidas()`: PUT /api/notificacion/leer-todas

### 4. Routes: `notificacion.js`
Nuevas rutas agregadas para el frontend

## Uso desde el Frontend

### Obtener notificaciones del usuario
```javascript
GET /api/notificacion/mis-notificaciones?limit=20&soloNoLeidas=true
Headers: { Authorization: "Bearer <token>" }

Response:
{
  "notificaciones": [
    {
      "_id": "...",
      "usuario": "...",
      "titulo": "Cambio de horario",
      "mensaje": "Tu clase de Spinning en Palermo ha sido modificada. Nuevo horario: 10:00 (antes: 09:00)",
      "tipo": "cambio_horario",
      "leida": false,
      "clase": { 
        "disciplina": "Spinning", 
        "sede": "Palermo", 
        "fecha": "2025-11-27", 
        "hora": "10:00" 
      },
      "fechaCreacion": "2025-11-28T..."
    }
  ],
  "noLeidas": 3,
  "total": 5
}
```

### Marcar como leída
```javascript
PUT /api/notificacion/:id/leer
Headers: { Authorization: "Bearer <token>" }
```

### Marcar todas como leídas
```javascript
PUT /api/notificacion/leer-todas
Headers: { Authorization: "Bearer <token>" }
```

## Flujo del Script
1. ✅ Conecta a MongoDB
2. ✅ Busca usuario por email
3. ✅ Encuentra reservas confirmadas
4. ✅ Modifica horario de cada clase (+1 hora)
5. ✅ Crea notificaciones para TODOS los usuarios reservados en cada clase
6. ✅ Guarda notificaciones en la BD

## Última Ejecución
- 5 clases modificadas
- 6 notificaciones creadas
- Usuarios notificados de los cambios de horario
