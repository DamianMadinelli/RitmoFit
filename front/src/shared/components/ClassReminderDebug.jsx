import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useClassReminders } from '../hooks/useClassReminders';

/**
 * Componente de debug para probar el sistema de recordatorios de clases
 * Solo debe usarse en desarrollo para testing
 * 
 * Funciones disponibles:
 * - Verificar ahora: Ejecuta una verificación inmediata
 * - Limpiar historial: Resetea las notificaciones ya mostradas
 */
export default function ClassReminderDebug() {
  const { checkNow, clearNotificationHistory, getDebugInfo } = useClassReminders();

  const handleCheckNow = async () => {
    try {
      console.log('[ClassReminderDebug] Ejecutando verificación manual...');
      await checkNow();
      Alert.alert('✅ Verificación completa', 'Revisa la consola para más detalles');
    } catch (error) {
      console.error('[ClassReminderDebug] Error en verificación manual:', error);
      Alert.alert('❌ Error', 'No se pudo ejecutar la verificación');
    }
  };

  const handleClearHistory = async () => {
    Alert.alert(
      '🗑️ Limpiar historial',
      '¿Estás seguro de que quieres limpiar el historial de notificaciones mostradas? Esto hará que se vuelvan a mostrar recordatorios para clases próximas.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Limpiar', 
          style: 'destructive',
          onPress: async () => {
            try {
              await clearNotificationHistory();
              Alert.alert('✅ Limpiado', 'Historial de notificaciones limpiado');
            } catch (error) {
              console.error('[ClassReminderDebug] Error limpiando historial:', error);
              Alert.alert('❌ Error', 'No se pudo limpiar el historial');
            }
          }
        }
      ]
    );
  };

  const handleShowDebugInfo = () => {
    const info = getDebugInfo();
    const message = `
Estado del Servicio:
• Inicializado: ${info.isInitialized ? '✅' : '❌'}
• Monitoreando: ${info.isMonitoring ? '✅' : '❌'}
• Notificaciones mostradas: ${info.shownNotificationsCount}
• Intervalo: ${info.checkInterval / 1000}s
• Umbral: ${info.reminderThreshold / (1000 * 60)}min
• Hora actual: ${info.currentTime}

Ver consola para más detalles.`;
    
    console.log('[ClassReminderDebug] Info completa:', info);
    Alert.alert('📊 Estado del Servicio', message);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🔧 Debug: Recordatorios de Clases</Text>
      <Text style={styles.subtitle}>
        Herramientas de desarrollo para probar notificaciones
      </Text>
      
      <TouchableOpacity 
        style={[styles.button, styles.primaryButton]} 
        onPress={handleCheckNow}
      >
        <Text style={styles.buttonText}>🔍 Verificar ahora</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={[styles.button, styles.infoButton]} 
        onPress={handleShowDebugInfo}
      >
        <Text style={styles.buttonText}>📊 Ver estado</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={[styles.button, styles.secondaryButton]} 
        onPress={handleClearHistory}
      >
        <Text style={styles.buttonTextSecondary}>🗑️ Limpiar historial</Text>
      </TouchableOpacity>
      
      <Text style={styles.note}>
        💡 Este panel solo debe usarse en desarrollo.{'\n'}
        Las notificaciones se ejecutan automáticamente cada 2 minutos.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f5f5f5',
    margin: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  button: {
    padding: 12,
    borderRadius: 6,
    marginBottom: 12,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#007AFF',
  },
  infoButton: {
    backgroundColor: '#34C759',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#FF3B30',
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  buttonTextSecondary: {
    color: '#FF3B30',
    fontWeight: '600',
    fontSize: 16,
  },
  note: {
    fontSize: 12,
    color: '#888',
    textAlign: 'center',
    marginTop: 12,
    fontStyle: 'italic',
  },
});