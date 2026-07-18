import React, { useEffect, useRef, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Animated,
  Alert,
} from "react-native";
import { useTheme } from "react-native-paper";
import config from "../../../config";
import { openDirectionsInMaps } from "../../../shared/services/maps";
import { formatClaseDate } from "../../../shared/utils/date";

/**
 * Componente para renderizar un item de reserva
 * Basado en ReservaAdapter.java del proyecto Android nativo
 *
 * Muestra:
 * - Datos de la clase (disciplina, sede, hora, fecha, foto)
 * - Badge de estado con color (verde/rojo/naranja)
 * - Botón "Cancelar" solo para reservas confirmadas
 * - Botón "Cómo llegar" para navegación
 */
export default function ReservaItem({ item, onCancel, onNavigate, index = 0 }) {
  const theme = useTheme();
  const styles = useReservaItemStyles(theme);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    // Animación de entrada suave con escala
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        delay: index * 80,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        delay: index * 80,
        tension: 40,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start();
  }, [index]);
  // La reserva contiene un objeto "clase" con toda la información
  const clase = item.clase || {};

  // Formatear fecha (DD/MM/YYYY) como en ReservaAdapter.java
  const formattedFecha = clase.fecha ? formatClaseDate(clase.fecha) : "";
  const fechaStr =
    formattedFecha || (clase.fecha ? String(clase.fecha) : "No disponible");

  const hora = clase.hora || "No disponible";
  const photoUrl = clase.photo
    ? clase.photo.startsWith("http")
      ? clase.photo
      : `${config.BASE_URL}${clase.photo}`
    : null;

  const handleNavigate = () => {
    if (onNavigate) return onNavigate(item);
    
    // Usar direccion completa, NO sede (que es solo el nombre del barrio)
    const destination = clase.direccion;
    
    if (!destination) {
      Alert.alert('Error', 'No hay dirección disponible para esta reserva');
      return;
    }
    
    // openDirectionsInMaps ahora obtiene la ubicación automáticamente
    return openDirectionsInMaps(destination);
  };

  // Determinar estado y colores (como en ReservaAdapter.java, líneas 72-105)
  const estado = (item.estado || "confirmada").toLowerCase();
  const isConfirmada = estado === "confirmada";
  const isCancelada = estado === "cancelada";
  const isExpirada = estado === "expirada";

  // Colores según el estado (replicando los colores del Android)
  // Verde: #4CAF50, Rojo: #F44336, Naranja: #FF9800
  const badgeColor = isConfirmada
    ? "#4CAF50" // Verde
    : isCancelada
    ? "#F44336" // Rojo
    : "#FF9800"; // Naranja para expirada

  const badgeText = isConfirmada
    ? "CONFIRMADA"
    : isCancelada
    ? "CANCELADA"
    : "EXPIRADA";

  return (
    <Animated.View
      style={[
        styles.card,
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <View style={styles.left}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{clase.disciplina || "Reserva"}</Text>
          <View style={[styles.badge, { backgroundColor: badgeColor }]}>
            <Text style={styles.badgeText}>{badgeText}</Text>
          </View>
        </View>

        <Text style={styles.meta}>Sede: {clase.sede || "No especificada"}</Text>
        <Text style={styles.meta}>Hora: {hora}</Text>
        <Text style={styles.meta}>Fecha: {fechaStr}</Text>

        {/* Botón cancelar solo visible para reservas confirmadas (ReservaAdapter.java, líneas 74-85) */}
        {isConfirmada && (
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => onCancel && onCancel(item._id || item.id)}
          >
            <Text style={styles.cancelText}>Cancelar</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.right}>
        <TouchableOpacity style={styles.navBtn} onPress={handleNavigate}>
          <Text style={styles.navText}>Cómo llegar</Text>
        </TouchableOpacity>
        {photoUrl ? (
          <Image source={{ uri: photoUrl }} style={styles.photo} />
        ) : null}
      </View>
    </Animated.View>
  );
}

const baseStyles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginHorizontal: 12,
    marginVertical: 6,
    flexDirection: "row",
    overflow: "hidden",
    alignItems: "center",
    paddingRight: 12,
    elevation: 3,
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  left: { flex: 1, padding: 12, justifyContent: "center" },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  title: { fontSize: 18, fontWeight: "800", flex: 1, marginRight: 8 },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  meta: { fontSize: 13, marginTop: 4 },
  photo: {
    width: 80,
    height: 80,
    resizeMode: "cover",
    borderRadius: 8,
    marginTop: 8,
  },
  cancelBtn: {
    marginTop: 10,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 18,
    alignSelf: "flex-start",
  },
  cancelText: { fontWeight: "700" },
  right: { width: 110, alignItems: "center", justifyContent: "center" },
  navBtn: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 18,
    marginBottom: 8,
  },
  navText: { fontWeight: "700", fontSize: 12 },
});

function useReservaItemStyles(theme) {
  return useMemo(
    () => ({
      ...baseStyles,
      card: {
        ...baseStyles.card,
        backgroundColor: theme.colors.surface,
        shadowColor: theme.dark ? "#fff" : "#000",
      },
      title: {
        ...baseStyles.title,
        color: theme.colors.onSurface,
      },
      meta: {
        ...baseStyles.meta,
        color: theme.colors.onSurfaceVariant,
      },
      cancelBtn: {
        ...baseStyles.cancelBtn,
        backgroundColor: theme.dark ? "#7f1d1d" : "#fee2e2",
      },
      cancelText: {
        ...baseStyles.cancelText,
        color: theme.dark ? "#fca5a5" : "#b91c1c",
      },
      navBtn: {
        ...baseStyles.navBtn,
        backgroundColor: theme.dark ? "#312e81" : "#eef2ff",
      },
      navText: {
        ...baseStyles.navText,
        color: theme.dark ? "#a5b4fc" : "#3730a3",
      },
    }),
    [theme]
  );
}
