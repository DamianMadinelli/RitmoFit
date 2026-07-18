import React, { useMemo } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  Image,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTheme } from "react-native-paper";
import { useClase } from "../hooks/useClases";
import config from "../../../config";
import { useClaseDetailStyles } from "../styles/clasesStyle";
import { useNotifications } from "../../../shared/contexts/NotificationContext";
import { formatClaseDate } from "../../../shared/utils/date";

export default function ClaseDetail({ route, navigation }) {
  const { id } = route.params || {};
  const { clase, loading, error, reserving, reserve, conflictNotification } =
    useClase(id);
  const { addNotification } = useNotifications();
  const theme = useTheme();
  const styles = useClaseDetailStyles(theme);
  const ratingIcons = useMemo(() => Array.from({ length: 5 }), []);

  if (loading) {
    return (
      <SafeAreaView style={styles.screen}>
        <ActivityIndicator
          style={styles.loadingIndicator}
          color={theme.colors.primary}
        />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.screen}>
        <Text style={styles.errorText}>{error}</Text>
      </SafeAreaView>
    );
  }

  if (!clase) return null;

  const photoUrl = clase.photo
    ? clase.photo.startsWith("http")
      ? clase.photo
      : `${config.BASE_URL}${clase.photo}`
    : null;

  const fecha = formatClaseDate(clase.fecha);

  // rating: esto se podría calcular en el backend
  const averageRating =
    typeof clase.averageRating === "number"
      ? clase.averageRating
      : Array.isArray(clase.calificaciones) && clase.calificaciones.length > 0
      ? Math.round(
          (clase.calificaciones.reduce((s, c) => s + (c.puntaje || 0), 0) /
            clase.calificaciones.length) *
            100
        ) / 100
      : 0;

  const ratingCount =
    typeof clase.ratingCount === "number"
      ? clase.ratingCount
      : Array.isArray(clase.calificaciones)
      ? clase.calificaciones.length
      : 0;

  const cuposTexto =
    clase.cuposDisponibles != null && clase.cuposTotales != null
      ? `${clase.cuposDisponibles}/${clase.cuposTotales}`
      : "No definido";

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          {photoUrl ? (
            <Image source={{ uri: photoUrl }} style={styles.cardImage} />
          ) : null}

          <View style={styles.cardBody}>
            <Text style={styles.heading}>{clase.disciplina}</Text>
            <View style={styles.ratingRow}>
              {ratingIcons.map((_, i) => {
                const idx = i + 1;
                let name = "star-outline";
                if (averageRating >= idx) name = "star";
                else if (averageRating >= idx - 0.5) name = "star-half-full";
                return (
                  <MaterialCommunityIcons
                    key={idx}
                    name={name}
                    size={20}
                    color={styles.ratingIconColor}
                    style={styles.ratingIcon}
                  />
                );
              })}
              <Text style={styles.ratingText}>
                {averageRating} ({ratingCount})
              </Text>
            </View>
            <Text style={styles.row}>
              <Text style={styles.label}>Instructor: </Text>
              <Text style={styles.value}>{clase.instructor || "-"}</Text>
            </Text>
            <Text style={styles.row}>
              <Text style={styles.label}>Sede: </Text>
              <Text style={styles.value}>{clase.sede || "-"}</Text>
            </Text>
            <Text style={styles.row}>
              <Text style={styles.label}>Fecha: </Text>
              <Text style={styles.value}>{fecha || "A confirmar"}</Text>
            </Text>
            <Text style={styles.row}>
              <Text style={styles.label}>Hora: </Text>
              <Text style={styles.value}>{clase.hora || "Por definir"}</Text>
            </Text>
            <Text style={styles.row}>
              <Text style={styles.label}>Cupos: </Text>
              <Text style={styles.value}>{cuposTexto}</Text>
            </Text>
            <Text style={styles.row}>
              <Text style={styles.label}>Duración: </Text>
              <Text style={styles.value}>
                {clase.duracion || "Por definir"}
              </Text>
            </Text>

            <TouchableOpacity
              style={styles.reserveBtn}
              onPress={async () => {
                try {
                  const result = await reserve();

                  // Mostrar notificación si hay conflicto
                  if (result?.notification) {
                    const notification = result.notification;

                    // Agregar la notificación al sistema global (esto mostrará la push notification)
                    await addNotification(notification);

                    Alert.alert(
                      "Reserva confirmada con advertencia",
                      `Tu reserva se realizó correctamente.\n\n⚠️ ${notification.body}`,
                      [
                        {
                          text: "Ver Agenda",
                          onPress: () =>
                            navigation.navigate("Agenda", { refresh: true }),
                        },
                        {
                          text: "OK",
                          style: "cancel",
                        },
                      ]
                    );
                  } else {
                    Alert.alert(
                      "Reserva confirmada",
                      "Tu reserva se realizó correctamente"
                    );
                    setTimeout(() => {
                      navigation.navigate("Agenda", { refresh: true });
                    }, 300);
                  }
                } catch (e) {
                  const msg = e?.message || String(e);
                  Alert.alert("Error al reservar", msg);
                }
              }}
              disabled={reserving}
            >
              {reserving ? (
                <ActivityIndicator color={theme.colors.onPrimary} />
              ) : (
                <Text style={styles.reserveText}>Reservar</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
