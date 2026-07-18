import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  Animated,
  TouchableOpacity,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import config from "../../../config";
import { formatClaseDate } from "../../../shared/utils/date";

/**
 * Componente para renderizar un item del historial de clases asistidas.
 * Props:
 * - item: objeto con info de la clase (disciplina, fecha, hora, sede, photo, etc)
 * - index: índice para animación
 * - onCalificar: callback al presionar botón de calificar (claseId) => void
 * - calificacion: objeto con rating existente (estrellas, comentario)
 */
export default function HistorialItem({
  item,
  index = 0,
  onCalificar,
  calificacion,
}) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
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

  // Formatear fecha usando utilidad compartida
  let fechaStr = "No disponible";
  if (item.fecha) {
    fechaStr = formatClaseDate(item.fecha, undefined, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    if (!fechaStr) fechaStr = item.fecha;
  }

  const hora = item.hora || "No disponible";
  const photoUrl = item.photo
    ? item.photo.startsWith("http")
      ? item.photo
      : `${config.BASE_URL}${item.photo}`
    : null;

  // Chequear si la clase está dentro de 24h del check-in
  const puedeCalificar = () => {
    if (!item.fechaCheckin) return false;
    const checkinTime = new Date(item.fechaCheckin).getTime();
    const ahora = Date.now();
    const diferencia24h = 24 * 60 * 60 * 1000; // 24 horas en ms
    return ahora - checkinTime <= diferencia24h;
  };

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
        <Text style={styles.title}>
          {item.disciplina || item.nombre || "Clase"}
        </Text>
        <Text style={styles.meta}>Sede: {item.sede || "No especificada"}</Text>
        <Text style={styles.meta}>Hora: {hora}</Text>
        <Text style={styles.meta}>Fecha: {fechaStr}</Text>

        {/* Mostrar calificación existente */}
        {calificacion && (
          <View style={styles.ratingContainer}>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <MaterialCommunityIcons
                  key={star}
                  name={
                    star <= calificacion.estrellas ? "star" : "star-outline"
                  }
                  size={16}
                  color="#FFB800"
                  style={{ marginRight: 2 }}
                />
              ))}
              <Text style={styles.ratingText}>{calificacion.estrellas}/5</Text>
            </View>
            {calificacion.comentario && (
              <Text style={styles.comentarioText}>
                "{calificacion.comentario}"
              </Text>
            )}
          </View>
        )}

        {/* Mostrar botón de calificar si no tiene calificación y está dentro de 24h */}
        {!calificacion && puedeCalificar() && (
          <TouchableOpacity
            style={styles.ratingButton}
            onPress={() => onCalificar?.(item._id)}
          >
            <MaterialCommunityIcons
              name="star-outline"
              size={14}
              color="#FFF"
              style={{ marginRight: 4 }}
            />
            <Text style={styles.ratingButtonText}>Calificar</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.right}>
        {photoUrl ? (
          <Image source={{ uri: photoUrl }} style={styles.photo} />
        ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    marginHorizontal: 12,
    marginVertical: 6,
    flexDirection: "row",
    overflow: "hidden",
    alignItems: "flex-start",
    paddingRight: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  left: { flex: 1, padding: 12, justifyContent: "flex-start" },
  title: { fontSize: 18, fontWeight: "800", marginBottom: 4 },
  meta: { fontSize: 13, color: "#666", marginTop: 2 },
  photo: {
    width: 100,
    height: 100,
    resizeMode: "cover",
    borderRadius: 8,
    marginTop: 12,
  },
  right: { width: 120, alignItems: "center", justifyContent: "center" },
  // Estilos para calificación
  ratingContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E5E5",
  },
  starsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFB800",
    marginLeft: 4,
  },
  comentarioText: {
    fontSize: 12,
    color: "#666",
    fontStyle: "italic",
    marginTop: 4,
  },
  ratingButton: {
    marginTop: 10,
    backgroundColor: "#1F8BFF",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  ratingButtonText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "600",
  },
});
