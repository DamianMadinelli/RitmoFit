import React, { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  TextInput as RNTextInput,
} from "react-native";
import {
  Surface,
  Text,
  Button,
  Divider,
  useTheme,
  Snackbar,
  Portal,
  TextInput as PaperTextInput,
} from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import authService from "../services/auth";
import AuthForm from "../components/AuthForm";
import useLoginStyles from "../styles/loginStyles";

export default function ForgotPasswordScreen({ navigation }) {
  const theme = useTheme();
  const styles = useLoginStyles();
  const [step, setStep] = useState(1); // 1: solicitar código, 2: ingresar código + nueva contraseña
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    visible: false,
    message: "",
    type: "info",
  });
  const timeoutRef = useRef(null);
  const otpRefs = useRef(Array.from({ length: 6 }, () => React.createRef()));
  const [otpValues, setOtpValues] = useState(Array(6).fill(""));
  const [otpError, setOtpError] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState(false);

  const showSnackbar = (message, type = "info") => {
    if (!message) {
      setSnackbar((prev) => ({ ...prev, visible: false, message: "" }));
      return;
    }
    setSnackbar({ visible: true, message, type });
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (step === 2) {
      requestAnimationFrame(() => {
        otpRefs.current[0]?.current?.focus();
      });
    }
  }, [step]);

  const handleOtpChange = (index, value) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    setOtpValues((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    if (otpError) {
      setOtpError(false);
    }
    if (digit) {
      if (index < otpRefs.current.length - 1) {
        otpRefs.current[index + 1]?.current?.focus();
      }
    }
  };

  const handleOtpKeyPress = (index, event) => {
    if (
      event.nativeEvent.key === "Backspace" &&
      !otpValues[index] &&
      index > 0
    ) {
      otpRefs.current[index - 1]?.current?.focus();
    }
  };

  const handleRequestReset = async (values) => {
    const emailValue = values.email?.trim();
    setLoading(true);
    try {
      await authService.requestPasswordReset(emailValue);
      setEmail(emailValue);
      setOtpValues(Array(6).fill(""));
      setOtpError(false);
      setNewPassword("");
      setPasswordError(false);
      setStep(2);
      showSnackbar("Te enviamos un código a tu correo", "success");
    } catch (e) {
      const message = e?.message || "No se pudo enviar el código";
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setOtpError(false);
    setPasswordError(false);
    const code = otpValues.join("");
    let firstError = null;

    if (code.length < 6) {
      setOtpError(true);
      firstError = firstError || "Completá los 6 dígitos del código";
    }

    if (!newPassword || newPassword.length < 6) {
      setPasswordError(true);
      firstError =
        firstError || "La nueva contraseña debe tener al menos 6 caracteres";
    }

    if (firstError) {
      showSnackbar(firstError, "error");
      return;
    }

    setLoading(true);
    try {
      await authService.resetPassword(email, code, newPassword);
      showSnackbar("Contraseña restablecida. Redirigiendo al login", "success");
      timeoutRef.current = setTimeout(() => {
        timeoutRef.current = null;
        navigation.replace("Login");
      }, 1800);
    } catch (e) {
      const message = e?.message || "No se pudo restablecer la contraseña";
      showSnackbar(message, "error");
      if (message.toLowerCase().includes("código")) {
        setOtpError(true);
      } else if (message.toLowerCase().includes("contraseña")) {
        setPasswordError(true);
      }
    } finally {
      setLoading(false);
    }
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
              <MaterialCommunityIcons
                name={step === 1 ? "lock-question" : "lock-reset"}
                size={56}
                color={theme.colors.primary}
              />
            </View>

            <Text variant="headlineMedium" style={styles.title}>
              Recuperar contraseña
            </Text>

            <Text variant="bodyMedium" style={styles.subtitle}>
              {step === 1
                ? "Ingresá tu correo y te enviaremos un código de verificación."
                : "Ingresá el código recibido y elegí una nueva contraseña."}
            </Text>

            <View style={styles.formWrapper}>
              {step === 1 ? (
                <AuthForm
                  fields={[
                    {
                      name: "email",
                      placeholder: "Correo electrónico",
                      label: "Correo electrónico",
                      keyboardType: "email-address",
                      autoCapitalize: "none",
                      autoComplete: "email",
                      textContentType: "emailAddress",
                    },
                  ]}
                  validate={(values) =>
                    !values.email ||
                    !values.email.match(/^[^@\s]+@[^@\s]+\.[^@\s]+$/)
                      ? { email: "Email inválido" }
                      : null
                  }
                  onSubmit={handleRequestReset}
                  submitTitle="Enviar código"
                  loading={loading}
                  onError={(message) => showSnackbar(message, "error")}
                  hideHelperText
                />
              ) : (
                <View style={styles.stepTwoWrapper}>
                  <Text style={styles.instructions}>
                    Usá el código de verificación que acabamos de enviarte al
                    correo {email}.
                  </Text>
                  <View style={styles.otpWrapper}>
                    <Text style={styles.otpLabel}>Código de verificación</Text>
                    <View style={styles.otpRow}>
                      {otpValues.map((value, index) => (
                        <PaperTextInput
                          key={`otp-${index}`}
                          ref={otpRefs.current[index]}
                          mode="outlined"
                          value={value}
                          onChangeText={(text) => handleOtpChange(index, text)}
                          onKeyPress={(event) =>
                            handleOtpKeyPress(index, event)
                          }
                          keyboardType="number-pad"
                          returnKeyType="next"
                          maxLength={1}
                          style={styles.otpInput}
                          contentStyle={styles.otpContent}
                          dense
                          autoComplete="one-time-code"
                          textContentType="oneTimeCode"
                          inputMode="numeric"
                          disabled={loading}
                          selectionColor={theme.colors.primary}
                          outlineStyle={[
                            styles.otpOutline,
                            otpError && { borderColor: theme.colors.error },
                          ]}
                          error={!!otpError}
                          render={(inputProps) => (
                            <RNTextInput
                              {...inputProps}
                              style={[inputProps.style, styles.nativeOtpInput]}
                            />
                          )}
                        />
                      ))}
                    </View>
                  </View>
                  <View style={styles.passwordSection}>
                    <PaperTextInput
                      mode="outlined"
                      label="Nueva contraseña"
                      placeholder="Nueva contraseña"
                      secureTextEntry
                      value={newPassword}
                      onChangeText={(text) => {
                        setNewPassword(text);
                        if (passwordError) {
                          setPasswordError(false);
                        }
                      }}
                      textContentType="newPassword"
                      autoComplete="password"
                      returnKeyType="done"
                      disabled={loading}
                      right={<PaperTextInput.Icon icon="lock" />}
                      style={styles.passwordInput}
                      outlineStyle={[
                        styles.passwordOutline,
                        passwordError && { borderColor: theme.colors.error },
                      ]}
                      error={!!passwordError}
                    />
                  </View>
                </View>
              )}
            </View>

            {step === 2 && (
              <Button
                mode="contained"
                onPress={handleResetPassword}
                loading={loading}
                disabled={loading}
                style={styles.primaryButton}
                contentStyle={styles.primaryButtonContent}
                labelStyle={styles.primaryButtonLabel}
              >
                Restablecer contraseña
              </Button>
            )}

            <Divider style={styles.divider} />

            <Button
              mode="text"
              onPress={() => navigation.replace("Login")}
              textColor={theme.colors.primary}
              labelStyle={styles.linkLabel}
            >
              Volver al inicio de sesión
            </Button>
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
