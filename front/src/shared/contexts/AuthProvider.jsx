import React, { createContext } from "react";
import useAuth from "../../features/login/hooks/useAuth";

/**
 * Maneja autenticación, estado, y helpers (login, logout, user, loading) al resto de la aplicación a través del Contexto de React.
 * La lógica de almacenaminto y API está en src\features\login\hooks\useAuth.js, acá sólo se expone.
 *
 * Usar "useContext(AuthContext)" en screens/componentes para acceder a auth.login, auth.logout, auth.isAuthenticated, auth.user, etc.
 *
 * La persistencia y el header de autorización se manejan en useAuth, no duplicar esa lógica acá.
 */

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const auth = useAuth();

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
