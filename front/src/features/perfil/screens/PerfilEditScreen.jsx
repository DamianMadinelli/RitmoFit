import React, { useState, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "react-native-paper";
import * as ImagePicker from "expo-image-picker";
import { usePerfil } from "../hooks/usePerfil";
import { AuthContext } from "../../../shared/contexts/AuthProvider";
import { usePerfilStyles } from "../styles/screens";

export default function PerfilEditScreen({ route }) {
  const theme = useTheme();
  const navigation = useNavigation();
  const { user } = route.params || {};
  const { update, loading } = usePerfil();
  const auth = useContext(AuthContext);
  const styles = usePerfilStyles(theme);
  const placeholderColor =
    theme.colors.onSurfaceVariant || theme.colors.outline;

  const normalizeNumericField = (rawValue) => {
    const value = rawValue ?? null;
    const numeric = Number(value);
    if (
      value === undefined ||
      value === null ||
      Number.isNaN(numeric) ||
      numeric <= 0
    ) {
      return "";
    }
    return String(value);
  };

  const [nombre, setNombre] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [edad, setEdad] = useState(() => normalizeNumericField(user?.edad));
  const [altura, setAltura] = useState(() =>
    normalizeNumericField(user?.alturaCm ?? user?.altura)
  );
  const [peso, setPeso] = useState(() =>
    normalizeNumericField(user?.pesoKg ?? user?.peso)
  );

  const [newImage, setNewImage] = useState(null);

  const handlePickImage = async () => {
    // Offer choice: Camera or Gallery
    const showImageOptions = () => {
      Alert.alert("Seleccionar imagen", "Elige una opción", [
        { text: "Tomar foto", onPress: () => handleTakePhoto() },
        {
          text: "Elegir de la galería",
          onPress: () => handlePickFromGallery(),
        },
        { text: "Cancelar", style: "cancel" },
      ]);
    };

    const handlePickFromGallery = async () => {
      try {
        const { status } =
          await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
          Alert.alert(
            "Permiso necesario",
            "Necesitamos acceso a tu galería para seleccionar una foto. Abre la configuración para habilitarlo.",
            [
              { text: "Cancelar", style: "cancel" },
              {
                text: "Abrir configuración",
                onPress: () => Linking.openSettings(),
              },
            ]
          );
          return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions
            ? ImagePicker.MediaTypeOptions.Images
            : ImagePicker.MediaType?.Images,
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        });

        const didCancel = result.canceled === true || result.cancelled === true;
        if (didCancel) return;

        let asset = null;
        if (
          result.assets &&
          Array.isArray(result.assets) &&
          result.assets.length > 0
        )
          asset = result.assets[0];
        else if (result.uri)
          asset = {
            uri: result.uri,
            type: result.type || null,
            fileName: result.fileName || null,
          };

        if (!asset || !asset.uri) {
          Alert.alert(
            "Error",
            "No se obtuvo la imagen seleccionada. Intenta nuevamente."
          );
          return;
        }

        const filename =
          asset.fileName ||
          (asset.uri && asset.uri.split("/").pop()) ||
          "photo.jpg";
        const ext = filename.includes(".")
          ? filename.split(".").pop().toLowerCase()
          : "";
        let mime = asset.mimeType || asset.type || null;
        if (!mime) {
          if (ext === "png") mime = "image/png";
          else if (ext === "jpg" || ext === "jpeg") mime = "image/jpeg";
          else mime = "image/jpeg";
        }

        setNewImage({ uri: asset.uri, mimeType: mime });
      } catch (e) {
        console.warn("Gallery error:", e);
        Alert.alert("Error", "No se pudo abrir la galería.");
      }
    };

    const handleTakePhoto = async () => {
      try {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== "granted") {
          Alert.alert(
            "Permiso necesario",
            "Necesitamos acceso a la cámara para tomar una foto. Abre la configuración para habilitarlo.",
            [
              { text: "Cancelar", style: "cancel" },
              {
                text: "Abrir configuración",
                onPress: () => Linking.openSettings(),
              },
            ]
          );
          return;
        }

        const result = await ImagePicker.launchCameraAsync({
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        });

        const didCancel = result.canceled === true || result.cancelled === true;
        if (didCancel) return;

        let asset = null;
        if (
          result.assets &&
          Array.isArray(result.assets) &&
          result.assets.length > 0
        )
          asset = result.assets[0];
        else if (result.uri)
          asset = {
            uri: result.uri,
            type: result.type || null,
            fileName: result.fileName || null,
          };

        if (!asset || !asset.uri) {
          Alert.alert(
            "Error",
            "No se obtuvo la imagen tomada. Intenta nuevamente."
          );
          return;
        }

        const filename =
          asset.fileName ||
          (asset.uri && asset.uri.split("/").pop()) ||
          "photo.jpg";
        const ext = filename.includes(".")
          ? filename.split(".").pop().toLowerCase()
          : "";
        let mime = asset.mimeType || asset.type || null;
        if (!mime) {
          if (ext === "png") mime = "image/png";
          else if (ext === "jpg" || ext === "jpeg") mime = "image/jpeg";
          else mime = "image/jpeg";
        }

        setNewImage({ uri: asset.uri, mimeType: mime });
      } catch (e) {
        console.warn("Camera error:", e);
        Alert.alert("Error", "No se pudo abrir la cámara.");
      }
    };

    // Show options to the user
    showImageOptions();
  };

  const handleSave = async () => {
    let photoUpdated = false;
    let dataUpdated = false;

    // Build payload; always include name/email because backend expects them present
    const trimmedNombre = nombre.trim();
    const trimmedEmail = email.trim();
    const payload = {
      name: trimmedNombre,
      email: trimmedEmail,
    };

    const originalNombre = user?.name || "";
    const originalEmail = user?.email || "";
    let hasChanges = false;

    if (trimmedNombre !== originalNombre) {
      hasChanges = true;
    }

    if (trimmedEmail !== originalEmail) {
      hasChanges = true;
    }

    const appendNumericValue = (rawInput, currentValueRaw, key, label) => {
      // Normaliza el valor para manejar separadores decimales y descartar ruido
      const trimmed = rawInput.trim();
      const currentHasValue =
        currentValueRaw !== undefined && currentValueRaw !== null;

      if (trimmed === "") {
        if (currentHasValue) {
          payload[key] = null;
          hasChanges = true;
        }
        return false;
      }

      const normalized = trimmed.replace(",", ".");
      const parsed = Number(normalized);
      if (Number.isNaN(parsed)) {
        Alert.alert(
          "Dato inválido",
          `Ingresa un valor numérico válido para ${label}.`
        );
        return true;
      }

      const currentNumeric = Number(currentValueRaw);
      if (
        !currentHasValue ||
        Number.isNaN(currentNumeric) ||
        parsed !== currentNumeric
      ) {
        payload[key] = parsed;
        hasChanges = true;
      }
      return false;
    };

    const edadError = appendNumericValue(edad, user?.edad, "edad", "edad");
    if (edadError) {
      return;
    }

    const currentAltura = user?.alturaCm ?? user?.altura;
    const alturaError = appendNumericValue(
      altura,
      currentAltura,
      "alturaCm",
      "altura (en cm)"
    );
    if (alturaError) {
      return;
    }

    const currentPeso = user?.pesoKg ?? user?.peso;
    const pesoError = appendNumericValue(
      peso,
      currentPeso,
      "pesoKg",
      "peso (en kg)"
    );
    if (pesoError) {
      return;
    }

    // Si no hay cambios y no hay imagen nueva, evitamos la llamada innecesaria
    if (!hasChanges && !newImage) {
      navigation.goBack();
      return;
    }

    try {
      if (newImage) {
        // Send photo and any changed fields in a single request
        await update(payload, newImage.uri, newImage.mimeType || newImage.type);
        photoUpdated = true;
        dataUpdated = Object.keys(payload).length > 0;
      } else if (Object.keys(payload).length > 0) {
        await update(payload);
        dataUpdated = true;
      }
    } catch (e) {
      Alert.alert("Error al actualizar datos", e.message);
      return;
    }

    if (photoUpdated || dataUpdated) {
      Alert.alert("Éxito", "Perfil actualizado correctamente.");
      try {
        // Refrescar el usuario en el contexto para que el Header se actualice
        if (auth?.refreshUser) {
          await auth.refreshUser();
        }
      } catch (e) {
        console.warn("No se pudo refrescar el usuario en contexto", e);
      }
      navigation.goBack();
    } else {
      navigation.goBack();
    }
  };

  const currentPhoto = newImage?.uri || user?.photo;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Editar Perfil</Text>

        <TouchableOpacity
          style={styles.editAvatarWrap}
          onPress={handlePickImage}
        >
          {currentPhoto ? (
            <Image
              source={{ uri: currentPhoto }}
              style={styles.editAvatarImg}
            />
          ) : (
            <View style={styles.editAvatarPlaceholder}>
              <Text style={styles.editAvatarPlaceholderText}>?</Text>
            </View>
          )}
          <View style={styles.editIcon}>
            <Text style={styles.editIconText}>✏️</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.form}>
          <Text style={styles.labelInput}>Nombre</Text>
          <TextInput
            style={styles.input}
            value={nombre}
            onChangeText={setNombre}
            placeholder="Tu nombre"
            placeholderTextColor={placeholderColor}
          />

          <Text style={styles.labelInput}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="tu.email@ejemplo.com"
            placeholderTextColor={placeholderColor}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.labelInput}>Edad</Text>
          <TextInput
            style={styles.input}
            value={edad}
            onChangeText={setEdad}
            placeholder=""
            placeholderTextColor={placeholderColor}
            keyboardType="numeric"
          />

          <Text style={styles.labelInput}>Altura (en cm)</Text>
          <TextInput
            style={styles.input}
            value={altura}
            onChangeText={setAltura}
            placeholder=""
            placeholderTextColor={placeholderColor}
            keyboardType="numeric"
          />

          <Text style={styles.labelInput}>Peso (en kg)</Text>
          <TextInput
            style={styles.input}
            value={peso}
            onChangeText={setPeso}
            placeholder=""
            placeholderTextColor={placeholderColor}
            keyboardType="numeric"
          />
        </View>

        <TouchableOpacity
          style={styles.saveBtn}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color={theme.colors.onPrimary} />
          ) : (
            <Text style={styles.saveBtnText}>Guardar Cambios</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={() => navigation.goBack()}
          disabled={loading}
        >
          <Text style={styles.cancelBtnText}>Cancelar</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
