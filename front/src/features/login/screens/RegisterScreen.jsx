import React, { useState, useEffect, useRef } from "react";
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
  TextInput as PaperTextInput,
  Snackbar,
  Portal,
} from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import authService from "../services/auth";
import RegisterForm from "../components/RegisterForm";
import useLoginStyles from "../styles/loginStyles";

export default function RegisterScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState(1); // 1 = enter creds, 2 = enter otp
  const [loading, setLoading] = useState(false);
  const [otpError, setOtpError] = useState(false);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const timerRef = useRef(null);
  const otpRefs = useRef(Array.from({ length: 6 }, () => React.createRef()));
  const [otpValues, setOtpValues] = useState(Array(6).fill(""));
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

  const submit = async (formName, formEmail, formPassword) => {
    setLoading(true);
    try {
      await authService.register(formName, formEmail, formPassword);
      setName(formName);
      setEmail(formEmail);
      setPassword(formPassword);
      setOtpValues(Array(6).fill(""));
      setOtpError(false);
      setStep(2);
      showSnackbar("Te enviamos un código al correo ingresado", "success");
    } catch (e) {
      const message = e?.message || "Error al registrar";
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const verify = async () => {
    setOtpError(false);
    const joined = otpValues.join("");
    if (joined.length < 6) {
      setOtpError(true);
      showSnackbar("Completá los 6 dígitos del código", "error");
      return;
    }
    setLoading(true);
    try {
      await authService.verifyOtp(email, joined);
      showSnackbar("Cuenta verificada. Redirigiendo al login", "success");
      setTimeout(() => {
        navigation.replace("Login");
      }, 1800);
    } catch (e) {
      const msg = e?.message || "Código inválido";
      setOtpError(true);
      showSnackbar(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    if (resendDisabled) return;
    setLoading(true);
    try {
      await authService.resendOtp(email);
      showSnackbar("Código reenviado. Revisá tu correo", "success");
      setResendDisabled(true);
      setResendTimer(30);
      setOtpValues(Array(6).fill(""));
      setOtpError(false);
      otpRefs.current[0]?.current?.focus();
      timerRef.current = setInterval(() => {
        setResendTimer((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            timerRef.current = null;
            setResendDisabled(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (e) {
      const message = e?.message || "No se pudo reenviar el código";
      showSnackbar(message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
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
    if (digit && index < otpRefs.current.length - 1) {
      otpRefs.current[index + 1]?.current?.focus();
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
                name={step === 1 ? "account-plus" : "email-check"}
                size={56}
                color={theme.colors.primary}
              />
            </View>

            <Text variant="headlineMedium" style={styles.title}>
              {step === 1 ? "Crear cuenta" : "Verifica tu email"}
            </Text>

            <Text variant="bodyMedium" style={styles.subtitle}>
              {step === 1
                ? "Completá tus datos para crear tu cuenta."
                : "Te enviamos un código a tu correo. Ingresalo para activar tu cuenta."}
            </Text>

            {step === 1 ? (
              <View style={styles.formWrapper}>
                <RegisterForm
                  onSubmit={submit}
                  loading={loading}
                  onError={(message) => showSnackbar(message, "error")}
                  hideHelperText
                />
              </View>
            ) : (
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
                      onKeyPress={(event) => handleOtpKeyPress(index, event)}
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
            )}

            {step === 2 && (
              <Button
                mode="contained"
                onPress={verify}
                loading={loading}
                disabled={loading}
                style={styles.primaryButton}
                contentStyle={styles.primaryButtonContent}
                labelStyle={styles.primaryButtonLabel}
              >
                Validar código
              </Button>
            )}

            <Divider style={styles.divider} />

            {step === 1 ? (
              <Button
                mode="text"
                onPress={() => navigation.replace("Login")}
                textColor={theme.colors.primary}
                labelStyle={styles.linkLabel}
              >
                ¿Ya tenés cuenta? Iniciá sesión
              </Button>
            ) : (
              <>
                <Button
                  mode="text"
                  onPress={resendOtp}
                  disabled={loading || resendDisabled}
                  textColor={
                    resendDisabled ? theme.colors.outline : theme.colors.primary
                  }
                  labelStyle={styles.linkLabel}
                >
                  {resendDisabled
                    ? `Reenviar código (${resendTimer}s)`
                    : "Reenviar código"}
                </Button>
                <Button
                  mode="text"
                  onPress={() => navigation.replace("Login")}
                  textColor={theme.colors.primary}
                  labelStyle={styles.linkLabel}
                >
                  Volver a iniciar sesión
                </Button>
              </>
            )}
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
