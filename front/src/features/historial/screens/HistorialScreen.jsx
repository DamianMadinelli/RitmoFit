import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  FlatList,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "react-native-paper";
import DateTimePicker from "@react-native-community/datetimepicker";
import useHistorial from "../hooks/useHistorial";
import useCalificacion from "../hooks/useCalificacion";
import HistorialItem from "../components/HistorialItem";
import RatingModal from "../components/RatingModal";
import { useHistorialStyles } from "../styles/historialStyles";
import { parseClaseDate, formatClaseDate } from "../../../shared/utils/date";

export default function HistorialScreen() {
  const theme = useTheme();
  const styles = useHistorialStyles(theme);
  const [filters, setFilters] = useState({
    desde: null,
    hasta: null,
  });
  const { desde, hasta } = filters;

  const [showPicker, setShowPicker] = useState(false);
  const [pickerFor, setPickerFor] = useState(null);

  // Estado para el modal de calificación
  const [ratingModalVisible, setRatingModalVisible] = useState(false);
  const [selectedClaseId, setSelectedClaseId] = useState(null);
  const [selectedClaseInfo, setSelectedClaseInfo] = useState(null);
  const [calificacionesMap, setCalificacionesMap] = useState({});

  const {
    crearCalificacion,
    obtenerMisCalificaciones,
    loading: calificacionLoading,
    error: calificacionError,
  } = useCalificacion();

  // Reemplazar funciones de formateo y parseo de fechas por las utilidades compartidas
  const formatted = (d) =>
    d ? (d instanceof Date ? d.toLocaleDateString() : d) : "";

  const startOfDay = (dt) => {
    const d = new Date(dt);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const addDays = (dt, days) => {
    const d = new Date(dt);
    d.setDate(d.getDate() + days);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  // Se abre directamente el date picker al tocar el pill
  const openDateMenu = useCallback((field) => {
    setPickerFor(field);
    setShowPicker(true);
  }, []);

  const onChangeDate = useCallback(
    (event, selectedDate) => {
      const type = event && (event.type || event.nativeEvent?.action);
      const dismissed =
        type === "dismissed" ||
        type === "dismiss" ||
        type === "neutralButtonPressed";

      if (dismissed) {
        if (Platform && Platform.OS !== "ios") setShowPicker(false);
        return;
      }

      let current = null;
      if (selectedDate instanceof Date) current = selectedDate;
      else if (event && event.nativeEvent && event.nativeEvent.timestamp)
        current = new Date(event.nativeEvent.timestamp);

      if (current) {
        const normalized = startOfDay(current);
        setFilters((prev) => ({
          ...prev,
          ...(pickerFor === "desde" ? { desde: normalized } : {}),
          ...(pickerFor === "hasta" ? { hasta: normalized } : {}),
        }));
      }

      if (Platform && Platform.OS !== "ios") setShowPicker(false);
    },
    [pickerFor]
  );

  const handleClearFilters = useCallback(() => {
    setFilters({
      desde: null,
      hasta: null,
    });
  }, []);

  let pickerMinimumDate = undefined;
  let pickerMaximumDate = undefined;
  if (showPicker && pickerFor === "desde") {
    // desde tiene que ser menor que hasta
    if (hasta) {
      pickerMaximumDate = addDays(hasta, -1);
    }
  }
  if (showPicker && pickerFor === "hasta") {
    // hasta tiene que ser mayor que desde
    if (desde) {
      pickerMinimumDate = addDays(desde, 1);
    }
  }

  const { items, loading, error, total, refresh } = useHistorial({
    desde,
    hasta,
    page: 1,
    limit: 100,
  });

  // Cargar calificaciones del usuario al cargar el historial
  useEffect(() => {
    const cargarCalificaciones = async () => {
      try {
        const calificaciones = await obtenerMisCalificaciones();
        const mapa = {};
        calificaciones.forEach((cal) => {
          const claseId = cal.claseId?._id || cal.claseId;
          mapa[claseId] = cal;
        });
        setCalificacionesMap(mapa);
      } catch (err) {
        console.error("Error cargando calificaciones:", err);
      }
    };

    if (items.length > 0) {
      cargarCalificaciones();
    }
  }, [items, obtenerMisCalificaciones]);

  // Abrir modal de calificación
  const handleAbrirCalificacion = useCallback((claseId, claseInfo) => {
    setSelectedClaseId(claseId);
    setSelectedClaseInfo(claseInfo);
    setRatingModalVisible(true);
  }, []);

  // Cerrar modal de calificación
  const handleCerrarCalificacion = useCallback(() => {
    setRatingModalVisible(false);
    setSelectedClaseId(null);
    setSelectedClaseInfo(null);
  }, []);

  // Enviar calificación
  const handleEnviarCalificacion = useCallback(
    async (estrellas, comentario) => {
      if (!selectedClaseId) return;

      try {
        await crearCalificacion(selectedClaseId, estrellas, comentario);

        // Actualizar mapa de calificaciones
        setCalificacionesMap((prev) => ({
          ...prev,
          [selectedClaseId]: {
            estrellas,
            comentario,
          },
        }));

        Alert.alert("Éxito", "Calificación enviada correctamente");
        handleCerrarCalificacion();
      } catch (err) {
        Alert.alert("Error", err.message || "Error al enviar calificación");
      }
    },
    [selectedClaseId, crearCalificacion, handleCerrarCalificacion]
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.rowTop}>
          <TouchableOpacity
            style={styles.pill}
            activeOpacity={0.8}
            onPress={() => openDateMenu("desde")}
          >
            <Text style={[styles.pillText, !desde && styles.pillPlaceholder]}>
              {desde ? formatted(desde) : "Desde"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.pill}
            activeOpacity={0.8}
            onPress={() => openDateMenu("hasta")}
          >
            <Text style={[styles.pillText, !hasta && styles.pillPlaceholder]}>
              {hasta ? formatted(hasta) : "Hasta"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.clearBtn}
            activeOpacity={0.8}
            onPress={() => {
              handleClearFilters();
            }}
          >
            <Text style={styles.clearBtnText}>Borrar filtro</Text>
          </TouchableOpacity>
        </View>

        {showPicker && (
          <DateTimePicker
            value={
              (pickerFor === "desde"
                ? desde || new Date()
                : hasta || new Date()) || new Date()
            }
            mode="date"
            display="default"
            onChange={onChangeDate}
            minimumDate={pickerMinimumDate}
            maximumDate={pickerMaximumDate}
          />
        )}

        {loading ? (
          <ActivityIndicator
            style={styles.loadingIndicator}
            color={theme.colors.primary}
          />
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(it) => it._id?.toString() || JSON.stringify(it)}
            renderItem={({ item, index }) => (
              <HistorialItem
                item={item}
                index={index}
                onCalificar={() =>
                  handleAbrirCalificacion(item._id, {
                    disciplina: item.disciplina,
                    instructor: item.instructor,
                    fecha: item.fecha,
                    hora: item.hora,
                    sede: item.sede,
                  })
                }
                calificacion={calificacionesMap[item._id]}
              />
            )}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={() => (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No hay registros</Text>
              </View>
            )}
          />
        )}
      </View>

      {/* Modal de calificación */}
      <RatingModal
        visible={ratingModalVisible}
        onClose={handleCerrarCalificacion}
        onSubmit={handleEnviarCalificacion}
        claseInfo={selectedClaseInfo}
        loading={calificacionLoading}
        error={calificacionError}
      />
    </SafeAreaView>
  );
}
