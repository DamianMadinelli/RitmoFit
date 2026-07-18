import { useMemo } from "react";
import { StyleSheet } from "react-native";

const baseStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filters: {
    marginBottom: 12,
  },
  activityIndicator: {
    marginTop: 20,
  },
  errorContainer: {
    padding: 12,
  },
  errorText: {
    fontSize: 14,
    fontWeight: "600",
  },
  listContainer: {
    flex: 1,
  },
  paginationBottom: {
    position: "absolute",
    left: 12,
    right: 12,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 6,
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },
  totalText: {
    fontWeight: "700",
    marginLeft: 8,
  },
  pageIndicator: {
    fontWeight: "700",
    marginHorizontal: 10,
  },
  rightControls: {
    flexDirection: "row",
    alignItems: "center",
  },
  textBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginHorizontal: 2,
  },
  disabledTextBtn: {
    opacity: 0.45,
  },
  textBtnText: {
    fontWeight: "700",
  },
});

export function useClasesStyles(theme) {
  return useMemo(
    () => ({
      ...baseStyles,
      container: {
        ...baseStyles.container,
        backgroundColor: theme.colors.background,
      },
      filters: {
        ...baseStyles.filters,
      },
      activityIndicator: {
        ...baseStyles.activityIndicator,
      },
      errorText: {
        ...baseStyles.errorText,
        color: theme.colors.error,
      },
      paginationBottom: {
        ...baseStyles.paginationBottom,
        backgroundColor: theme.colors.surface,
        shadowColor: theme.colors.onSurface,
      },
      totalText: {
        ...baseStyles.totalText,
        color: theme.colors.onSurface,
      },
      pageIndicator: {
        ...baseStyles.pageIndicator,
        color: theme.colors.onSurface,
      },
      textBtn: {
        ...baseStyles.textBtn,
        backgroundColor: theme.colors.primary,
      },
      textBtnText: {
        ...baseStyles.textBtnText,
        color: theme.colors.onPrimary,
      },
    }),
    [theme]
  );
}

const baseDetailStyles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  loadingIndicator: {
    marginTop: 24,
  },
  scroll: {
    padding: 18,
    paddingBottom: 32,
  },
  card: {
    borderRadius: 18,
    overflow: "hidden",
    marginBottom: 20,
    elevation: 6,
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  cardImage: {
    width: "100%",
    height: 200,
    resizeMode: "cover",
  },
  cardBody: {
    padding: 18,
  },
  heading: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 10,
  },
  label: {
    fontSize: 16,
    marginTop: 6,
    fontWeight: "700",
  },
  value: {
    fontWeight: "400",
  },
  row: {
    marginTop: 6,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  ratingText: {
    marginLeft: 8,
    fontWeight: "500",
  },
  ratingIcon: {
    marginRight: 4,
  },
  infoCard: {
    borderRadius: 18,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 24,
    elevation: 4,
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  reserveBtn: {
    marginTop: 18,
    paddingVertical: 16,
    borderRadius: 32,
    alignItems: "center",
  },
  reserveText: {
    fontWeight: "700",
    fontSize: 18,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },
  infoIcon: {
    marginRight: 12,
  },
  infoLabel: {
    fontWeight: "700",
    fontSize: 15,
  },
  infoValue: {
    flex: 1,
    textAlign: "right",
  },
  errorText: {
    fontWeight: "700",
    padding: 12,
    textAlign: "center",
  },
});

export function useClaseDetailStyles(theme) {
  return useMemo(
    () => ({
      ...baseDetailStyles,
      screen: {
        ...baseDetailStyles.screen,
        backgroundColor: theme.colors.background,
      },
      loadingIndicator: {
        ...baseDetailStyles.loadingIndicator,
      },
      scroll: {
        ...baseDetailStyles.scroll,
      },
      card: {
        ...baseDetailStyles.card,
        backgroundColor: theme.colors.surface,
        shadowColor: theme.colors.onSurface,
      },
      cardImage: {
        ...baseDetailStyles.cardImage,
      },
      cardBody: {
        ...baseDetailStyles.cardBody,
      },
      heading: {
        ...baseDetailStyles.heading,
        color: theme.colors.onSurface,
      },
      label: {
        ...baseDetailStyles.label,
        color: theme.colors.onSurface,
      },
      value: {
        ...baseDetailStyles.value,
        color: theme.colors.onSurfaceVariant,
      },
      row: {
        ...baseDetailStyles.row,
      },
      ratingRow: {
        ...baseDetailStyles.ratingRow,
      },
      ratingText: {
        ...baseDetailStyles.ratingText,
        color: theme.colors.onSurfaceVariant,
      },
      ratingIcon: {
        ...baseDetailStyles.ratingIcon,
      },
      ratingIconColor: theme.colors.secondary,
      infoCard: {
        ...baseDetailStyles.infoCard,
        backgroundColor: theme.colors.surface,
        shadowColor: theme.colors.onSurface,
      },
      reserveBtn: {
        ...baseDetailStyles.reserveBtn,
        backgroundColor: theme.colors.primary,
      },
      reserveText: {
        ...baseDetailStyles.reserveText,
        color: theme.colors.onPrimary,
      },
      infoRow: {
        ...baseDetailStyles.infoRow,
      },
      infoIcon: {
        ...baseDetailStyles.infoIcon,
      },
      infoIconColor: theme.colors.primary,
      infoLabel: {
        ...baseDetailStyles.infoLabel,
        color: theme.colors.onSurface,
      },
      infoValue: {
        ...baseDetailStyles.infoValue,
        color: theme.colors.onSurfaceVariant,
      },
      errorText: {
        ...baseDetailStyles.errorText,
        color: theme.colors.error,
      },
    }),
    [theme]
  );
}
