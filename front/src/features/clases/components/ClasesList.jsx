import React, { useMemo } from "react";
import { FlatList, Text, StyleSheet } from "react-native";
import { useTheme } from "react-native-paper";
import ClaseItem from "./ClaseItem";

export default function ClasesList({ items, onViewMore, extraBottom = 8 }) {
  const theme = useTheme();
  const styles = useMemo(
    () => ({
      emptyText: {
        ...baseStyles.emptyText,
        color: theme.colors.onSurface,
      },
      listContent: {
        ...baseStyles.listContent,
        paddingBottom: extraBottom,
      },
    }),
    [theme, extraBottom]
  );

  if (!items || items.length === 0)
    return <Text style={styles.emptyText}>No hay clases</Text>;

  return (
    <FlatList
      contentContainerStyle={styles.listContent}
      data={items}
      keyExtractor={(it) =>
        String(it.id ?? it._id ?? `${it.nombre}-${Math.random()}`)
      }
      renderItem={({ item, index }) => (
        <ClaseItem item={item} onViewMore={onViewMore} index={index} />
      )}
    />
  );
}

const baseStyles = StyleSheet.create({
  emptyText: {
    padding: 16,
    textAlign: "center",
  },
  listContent: {
    paddingTop: 8,
  },
});
