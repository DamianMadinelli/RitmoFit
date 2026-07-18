import React, { useContext, useEffect, useRef } from "react";
import { View, StyleSheet, AppState } from "react-native";
import Header from "../shared/components/Header/Header";
import BottomTabNavigator from "../navigation/BottomTabNavigator";
import { useNavigation } from "@react-navigation/native";
import { AuthContext } from "../shared/contexts/AuthProvider";
import { useNotifications } from "../shared/contexts/NotificationContext";
import { startNewsNotificationService } from "../shared/services/newsNotificationService";
import { startScheduleChangeService } from "../shared/services/scheduleChangeService";
import { showLocalNotification } from "../shared/services/notificationService";
import { useClassReminders } from "../shared/hooks/useClassReminders";

export default function MainLayout({ onLogout }) {
  const navigation = useNavigation();
  const auth = useContext(AuthContext);
  const { notifications, lastNotificationResponse, addNotification, clearNotification } = useNotifications();
  const lastResponseTimestamp = useRef(null);
  
  // Hook para recordatorios automáticos de clases próximas
  const { checkNow, clearNotificationHistory } = useClassReminders();

  function handleOpenProfile() {
    // Navegar a la pantalla Perfil dentro de la tab 'Home' (mantiene header + tabbar)
    navigation.navigate("Main", {
      screen: "Home",
      params: { screen: "Perfil" },
    });
  }

  function handleLogout() {
    if (onLogout) {
      return onLogout();
    }

    return auth?.logout?.();
  }

  function handleNotificationPress(notification) {
    console.log("[MainLayout] Notificación clickeada desde campanita:", notification);
    
    // Manejar diferentes tipos de notificaciones desde la campanita del header
    if (notification.title?.includes("Conflicto") || notification.data?.type === "conflict") {
      // Notificación de conflicto
      navigation.navigate("Main", {
        screen: "Agenda",
      });
    } else if (notification.title?.includes("Recordatorio") || notification.data?.type === "class_reminder") {
      // Notificación de recordatorio de clase
      navigation.navigate("Main", {
        screen: "Agenda",
      });
    }
  }

  // Escuchar cuando el usuario toca una notificación del sistema (Android)
  useEffect(() => {
    if (!lastNotificationResponse) return;
    
    // Evitar procesar la misma notificación dos veces
    if (lastResponseTimestamp.current === lastNotificationResponse.timestamp) return;
    lastResponseTimestamp.current = lastNotificationResponse.timestamp;

    console.log("[MainLayout] Notificación tocada desde Android:", lastNotificationResponse);
    
    // Manejar diferentes tipos de notificaciones
    if (lastNotificationResponse.data?.type === "conflict") {
      // Notificación de conflicto - ir a Agenda
      navigation.navigate("Main", {
        screen: "Agenda",
      });
    } else if (lastNotificationResponse.data?.type === "class_reminder") {
      // Notificación de recordatorio de clase - ir a Agenda para ver las clases
      navigation.navigate("Main", {
        screen: "Agenda",
      });
    }
  }, [lastNotificationResponse, navigation]);

  // Iniciar servicio de notificaciones temporales con polling cada 6 minutos
  useEffect(() => {
    console.log("[MainLayout] Iniciando servicio de notificaciones temporales");
    
    // Iniciar el servicio con ambas funciones: in-app y push local
    const stopService = startNewsNotificationService(
      addNotification,        // Para agregar a la campanita del header
      showLocalNotification   // Para mostrar notificación push nativa
    );

    // Limpiar al desmontar
    return () => {
      console.log("[MainLayout] Deteniendo servicio de notificaciones temporales");
      stopService();
    };
  }, [addNotification]);

  // Iniciar servicio de notificaciones de cambio de horario cada 30 segundos
  useEffect(() => {
    console.log("[MainLayout] Iniciando servicio de cambios de horario");
    
    const stopService = startScheduleChangeService(addNotification);

    // Limpiar al desmontar
    return () => {
      console.log("[MainLayout] Deteniendo servicio de cambios de horario");
      stopService();
    };
  }, [addNotification]);

  // Pausar polling cuando la app está en background
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'background') {
        console.log("[MainLayout] App en background, el polling continúa");
      } else if (nextAppState === 'active') {
        console.log("[MainLayout] App activa");
      }
    });

    return () => {
      subscription?.remove();
    };
  }, []);

  function handleDeleteNotification(notificationId) {
    console.log("[MainLayout] Eliminando notificación:", notificationId);
    clearNotification(notificationId);
  }

  return (
    <View style={styles.root}>
      <Header
        notifications={notifications}
        onOpenProfile={handleOpenProfile}
        onLogout={handleLogout}
        onNotificationPress={handleNotificationPress}
        onDeleteNotification={handleDeleteNotification}
      />
      <View style={styles.content}>
        <BottomTabNavigator />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 }, content: { flex: 1 } });
