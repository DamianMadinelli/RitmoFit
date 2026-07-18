# Sistema de Recordatorios de Clases

Este sistema implementa notificaciones automáticas que avisan al usuario cuando falta 1 hora o menos para una clase confirmada.

## 🚀 Funcionalidades

- ✅ **Monitoreo automático**: Verifica clases cada 2 minutos
- ✅ **Notificaciones inteligentes**: Solo para clases confirmadas próximas (≤60 min)
- ✅ **Sin duplicados**: Una vez mostrada la notificación, no se repite
- ✅ **Gestión de ciclo de vida**: Se pausa cuando la app va a background
- ✅ **Persistencia**: Recuerda qué notificaciones ya se mostraron
- ✅ **Limpieza automática**: Elimina historial obsoleto (>24h)

## 📱 Componentes

### 1. `ClassReminderService`
**Archivo**: `src/shared/services/classReminderService.js`

Servicio principal que maneja la lógica de recordatorios:
- Monitoreo periódico cada 2 minutos
- Verificación de clases próximas (≤60 minutos)
- Persistencia de notificaciones mostradas
- Formateo automático de mensajes

### 2. `useClassReminders` Hook  
**Archivo**: `src/shared/hooks/useClassReminders.js`

Hook React que integra el servicio con la aplicación:
- Gestión automática del ciclo de vida de la app
- Obtención de reservas confirmadas
- Funciones de debug y testing

### 3. Utilidades de Fecha
**Archivo**: `src/shared/utils/date.js`

Funciones agregadas para manejo de fechas:
- `parseClaseDateTime(fecha, hora)`: Combina fecha y hora
- `formatTimeRemaining(ms)`: Formatea tiempo restante

## 🔧 Integración

### En MainLayout.jsx
El sistema ya está integrado automáticamente:

```jsx
import { useClassReminders } from "../shared/hooks/useClassReminders";

export default function MainLayout({ onLogout }) {
  // El hook se ejecuta automáticamente
  const { checkNow, clearNotificationHistory } = useClassReminders();
  
  // Las notificaciones se manejan automáticamente en el navigation handler
}
```

### Configuración de Navegación
Cuando el usuario toca una notificación de recordatorio, automáticamente navega a la pestaña "Agenda".

## 🧪 Testing y Debug

### Componente Debug (Opcional)
**Archivo**: `src/shared/components/ClassReminderDebug.jsx`

Puedes agregar temporalmente este componente a cualquier pantalla para probar:

```jsx
import ClassReminderDebug from '../shared/components/ClassReminderDebug';

// En tu componente:
return (
  <View>
    {/* Tu contenido normal */}
    
    {/* Solo en desarrollo */}
    {__DEV__ && <ClassReminderDebug />}
  </View>
);
```

### Funciones de Debug

```jsx
const { checkNow, clearNotificationHistory } = useClassReminders();

// Verificar manualmente ahora
await checkNow();

// Limpiar historial para re-testing
await clearNotificationHistory();
```

## 📋 Estructura de Datos

### Reserva Esperada
```javascript
{
  _id: "reserva123",
  estado: "confirmada",  // Solo se procesan las confirmadas
  clase: {
    _id: "clase456",
    nombre: "Yoga Matutino",
    disciplina: "Yoga",
    fecha: "2024-12-01",      // YYYY-MM-DD
    hora: "09:30",            // HH:MM
    sede: {
      nombre: "Sede Centro"
    }
  }
}
```

### Notificación Generada
```javascript
{
  title: "⏰ Recordatorio de clase",
  body: "Yoga Matutino comienza en 45 minutos en Sede Centro",
  data: {
    type: "class_reminder",
    reservaId: "reserva123",
    claseId: "clase456",
    fecha: "2024-12-01",
    hora: "09:30",
    disciplina: "Yoga",
    sede: "Sede Centro"
  }
}
```

## ⚙️ Configuración

### Constantes Configurables
En `classReminderService.js`:

```javascript
const CHECK_INTERVAL = 2 * 60 * 1000;        // 2 minutos
const REMINDER_THRESHOLD = 60 * 60 * 1000;   // 60 minutos  
const STORAGE_KEY = '@class_reminder_shown_notifications';
```

### Permisos Requeridos
- **Notificaciones**: Se solicitan automáticamente
- **AsyncStorage**: Para persistencia (ya incluido)

## 🔄 Flujo de Funcionamiento

1. **Inicialización**: Al montar `MainLayout`, se inicializa el servicio
2. **Monitoreo**: Cada 2 minutos verifica clases confirmadas
3. **Filtrado**: Solo procesa clases que empiezan en ≤60 minutos
4. **Verificación**: Chequea si ya se mostró notificación para esa clase
5. **Notificación**: Si es nueva, muestra notificación y la marca como mostrada
6. **Navegación**: Si el usuario toca la notificación, va a "Agenda"

## 📝 Logs

El sistema genera logs detallados para debugging:

```
[ClassReminderService] Inicializado correctamente
[useClassReminders] Encontradas 3 reservas confirmadas  
[ClassReminderService] Verificando clases próximas...
[ClassReminderService] Mostrando recordatorio: ⏰ Recordatorio de clase - Yoga comienza en 45 minutos
[ClassReminderService] Verificación completa. Notificaciones mostradas: 1
```

## 🛠️ Mantenimiento

### Limpieza Automática
- Las notificaciones mostradas se limpian automáticamente después de 24 horas
- No requiere intervención manual

### Gestión de Memoria
- El servicio se pausa cuando la app va a background
- Se reactiva cuando la app vuelve a primer plano
- Sin memory leaks por el uso correcto de `useEffect` cleanup

## 🎯 Estados de la App

| Estado App | Comportamiento |
|------------|----------------|
| `active` | Monitoreo completo cada 2min |
| `background` | Servicio pausado (ahorro batería) |
| `inactive` | Transición, mantiene estado |

## 📚 Dependencias

- ✅ `@react-native-async-storage/async-storage` (ya instalado)
- ✅ `expo-notifications` (ya configurado)
- ✅ React Native `AppState` API

¡El sistema está listo para usar! Se ejecuta automáticamente sin necesidad de configuración adicional.