import secureStorage from "../../../shared/services/secureStorage";

export const saveSession = (session) => secureStorage.saveSession(session);

export const getSession = () => secureStorage.getSession();

export const clearSession = () => secureStorage.clearSession();

export const saveUser = async (user) => {
  if (!user) {
    await secureStorage.clearUser();
    return;
  }
  await secureStorage.setUser(user);
};

export const getUser = () => secureStorage.getUser();

export const clearAuth = () => secureStorage.clearAuth();

export default {
  saveSession,
  getSession,
  clearSession,
  saveUser,
  getUser,
  clearAuth,
};
