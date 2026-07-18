/**
 * Servicio de notificaciones temporales basadas en reservas del usuario
 * Sistema de polling cada 6 minutos que consulta notificaciones relevantes según actividad
 * 
 * Regla: El usuario recibe notificaciones solo si tiene 3+ reservas confirmadas de una disciplina
 */

import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

const POLLING_INTERVAL = 6 * 60 * 1000; // 6 minutos
const STORAGE_KEY = '@news_notifications_shown';

let pollingInterval = null;

/**
 * Obtiene el feed de notificaciones temporales desde el backend
 * @returns {Promise<Object>} { success, data, error }
 */
async function fetchNotificationFeed() {
  try {
    const response = await api.get('/api/notificacion/feed');
    
    if (response.data && response.data.notificacion) {
      console.log('[newsNotificationService] Notificación recibida:', response.data.notificacion.titulo);
      return {
        success: true,
        data: response.data
      };
    }
    
    console.log('[newsNotificationService] Sin notificaciones disponibles');
    return {
      success: true,
      data: null
    };
  } catch (error) {
    console.error('[newsNotificationService] Error obteniendo feed:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Verifica si una notificación ya fue mostrada
 * @param {string} notificationId 
 * @returns {Promise<boolean>}
 */
async function isNotificationShown(notificationId) {
  try {
    const shown = await AsyncStorage.getItem(STORAGE_KEY);
    if (!shown) return false;
    
    const shownList = JSON.parse(shown);
    return shownList.includes(notificationId);
  } catch (error) {
    console.error('[newsNotificationService] Error verificando notificación:', error);
    return false;
  }
}

/**
 * Marca una notificación como mostrada
 * @param {string} notificationId 
 */
async function markNotificationAsShown(notificationId) {
  try {
    const shown = await AsyncStorage.getItem(STORAGE_KEY);
    let shownList = shown ? JSON.parse(shown) : [];
    
    if (!shownList.includes(notificationId)) {
      shownList.push(notificationId);
      
      // Mantener solo los últimos 50 IDs
      if (shownList.length > 50) {
        shownList = shownList.slice(-50);
      }
      
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(shownList));
      console.log('[newsNotificationService] Notificación marcada como mostrada');
    }
  } catch (error) {
    console.error('[newsNotificationService] Error marcando notificación:', error);
  }
}

/**
 * Mapea el tipo de notificación a un ícono
 * @param {string} tipo 
 * @returns {string}
 */
function getNotificationIcon(tipo) {
  const iconMap = {
    motivacional: 'fire',
    informativa: 'information',
    recordatorio: 'bell-ring'
  };
  return iconMap[tipo] || 'bell';
}

// Controlar una notificación por consulta
let lastProcessedNotificationId = null;

/**
 * Consulta y procesa notificaciones del feed
 * @param {Function} addNotificationFn - Función para agregar notificación local
 * @param {Function} showLocalNotificationFn - Función para mostrar notificación push local
 */
async function fetchAndProcessNotification(addNotificationFn, showLocalNotificationFn) {
  try {
    const result = await fetchNotificationFeed();
    
    if (!result.success || !result.data || !result.data.notificacion) {
      console.log('[newsNotificationService] No hay notificaciones para procesar');
      return;
    }
    
    const notif = result.data.notificacion;
    const notifId = notif._id;
    
    // Solo procesar si es diferente a la última procesada en esta sesión
    if (lastProcessedNotificationId === notifId) {
      console.log('[newsNotificationService] Misma notificación que la consulta anterior, omitiendo');
      return;
    }
    
    lastProcessedNotificationId = notifId;
    
    // Crear notificación para el header (sistema de notificaciones in-app)
    const headerNotification = {
      id: notifId,
      title: notif.titulo,
      body: notif.descripcion,
      read: false,
      timestamp: new Date().toISOString(),
      data: {
        type: 'news',
        discipline: notif.disciplina,
        notificationType: notif.tipo,
      },
    };
    
    console.log('[newsNotificationService] Procesando notificación:', headerNotification.title);
    
    // Agregar al sistema de notificaciones in-app
    if (typeof addNotificationFn === 'function') {
      await addNotificationFn(headerNotification);
    }
    
    // Mostrar notificación push local
    if (typeof showLocalNotificationFn === 'function') {
      await showLocalNotificationFn({
        title: notif.titulo,
        body: notif.descripcion,
        data: {
          type: 'news',
          discipline: notif.disciplina,
          notificationId: notifId,
        },
        identifier: notifId,
      });
    }
    
  } catch (error) {
    console.error('[newsNotificationService] Error procesando notificación:', error);
  }
}

/**
 * Inicia el servicio de polling de notificaciones temporales
 * Consulta el backend cada 6 minutos
 * @param {Function} addNotificationFn - Función para agregar notificación al header
 * @param {Function} showLocalNotificationFn - Función para mostrar notificación push
 * @returns {Function} - Función para detener el servicio
 */
export function startNewsNotificationService(addNotificationFn, showLocalNotificationFn) {
  console.log('[newsNotificationService] Iniciando servicio de polling (cada 6 minutos)');
  
  // Limpiar intervalo previo
  if (pollingInterval) {
    clearInterval(pollingInterval);
  }

  // Primera consulta inmediata (después de 30 segundos)
  setTimeout(() => {
    fetchAndProcessNotification(addNotificationFn, showLocalNotificationFn);
  }, 30000);

  // Configurar polling cada 6 minutos
  pollingInterval = setInterval(() => {
    fetchAndProcessNotification(addNotificationFn, showLocalNotificationFn);
  }, POLLING_INTERVAL);

  // Retornar función de limpieza
  return () => {
    console.log('[newsNotificationService] Deteniendo servicio de polling');
    if (pollingInterval) {
      clearInterval(pollingInterval);
      pollingInterval = null;
    }
  };
}

/**
 * Detiene el servicio de notificaciones
 */
export function stopNewsNotificationService() {
  console.log('[newsNotificationService] Deteniendo servicio');
  if (pollingInterval) {
    clearInterval(pollingInterval);
    pollingInterval = null;
  }
}

/**
 * Limpia el historial de notificaciones mostradas
 */
export async function clearNotificationHistory() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
    console.log('[newsNotificationService] Historial limpiado');
  } catch (error) {
    console.error('[newsNotificationService] Error limpiando historial:', error);
  }
}

/**
 * Obtiene estadísticas de reservas del usuario
 * @returns {Promise<Object>}
 */
export async function fetchReservationStats() {
  try {
    const response = await api.get('/api/notificacion/estadisticas');
    console.log('[newsNotificationService] Estadísticas obtenidas');
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('[newsNotificationService] Error obteniendo estadísticas:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

export default {
  startNewsNotificationService,
  stopNewsNotificationService,
  fetchNotificationFeed,
  fetchReservationStats,
  clearNotificationHistory,
  getNotificationIcon,
};
