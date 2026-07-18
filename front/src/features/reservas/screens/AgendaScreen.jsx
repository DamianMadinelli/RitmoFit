import React, { useState, useEffect, useMemo, useRef } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { useTheme } from "react-native-paper";
import useReservas from "../hooks/useReservas";
import ReservasList from "../components/ReservasList";
import { openDirectionsInMaps } from "../../../shared/services/maps";
import { useAgendaStyles } from "../styles/agendaStyles";
import { useNotifications } from "../../../shared/contexts/NotificationContext";

/**
 * Screen para mostrar las reservas del usuario filtradas por estado
 *
 *
 * Funcionalidades:
 * - Tabs para filtrar por estado (confirmada/cancelada/expirada)
 * - Lista de reservas con loading y empty states
 * - Cancelación de reservas con confirmación
 * - Navegación a mapas
 */

export default function AgendaScreen({ route, navigation }) {
  // Estado debe coincidir con los valores del backend: "confirmada", "cancelada", "expirada"
  const [tab, setTab] = useState("confirmada");
  const theme = useTheme();
  const styles = useAgendaStyles(theme);
  const insets = useSafeAreaInsets();
  const { clearConflictNotifications } = useNotifications();

  // Hook para cargar reservas filtradas por el tab actual
  const { reservas, loading, error, cancelReserva, reload } = useReservas(tab);

  // Recargar reservas cuando se navega desde ClaseDetail después de reservar
  useEffect(() => {
    if (!route.params?.refresh) return;

    let isMounted = true;

    (async () => {
      console.log(
        "[AgendaScreen] Recargando reservas por navegación desde reserva exitosa"
      );
      const data = await reload();
      if (!isMounted) return;

      setTab("confirmada");

      if (navigation && typeof navigation.setParams === "function") {
        navigation.setParams({ refresh: false });
      }

      if (
        Array.isArray(data) &&
        data.some((r) => (r.estado || "").toLowerCase() === "confirmada")
      ) {
        setTab("confirmada");
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [route.params?.refresh, reload, navigation]);

  // Además, recargar automáticamente cada vez que la pantalla gana foco.
  // Esto cubre casos donde la navegación no propaga correctamente params
  // o cuando el usuario reserva/re-reserva desde otra pantalla.
  const hasFocusedOnce = useRef(false);

  useFocusEffect(
    React.useCallback(() => {
      if (!hasFocusedOnce.current) {
        hasFocusedOnce.current = true;
        return () => {};
      }

      let isActive = true;

      (async () => {
        try {
          const data = await reload();
          if (!isActive) return;

          if (
            Array.isArray(data) &&
            data.some((r) => (r.estado || "").toLowerCase() === "confirmada")
          ) {
            setTab("confirmada");
          }
        } catch (e) {
          // ignore
        }
      })();

      return () => {
        isActive = false;
      };
    }, [reload])
  );
  /**
   * Maneja la cancelación de una reserva con confirmación
   * Replica la lógica de cancelarReserva() en ReservaFragment.java
   */
  const handleCancelReserva = async (reservaId) => {
    Alert.alert(
      "Cancelar Reserva",
      "¿Estás seguro de que querés cancelar esta reserva?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Sí, cancelar",
          style: "destructive",
          onPress: async () => {
            try {
              await cancelReserva(reservaId, clearConflictNotifications);
              Alert.alert(
                "Reserva cancelada",
                "Tu reserva fue cancelada exitosamente"
              );

              // Cambiar al tab de canceladas después de un breve delay
              setTimeout(() => {
                setTab("cancelada");
              }, 500);
            } catch (e) {
              const msg = e?.message || String(e);
              // Verificar si es un error de "ya fue cancelada"
              if (
                msg.includes("No tienes") ||
                msg.includes("ya fue cancelada")
              ) {
                Alert.alert(
                  "Reserva no disponible",
                  "Esta reserva ya no está activa o ya fue cancelada"
                );
              } else {
                Alert.alert("Error al cancelar", msg);
              }
            }
          },
        },
      ]
    );
  };

  const handleNavigate = (item) => {
    const clase = item.clase || {};
    // Usar direccion completa, no el nombre de la sede (barrio)
    const destination = clase.direccion || clase.sede;
    if (!destination) {
      Alert.alert('Error', 'No hay dirección disponible');
      return;
    }
    // openDirectionsInMaps obtiene la ubicación automáticamente
    openDirectionsInMaps(destination);
  };

  const indicatorOffsetStyle = useMemo(() => {
    if (tab === "confirmada") return { left: "0%" };
    if (tab === "cancelada") return { left: "33.3333%" };
    return { left: "66.6666%" };
  }, [tab]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Mis Reservas</Text>

        <View style={styles.segmentWrap}>
          <View style={styles.segmentBackground}>
            <TouchableOpacity
              style={styles.segmentItem}
              activeOpacity={0.8}
              onPress={() => setTab("confirmada")}
            >
              <Text
                style={[
                  styles.segmentText,
                  tab === "confirmada" && styles.segmentTextActive,
                ]}
              >
                Confirmadas
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.segmentItem}
              activeOpacity={0.8}
              onPress={() => setTab("cancelada")}
            >
              <Text
                style={[
                  styles.segmentText,
                  tab === "cancelada" && styles.segmentTextActive,
                ]}
              >
                Canceladas
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.segmentItem}
              activeOpacity={0.8}
              onPress={() => setTab("expirada")}
            >
              <Text
                style={[
                  styles.segmentText,
                  tab === "expirada" && styles.segmentTextActive,
                ]}
              >
                Expiradas
              </Text>
            </TouchableOpacity>
          </View>

          {/* indicador morado abajo: ocupa 1/3 del ancho y se posiciona con porcentajes */}
          <View style={styles.indicatorRow}>
            <View style={[styles.indicator, indicatorOffsetStyle]} />
          </View>
        </View>

        {/* Mostrar error si hay alguno */}
        {error ? (
          <View style={styles.errorWrap}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : (
          <View style={styles.listContainer}>
            <ReservasList
              items={reservas}
              loading={loading}
              onCancel={handleCancelReserva}
              onNavigate={handleNavigate}
              extraBottom={insets.bottom + 16}
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
