import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from "react-native";
import { useTheme } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ReservaItem from "./ReservaItem";
import { formatClaseDate } from "../../../shared/utils/date";

/**
 * Componente para mostrar un grupo de reservas con conflicto de horario
 * Muestra un header colapsable con advertencia y las reservas agrupadas
 */
export default function ReservaGroupItem({ group, onCancel, onNavigate }) {
  const [expanded, setExpanded] = useState(true);
  const [animation] = useState(new Animated.Value(1));
  const theme = useTheme();
  const styles = useGroupItemStyles(theme);

  const toggleExpand = () => {
    Animated.timing(animation, {
      toValue: expanded ? 0 : 1,
      duration: 300,
      useNativeDriver: false,
    }).start();
    setExpanded(!expanded);
  };

  // Formatear fecha
  const formattedFecha = group.fecha ? formatClaseDate(group.fecha) : "";
  const fechaStr =
    formattedFecha || (group.fecha ? String(group.fecha) : "No disponible");

  const maxHeight = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1000], // Altura máxima suficiente para el contenido
  });

  return (
    <View style={styles.container}>
      {/* Header del grupo con advertencia */}
      <TouchableOpacity
        style={styles.header}
        onPress={toggleExpand}
        activeOpacity={0.7}
      >
        <View style={styles.warningIcon}>
          <MaterialCommunityIcons
            name="alert-circle"
            size={24}
            color="#dc2626"
          />
        </View>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>⚠️ Conflicto de horario</Text>
          <Text style={styles.headerSubtitle}>
            {group.count} reservas el {fechaStr} a las {group.hora}
          </Text>
        </View>
        <MaterialCommunityIcons
          name={expanded ? "chevron-up" : "chevron-down"}
          size={24}
          color={theme.colors.onSurfaceVariant}
        />
      </TouchableOpacity>

      {/* Lista de reservas en el grupo */}
      <Animated.View
        style={[
          styles.contentContainer,
          {
            maxHeight,
            opacity: animation,
          },
        ]}
      >
        {group.reservas.map((reserva, index) => (
          <View key={reserva._id || reserva.id} style={styles.itemWrapper}>
            <ReservaItem
              item={reserva}
              onCancel={onCancel}
              onNavigate={onNavigate}
              index={0}
            />
            {index < group.reservas.length - 1 && (
              <View style={styles.separator} />
            )}
          </View>
        ))}
      </Animated.View>
    </View>
  );
}

const baseStyles = StyleSheet.create({
  container: {
    marginHorizontal: 12,
    marginVertical: 8,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 2,
    elevation: 4,
    shadowColor: "#dc2626",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  warningIcon: {
    marginRight: 12,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#dc2626",
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 13,
  },
  contentContainer: {
    overflow: "hidden",
  },
  itemWrapper: {},
  separator: {
    height: 1,
    marginHorizontal: 12,
  },
});

function useGroupItemStyles(theme) {
  return useMemo(
    () => ({
      ...baseStyles,
      container: {
        ...baseStyles.container,
        backgroundColor: theme.colors.surface,
        borderColor: theme.dark ? "#7f1d1d" : "#fee2e2",
      },
      header: {
        ...baseStyles.header,
        backgroundColor: theme.dark ? "#450a0a" : "#fef2f2",
      },
      headerSubtitle: {
        ...baseStyles.headerSubtitle,
        color: theme.colors.onSurfaceVariant,
      },
      itemWrapper: {
        ...baseStyles.itemWrapper,
        backgroundColor: theme.colors.surface,
      },
      separator: {
        ...baseStyles.separator,
        backgroundColor: theme.dark ? "#7f1d1d" : "#fee2e2",
      },
    }),
    [theme]
  );
}
