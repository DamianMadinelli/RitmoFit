import { useMemo } from "react";
import { StyleSheet } from "react-native";

const baseHomeStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "stretch",
    paddingTop: 12,
  },
  content: {
    width: "100%",
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  section: {
    width: "100%",
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    marginBottom: 8,
    marginTop: 12,
  },
  subtitle: {
    fontSize: 16,
  },
  primaryButton: {
    marginTop: 8,
    borderRadius: 12,
  },
  primaryButtonContent: {
    paddingVertical: 6,
  },
  primaryButtonLabel: {
    fontWeight: "600",
    fontSize: 16,
  },
});

const baseSucursalesStyles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 12,
  },
  rowTouchable: {
    borderRadius: 8,
  },
  rowContent: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  rowDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  rowRippleColor: undefined,
  item: {
    fontSize: 16,
  },
});

export function useHomeStyles(theme) {
  return useMemo(
    () => ({
      ...baseHomeStyles,
      container: {
        ...baseHomeStyles.container,
        backgroundColor: theme.colors.background,
      },
      content: {
        ...baseHomeStyles.content,
      },
      section: {
        ...baseHomeStyles.section,
      },
      title: {
        ...baseHomeStyles.title,
        color: theme.colors.onSurface,
      },
      subtitle: {
        ...baseHomeStyles.subtitle,
        color: theme.colors.onSurfaceVariant,
      },
      primaryButton: {
        ...baseHomeStyles.primaryButton,
      },
      primaryButtonLabel: {
        ...baseHomeStyles.primaryButtonLabel,
        color: theme.colors.onPrimary,
      },
    }),
    [theme]
  );
}

export function useSucursalesStyles(theme) {
  return useMemo(
    () => ({
      ...baseSucursalesStyles,
      container: {
        ...baseSucursalesStyles.container,
        backgroundColor: theme.colors.background,
      },
      title: {
        ...baseSucursalesStyles.title,
        color: theme.colors.onSurface,
      },
      rowTouchable: {
        ...baseSucursalesStyles.rowTouchable,
      },
      rowContent: {
        ...baseSucursalesStyles.rowContent,
        backgroundColor: theme.colors.surface,
      },
      rowDivider: {
        ...baseSucursalesStyles.rowDivider,
        borderTopColor: theme.colors.outline,
      },
      rowRippleColor: theme.colors.primary,
      item: {
        ...baseSucursalesStyles.item,
        color: theme.colors.onSurface,
      },
    }),
    [theme]
  );
}
