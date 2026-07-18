import { useCallback, useEffect, useRef, useState } from "react";
import * as authService from "../services/auth";
import * as storage from "../services/storage";
import * as biometricService from "../../../shared/services/biometric";
import api, {
  setAuthToken,
  registerAuthHandlers,
} from "../../../shared/services/api";

export function useAuth() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);
  const [tokenExpiresAt, setTokenExpiresAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hydrating, setHydrating] = useState(true);
  const [biometricError, setBiometricError] = useState(null);
  const refreshPromiseRef = useRef(null);

  const login = useCallback(async (email, password) => {
    const payload = await authService.login(email, password);
    const { token: t, refreshToken: rt, user: u } = payload;
    if (!t) {
      throw new Error("No se recibió ningún token");
    }
    const expiresAt = deriveTokenExpiration(payload, t);
    await Promise.all([
      storage.saveSession({ token: t, refreshToken: rt || null, expiresAt }),
      storage.saveUser(u || null),
    ]);
    setAuthToken(t);
    setToken(t);
    setRefreshToken(rt || null);
    setTokenExpiresAt(expiresAt);
    setUser(u || null);
    return payload;
  }, []);

  const logout = useCallback(async () => {
    const email = user?.email;
    if (email) {
      try {
        await authService.logout(email);
      } catch (error) {
        console.log("[auth] Logout fallido", error?.message || error);
      }
    }

    await storage.clearAuth();
    setAuthToken(null);
    setToken(null);
    setRefreshToken(null);
    setTokenExpiresAt(null);
    setUser(null);
    setBiometricError(null);
  }, [user]);

  const refreshSession = useCallback(async () => {
    if (refreshPromiseRef.current) {
      return refreshPromiseRef.current;
    }

    const execute = async () => {
      console.log("[auth] refreshSession iniciada");

      let activeRefreshToken = refreshToken || null;
      let resolvedUser = user || null;

      if (!activeRefreshToken || !resolvedUser?.email) {
        const biometricAvailable = await biometricService.isBiometryAvailable();
        if (biometricAvailable) {
          try {
            await biometricService.ensureBiometricUnlock({
              title: "Confirmá tu identidad",
              subtitle: "Usá tu biometría para renovar la sesión",
              cancelLabel: "Cancelar",
            });
            setBiometricError(null);
          } catch (biometricError) {
            console.log("[auth] Falló la biometría", biometricError?.message);
            setBiometricError(
              biometricError?.code === "user_cancel" ||
                biometricError?.message === "user_cancel"
                ? "Biometría cancelada"
                : biometricError?.message ||
                    "Autenticación biométrica cancelada"
            );
            throw biometricError;
          }
        }

        const [latestSession, latestStoredUser] = await Promise.all([
          storage.getSession(),
          storage.getUser(),
        ]);

        activeRefreshToken =
          activeRefreshToken || latestSession?.refreshToken || null;
        resolvedUser = resolvedUser || latestStoredUser || null;
      }

      if (!activeRefreshToken) {
        throw new Error("No hay refresh token disponible");
      }

      if (!resolvedUser || !resolvedUser.email) {
        throw new Error("No hay email disponible para renovar la sesión");
      }

      const response = await authService.refreshToken(
        resolvedUser.email,
        activeRefreshToken
      );
      const {
        token: newToken,
        refreshToken: newRefreshToken,
        user: refreshedUser,
      } = response || {};

      if (!newToken) {
        throw new Error("No se recibió ningún token");
      }

      const effectiveRefreshToken = newRefreshToken || activeRefreshToken;
      const expiresAt = deriveTokenExpiration(response, newToken);

      const persisters = [
        storage.saveSession({
          token: newToken,
          refreshToken: effectiveRefreshToken,
          expiresAt,
        }),
      ];

      if (refreshedUser) {
        persisters.push(storage.saveUser(refreshedUser));
      }

      await Promise.all(persisters);

      setAuthToken(newToken);
      setToken(newToken);
      setRefreshToken(effectiveRefreshToken);
      setTokenExpiresAt(expiresAt);

      if (refreshedUser) {
        setUser(refreshedUser);
      } else if (!user && resolvedUser) {
        setUser(resolvedUser);
      }

      setBiometricError(null);

      console.log("[auth] refreshSession exitosa", {
        expiresAt: expiresAt?.toISOString?.() || null,
      });

      return newToken;
    };

    const promise = execute();
    refreshPromiseRef.current = promise;
    try {
      const result = await promise;
      return result;
    } finally {
      refreshPromiseRef.current = null;
      console.log("[auth] refreshSession finalizada");
    }
  }, [refreshToken, user]);

  const refreshSessionRefFn = useRef(refreshSession);
  useEffect(() => {
    refreshSessionRefFn.current = refreshSession;
  }, [refreshSession]);

  const logoutRefFn = useRef(logout);
  useEffect(() => {
    logoutRefFn.current = logout;
  }, [logout]);

  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        const session = await storage.getSession();
        const storedUser = await storage.getUser();

        const initialToken = session?.token || null;
        const initialRefreshToken = session?.refreshToken || null;
        const initialExpiresAt = session?.expiresAt || null;

        if (initialToken) {
          setAuthToken(initialToken);
        } else {
          setAuthToken(null);
        }

        if (mounted) {
          setToken(initialToken);
          setRefreshToken(initialRefreshToken);
          setTokenExpiresAt(initialExpiresAt);
          setUser(storedUser);
        }

        const tokenExpired =
          initialToken && !isTokenValid(initialToken, initialExpiresAt);

        if (tokenExpired && initialRefreshToken) {
          try {
            await refreshSessionRefFn.current();
          } catch (error) {
            const message =
              error?.code === "user_cancel" ||
              error?.message === "user_cancel"
                ? "Biometría cancelada"
                : error?.message || "No se pudo renovar la sesión";
            await logoutRefFn.current();
            setBiometricError(message);
          }
        }
      } finally {
        if (mounted) {
          setLoading(false);
          setHydrating(false);
        }
      }
    }

    init();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const detach = registerAuthHandlers({
      getAccessToken: () => token,
      refreshAuth: refreshSession,
      onAuthFailure: logout,
    });
    return detach;
  }, [token, refreshSession, logout]);

  // Refresca la información del usuario logueado
  const refreshUser = useCallback(async () => {
    if (!token) return;
    try {
      const { data } = await api.get("/api/profile/profile");
      setUser(data);
      await storage.saveUser(data); // actualiza storage también
      return data;
    } catch (e) {
      // Si hay error no hace nada
      return null;
    }
  }, [token]);

  return {
    user,
    token,
    refreshToken,
    tokenExpiresAt,
    loading,
    hydrating,
    biometricError,
    isAuthenticated: isTokenValid(token, tokenExpiresAt),
    login,
    logout,
    refreshSession,
    refreshUser,
  };
}

export default useAuth;

function isTokenValid(token, expiresAt) {
  if (!token) return false;
  if (!expiresAt) return true;
  return expiresAt instanceof Date
    ? expiresAt.getTime() > Date.now()
    : new Date(expiresAt).getTime() > Date.now();
}

function deriveTokenExpiration(payload, jwt) {
  if (payload?.expiresAt) {
    const direct = new Date(payload.expiresAt);
    if (!Number.isNaN(direct.getTime())) {
      return direct;
    }
  }

  if (payload?.expiresIn) {
    const millis = Number(payload.expiresIn) * 1000;
    if (!Number.isNaN(millis)) {
      return new Date(Date.now() + millis);
    }
  }

  const expFromToken = extractExpFromJwt(jwt);
  if (expFromToken) {
    return new Date(expFromToken * 1000);
  }

  return null;
}

function extractExpFromJwt(token) {
  if (typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length < 2) return null;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const decoded = decodeBase64(padded);
    if (!decoded) return null;
    const payload = JSON.parse(decoded);
    return typeof payload.exp === "number" ? payload.exp : null;
  } catch (e) {
    return null;
  }
}

function decodeBase64(value) {
  if (typeof globalThis?.atob === "function") {
    return globalThis.atob(value);
  }
  if (typeof globalThis?.Buffer?.from === "function") {
    return globalThis.Buffer.from(value, "base64").toString("binary");
  }
  return null;
}
