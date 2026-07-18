import React, { useEffect, useRef, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Animated,
} from "react-native";
import { useTheme } from "react-native-paper";
import config from "../../../config";
import { formatClaseDate } from "../../../shared/utils/date";

export default function ClaseItem({ item, onViewMore, index = 0 }) {
  const theme = useTheme();
  const styles = useClaseItemStyles(theme);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    // Animación escalonada basada en el índice
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        delay: index * 100, // Retraso escalonado
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        delay: index * 100,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, [index]);
  const fechaStr = formatClaseDate(item.fecha);
  const hora = item.hora || "";
  const photoUrl = item.photo
    ? item.photo.startsWith("http")
      ? item.photo
      : `${config.BASE_URL}${item.photo}`
    : null;

  return (
    <Animated.View
      style={[
        styles.card,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <View style={styles.left}>
        <Text style={styles.title}>{item.disciplina}</Text>
        <Text style={styles.meta}>Sede: {item.sede}</Text>
        <Text style={styles.meta}>Hora: {hora}</Text>
        <TouchableOpacity
          style={styles.btn}
          onPress={() => onViewMore && onViewMore(item._id || item.id)}
        >
          <Text style={styles.btnText}>Ver más</Text>
        </TouchableOpacity>
      </View>
      {photoUrl ? (
        <Image source={{ uri: photoUrl }} style={styles.photo} />
      ) : null}
    </Animated.View>
  );
}

const baseStyles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginHorizontal: 12,
    marginVertical: 4,
    flexDirection: "row",
    overflow: "hidden",
    alignItems: "center",
    // Sombra elegante
    elevation: 4,
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  left: { flex: 1, padding: 12, justifyContent: "center" },
  title: { fontSize: 20, fontWeight: "800" },
  meta: { fontSize: 14, marginTop: 6 },
  photo: {
    width: 120,
    height: "100%",
    resizeMode: "cover",
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
  },
  btn: {
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  btnText: { fontWeight: "700" },
});

function useClaseItemStyles(theme) {
  return useMemo(
    () => ({
      ...baseStyles,
      card: {
        ...baseStyles.card,
        backgroundColor: theme.colors.surface,
        shadowColor: theme.colors.onSurface,
      },
      title: {
        ...baseStyles.title,
        color: theme.colors.onSurface,
      },
      meta: {
        ...baseStyles.meta,
        color: theme.colors.onSurfaceVariant,
      },
      btn: {
        ...baseStyles.btn,
        backgroundColor: theme.colors.primary,
      },
      btnText: {
        ...baseStyles.btnText,
        color: theme.colors.onPrimary,
      },
    }),
    [theme]
  );
}
