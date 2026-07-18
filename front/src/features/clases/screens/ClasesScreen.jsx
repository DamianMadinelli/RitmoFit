import React, { useMemo } from "react";
import { View, Text, ActivityIndicator, TouchableOpacity } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useTheme } from "react-native-paper";
import { Alert } from "react-native";
import useClases from "../hooks/useClases";
import Filters from "../components/Filters";
import ClasesList from "../components/ClasesList";
import { useClasesStyles } from "../styles/clasesStyle";

export default function ClasesScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const styles = useClasesStyles(theme);
  const {
    clases,
    loading,
    error,
    applyFilters,
    page,
    pages,
    total,
    hasNext,
    hasPrev,
    goToPage,
  } = useClases();

  const paginationStyle = useMemo(
    () => [styles.paginationBottom, { bottom: insets.bottom || 0 }],
    [styles.paginationBottom, insets.bottom]
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.filters}>
        <Filters onApply={(f) => applyFilters(f)} />
      </View>

      {loading ? (
        <ActivityIndicator
          style={styles.activityIndicator}
          color={theme.colors.primary}
        />
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : (
        <View style={styles.listContainer}>
          <ClasesList
            items={clases}
            extraBottom={72 + insets.bottom}
            onViewMore={(id) => {
              console.log("Navigate to ClaseDetail id=", id);
              if (id) navigation.navigate("ClaseDetail", { id });
              else Alert.alert("Error", "ID inválido");
            }}
          />
        </View>
      )}

      {/* pagination placed absolutely at the bottom (direct child of SafeAreaView) so it sits above the tab bar */}
      <View style={paginationStyle}>
        <Text style={styles.totalText}>Total: {total}</Text>

        <View style={styles.rightControls}>
          <TouchableOpacity
            disabled={!hasPrev}
            onPress={() => {
              if (hasPrev) goToPage(page - 1);
            }}
            style={[styles.textBtn, !hasPrev && styles.disabledTextBtn]}
          >
            <Text style={styles.textBtnText}>Prev</Text>
          </TouchableOpacity>

          <Text style={styles.pageIndicator}>
            {page} / {pages}
          </Text>

          <TouchableOpacity
            disabled={!hasNext}
            onPress={() => {
              if (hasNext) goToPage(page + 1);
            }}
            style={[styles.textBtn, !hasNext && styles.disabledTextBtn]}
          >
            <Text style={styles.textBtnText}>Sig</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
