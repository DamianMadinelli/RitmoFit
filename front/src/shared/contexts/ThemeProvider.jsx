import React, { createContext, useContext, useMemo, useState } from "react";
import { useColorScheme } from "react-native";
import { paperTheme, paperThemeDark } from "../../theme/paperTheme";

const ThemePreferenceContext = createContext();

export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme();
  const [preference, setPreference] = useState("system"); // 'system' | 'light' | 'dark'

  const scheme = preference === "system" ? systemScheme ?? "light" : preference;

  const theme = useMemo(
    () => (scheme === "dark" ? paperThemeDark : paperTheme),
    [scheme]
  );

  const value = useMemo(
    () => ({
      preference,
      setPreference,
      scheme,
      theme,
    }),
    [preference, scheme, theme]
  );

  return (
    <ThemePreferenceContext.Provider value={value}>
      {children}
    </ThemePreferenceContext.Provider>
  );
}

export function useThemePreference() {
  const context = useContext(ThemePreferenceContext);

  if (!context) {
    throw new Error("useThemePreference must be used within a ThemeProvider");
  }

  return context;
}
