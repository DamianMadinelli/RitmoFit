import * as SecureStore from "expo-secure-store";

/**
 * Uso SecureStore de Expo para guardar datos de forma segura (token, usuario).
 * Si necesitan usar esos datos, usen los helpers que están acá.
 *
 * Ejemplo:
 * import secureStorage from 'src/shared/services/secureStorage';
 * await secureStorage.setToken(token);
 * const token = await secureStorage.getToken();
 * await secureStorage.clearAuth();
 */

const ACCESS_TOKEN_KEY = "app_token";
const REFRESH_TOKEN_KEY = "app_refresh_token";
const TOKEN_EXPIRES_AT_KEY = "app_token_expires_at";
const USER_KEY = "app_user";

export async function setItem(key, value) {
  return SecureStore.setItemAsync(key, value);
}

export async function getItem(key) {
  return SecureStore.getItemAsync(key);
}

export async function deleteItem(key) {
  return SecureStore.deleteItemAsync(key);
}

// Helpers de auth
export async function setToken(token) {
  if (token === null || token === undefined) {
    return deleteItem(ACCESS_TOKEN_KEY);
  }
  return setItem(ACCESS_TOKEN_KEY, token);
}

export async function getToken() {
  return getItem(ACCESS_TOKEN_KEY);
}

export async function setRefreshToken(refreshToken) {
  if (refreshToken === null || refreshToken === undefined) {
    return deleteItem(REFRESH_TOKEN_KEY);
  }
  return setItem(REFRESH_TOKEN_KEY, refreshToken);
}

export async function getRefreshToken() {
  return getItem(REFRESH_TOKEN_KEY);
}

export async function setTokenExpiresAt(expiresAt) {
  if (!expiresAt) {
    return deleteItem(TOKEN_EXPIRES_AT_KEY);
  }
  const isoValue = normalizeDateInput(expiresAt);
  if (!isoValue) {
    return deleteItem(TOKEN_EXPIRES_AT_KEY);
  }
  return setItem(TOKEN_EXPIRES_AT_KEY, isoValue);
}

export async function getTokenExpiresAt() {
  const raw = await getItem(TOKEN_EXPIRES_AT_KEY);
  if (!raw) {
    return null;
  }
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export async function saveSession({ token, refreshToken, expiresAt }) {
  const ops = [];

  if (token !== undefined) {
    ops.push(
      token === null
        ? deleteItem(ACCESS_TOKEN_KEY)
        : setItem(ACCESS_TOKEN_KEY, token)
    );
  }

  if (refreshToken !== undefined) {
    ops.push(
      refreshToken === null
        ? deleteItem(REFRESH_TOKEN_KEY)
        : setItem(REFRESH_TOKEN_KEY, refreshToken)
    );
  }

  if (expiresAt !== undefined) {
    if (!expiresAt) {
      ops.push(deleteItem(TOKEN_EXPIRES_AT_KEY));
    } else {
      const normalized = normalizeDateInput(expiresAt);
      ops.push(
        normalized
          ? setItem(TOKEN_EXPIRES_AT_KEY, normalized)
          : deleteItem(TOKEN_EXPIRES_AT_KEY)
      );
    }
  }

  await Promise.all(ops);
}

export async function getSession() {
  const [token, refreshToken, expiresRaw] = await Promise.all([
    getItem(ACCESS_TOKEN_KEY),
    getItem(REFRESH_TOKEN_KEY),
    getItem(TOKEN_EXPIRES_AT_KEY),
  ]);

  const expiresAt = expiresRaw ? new Date(expiresRaw) : null;

  return {
    token: token || null,
    refreshToken: refreshToken || null,
    expiresAt:
      expiresAt && !Number.isNaN(expiresAt.getTime()) ? expiresAt : null,
  };
}

export async function clearSession() {
  await Promise.all([
    deleteItem(ACCESS_TOKEN_KEY),
    deleteItem(REFRESH_TOKEN_KEY),
    deleteItem(TOKEN_EXPIRES_AT_KEY),
  ]);
}

function normalizeDateInput(value) {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }
  if (typeof value === "number") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }
  if (typeof value === "string") {
    const maybeDate = new Date(value);
    return Number.isNaN(maybeDate.getTime()) ? null : maybeDate.toISOString();
  }
  return null;
}

export async function setUser(user) {
  if (user === null || user === undefined) {
    return deleteItem(USER_KEY);
  }
  return setItem(USER_KEY, JSON.stringify(user));
}

export async function getUser() {
  const raw = await getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function clearUser() {
  return deleteItem(USER_KEY);
}

export async function clearAuth() {
  await Promise.all([
    deleteItem(ACCESS_TOKEN_KEY),
    deleteItem(REFRESH_TOKEN_KEY),
    deleteItem(TOKEN_EXPIRES_AT_KEY),
    deleteItem(USER_KEY),
  ]);
}

export default {
  setItem,
  getItem,
  deleteItem,
  setToken,
  getToken,
  setRefreshToken,
  getRefreshToken,
  setTokenExpiresAt,
  getTokenExpiresAt,
  saveSession,
  getSession,
  clearSession,
  setUser,
  getUser,
  clearUser,
  clearAuth,
};
