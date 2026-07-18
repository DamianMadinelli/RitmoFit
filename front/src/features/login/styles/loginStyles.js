import { StyleSheet } from "react-native";
import useThemedStyles from "../../../shared/hooks/useThemedStyles";
import { withAlpha } from "../../../shared/styles/colorUtils";
import { createSnackbarStyles } from "../../../shared/styles/commonStyles";

const createLoginStyles = (theme) => {
  const { colors, dark } = theme;
  const iconTintAlpha = dark ? 0.16 : 0.08;
  const iconTint = withAlpha(colors.primary, iconTintAlpha);
  const snackbarStyles = createSnackbarStyles(theme);

  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    flex: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: "center",
      paddingHorizontal: 24,
      paddingVertical: 32,
    },
    card: {
      borderRadius: 24,
      padding: 28,
      gap: 16,
      backgroundColor: colors.surface,
    },
    iconWrapper: {
      alignSelf: "center",
      padding: 16,
      borderRadius: 999,
      backgroundColor: iconTint,
    },
    logo: {
      width: 72,
      height: 72,
    },
    title: {
      textAlign: "center",
      color: colors.onSurface,
      fontWeight: "700",
    },
    subtitle: {
      textAlign: "center",
      color: colors.onSurfaceVariant,
      marginTop: -4,
      fontWeight: "400",
    },
    formWrapper: {
      marginTop: 8,
    },
    stepTwoWrapper: {
      gap: 12,
    },
    instructions: {
      fontWeight: "400",
      color: colors.onSurfaceVariant,
    },
    divider: {
      marginTop: 12,
    },
    links: {
      gap: 4,
    },
    linkLabel: {
      fontWeight: "500",
    },
    otpWrapper: {
      gap: 12,
    },
    otpLabel: {
      fontWeight: "500",
      color: colors.onSurface,
    },
    otpRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginTop: 8,
    },
    otpInput: {
      width: 36,
      backgroundColor: "transparent",
      paddingHorizontal: 0,
    },
    otpContent: {
      fontSize: 20,
      textAlign: "center",
      paddingVertical: 4,
      paddingHorizontal: 0,
    },
    otpOutline: {
      borderRadius: 12,
    },
    nativeOtpInput: {
      minWidth: 0,
      textAlign: "center",
      padding: 0,
      paddingLeft: 0,
      paddingRight: 0,
      textAlignVertical: "center",
    },
    passwordSection: {
      gap: 8,
    },
    passwordInput: {
      backgroundColor: "transparent",
    },
    passwordOutline: {
      borderRadius: 12,
    },
    primaryButton: {
      marginTop: 8,
      borderRadius: 12,
    },
    primaryButtonContent: {
      paddingVertical: 10,
    },
    primaryButtonLabel: {
      fontWeight: "600",
      fontSize: 16,
    },
    snackbar: snackbarStyles.snackbar,
    snackbarError: snackbarStyles.snackbarError,
    snackbarSuccess: snackbarStyles.snackbarSuccess,
    snackbarText: snackbarStyles.snackbarText,
  });
};

export default function useLoginStyles() {
  return useThemedStyles(createLoginStyles);
}
