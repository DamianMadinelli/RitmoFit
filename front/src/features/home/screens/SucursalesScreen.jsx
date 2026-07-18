import React, { useCallback } from "react";
import { Text, FlatList, Alert, View, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  openPlaceInMaps,
  openDirectionsInMaps,
} from "../../../shared/services/maps";
import { useTheme, TouchableRipple } from "react-native-paper";
import { useSucursalesStyles } from "../styles/homeStyles";
import { useSedes } from "../hooks/useSedes";

export default function SucursalesScreen() {
  const theme = useTheme();
  const styles = useSucursalesStyles(theme);
  const { sedes, loading, error } = useSedes();

  const handleOpenMaps = useCallback(
    async (direccion) => {
      Alert.alert(
        "Abrir en Maps",
        "¿Deseás ver cómo llegar desde tu ubicación actual?",
        [
          {
            text: "No",
            style: "cancel",
            onPress: () => openPlaceInMaps(direccion),
          },
          {
            text: "Sí",
            onPress: () => openDirectionsInMaps(direccion),
          },
        ]
      );
    },
    []
  );

  const renderItem = useCallback(
    ({ item, index }) => (
      <TouchableRipple
        onPress={() => handleOpenMaps(item.direccion)}
        style={styles.rowTouchable}
        rippleColor={styles.rowRippleColor}
      >
        <View style={[styles.rowContent, index > 0 ? styles.rowDivider : null]}>
          <Text style={styles.item}>{item.nombre}</Text>
        </View>
      </TouchableRipple>
    ),
    [handleOpenMaps, styles]
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>Sucursales</Text>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>Sucursales</Text>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={styles.item}>Error cargando sucursales</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Sucursales</Text>
      <FlatList
        data={sedes}
        keyExtractor={(it) => it._id || it.nombre}
        renderItem={renderItem}
        extraData={theme.dark}
      />
    </SafeAreaView>
  );
}
