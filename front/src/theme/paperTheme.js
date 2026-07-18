import { MD3DarkTheme, MD3LightTheme } from "react-native-paper";
import { palette } from "../shared/styles/colors";

const lightPalette = palette.light;
const darkPalette = palette.dark;

export const paperTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: lightPalette.primary,
    secondary: lightPalette.secondary,
    background: lightPalette.background,
    surface: lightPalette.surface,
    onSurface: lightPalette.textPrimary,
    onSurfaceVariant: lightPalette.textSecondary,
    outline: lightPalette.outline,
    error: lightPalette.error,
    success: lightPalette.success,
    onPrimary: lightPalette.onPrimary,
    onSecondary: lightPalette.onSecondary,
  },
  fonts: MD3LightTheme.fonts,
};

export const paperThemeDark = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: darkPalette.primary,
    secondary: darkPalette.secondary,
    background: darkPalette.background,
    surface: darkPalette.surface,
    onSurface: darkPalette.textPrimary,
    onSurfaceVariant: darkPalette.textSecondary,
    outline: darkPalette.outline,
    error: darkPalette.error,
    success: darkPalette.success,
    onPrimary: darkPalette.onPrimary,
    onSecondary: darkPalette.onSecondary,
  },
  fonts: MD3DarkTheme.fonts,
};
