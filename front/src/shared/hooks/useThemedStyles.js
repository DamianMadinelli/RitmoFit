import { useMemo } from "react";
import { useTheme } from "react-native-paper";

export default function useThemedStyles(factory) {
  const theme = useTheme();

  return useMemo(() => factory(theme), [factory, theme]);
}
