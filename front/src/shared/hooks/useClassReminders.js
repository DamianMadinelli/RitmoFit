import { useEffect, useCallback, useRef } from 'react';
import { AppState } from 'react-native';
import classReminderService from '../services/classReminderService';
import { fetchReservas } from '../../features/reservas/services/api';

/**
 * Hook para manejar recordatorios automáticos de clases próximas
 * Se debe usar en el componente principal de la app (App.jsx o MainLayout.jsx)
 * 
 * Funcionalidad:
 * - Inicia automáticamente el monitoreo cuando la app está activa
 * - Pausa el monitoreo cuando la app va a background
 * - Maneja el ciclo de vida de la aplicación
 * - Obtiene automáticamente las reservas confirmadas
 */
export function useClassReminders() {
  const appStateRef = useRef(AppState.currentState);
  const isInitialized = useRef(false);

  /**
   * Función que obtiene las reservas confirmadas del usuario
   * Esta función será llamada periódicamente por el servicio
   */
  const getConfirmedClasses = useCallback(async () => {
    try {
      console.log('[useClassReminders] Obteniendo reservas confirmadas...');
      
      const allReservas = await fetchReservas();
      
      // Filtrar solo las reservas confirmadas
      const confirmedReservas = allReservas.filter(reserva => {
        const estado = reserva.estado?.toLowerCase();
        return estado === 'confirmada';
      });

      console.log(`[useClassReminders] Encontradas ${confirmedReservas.length} reservas confirmadas`);
      
      return confirmedReservas;
    } catch (error) {
      console.error('[useClassReminders] Error obteniendo reservas confirmadas:', error);
      return [];
    }
  }, []);

  /**
   * Inicia el servicio de recordatorios
   */
  const startReminders = useCallback(async () => {
    try {
      if (!isInitialized.current) {
        await classReminderService.initialize();
        isInitialized.current = true;
      }
      
      classReminderService.startMonitoring(getConfirmedClasses);
      console.log('[useClassReminders] Recordatorios iniciados');
    } catch (error) {
      console.error('[useClassReminders] Error iniciando recordatorios:', error);
    }
  }, [getConfirmedClasses]);

  /**
   * Detiene el servicio de recordatorios
   */
  const stopReminders = useCallback(() => {
    classReminderService.stopMonitoring();
    console.log('[useClassReminders] Recordatorios detenidos');
  }, []);

  /**
   * Maneja los cambios de estado de la aplicación
   */
  const handleAppStateChange = useCallback((nextAppState) => {
    const previousState = appStateRef.current;
    appStateRef.current = nextAppState;

    console.log(`[useClassReminders] App state: ${previousState} → ${nextAppState}`);

    if (previousState.match(/inactive|background/) && nextAppState === 'active') {
      // App vuelve a primer plano - iniciar recordatorios
      console.log('[useClassReminders] App activa - iniciando recordatorios');
      startReminders();
    } else if (previousState === 'active' && nextAppState.match(/inactive|background/)) {
      // App va a background - detener recordatorios para ahorrar batería
      console.log('[useClassReminders] App en background - deteniendo recordatorios');
      stopReminders();
    }
  }, [startReminders, stopReminders]);

  /**
   * Efecto principal del hook
   */
  useEffect(() => {
    // Iniciar recordatorios si la app está activa
    if (AppState.currentState === 'active') {
      startReminders();
    }

    // Escuchar cambios de estado de la app
    const subscription = AppState.addEventListener('change', handleAppStateChange);

    // Cleanup al desmontar
    return () => {
      console.log('[useClassReminders] Limpiando hook');
      subscription?.remove();
      stopReminders();
    };
  }, [handleAppStateChange, startReminders, stopReminders]);

  /**
   * Función para forzar una verificación inmediata (útil para debugging)
   */
  const checkNow = useCallback(async () => {
    if (!isInitialized.current) {
      await classReminderService.initialize();
      isInitialized.current = true;
    }
    await classReminderService.checkClasses(getConfirmedClasses);
  }, [getConfirmedClasses]);

  /**
   * Función para limpiar el historial de notificaciones mostradas (útil para testing)
   */
  const clearNotificationHistory = useCallback(async () => {
    await classReminderService.clearShownNotifications();
    console.log('[useClassReminders] Historial de notificaciones limpiado');
  }, []);

  /**
   * Función para obtener información de debug del servicio
   */
  const getDebugInfo = useCallback(() => {
    return classReminderService.getDebugInfo();
  }, []);

  return {
    checkNow,
    clearNotificationHistory,
    startReminders,
    stopReminders,
    getDebugInfo,
  };
}