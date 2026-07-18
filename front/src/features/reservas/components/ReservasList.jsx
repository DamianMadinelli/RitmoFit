import React from "react";
import { FlatList, View, Text, ActivityIndicator, StyleSheet } from "react-native";
import ReservaItem from "./ReservaItem";
import ReservaGroupItem from "./ReservaGroupItem";

/**
 * Componente para renderizar una lista de reservas
 * Basado en ClasesList.jsx y el RecyclerView de ReservaFragment
 * Ahora soporta grupos de reservas con conflictos de horario
 */
export default function ReservasList({ items, loading, onCancel, onNavigate, extraBottom = 8 }) {
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#7c3aed" />
      </View>
    );
  }

  if (!items || items.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>No hay reservas en esta categoría</Text>
      </View>
    );
  }

  const renderItem = ({ item, index }) => {
    // Si es un grupo de reservas con conflicto
    if (item.isGroup) {
      return (
        <ReservaGroupItem
          group={item}
          onCancel={onCancel}
          onNavigate={onNavigate}
        />
      );
    }
    
    // Si es una reserva individual
    return (
      <ReservaItem
        item={item}
        onCancel={onCancel}
        onNavigate={onNavigate}
        index={index}
      />
    );
  };

  return (
    <FlatList
      contentContainerStyle={{ paddingBottom: extraBottom, paddingTop: 8 }}
      data={items}
      keyExtractor={(it) => {
        if (it.isGroup) return it.id;
        return String(it._id || it.id || `${it.clase?.disciplina}-${Math.random()}`);
      }}
      renderItem={renderItem}
    />
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  emptyText: {
    fontSize: 16,
    color: "#6B7280",
    textAlign: "center",
  },
});
