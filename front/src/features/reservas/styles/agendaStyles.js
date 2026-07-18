import { useMemo } from "react";
import { StyleSheet } from "react-native";

const baseStyles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 8,
  },
  segmentWrap: {
    width: "100%",
    marginTop: 0,
  },
  segmentBackground: {
    flexDirection: "row",
    borderRadius: 6,
    overflow: "hidden",
    width: "100%",
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentText: {
    fontWeight: "700",
  },
  segmentTextActive: {
    fontWeight: "800",
  },
  indicatorRow: {
    height: 6,
    marginTop: 6,
    position: "relative",
    width: "100%",
  },
  indicator: {
    position: "absolute",
    width: "33.3333%",
    height: 6,
    borderRadius: 6,
  },
  listContainer: {
    flex: 1,
    marginTop: 12,
  },
  errorWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  errorText: {
    fontSize: 16,
    textAlign: "center",
  },
});

export function useAgendaStyles(theme) {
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
      segmentBackground: {
        ...baseStyles.segmentBackground,
        backgroundColor: theme.colors.surface,
      },
      segmentItem: {
        ...baseStyles.segmentItem,
      },
      segmentText: {
        ...baseStyles.segmentText,
        color: theme.colors.onSurfaceVariant,
      },
      segmentTextActive: {
        ...baseStyles.segmentTextActive,
        color: theme.colors.primary,
      },
      indicator: {
        ...baseStyles.indicator,
        backgroundColor: theme.colors.primary,
      },
      errorWrap: {
        ...baseStyles.errorWrap,
      },
      errorText: {
        ...baseStyles.errorText,
        color: theme.colors.error,
      },
    }),
    [theme]
  );
}
