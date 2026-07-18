import { useMemo } from "react";
import { StyleSheet } from "react-native";

const baseStyles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    padding: 20,
    alignItems: "center",
    paddingBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    marginTop: 8,
    marginBottom: 16,
  },
  avatarWrap: {
    marginTop: 6,
    marginBottom: 12,
  },
  avatarOuter: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  avatarInner: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarPlaceholder: {
    fontSize: 72,
    fontWeight: "600",
  },
  avatarImg: {
    width: "100%",
    height: "100%",
  },
  card: {
    width: "100%",
    borderRadius: 16,
    padding: 24,
    marginTop: 18,
    marginBottom: 20,
  },
  row: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  value: {
    fontSize: 18,
    fontWeight: "700",
  },
  editBtn: {
    marginTop: 10,
    width: "100%",
    paddingVertical: 16,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  editText: {
    fontWeight: "700",
    fontSize: 18,
  },
  logoutBtn: {
    marginTop: 16,
    width: "100%",
    paddingVertical: 14,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  logoutText: {
    fontWeight: "700",
    fontSize: 18,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  editAvatarWrap: {
    width: 160,
    height: 160,
    borderRadius: 80,
    marginBottom: 30,
    position: "relative",
  },
  editAvatarImg: {
    width: "100%",
    height: "100%",
    borderRadius: 80,
  },
  editAvatarPlaceholder: {
    width: "100%",
    height: "100%",
    borderRadius: 80,
    justifyContent: "center",
    alignItems: "center",
  },
  editAvatarPlaceholderText: {
    fontSize: 72,
    fontWeight: "600",
  },
  editIcon: {
    position: "absolute",
    bottom: 5,
    right: 5,
    padding: 8,
    borderRadius: 15,
  },
  editIconText: {
    fontSize: 16,
  },
  form: {
    width: "100%",
    marginBottom: 20,
  },
  labelInput: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16,
    marginBottom: 20,
  },
  saveBtn: {
    width: "100%",
    paddingVertical: 16,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnText: {
    fontWeight: "700",
    fontSize: 18,
  },
  cancelBtn: {
    width: "100%",
    paddingVertical: 16,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  cancelBtnText: {
    fontWeight: "700",
    fontSize: 18,
  },
});

export function usePerfilStyles(theme) {
  return useMemo(
    () => ({
      ...baseStyles,
      safe: {
        ...baseStyles.safe,
        backgroundColor: theme.colors.background,
      },
      container: {
        ...baseStyles.container,
      },
      title: {
        ...baseStyles.title,
        color: theme.colors.onSurface,
      },
      avatarOuter: {
        ...baseStyles.avatarOuter,
        backgroundColor: theme.colors.outlineVariant || theme.colors.outline,
      },
      avatarInner: {
        ...baseStyles.avatarInner,
        backgroundColor: theme.colors.primary,
      },
      avatarPlaceholder: {
        ...baseStyles.avatarPlaceholder,
        color: theme.colors.onPrimary,
      },
      card: {
        ...baseStyles.card,
        backgroundColor: theme.colors.surface,
      },
      label: {
        ...baseStyles.label,
        color: theme.colors.onSurfaceVariant,
      },
      value: {
        ...baseStyles.value,
        color: theme.colors.onSurface,
      },
      editBtn: {
        ...baseStyles.editBtn,
        backgroundColor: theme.colors.primary,
      },
      editText: {
        ...baseStyles.editText,
        color: theme.colors.onPrimary,
      },
      logoutBtn: {
        ...baseStyles.logoutBtn,
        borderColor: theme.colors.primary,
      },
      logoutText: {
        ...baseStyles.logoutText,
        color: theme.colors.primary,
      },
      loadingContainer: {
        ...baseStyles.loadingContainer,
      },
      editAvatarWrap: {
        ...baseStyles.editAvatarWrap,
      },
      editAvatarImg: {
        ...baseStyles.editAvatarImg,
        backgroundColor: theme.colors.surfaceVariant || theme.colors.surface,
      },
      editAvatarPlaceholder: {
        ...baseStyles.editAvatarPlaceholder,
        backgroundColor: theme.colors.primary,
      },
      editAvatarPlaceholderText: {
        ...baseStyles.editAvatarPlaceholderText,
        color: theme.colors.onPrimary,
      },
      editIcon: {
        ...baseStyles.editIcon,
        backgroundColor: theme.colors.surface,
      },
      editIconText: {
        ...baseStyles.editIconText,
        color: theme.colors.onSurface,
      },
      form: {
        ...baseStyles.form,
      },
      labelInput: {
        ...baseStyles.labelInput,
        color: theme.colors.onSurface,
      },
      input: {
        ...baseStyles.input,
        borderColor: theme.colors.outline,
        color: theme.colors.onSurface,
      },
      saveBtn: {
        ...baseStyles.saveBtn,
        backgroundColor: theme.colors.primary,
      },
      saveBtnText: {
        ...baseStyles.saveBtnText,
        color: theme.colors.onPrimary,
      },
      cancelBtn: {
        ...baseStyles.cancelBtn,
      },
      cancelBtnText: {
        ...baseStyles.cancelBtnText,
        color: theme.colors.onSurface,
      },
    }),
    [theme]
  );
}
