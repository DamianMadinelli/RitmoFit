import api from "../../../shared/services/api";

const buildError = (error, fallback) => {
  const message =
    error?.response?.data?.error || error?.message || fallback || "Error";
  const wrapped = new Error(message);
  wrapped.originalError = error;
  return wrapped;
};

const authRequestConfig = (overrides = {}) => ({
  skipAuth: true,
  skipAuthRefresh: true,
  ...overrides,
});

export async function login(email, password) {
  try {
    const res = await api.post(
      "/api/auth/login",
      { email, password },
      authRequestConfig()
    );
    const payload = res.data;
    if (!payload || !payload.token)
      throw new Error("No se recibió ningún token");
    return payload;
  } catch (error) {
    throw buildError(error, "No se pudo iniciar sesión");
  }
}

export async function register(name, email, password) {
  try {
    const res = await api.post(
      "/api/auth/register",
      {
        name,
        email,
        password,
      },
      authRequestConfig()
    );
    return res.data;
  } catch (error) {
    throw buildError(error, "No se pudo registrar la cuenta");
  }
}

export async function verifyOtp(email, code) {
  try {
    const res = await api.post(
      "/api/auth/validate-otp",
      { email, code },
      authRequestConfig()
    );
    return res.data;
  } catch (error) {
    throw buildError(error, "Código inválido");
  }
}

export async function resendOtp(email) {
  try {
    const res = await api.post(
      "/api/auth/resend-otp",
      { email },
      authRequestConfig()
    );
    return res.data;
  } catch (error) {
    throw buildError(error, "No se pudo reenviar el código");
  }
}

export async function requestPasswordReset(email) {
  try {
    const res = await api.post(
      "/api/auth/forgot-password",
      { email },
      authRequestConfig()
    );
    return res.data;
  } catch (error) {
    throw buildError(error, "No se pudo enviar el código");
  }
}

export async function resetPassword(email, code, newPassword) {
  try {
    const res = await api.post(
      "/api/auth/reset-password",
      {
        email,
        code,
        newPassword,
      },
      authRequestConfig()
    );
    return res.data;
  } catch (error) {
    throw buildError(error, "No se pudo restablecer la contraseña");
  }
}

export async function refreshToken(email, refreshToken) {
  try {
    const res = await api.post(
      "/api/auth/refresh-token",
      { email, refreshToken },
      authRequestConfig()
    );
    return res.data;
  } catch (error) {
    throw buildError(error, "No se pudo renovar la sesión");
  }
}

export async function logout(email) {
  try {
    const res = await api.post(
      "/api/auth/logout",
      { email },
      authRequestConfig({ skipAuth: false })
    );
    return res.data;
  } catch (error) {
    throw buildError(error, "No se pudo cerrar la sesión");
  }
}

export default {
  login,
  register,
  verifyOtp,
  resendOtp,
  requestPasswordReset,
  resetPassword,
  refreshToken,
  logout,
};
