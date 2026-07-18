import axios from "axios";
import { BASE_URL } from "../../config";

/**
 * Instancia de Axios para hacer requests a la API.
 *
 * - Centraliza baseURL y headers comunes para todas las peticiones HTTP.
 * - Exporta `setAuthToken(token)` para establecer/borrar el header de Authorization
 *   en la instancia después de iniciar/cerrar sesión.
 *
 * Ejemplo:
 * desde cualquier feature:
 * import api, { setAuthToken } from 'src/shared/services/api';
 * GET:
 * const { data } = await api.get('/api/lo/que/sea');
 * POST:
 * const variable = { foo: 'bar' };
 * const { data: result } = await api.post('/api/lo/que/sea', variable);
 */

const instance = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

let currentToken = null;
let handlers = {
  getAccessToken: null,
  refreshAuth: null,
  onAuthFailure: null,
};

export function setAuthToken(token) {
  currentToken = token || null;
  if (token) {
    instance.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete instance.defaults.headers.common.Authorization;
  }
}

export function registerAuthHandlers({
  getAccessToken,
  refreshAuth,
  onAuthFailure,
}) {
  handlers = {
    getAccessToken: getAccessToken || handlers.getAccessToken,
    refreshAuth: refreshAuth || handlers.refreshAuth,
    onAuthFailure: onAuthFailure || handlers.onAuthFailure,
  };

  return () => {
    handlers = { getAccessToken: null, refreshAuth: null, onAuthFailure: null };
  };
}

instance.interceptors.request.use((config) => {
  if (config?.skipAuth) {
    if (config?.headers?.Authorization) {
      delete config.headers.Authorization;
    }
    return config;
  }

  const token = currentToken || handlers.getAccessToken?.();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
    if (__DEV__) {
      console.log(
        "[api] attach Authorization",
        config.method?.toUpperCase(),
        config.url
      );
    }
  }
  return config;
});

instance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config;
    const status = error?.response?.status;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    if (originalRequest.skipAuthRefresh || originalRequest._retry) {
      return Promise.reject(error);
    }

    if (status !== 401 || !handlers.refreshAuth || originalRequest.skipAuth) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    if (__DEV__) {
      console.log(
        "[api] 401 detected. Attempting refresh for",
        originalRequest.url
      );
    }

    try {
      await handlers.refreshAuth();
      const token = currentToken || handlers.getAccessToken?.();
      if (token) {
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${token}`;
        if (__DEV__) {
          console.log(
            "[api] retrying request with new token",
            originalRequest.url
          );
        }
      }
      return instance(originalRequest);
    } catch (refreshError) {
      if (__DEV__) {
        console.log("[api] refresh failed", refreshError?.message);
      }
      if (handlers.onAuthFailure) {
        await handlers.onAuthFailure(refreshError);
      }
      return Promise.reject(refreshError);
    }
  }
);

export default instance;
