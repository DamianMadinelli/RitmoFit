import React, { useState, useMemo, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert, 
  Animated, 
  PanResponder,
  Pressable
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { confirmClass, rejectClass, deleteScheduleChangeNotification } from '../services/scheduleChangeService';

/**
 * Componente de notificación de cambio de horario con botones de acción y swipe para eliminar
 */
export function ScheduleChangeNotification({ 
  notification, 
  onConfirm, 
  onReject,
  onDismiss 
}) {
  const [loading, setLoading] = useState(false);
  const [actionType, setActionType] = useState(null);
  const [translateX] = useState(new Animated.Value(0));
  const [containerHeight, setContainerHeight] = useState(0);

  const { data } = notification;
  const { claseId, notificationId, clase } = data;

  // Configuración del gesto de deslizar para eliminar
  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: (evt, gestureState) => {
      // Siempre intentar capturar el gesto inicialmente
      return true;
    },
    onMoveShouldSetPanResponder: (evt, gestureState) => {
      // Activar si es un movimiento horizontal claro y no vertical
      const isDraggingHorizontally = Math.abs(gestureState.dx) > Math.abs(gestureState.dy);
      const hasMovedEnough = Math.abs(gestureState.dx) > 5;
      return isDraggingHorizontally && hasMovedEnough;
    },
    onPanResponderGrant: () => {
      // Al iniciar el gesto, preparar la animación
      translateX.setOffset(translateX._value);
      translateX.setValue(0);
    },
    onPanResponderMove: (_, gestureState) => {
      // Solo permitir deslizamiento hacia la derecha
      if (gestureState.dx > 0) {
        translateX.setValue(gestureState.dx);
      }
    },
    onPanResponderRelease: (_, gestureState) => {
      translateX.flattenOffset();
      
      if (gestureState.dx > 120) {
        // Deslizar para eliminar (reducido el threshold)
        Animated.timing(translateX, {
          toValue: 400,
          duration: 250,
          useNativeDriver: true,
        }).start(() => {
          handleDelete();
        });
      } else {
        // Volver a la posición original
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }).start();
      }
    },
    onPanResponderTerminate: () => {
      // Si se cancela el gesto, volver a la posición original
      translateX.flattenOffset();
      Animated.spring(translateX, {
        toValue: 0,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }).start();
    },
  }), [translateX]);

  // Función para eliminar la notificación
  const handleDelete = async () => {
    try {
      const result = await deleteScheduleChangeNotification(notificationId);
      if (result.success) {
        if (onDismiss) onDismiss(notification.id);
      } else {
        Alert.alert('Error', 'No se pudo eliminar la notificación. Intenta nuevamente.');
      }
    } catch (error) {
      console.error('Error eliminando notificación:', error);
      Alert.alert('Error', 'No se pudo eliminar la notificación. Intenta nuevamente.');
    }
  };

  // Formatear fecha
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-AR', { 
      weekday: 'short', 
      day: 'numeric', 
      month: 'short' 
    });
  };

  const handleConfirm = async () => {
    Alert.alert(
      '✅ Confirmar Clase',
      '¿Confirmas que asistirás a la clase con el nuevo horario?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Confirmar', 
          onPress: async () => {
            setLoading(true);
            setActionType('confirm');
            
            try {
              const result = await confirmClass(claseId, notificationId);
              
              if (result.success) {
                Alert.alert('✅ Confirmado', 'Has confirmado tu asistencia a la clase.');
                if (onConfirm) onConfirm(notification);
                if (onDismiss) onDismiss(notification.id);
              } else {
                throw new Error(result.error || 'Error al confirmar');
              }
            } catch (error) {
              Alert.alert('Error', 'No se pudo confirmar la clase. Intenta nuevamente.');
            } finally {
              setLoading(false);
              setActionType(null);
            }
          }
        }
      ]
    );
  };

  const handleReject = async () => {
    Alert.alert(
      '❌ Rechazar Clase',
      'El nuevo horario no te sirve? Esto cancelará tu reserva.',
      [
        { text: 'No, mantener', style: 'cancel' },
        { 
          text: 'Sí, cancelar reserva', 
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            setActionType('reject');
            
            try {
              const result = await rejectClass(claseId, notificationId);
              
              if (result.success) {
                Alert.alert('Reserva Cancelada', 'Tu reserva ha sido cancelada.');
                if (onReject) onReject(notification);
                if (onDismiss) onDismiss(notification.id);
              } else {
                throw new Error(result.error || 'Error al cancelar');
              }
            } catch (error) {
              Alert.alert('Error', 'No se pudo cancelar la reserva. Intenta nuevamente.');
            } finally {
              setLoading(false);
              setActionType(null);
            }
          }
        }
      ]
    );
  };

  return (
    <View 
      style={styles.swipeWrapper}
      onLayout={(e) => setContainerHeight(e.nativeEvent.layout.height)}
    >
      {/* Fondo rojo que se muestra al deslizar */}
      <View style={[styles.deleteBackground, { height: containerHeight || 200 }]}>
        <MaterialCommunityIcons
          name="delete"
          size={24}
          color="#FFFFFF"
        />
        <Text style={styles.deleteBackgroundText}>Eliminar</Text>
      </View>

      {/* Contenedor principal deslizable */}
      <Animated.View
        style={[
          styles.container,
          { transform: [{ translateX }] }
        ]}
        {...panResponder.panHandlers}
      >
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons name="clock-alert" size={28} color="#FF6B35" />
        </View>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{notification.title}</Text>
          <View style={styles.rightSection}>
            {data.isGrouped && data.totalChanges > 1 && (
              <View style={styles.groupBadge}>
                <Text style={styles.groupBadgeText}>{data.totalChanges} cambios</Text>
              </View>
            )}
            {/* Indicador sutil de swipe */}
            <View style={styles.swipeIndicator}>
              <MaterialCommunityIcons name="chevron-right" size={16} color="#CCC" />
              <MaterialCommunityIcons name="chevron-right" size={16} color="#DDD" style={{ marginLeft: -8 }} />
            </View>
          </View>
        </View>
      </View>

      <Text style={styles.message}>{notification.body}</Text>

      {/* Información de la clase */}
      {clase && (
        <View style={styles.classInfo}>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="dumbbell" size={16} color="#666" />
            <Text style={styles.infoText}>{clase.disciplina}</Text>
          </View>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="map-marker" size={16} color="#666" />
            <Text style={styles.infoText}>{clase.sede}</Text>
          </View>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="calendar" size={16} color="#666" />
            <Text style={styles.infoText}>{formatDate(clase.fecha)}</Text>
          </View>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="clock" size={16} color="#666" />
            <Text style={styles.infoText}>{clase.hora}</Text>
          </View>
        </View>
      )}

      {/* Botones de acción */}
      <View style={styles.actions}>
        <Pressable 
          style={[styles.button, styles.rejectButton]}
          onPress={handleReject}
          disabled={loading}
        >
          {loading && actionType === 'reject' ? (
            <ActivityIndicator color="#FFF" size="small" />
          ) : (
            <>
              <MaterialCommunityIcons name="close" size={18} color="#FFF" />
              <Text style={styles.buttonText}>Rechazar</Text>
            </>
          )}
        </Pressable>

        <Pressable 
          style={[styles.button, styles.confirmButton]}
          onPress={handleConfirm}
          disabled={loading}
        >
          {loading && actionType === 'confirm' ? (
            <ActivityIndicator color="#FFF" size="small" />
          ) : (
            <>
              <MaterialCommunityIcons name="check" size={18} color="#FFF" />
              <Text style={styles.buttonText}>Confirmar</Text>
            </>
          )}
        </Pressable>
      </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  swipeWrapper: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: '#EF4444', // Fondo rojo siempre visible
  },
  deleteBackground: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    flexDirection: 'row',
    gap: 8,
    borderRadius: 12,
  },
  deleteBackgroundText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  container: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B35',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    marginRight: 12,
  },
  titleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    flex: 1,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  groupBadge: {
    backgroundColor: '#FF6B35',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  groupBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFF',
  },
  swipeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    opacity: 0.4,
  },
  message: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
    marginBottom: 16,
  },
  classInfo: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  infoText: {
    fontSize: 13,
    color: '#333',
    marginLeft: 8,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 6,
  },
  rejectButton: {
    backgroundColor: '#DC3545',
  },
  confirmButton: {
    backgroundColor: '#28A745',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
});