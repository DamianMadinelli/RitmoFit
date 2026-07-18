import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configurar cómo se muestran las notificaciones cuando la app está en primer plano
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * Solicita permisos para mostrar notificaciones
 * @returns {Promise<boolean>} true si se concedieron los permisos
 */
export async function requestNotificationPermissions() {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.warn('[notificationService] Permisos de notificación denegados');
      return false;
    }
    
    console.log('[notificationService] Permisos de notificación concedidos');
    
    // Configurar canal de notificación para Android
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }
    
    return true;
  } catch (error) {
    console.error('[notificationService] Error solicitando permisos:', error);
    return false;
  }
}

/**
 * Muestra una notificación local
 * @param {Object} notification - Objeto con title, body, data e identifier opcional
 * @returns {Promise<string>} ID de la notificación
 */
export async function showLocalNotification({ title, body, data = {}, identifier }) {
  try {
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) {
      console.warn('[notificationService] No hay permisos para mostrar notificación');
      return null;
    }
    
    const notificationId = await Notifications.scheduleNotificationAsync({
      identifier, // Si se proporciona, usa este ID; si no, Expo genera uno
      content: {
        title,
        body,
        data,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: null, // null significa "mostrar inmediatamente"
    });
    
    console.log('[notificationService] Notificación mostrada:', notificationId);
    return notificationId;
  } catch (error) {
    console.error('[notificationService] Error mostrando notificación:', error);
    return null;
  }
}

/**
 * Cancela una notificación específica
 * @param {string} notificationId - ID de la notificación a cancelar
 */
export async function cancelNotification(notificationId) {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
    console.log('[notificationService] Notificación cancelada:', notificationId);
  } catch (error) {
    console.error('[notificationService] Error cancelando notificación:', error);
  }
}

/**
 * Cancela todas las notificaciones programadas
 */
export async function cancelAllNotifications() {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    console.log('[notificationService] Todas las notificaciones canceladas');
  } catch (error) {
    console.error('[notificationService] Error cancelando notificaciones:', error);
  }
}

/**
 * Configura un listener para cuando se recibe una notificación
 * @param {Function} callback - Función que se llama cuando se recibe una notificación
 * @returns {Subscription} Objeto de suscripción
 */
export function addNotificationReceivedListener(callback) {
  return Notifications.addNotificationReceivedListener(callback);
}

/**
 * Configura un listener para cuando el usuario interactúa con una notificación
 * @param {Function} callback - Función que se llama cuando se toca una notificación
 * @returns {Subscription} Objeto de suscripción
 */
export function addNotificationResponseReceivedListener(callback) {
  return Notifications.addNotificationResponseReceivedListener(callback);
}

export default {
  requestNotificationPermissions,
  showLocalNotification,
  cancelNotification,
  cancelAllNotifications,
  addNotificationReceivedListener,
  addNotificationResponseReceivedListener,
};
