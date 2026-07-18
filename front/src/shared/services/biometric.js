import * as LocalAuthentication from "expo-local-authentication";

const DEFAULT_PROMPT = {
  title: "Confirmá tu identidad",
  subtitle: "Usá tu biometría para continuar",
  cancelLabel: "Cancelar",
};

export async function isBiometryAvailable() {
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    if (!hasHardware) return false;
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    return isEnrolled;
  } catch (error) {
    if (__DEV__) {
      console.log("[biometric] availability check failed", error?.message);
    }
    return false;
  }
}

export async function promptBiometry(options = {}) {
  const available = await isBiometryAvailable();
  if (!available) {
    return { success: false, reason: "unavailable" };
  }

  const { title, subtitle, cancelLabel } = { ...DEFAULT_PROMPT, ...options };

  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: title,
      fallbackLabel: cancelLabel,
      cancelLabel,
      disableDeviceFallback: false,
      requireConfirmation: false,
    });
    if (__DEV__) {
      console.log("[biometric] prompt result", result);
    }
    return {
      success: !!result.success,
      error: result.error || null,
    };
  } catch (error) {
    if (__DEV__) {
      console.log("[biometric] prompt threw", error?.message);
    }
    return { success: false, reason: "error", error: error?.message || null };
  }
}

export async function ensureBiometricUnlock(options = {}) {
  const result = await promptBiometry(options);
  if (!result.success) {
    const message =
      result.error ||
      (result.reason === "unavailable"
        ? "Biometría no disponible"
        : "Autenticación biométrica cancelada");
    const err = new Error(message);
    err.code = result.reason || result.error || "biometry_failed";
    throw err;
  }
  return true;
}

export default {
  isBiometryAvailable,
  promptBiometry,
  ensureBiometricUnlock,
};
