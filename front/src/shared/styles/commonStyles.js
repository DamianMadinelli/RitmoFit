import { StyleSheet } from "react-native";

export const createSnackbarStyles = (theme) =>
  StyleSheet.create({
    snackbar: {
      borderRadius: 12,
      paddingVertical: 12,
    },
    snackbarError: {
      backgroundColor: theme.colors.error,
    },
    snackbarSuccess: {
      backgroundColor: theme.colors.success,
    },
    snackbarText: {
      textAlign: "center",
      color: theme.colors.onPrimary,
      fontWeight: "500",
    },
  });

export default {
  createSnackbarStyles,
};
