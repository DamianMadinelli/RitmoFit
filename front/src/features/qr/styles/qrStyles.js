import { useMemo } from "react";
import { StyleSheet } from "react-native";
import { createSnackbarStyles } from "../../../shared/styles/commonStyles";

const baseStyles = StyleSheet.create({
  // Mantener sólo los estilos base que puedan estar en uso en otros componentes
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
  },
});

export function useQRStyles(theme) {
  const snackbarStyles = createSnackbarStyles(theme);
  return useMemo(
    () => ({
      ...baseStyles,
      container: {
        ...baseStyles.container,
        backgroundColor: theme.colors.background,
      },
      title: {
        ...baseStyles.title,
        color: theme.colors.onSurface,
      },
      subtitle: {
        ...baseStyles.subtitle,
        color: theme.colors.onSurfaceVariant,
      },
      // Estilos de QRScannerScreen
      fullScreenContainer: {
        flex: 1,
        backgroundColor: "transparent",
        justifyContent: "center",
        alignItems: "center",
      },
      permissionBox: {
        borderRadius: 36,
        borderWidth: 1,
        alignItems: "stretch",
        maxWidth: "90%",
        width: "90%",
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
        backgroundColor: theme.colors.surface,
        borderColor: theme.colors.outline,
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 24,
      },
      message: {
        textAlign: "center",
        fontSize: 16,
        marginBottom: 18,
        fontWeight: "500",
        color: theme.colors.onSurface,
      },
      button: {
        backgroundColor: theme.colors.primary,
        height: 48,
        paddingHorizontal: 18,
        minWidth: 120,
        flex: 1,
        marginHorizontal: 8,
        justifyContent: "center",
        borderRadius: 20,
        alignItems: "center",
        marginTop: 0,
      },
      permissionButton: {
        backgroundColor: theme.colors.primary,
        height: 48,
        paddingHorizontal: 18,
        width: "100%",
        alignSelf: "stretch",
        justifyContent: "center",
        marginTop: 16,
        borderRadius: 20,
        alignItems: "center",
      },
      text: {
        fontSize: 18,
        fontWeight: "bold",
        color: theme.colors.onPrimary,
        textAlign: "center",
        textAlignVertical: "center",
      },
      camera: {
        flex: 1,
      },
      buttonContainer: {
        position: "absolute",
        bottom: 64,
        flexDirection: "row",
        backgroundColor: "transparent",
        width: "100%",
        paddingHorizontal: 64,
        justifyContent: "space-between",
        alignItems: "center",
      },
      // Estilos para el overlay de escaneo
      scannerOverlay: {
        justifyContent: "center",
        alignItems: "center",
      },
      overlayTop: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        width: "100%",
      },
      overlayMiddle: {
        flexDirection: "row",
        height: 300,
      },
      overlaySide: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.6)",
      },
      overlayBottom: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        width: "100%",
        paddingTop: 24,
        alignItems: "center",
      },
      scanFrame: {
        width: 300,
        height: 300,
        position: "relative",
        backgroundColor: "transparent",
      },
      // Esquinas
      corner: {
        position: "absolute",
        width: 40,
        height: 40,
        borderColor: theme.colors.primary,
      },
      topLeft: {
        top: 0,
        left: 0,
        borderTopWidth: 4,
        borderLeftWidth: 4,
        borderTopLeftRadius: 8,
      },
      topRight: {
        top: 0,
        right: 0,
        borderTopWidth: 4,
        borderRightWidth: 4,
        borderTopRightRadius: 8,
      },
      bottomLeft: {
        bottom: 0,
        left: 0,
        borderBottomWidth: 4,
        borderLeftWidth: 4,
        borderBottomLeftRadius: 8,
      },
      bottomRight: {
        bottom: 0,
        right: 0,
        borderBottomWidth: 4,
        borderRightWidth: 4,
        borderBottomRightRadius: 8,
      },
      // Línea animada
      scanLine: {
        width: "100%",
        height: 2,
        backgroundColor: theme.colors.primary,
        shadowColor: theme.colors.primary,
        shadowOpacity: 0.8,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 0 },
        elevation: 5,
      },
      scannerText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "600",
        textAlign: "center",
        paddingHorizontal: 32,
      },
      // Estilos para el mensaje de escaneado
      scannedOverlay: {
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0, 0, 0, 0.5)",
      },
      scannedBox: {
        backgroundColor: theme.colors.primary,
        padding: 20,
        borderRadius: 16,
        shadowColor: "#000",
        shadowOpacity: 0.3,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
        elevation: 8,
      },
      scannedText: {
        color: theme.colors.onPrimary,
        fontSize: 18,
        fontWeight: "bold",
      },
      snackbar: snackbarStyles.snackbar,
      snackbarError: snackbarStyles.snackbarError,
      snackbarSuccess: snackbarStyles.snackbarSuccess,
      snackbarText: snackbarStyles.snackbarText,
    }),
    [theme]
  );
}
