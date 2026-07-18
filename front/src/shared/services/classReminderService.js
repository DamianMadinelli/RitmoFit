import AsyncStorage from '@react-native-async-storage/async-storage';
import { showLocalNotification } from './notificationService';
import { parseClaseDateTime, formatTimeRemaining } from '../utils/date';

/**
 * Servicio para manejar recordatorios de clases próximas
 * Monitorea clases confirmadas y notifica cuando faltan 60 minutos o menos
 */

const STORAGE_KEY = '@class_reminder_shown_notifications';
const CHECK_INTERVAL = 2 * 60 * 1000; // 2 minutos en milisegundos
const REMINDER_THRESHOLD = 60 * 60 * 1000; // 60 minutos en milisegundos

class ClassReminderService {
  constructor() {
    this.intervalId = null;
    this.shownNotifications = new Set();
    this.isInitialized = false;
  }

  /**
   * Inicializa el servicio, carga notificaciones ya mostradas y comienza el monitoreo
   */
  async initialize() {
    if (this.isInitialized) {
      console.log('[ClassReminderService] Ya está inicializado');
      return;
    }

    try {
      // Cargar notificaciones ya mostradas desde storage
      await this.loadShownNotifications();
      
      // Limpiar notificaciones obsoletas (más de 24 horas)
      await this.cleanupOldNotifications();
      
      this.isInitialized = true;
      console.log('[ClassReminderService] Inicializado correctamente');
    } catch (error) {
      console.error('[ClassReminderService] Error en inicialización:', error);
    }
  }

  /**
   * Inicia el monitoreo periódico de clases
   * @param {Function} getConfirmedClasses - Función que retorna las clases confirmadas
   */
  startMonitoring(getConfirmedClasses) {
    if (!this.isInitialized) {
      console.warn('[ClassReminderService] Debe inicializar primero');
      return;
    }

    if (this.intervalId) {
      console.log('[ClassReminderService] El monitoreo ya está activo');
      return;
    }

    console.log('[ClassReminderService] Iniciando monitoreo cada 2 minutos');
    
    // Ejecutar inmediatamente la primera vez
    this.checkClasses(getConfirmedClasses);
    
    // Programar ejecuciones periódicas
    this.intervalId = setInterval(() => {
      this.checkClasses(getConfirmedClasses);
    }, CHECK_INTERVAL);
  }

  /**
   * Detiene el monitoreo periódico
   */
  stopMonitoring() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('[ClassReminderService] Monitoreo detenido');
    }
  }

  /**
   * Verifica las clases confirmadas y muestra notificaciones si es necesario
   * @param {Function} getConfirmedClasses - Función async que retorna las clases confirmadas
   */
  async checkClasses(getConfirmedClasses) {
    try {
      console.log('[ClassReminderService] Verificando clases próximas...');
      
      const confirmedClasses = await getConfirmedClasses();
      
      if (!Array.isArray(confirmedClasses)) {
        console.warn('[ClassReminderService] getConfirmedClasses no retornó un array');
        return;
      }

      const now = new Date();
      let notificationsShown = 0;

      console.log(`[ClassReminderService] Procesando ${confirmedClasses.length} reservas confirmadas`);
      // Mostrar hora actual en zona horaria local (Argentina GMT-3)
      const nowLocal = new Date(now.getTime() - (now.getTimezoneOffset() * 60000));
      console.log(`[ClassReminderService] Hora actual (GMT): ${now.toISOString()}`);
      console.log(`[ClassReminderService] Hora actual (Local): ${now.toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', hour12: false })}`);
      console.log(`[ClassReminderService] Offset zona horaria: ${now.getTimezoneOffset()} minutos`);
      console.log(`[ClassReminderService] Timestamp actual: ${now.getTime()}`);
      console.log(`[ClassReminderService] Umbral de recordatorio: ${REMINDER_THRESHOLD / (1000 * 60)} minutos`);

      for (const reserva of confirmedClasses) {
        console.log(`[ClassReminderService] === Procesando reserva ${reserva._id} ===`);
        console.log(`[ClassReminderService] Estado: ${reserva.estado}`);
        console.log(`[ClassReminderService] Disciplina: ${reserva.clase?.disciplina}`);
        console.log(`[ClassReminderService] Fecha raw: ${reserva.clase?.fecha}`);
        console.log(`[ClassReminderService] Hora raw: ${reserva.clase?.hora}`);
        
        const classDateTime = this.getClassDateTime(reserva);
        
        if (!classDateTime) {
          console.warn('[ClassReminderService] No se pudo obtener fecha/hora de la clase:', reserva._id, {
            fecha: reserva.clase?.fecha,
            hora: reserva.clase?.hora,
            disciplina: reserva.clase?.disciplina
          });
          continue;
        }

        console.log(`[ClassReminderService] Fecha/hora parseada (GMT): ${classDateTime.toISOString()}`);
        console.log(`[ClassReminderService] Fecha/hora parseada (Local): ${classDateTime.toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', hour12: false })}`);
        console.log(`[ClassReminderService] Timestamp parseado: ${classDateTime.getTime()}`);
        console.log(`[ClassReminderService] Verificación parsing - Año: ${classDateTime.getFullYear()}, Mes: ${classDateTime.getMonth() + 1}, Día: ${classDateTime.getDate()}, Hora: ${classDateTime.getHours()}, Minuto: ${classDateTime.getMinutes()}`);
        
        const timeUntilClass = classDateTime.getTime() - now.getTime();
        const minutesUntilClass = Math.ceil(timeUntilClass / (1000 * 60));
        
        console.log(`[ClassReminderService] === CÁLCULO DE TIEMPO ===`);
        console.log(`[ClassReminderService] Timestamp clase: ${classDateTime.getTime()}`);
        console.log(`[ClassReminderService] Timestamp ahora: ${now.getTime()}`);
        console.log(`[ClassReminderService] Diferencia: ${classDateTime.getTime()} - ${now.getTime()} = ${timeUntilClass}ms`);
        console.log(`[ClassReminderService] Tiempo hasta clase: ${minutesUntilClass} minutos`);
        console.log(`[ClassReminderService] Horas hasta clase: ${(timeUntilClass / (1000 * 60 * 60)).toFixed(2)} horas`);
        console.log(`[ClassReminderService] Umbral (ms): ${REMINDER_THRESHOLD}`);
        console.log(`[ClassReminderService] Está en rango: ${timeUntilClass > 0 && timeUntilClass <= REMINDER_THRESHOLD}`);
        console.log(`[ClassReminderService] === FIN CÁLCULO ===`);
        console.log(`[ClassReminderService] En rango para notificación: ${timeUntilClass > 0 && timeUntilClass <= REMINDER_THRESHOLD}`);
        
        // Verificar si falta 1 hora o menos y la clase aún no ha pasado
        if (timeUntilClass > 0 && timeUntilClass <= REMINDER_THRESHOLD) {
          const notificationId = this.getNotificationId(reserva);
          console.log(`[ClassReminderService] ID de notificación: ${notificationId}`);
          console.log(`[ClassReminderService] Ya fue mostrada: ${this.shownNotifications.has(notificationId)}`);
          
          if (!this.shownNotifications.has(notificationId)) {
            console.log(`[ClassReminderService] 🔔 Mostrando notificación para clase`);
            await this.showClassReminder(reserva, timeUntilClass);
            this.shownNotifications.add(notificationId);
            await this.saveShownNotifications();
            notificationsShown++;
          } else {
            console.log(`[ClassReminderService] ⏭️ Notificación ya mostrada previamente`);
          }
        } else if (timeUntilClass <= 0) {
          console.log(`[ClassReminderService] ⏰ Clase ya pasó`);
        } else {
          console.log(`[ClassReminderService] 🕐 Clase muy lejana (>${REMINDER_THRESHOLD / (1000 * 60)} min)`);
        }
        
        console.log(`[ClassReminderService] === Fin procesamiento reserva ===`);
      }

      console.log(`[ClassReminderService] Verificación completa. Notificaciones mostradas: ${notificationsShown}`);
      
    } catch (error) {
      console.error('[ClassReminderService] Error verificando clases:', error);
    }
  }

  /**
   * Extrae la fecha y hora de una reserva y la convierte a objeto Date
   * @param {Object} reserva - Reserva con clase.fecha y clase.hora
   * @returns {Date|null} - Fecha y hora de la clase o null si no es válida
   */
  getClassDateTime(reserva) {
    if (!reserva?.clase) {
      console.warn('[ClassReminderService] Reserva sin datos de clase:', reserva._id);
      return null;
    }

    const { fecha, hora } = reserva.clase;

    if (!fecha) {
      console.warn('[ClassReminderService] Clase sin fecha:', reserva._id);
      return null;
    }

    if (!hora) {
      console.warn('[ClassReminderService] Clase sin hora:', reserva._id, { fecha });
      return null;
    }

    const result = parseClaseDateTime(fecha, hora);
    
    if (!result) {
      console.warn('[ClassReminderService] Error parseando fecha/hora:', {
        reservaId: reserva._id,
        fecha: fecha,
        hora: hora,
        fechaType: typeof fecha,
        horaType: typeof hora
      });
    }

    return result;
  }

  /**
   * Genera un ID único para la notificación basado en la reserva
   * @param {Object} reserva - Objeto de reserva
   * @returns {string} - ID único para la notificación
   */
  getNotificationId(reserva) {
    return `class_reminder_${reserva._id}_${reserva.clase?.fecha}_${reserva.clase?.hora}`;
  }

  /**
   * Muestra la notificación de recordatorio de clase
   * @param {Object} reserva - Reserva de la clase
   * @param {number} timeUntilClass - Tiempo restante en milisegundos
   */
  async showClassReminder(reserva, timeUntilClass) {
    try {
      const className = reserva.clase?.nombre || reserva.clase?.disciplina || 'Tu clase';
      const sede = reserva.clase?.sede?.nombre || reserva.clase?.sede || '';
      
      // Usar la función utilitaria para formatear el tiempo
      const timeText = formatTimeRemaining(timeUntilClass);

      const title = '⏰ Recordatorio de clase';
      const body = sede 
        ? `${className} ${timeText} en ${sede}`
        : `${className} ${timeText}`;

      const notificationData = {
        type: 'class_reminder',
        reservaId: reserva._id,
        claseId: reserva.clase?._id,
        fecha: reserva.clase?.fecha,
        hora: reserva.clase?.hora,
        disciplina: reserva.clase?.disciplina,
        sede: sede,
      };

      const notificationId = this.getNotificationId(reserva);

      console.log(`[ClassReminderService] Mostrando recordatorio: ${title} - ${body}`);

      await showLocalNotification({
        title,
        body,
        data: notificationData,
        identifier: notificationId,
      });

    } catch (error) {
      console.error('[ClassReminderService] Error mostrando notificación:', error);
    }
  }

  /**
   * Carga las notificaciones ya mostradas desde AsyncStorage
   */
  async loadShownNotifications() {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        this.shownNotifications = new Set(parsed.notifications || []);
        console.log(`[ClassReminderService] Cargadas ${this.shownNotifications.size} notificaciones previas`);
      }
    } catch (error) {
      console.error('[ClassReminderService] Error cargando notificaciones:', error);
      this.shownNotifications = new Set();
    }
  }

  /**
   * Guarda las notificaciones mostradas en AsyncStorage
   */
  async saveShownNotifications() {
    try {
      const data = {
        notifications: Array.from(this.shownNotifications),
        timestamp: Date.now(),
      };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('[ClassReminderService] Error guardando notificaciones:', error);
    }
  }

  /**
   * Limpia notificaciones obsoletas (más de 24 horas)
   */
  async cleanupOldNotifications() {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (!stored) return;

      const parsed = JSON.parse(stored);
      const dayAgo = Date.now() - (24 * 60 * 60 * 1000);
      
      if (parsed.timestamp && parsed.timestamp < dayAgo) {
        console.log('[ClassReminderService] Limpiando notificaciones obsoletas');
        await AsyncStorage.removeItem(STORAGE_KEY);
        this.shownNotifications = new Set();
      }
    } catch (error) {
      console.error('[ClassReminderService] Error limpiando notificaciones:', error);
    }
  }

  /**
   * Limpia manualmente las notificaciones mostradas (para testing)
   */
  async clearShownNotifications() {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      this.shownNotifications = new Set();
      console.log('[ClassReminderService] Notificaciones mostradas limpiadas');
    } catch (error) {
      console.error('[ClassReminderService] Error limpiando notificaciones:', error);
    }
  }

  /**
   * Función de debug para ver el estado actual del servicio
   */
  getDebugInfo() {
    return {
      isInitialized: this.isInitialized,
      isMonitoring: this.intervalId !== null,
      shownNotificationsCount: this.shownNotifications.size,
      shownNotifications: Array.from(this.shownNotifications),
      checkInterval: CHECK_INTERVAL,
      reminderThreshold: REMINDER_THRESHOLD,
      currentTime: new Date().toLocaleString('es-AR', { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit', 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit',
        hour12: false,
        timeZoneName: 'short'
      }),
    };
  }
}

// Exportar instancia singleton
export default new ClassReminderService();