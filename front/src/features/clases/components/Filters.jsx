import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useTheme } from "react-native-paper";
import { useFilters } from "../hooks/useClases";

const SEDES = [
  "Todas",
  "Palermo",
  "Belgrano",
  "Recoleta",
  "Caballito",
  "Villa Crespo",
  "San Telmo",
  "Almagro",
  "Núñez",
  "Boedo",
  "Colegiales",
];

const DISCIPLINAS = [
  "Todas",
  "Crossfit",
  "Zumba",
  "Pilates",
  "Yoga",
  "Funcional",
  "Spinning",
];

export default function Filters({ onApply }) {
  const theme = useTheme();
  const {
    date,
    formattedDate,
    showPicker,
    onChangeDate,
    onPressDate,
    openDropdown,
    openFor,
    sede,
    disciplina,
    selectSede,
    selectDisciplina,
    containerRef,
    sedeRef,
    disciplinaRef,
    dropdownPos,
  } = useFilters(onApply);

  const sedeIsDefault = sede === "Todas";
  const disciplinaIsDefault = disciplina === "Todas";
  const sedeLabel = sedeIsDefault ? "Todas" : sede;
  const disciplinaLabel = disciplinaIsDefault ? "Todas" : disciplina;
  const dateLabel = date ? formattedDate : "Todas las fechas";

  return (
    <View style={styles.container} ref={containerRef}>
      <View style={styles.dateRow}>
        <TouchableOpacity
          style={[
            styles.dateBtn,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outlineVariant || theme.colors.outline,
            },
          ]}
          onPress={onPressDate}
        >
          <Text
            style={[styles.dateLabel, { color: theme.colors.onSurfaceVariant }]}
          >
            Fecha
          </Text>
          <Text
            style={[
              styles.dateValue,
              {
                color: date
                  ? theme.colors.onSurface
                  : theme.colors.onSurfaceVariant,
              },
            ]}
          >
            {dateLabel}
          </Text>
        </TouchableOpacity>
      </View>

      {showPicker && (
        <DateTimePicker
          value={date || new Date()}
          mode="date"
          display="default"
          onChange={onChangeDate}
        />
      )}

      <View style={styles.rowPills}>
        <View style={[styles.pillColumn, styles.pillColumnLeft]}>
          <TouchableOpacity
            ref={sedeRef}
            style={[
              styles.pill,
              {
                backgroundColor: theme.colors.surface,
                borderColor:
                  theme.colors.outlineVariant || theme.colors.outline,
              },
            ]}
            onPress={() => openFor("sede")}
          >
            <Text
              style={[
                styles.pillHeading,
                { color: theme.colors.onSurfaceVariant },
              ]}
            >
              Sede
            </Text>
            <Text
              style={[
                styles.pillValue,
                {
                  color: sedeIsDefault
                    ? theme.colors.onSurfaceVariant
                    : theme.colors.onSurface,
                },
              ]}
            >
              {sedeLabel}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.pillColumn, styles.pillColumnRight]}>
          <TouchableOpacity
            ref={disciplinaRef}
            style={[
              styles.pill,
              {
                backgroundColor: theme.colors.surface,
                borderColor:
                  theme.colors.outlineVariant || theme.colors.outline,
              },
            ]}
            onPress={() => openFor("disciplina")}
          >
            <Text
              style={[
                styles.pillHeading,
                { color: theme.colors.onSurfaceVariant },
              ]}
            >
              Disciplina
            </Text>
            <Text
              style={[
                styles.pillValue,
                {
                  color: disciplinaIsDefault
                    ? theme.colors.onSurfaceVariant
                    : theme.colors.onSurface,
                },
              ]}
            >
              {disciplinaLabel}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {openDropdown === "sede" && dropdownPos && (
        <View
          style={[
            styles.dropdownAbsolute,
            {
              top: dropdownPos.y + dropdownPos.h + 4,
              left: dropdownPos.x,
              width: dropdownPos.w,
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outlineVariant || theme.colors.outline,
            },
          ]}
        >
          <FlatList
            data={SEDES}
            keyExtractor={(it) => it}
            style={styles.dropdownList}
            showsVerticalScrollIndicator
            persistentScrollbar
            indicatorStyle="black"
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.dropdownItem}
                onPress={() => {
                  selectSede(item);
                }}
              >
                <Text
                  style={[
                    styles.dropdownText,
                    { color: theme.colors.onSurface },
                  ]}
                >
                  {item === "Todas" ? "Todas las sedes" : item}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      {openDropdown === "disciplina" && dropdownPos && (
        <View
          style={[
            styles.dropdownAbsolute,
            {
              top: dropdownPos.y + dropdownPos.h + 4,
              left: dropdownPos.x,
              width: dropdownPos.w,
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outlineVariant || theme.colors.outline,
            },
          ]}
        >
          <FlatList
            data={DISCIPLINAS}
            keyExtractor={(it) => it}
            style={styles.dropdownList}
            showsVerticalScrollIndicator
            persistentScrollbar
            indicatorStyle="black"
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.dropdownItem}
                onPress={() => {
                  selectDisciplina(item);
                }}
              >
                <Text
                  style={[
                    styles.dropdownText,
                    { color: theme.colors.onSurface },
                  ]}
                >
                  {item === "Todas" ? "Todas las disciplinas" : item}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingBottom: 2,
    backgroundColor: "transparent",
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  dateBtn: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    flex: 1,
    alignItems: "flex-start",
  },
  dateLabel: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    alignSelf: "flex-start",
    marginBottom: 2,
    letterSpacing: 0.3,
  },
  dateValue: {
    fontSize: 15,
    fontWeight: "600",
    alignSelf: "flex-start",
  },
  rowPills: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  pillColumn: {
    flex: 1,
  },
  pillColumnLeft: {
    marginRight: 6,
  },
  pillColumnRight: {
    marginLeft: 6,
  },
  pill: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "flex-start",
  },
  pillHeading: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: 4,
    letterSpacing: 0.4,
  },
  pillValue: {
    fontSize: 15,
    fontWeight: "600",
  },
  dropdownAbsolute: {
    position: "absolute",
    zIndex: 40,
    borderRadius: 14,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  dropdownList: {
    maxHeight: 220,
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  dropdownText: {
    fontSize: 15,
    fontWeight: "500",
  },
});
