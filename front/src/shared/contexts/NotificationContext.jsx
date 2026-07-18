import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { showLocalNotification, addNotificationReceivedListener, addNotificationResponseReceivedListener, requestNotificationPermissions } from '../services/notificationService';

const NotificationContext = createContext();

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications debe usarse dentro de NotificationProvider');
  }
  return context;
}

export function NotificationProvider({ children, navigation }) {
  const [notifications, setNotifications] = useState([]);
  const [lastNotificationResponse, setLastNotificationResponse] = useState(null);

  // Solicitar permisos al montar el componente
  useEffect(() => {
    requestNotificationPermissions();
    
    // Escuchar notificaciones recibidas
    const receivedSubscription = addNotificationReceivedListener((notification) => {
      console.log('[NotificationContext] Notificación recibida:', notification);
      // Agregar al estado local cuando se recibe una notificación
      const newNotif = {
        id: notification.request.identifier,
        title: notification.request.content.title,
        body: notification.request.content.body,
        read: false,
        timestamp: new Date().toISOString(),
        data: notification.request.content.data,
      };
      
      // Evitar duplicados
      setNotifications((prev) => {
        const exists = prev.some(n => n.id === newNotif.id);
        if (exists) {
          console.log('[NotificationContext] Notificación duplicada evitada:', newNotif.id);
          return prev;
        }
        return [newNotif, ...prev];
      });
    });

    // Escuchar cuando el usuario toca una notificación
    const responseSubscription = addNotificationResponseReceivedListener((response) => {
      console.log('[NotificationContext] Usuario tocó notificación:', response);
      const notificationData = response.notification.request.content.data;
      
      // Guardar la respuesta para que pueda ser consumida por los componentes
      setLastNotificationResponse({
        data: notificationData,
        timestamp: Date.now(),
      });
    });

    return () => {
      receivedSubscription.remove();
      responseSubscription.remove();
    };
  }, []);

  const addNotification = useCallback(async (notification) => {
    const newNotification = {
      id: notification.id || Date.now(),
      title: notification.title || 'Notificación',
      body: notification.body || '',
      read: notification.read || false,
      timestamp: notification.timestamp || new Date().toISOString(),
      data: notification.data || {},
    };
    
    // Solo mostrar notificación nativa del sistema
    // El listener addNotificationReceivedListener se encargará de agregarla al estado
    await showLocalNotification({
      title: newNotification.title,
      body: newNotification.body,
      data: newNotification.data,
      identifier: newNotification.id.toString(), // Usar el mismo ID
    });
    
    console.log('[NotificationContext] Notificación mostrada:', newNotification);
  }, []);

  const markAsRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  /**
   * Elimina notificaciones de conflicto relacionadas con reservas específicas
   * @param {Array<string>} reservaIds - IDs de las reservas canceladas
   */
  const clearConflictNotifications = useCallback((reservaIds = []) => {
    if (!Array.isArray(reservaIds) || reservaIds.length === 0) return;
    
    console.log('[NotificationContext] Eliminando notificaciones de conflicto para reservas:', reservaIds);
    
    setNotifications((prev) => {
      // Filtrar notificaciones que NO sean de conflicto relacionadas con las reservas canceladas
      return prev.filter((notif) => {
        // Si la notificación no es de conflicto, mantenerla
        if (!notif.title?.includes('Conflicto de horario')) {
          return true;
        }
        
        // Si tiene data con reservaIds, verificar si alguna fue cancelada
        if (notif.data?.reservaIds) {
          const hasMatch = notif.data.reservaIds.some(id => reservaIds.includes(id));
          return !hasMatch; // Eliminar si hay match
        }
        
        // Si no tiene metadata, eliminar todas las de conflicto (comportamiento conservador)
        return false;
      });
    });
  }, []);

  const value = {
    notifications,
    addNotification,
    markAsRead,
    markAllAsRead,
    clearNotification,
    clearAllNotifications,
    clearConflictNotifications,
    lastNotificationResponse,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export default NotificationContext;
