import React, { useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useTheme } from "react-native-paper";
import { AuthContext } from "../../../shared/contexts/AuthProvider";
import { usePerfil } from "../hooks/usePerfil";
import { usePerfilStyles } from "../styles/screens";

export default function PerfilScreen() {
  const theme = useTheme();
  const styles = usePerfilStyles(theme);
  const navigation = useNavigation();
  const { logout } = useContext(AuthContext) || {};

  const { profile: u, loading, reload } = usePerfil();

  useFocusEffect(
    React.useCallback(() => {
      reload();
    }, [reload])
  );

  const handleEdit = () => {
    navigation.navigate("PerfilEdit", { user: u });
  };

  // Normalize height/weight keys because backend may return alturaCm/pesoKg or legacy altura/peso
  const alturaVal = u ? u.alturaCm ?? u.altura ?? 0 : 0;
  const pesoVal = u ? u.pesoKg ?? u.peso ?? 0 : 0;

  const handleLogout = () => {
    Alert.alert(
      "Cerrar Sesión",
      "¿Estás seguro de que quieres cerrar sesión?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sí, cerrar sesión",
          onPress: () => logout(),
          style: "destructive",
        },
      ]
    );
  };

  if (loading && !u) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Mi Perfil</Text>

        <View style={styles.avatarWrap}>
          <TouchableOpacity style={styles.avatarOuter} onPress={handleEdit}>
            {u?.photo ? (
              <Image source={{ uri: u.photo }} style={styles.avatarImg} />
            ) : (
              <View style={styles.avatarInner}>
                <Text style={styles.avatarPlaceholder}>
                  {u?.name ? u.name[0].toUpperCase() : "?"}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.label}>Nombre:</Text>
            <Text style={styles.value}>{u?.name || "No especificado"}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Email:</Text>
            <Text style={styles.value}>{u?.email || "No especificado"}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Edad:</Text>
            <Text style={styles.value}>
              {u?.edad > 0 ? `${u.edad} años` : "No especificado"}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Altura:</Text>
            <Text style={styles.value}>
              {alturaVal > 0 ? `${alturaVal} cm` : "No especificado"}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Peso:</Text>
            <Text style={styles.value}>
              {pesoVal > 0 ? `${pesoVal} kg` : "No especificado"}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.editBtn}
          activeOpacity={0.8}
          onPress={handleEdit}
        >
          <Text style={styles.editText}>Editar perfil</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.logoutBtn}
          activeOpacity={0.8}
          onPress={handleLogout}
        >
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
