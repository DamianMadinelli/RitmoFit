/**
 * Servicio de notificaciones de cambio de horario
 * Sistema de polling cada 30 segundos que consulta notificaciones del usuario
 */

import api from './api';

const POLLING_INTERVAL = 30 * 1000; // 30 segundos
let pollingInterval = null;
let lastProcessedNotificationId = null;

/**
 * Obtiene las notificaciones de cambio de horario del usuario
 * @returns {Promise<Object>} { success, data, error }
 */
async function fetchScheduleChangeNotifications() {
  try {
    const response = await api.get('/api/notificacion/mis-notificaciones', {
      params: {
        tipo: 'cambio_horario',
        soloNoLeidas: true,
        limit: 50
      }
    });
    
    if (response.data) {
      // Usar el nuevo array cambiosHorario[] que viene agrupado
      const scheduleChanges = response.data.cambiosHorario || [];
      
      console.log('[scheduleChangeService] Notificaciones de cambio de horario agrupadas:', scheduleChanges.length);
      return {
        success: true,
        data: scheduleChanges
      };
    }
    
    return {
      success: true,
      data: []
    };
  } catch (error) {
    console.error('[scheduleChangeService] Error obteniendo notificaciones:', error.message);
    return {
      success: false,
      error: error.message,
      data: []
    };
  }
}

/**
 * Marca una notificación como leída
 * @param {string} notificationId 
 */
export async function markNotificationAsRead(notificationId) {
  try {
    await api.put(`/api/notificacion/${notificationId}/leer`);
    console.log('[scheduleChangeService] Notificación marcada como leída');
  } catch (error) {
    console.error('[scheduleChangeService] Error marcando como leída:', error);
  }
}

/**
 * Elimina una notificación de cambio de horario
 * @param {string} notificationId 
 * @returns {Promise<Object>} { success, error }
 */
export async function deleteScheduleChangeNotification(notificationId) {
  try {
    await api.delete(`/api/notificacion/${notificationId}`);
    console.log('[scheduleChangeService] Notificación eliminada');
    return { success: true };
  } catch (error) {
    console.error('[scheduleChangeService] Error eliminando notificación:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Confirma la clase (mantiene la reserva)
 * @param {string} claseId 
 * @param {string} notificationId 
 */
export async function confirmClass(claseId, notificationId) {
  try {
    // Solo marcar la notificación como leída (la reserva ya está confirmada)
    await markNotificationAsRead(notificationId);
    console.log('[scheduleChangeService] Clase confirmada');
    return { success: true };
  } catch (error) {
    console.error('[scheduleChangeService] Error confirmando clase:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Rechaza la clase (cambia reserva a cancelada)
 * @param {string} claseId 
 * @param {string} notificationId 
 */
export async function rejectClass(claseId, notificationId) {
  try {
    // Buscar y cancelar la reserva del usuario para esta clase
    const reservasResponse = await api.get('/api/profile/reservas');
    const reservas = reservasResponse.data.reservas || [];
    const reserva = reservas.find(r => r.clase._id === claseId);
    
    if (reserva) {
      await api.delete(`/api/reserva/${reserva._id}/cancelar`);
      console.log('[scheduleChangeService] Reserva cancelada');
    }
    
    // Marcar notificación como leída
    await markNotificationAsRead(notificationId);
    
    return { success: true };
  } catch (error) {
    console.error('[scheduleChangeService] Error rechazando clase:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Procesa las notificaciones de cambio de horario agrupadas
 * @param {Function} showNotificationFn - Función para mostrar notificación
 */
async function processScheduleChangeNotifications(showNotificationFn) {
  try {
    const result = await fetchScheduleChangeNotifications();
    
    if (!result.success || !result.data || result.data.length === 0) {
      return;
    }
    
    console.log('[scheduleChangeService] Procesando', result.data.length, 'cambios de horario agrupados');
    
    // Procesar todas las notificaciones de cambio de horario
    for (const notification of result.data) {
      const notifId = notification._id;
      
      // Mostrar cada notificación con botones
      if (typeof showNotificationFn === 'function') {
        await showNotificationFn({
          id: notifId,
          title: notification.titulo,
          body: notification.mensaje,
          data: {
            type: 'schedule_change',
            notificationId: notifId,
            claseId: notification.clase?._id,
            clase: notification.clase,
            // Agregar información de agrupación
            totalChanges: result.data.length,
            isGrouped: true
          }
        });
      }
    }
    
    // Actualizar el último ID procesado con el último de la lista
    if (result.data.length > 0) {
      lastProcessedNotificationId = result.data[result.data.length - 1]._id;
    }
    
  } catch (error) {
    console.error('[scheduleChangeService] Error procesando notificaciones:', error);
  }
}

/**
 * Inicia el servicio de polling cada 30 segundos
 * @param {Function} showNotificationFn - Función para mostrar notificación
 * @returns {Function} - Función para detener el servicio
 */
export function startScheduleChangeService(showNotificationFn) {
  console.log('[scheduleChangeService] Iniciando polling cada 30 segundos');
  
  // Limpiar intervalo previo
  if (pollingInterval) {
    clearInterval(pollingInterval);
  }
  
  // Primera ejecución inmediata
  processScheduleChangeNotifications(showNotificationFn);
  
  // Configurar polling
  pollingInterval = setInterval(() => {
    processScheduleChangeNotifications(showNotificationFn);
  }, POLLING_INTERVAL);
  
  // Retornar función para detener
  return () => {
    console.log('[scheduleChangeService] Deteniendo polling');
    if (pollingInterval) {
      clearInterval(pollingInterval);
      pollingInterval = null;
    }
  };
}

/**
 * Detiene el servicio de polling
 */
export function stopScheduleChangeService() {
  console.log('[scheduleChangeService] Deteniendo servicio');
  if (pollingInterval) {
    clearInterval(pollingInterval);
    pollingInterval = null;
  }
}