import React, { useContext, useState, useEffect } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  Image,
} from "react-native";
import {
  Surface,
  Text,
  Button,
  Divider,
  useTheme,
  Snackbar,
  Portal,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../../../shared/contexts/AuthProvider";
import LoginForm from "../components/LoginForm";
import useLoginStyles from "../styles/loginStyles";
import RFLogo from "../../../shared/assets/RF_Logo.png";

export default function LoginScreen({ navigation }) {
  const auth = useContext(AuthContext);
  const theme = useTheme();
  const styles = useLoginStyles();
  const [snackbar, setSnackbar] = useState({
    visible: false,
    message: "",
    type: "info",
  });

  const showSnackbar = (message, type = "info") => {
    if (!message) {
      setSnackbar((prev) => ({ ...prev, visible: false, message: "" }));
      return;
    }
    setSnackbar({ visible: true, message, type });
  };

  useEffect(() => {
    if (auth.biometricError && !auth.isAuthenticated) {
      showSnackbar(auth.biometricError, "error");
    }
  }, [auth.biometricError, auth.isAuthenticated]);

  const onSubmit = async (email, password) => {
    await auth.login(email, password);
    // El navigator cambia el stack según el resultado de auth.isAuthenticated
    // No necesito navegar a mano
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Surface style={styles.card} elevation={4}>
            <View style={styles.iconWrapper}>
              <Image source={RFLogo} style={styles.logo} resizeMode="contain" />
            </View>
            <Text variant="headlineMedium" style={styles.title}>
              RITMOFIT
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Ingresá tus credenciales para continuar.
            </Text>

            <View style={styles.formWrapper}>
              <LoginForm
                onSubmit={onSubmit}
                loading={auth.loading}
                onError={(message) => showSnackbar(message, "error")}
                hideHelperText
              />
            </View>

            <Divider style={styles.divider} />

            <View style={styles.links}>
              <Button
                mode="text"
                onPress={() => navigation.navigate("ForgotPassword")}
                textColor={theme.colors.primary}
                labelStyle={styles.linkLabel}
              >
                ¿Olvidaste tu contraseña?
              </Button>
              <Button
                mode="text"
                onPress={() => navigation.navigate("Register")}
                textColor={theme.colors.primary}
                labelStyle={styles.linkLabel}
              >
                Crear una cuenta
              </Button>
            </View>
          </Surface>
        </ScrollView>
      </KeyboardAvoidingView>
      <Portal>
        <Snackbar
          visible={snackbar.visible}
          onDismiss={() => showSnackbar(null)}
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
    </SafeAreaView>
  );
}
