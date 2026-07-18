import React, { useMemo } from "react";
import { StyleSheet } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTheme } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import HomeScreen from "../features/home/screens/HomeScreen";
import SucursalesScreen from "../features/home/screens/SucursalesScreen";
import ClasesScreen from "../features/clases/screens/ClasesScreen";
import ClaseDetail from "../features/clases/screens/ClaseDetail";
import QRScannerScreen from "../features/qr/screens/QRScannerScreen";
import AgendaScreen from "../features/reservas/screens/AgendaScreen";
import HistorialScreen from "../features/historial/screens/HistorialScreen";
import PerfilScreen from "../features/perfil/screens/PerfilScreen";
import PerfilEditScreen from "../features/perfil/screens/PerfilEditScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function makeStack(ScreenComponent) {
  return function StackScreen() {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Root" component={ScreenComponent} />
      </Stack.Navigator>
    );
  };
}

function ClasesStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ClasesList" component={ClasesScreen} />
      <Stack.Screen name="ClaseDetail" component={ClaseDetail} />
    </Stack.Navigator>
  );
}

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeRoot" component={HomeScreen} />
      <Stack.Screen name="Sucursales" component={SucursalesScreen} />
      <Stack.Screen name="Perfil" component={PerfilScreen} />
      <Stack.Screen name="PerfilEdit" component={PerfilEditScreen} />
    </Stack.Navigator>
  );
}

export default function BottomTabNavigator() {
  const theme = useTheme();
  const tabBarThemeStyle = useMemo(
    () => ({
      backgroundColor: theme.colors.surface,
      borderTopColor: theme.colors.outline,
    }),
    [theme]
  );

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
        tabBarStyle: [styles.tabBar, tabBarThemeStyle],
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "500",
        },
        tabBarIconStyle: {
          marginBottom: -2,
        },
        tabBarIcon: ({ color, size }) => {
          const icons = {
            Home: "home",
            Clases: "dumbbell",
            QR: "qrcode-scan",
            Agenda: "calendar",
            Historial: "history",
          };
          const name = icons[route.name] || "circle";
          return (
            <MaterialCommunityIcons
              name={name}
              color={color}
              size={Math.round(size)}
            />
          );
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeStack} />
      <Tab.Screen name="Clases" component={ClasesStack} />
      <Tab.Screen name="QR" component={makeStack(QRScannerScreen)} />
      <Tab.Screen name="Agenda" component={makeStack(AgendaScreen)} />
      <Tab.Screen name="Historial" component={makeStack(HistorialScreen)} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    borderTopWidth: StyleSheet.hairlineWidth,
    elevation: 0,
    shadowOpacity: 0,
  },
});
