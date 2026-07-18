import { useMemo } from "react";
import { StyleSheet } from "react-native";

const baseStyles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 14,
  },
  rowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  pill: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 12,
    alignItems: "center",
    width: "48%",
    borderWidth: 1,
  },
  pillText: {
    fontWeight: "700",
  },
  pillPlaceholder: {
    fontWeight: "700",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "center",
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  clearBtn: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: "center",
  },
  clearBtnText: {
    fontWeight: "700",
    fontSize: 14,
  },
  listContent: {
    paddingBottom: 80,
  },
  emptyContainer: {
    padding: 20,
  },
  emptyText: {
    textAlign: "center",
  },
  errorContainer: {
    padding: 12,
  },
  errorText: {
    fontWeight: "600",
  },
  loadingIndicator: {
    marginTop: 20,
  },
});

export function useHistorialStyles(theme) {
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
      rowTop: {
        ...baseStyles.rowTop,
      },
      pill: {
        ...baseStyles.pill,
        backgroundColor: theme.colors.surface,
        borderColor: theme.colors.outline,
      },
      pillText: {
        ...baseStyles.pillText,
        color: theme.colors.onSurface,
      },
      pillPlaceholder: {
        ...baseStyles.pillPlaceholder,
        color: theme.colors.onSurfaceVariant,
      },
      actionRow: {
        ...baseStyles.actionRow,
      },
      clearBtn: {
        ...baseStyles.clearBtn,
        backgroundColor: theme.colors.error,
      },
      clearBtnText: {
        ...baseStyles.clearBtnText,
        color: theme.colors.onPrimary,
      },
      listContent: {
        ...baseStyles.listContent,
      },
      emptyContainer: {
        ...baseStyles.emptyContainer,
      },
      emptyText: {
        ...baseStyles.emptyText,
        color: theme.colors.onSurfaceVariant,
      },
      errorContainer: {
        ...baseStyles.errorContainer,
      },
      errorText: {
        ...baseStyles.errorText,
        color: theme.colors.error,
      },
      loadingIndicator: {
        ...baseStyles.loadingIndicator,
      },
    }),
    [theme]
  );
}
