import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useTheme, Snackbar, Portal } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import api from "../../../shared/services/api";
import { useContext } from "react";
import { AuthContext } from "../../../shared/contexts/AuthProvider.jsx";

import { useQRStyles } from "../styles/qrStyles";

export default function QRScannerScreen() {
  const theme = useTheme();
  const navigation = useNavigation();
  const [facing, setFacing] = useState("back");
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [snackbar, setSnackbar] = useState({
    visible: false,
    message: "",
    type: "info",
  });
  const styles = useQRStyles(theme);
  const auth = useContext(AuthContext);

  // Animación para la línea de escaneo
  const scanLineAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(scanLineAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const showSnackbar = (message, type = "info") => {
    if (!message) {
      setSnackbar((prev) => ({ ...prev, visible: false, message: "" }));
      return;
    }
    setSnackbar({ visible: true, message, type });
  };

  const handleBarcodeScanned = useCallback(
    async ({ type, data }) => {
      setScanned(true);
      console.log("QR leído:", { type, data });

      // Lógica de check-in: espera formato "clase:<id>"
      let claseId = null;
      if (typeof data === "string" && data.startsWith("clase:")) {
        claseId = data.replace("clase:", "");
      }
      if (claseId) {
        try {
          const response = await api.post(`/api/clase/${claseId}/checkin`);
          console.log("Check-in OK:", response.data);
          // Si success true, mostrar mensaje de éxito
          if (response?.data?.success) {
            showSnackbar(
              response.data.message || "Check-in registrado",
              "success"
            );
          } else {
            // Si la API responde sin success true, mostrar error genérico
            showSnackbar(
              response?.data?.message || "Error en el check-in",
              "error"
            );
          }
        } catch (err) {
          console.log("Error en el check-in:", err);
          // Si la API responde con error
          const backendMsg =
            err?.response?.data?.error ||
            err?.response?.data?.message ||
            err.message ||
            "Error en el check-in";
          showSnackbar(backendMsg, "error");
        }
      } else {
        console.log("Formato de QR inválido");
        showSnackbar("Formato de QR inválido", "error");
      }

      // Timeout para evitar múltiples escaneos seguidos
      setTimeout(() => {
        setScanned(false);
        navigation.navigate("Home");
      }, 500);
    },
    [navigation]
  );

  function toggleCameraFacing() {
    setFacing((current) => (current === "back" ? "front" : "back"));
  }

  function handleClose() {
    navigation.goBack();
  }

  if (!permission) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background }} />
    );
  }

  if (!permission.granted) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: theme.colors.background,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <View style={styles.permissionBox}>
          <Text style={styles.message}>
            Necesitamos tu permiso para mostrar la cámara
          </Text>
          <TouchableOpacity
            style={styles.permissionButton}
            onPress={requestPermission}
          >
            <Text style={styles.text}>Permitir cámara</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const scanLineTranslateY = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 300], // Altura del cuadro
  });

  return (
    <View style={{ flex: 1 }}>
      <CameraView
        style={styles.camera}
        facing={facing}
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ["qr"],
        }}
      />

      {/* Overlay de escaneo */}
      {!scanned && (
        <View
          style={[styles.scannerOverlay, StyleSheet.absoluteFill]}
          pointerEvents="none"
        >
          {/* Bordes oscuros */}
          <View style={styles.overlayTop} />

          <View style={styles.overlayMiddle}>
            <View style={styles.overlaySide} />

            {/* Marco con esquinas verdes */}
            <View style={styles.scanFrame}>
              {/* Esquinas */}
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />

              {/* Línea animada */}
              <Animated.View
                style={[
                  styles.scanLine,
                  {
                    transform: [{ translateY: scanLineTranslateY }],
                  },
                ]}
              />
            </View>

            <View style={styles.overlaySide} />
          </View>

          <View style={styles.overlayBottom}>
            <Text style={styles.scannerText}>Escaneá el QR de tu clase</Text>
          </View>
        </View>
      )}

      {/* Mensaje de escaneado */}
      {scanned && (
        <View style={[styles.scannedOverlay, StyleSheet.absoluteFill]}>
          <View style={styles.scannedBox}>
            <Text style={styles.scannedText}>✓ QR Escaneado</Text>
          </View>
        </View>
      )}

      <View style={styles.buttonContainer} pointerEvents="box-none">
        <TouchableOpacity style={styles.button} onPress={handleClose}>
          <Text style={styles.text}>Cancelar</Text>
        </TouchableOpacity>
      </View>

      <Portal>
        <Snackbar
          visible={snackbar.visible}
          onDismiss={() => {
            showSnackbar(null);
          }}
          duration={3000}
          style={[
            styles.snackbar,
            snackbar.type === "error"
              ? styles.snackbarError
              : styles.snackbarSuccess,
          ]}
        >
          <Text style={styles.snackbarText}>{snackbar.message}</Text>
        </Snackbar>
      </Portal>
    </View>
  );
}
