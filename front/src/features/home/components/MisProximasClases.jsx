import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme, Icon } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { fetchReservas } from '../../reservas/services/api';
import { formatClaseDate } from '../../../shared/utils/date';

export default function MisProximasClases({ navigation }) {
  const theme = useTheme();
  const [proximaClase, setProximaClase] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Función para cargar las reservas confirmadas
  const cargarReservas = async () => {
    try {
      setLoading(true);
      setError(null);
      const reservas = await fetchReservas();
      
      // Filtrar solo las reservas confirmadas
      const reservasConfirmadas = reservas.filter(
        (reserva) => reserva.estado?.toLowerCase() === 'confirmada' && reserva.clase
      );

      // Ordenar por fecha para obtener la más próxima
      const reservasOrdenadas = reservasConfirmadas.sort((a, b) => {
        const fechaA = new Date(a.clase.fecha);
        const fechaB = new Date(b.clase.fecha);
        return fechaA - fechaB;
      });

      if (reservasOrdenadas.length > 0) {
        setProximaClase(reservasOrdenadas[0].clase);
      } else {
        setProximaClase(null);
      }
    } catch (err) {
      console.error('Error cargando reservas:', err);
      setError(err.message || 'Error cargando reservas');
    } finally {
      setLoading(false);
    }
  };

  // Cargar reservas al montar el componente
  useEffect(() => {
    cargarReservas();
  }, []);

  // Recargar reservas cada vez que se enfoca la pantalla de Home
  useFocusEffect(
    React.useCallback(() => {
      cargarReservas();
    }, [])
  );

  const handlePress = () => {
    if (proximaClase) {
      // Si hay clase confirmada, redirige a Agenda
      navigation.navigate('Agenda');
    } else {
      // Si no hay clase confirmada, redirige a Clases
      navigation.navigate('Clases');
    }
  };

  const styles = getStyles(theme);

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Mis próximas clases</Text>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Mis próximas clases</Text>
        <View style={[styles.card, { backgroundColor: theme.colors.errorContainer }]}>
          <Text style={[styles.errorText, { color: theme.colors.onErrorContainer }]}>
            Error cargando clases
          </Text>
        </View>
      </View>
    );
  }

  if (!proximaClase) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Mis próximas clases</Text>
        <TouchableOpacity
          style={[styles.card, { backgroundColor: theme.colors.surfaceVariant }]}
          onPress={handlePress}
          activeOpacity={0.7}
        >
          <Text style={[styles.noClasesText, { color: theme.colors.onSurfaceVariant }]}>
            No tienes clases reservadas.
          </Text>
          <Text style={[styles.reservaNowText, { color: theme.colors.primary }]}>
            Reserva ahora
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mis próximas clases</Text>
      
      <TouchableOpacity 
        style={[styles.card, { backgroundColor: theme.colors.surface }]}
        onPress={handlePress}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleContainer}>
            <Text style={[styles.disciplina, { color: theme.colors.onSurface }]}>
              {proximaClase.disciplina}
            </Text>
            {proximaClase.sede && (
              <Text style={[styles.sede, { color: theme.colors.onSurfaceVariant }]}>
                {proximaClase.sede}
              </Text>
            )}
          </View>
          <Icon
            source="chevron-right"
            size={24}
            color={theme.colors.onSurfaceVariant}
          />
        </View>

        <View style={styles.cardDetails}>
          <View style={styles.detail}>
            <Icon
              source="calendar"
              size={16}
              color={theme.colors.primary}
            />
            <Text style={[styles.detailText, { color: theme.colors.onSurfaceVariant }]}>
              {formatClaseDate(proximaClase.fecha)}
            </Text>
          </View>

          {proximaClase.hora && (
            <View style={styles.detail}>
              <Icon
                source="clock-outline"
                size={16}
                color={theme.colors.primary}
              />
              <Text style={[styles.detailText, { color: theme.colors.onSurfaceVariant }]}>
                {proximaClase.hora}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </View>
  );
}

const getStyles = (theme) => StyleSheet.create({
  container: {
    width: '100%',
    marginVertical: 16,
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 8,
    marginLeft: 6,
    color: theme.colors.onSurface,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    height: 120,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
  },
  noClasesText: {
    fontSize: 14,
    marginBottom: 8,
  },
  reservaNowText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitleContainer: {
    flex: 1,
  },
  disciplina: {
    fontSize: 16,
    fontWeight: '600',
  },
  sede: {
    fontSize: 13,
    marginTop: 4,
  },
  cardDetails: {
    flexDirection: 'row',
    gap: 16,
  },
  detail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: {
    fontSize: 12,
  },
});
