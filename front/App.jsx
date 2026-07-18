import React, { useContext } from "react";
import { View, ActivityIndicator, Text, StyleSheet } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Provider as PaperProvider } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import MainLayout from "./src/layouts/MainLayout";
import LoginScreen from "./src/features/login/screens/LoginScreen";
import RegisterScreen from "./src/features/login/screens/RegisterScreen";
import ForgotPasswordScreen from "./src/features/login/screens/ForgotPasswordScreen";
import AuthProvider, { AuthContext } from "./src/shared/contexts/AuthProvider";
import {
  ThemeProvider,
  useThemePreference,
} from "./src/shared/contexts/ThemeProvider";
import { NotificationProvider } from "./src/shared/contexts/NotificationContext";

const Stack = createNativeStackNavigator();

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
}

function AppStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main" component={MainLayout} />
    </Stack.Navigator>
  );
}

function RootNavigator() {
  const auth = useContext(AuthContext);
  const { theme } = useThemePreference();

  if (auth.loading || auth.hydrating) {
    return (
      <View
        style={[styles.loader, { backgroundColor: theme.colors.background }]}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={[styles.loaderText, { color: theme.colors.onBackground }]}>
          {auth.loading ? "Cargando…" : "Verificando sesión…"}
        </Text>
      </View>
    );
  }

  return (
    <NavigationContainer theme={theme}>
      {auth.isAuthenticated ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}

function AppProviders() {
  const { theme } = useThemePreference();

  return (
    <PaperProvider
      theme={theme}
      settings={{ icon: (props) => <MaterialCommunityIcons {...props} /> }}
    >
      <AuthProvider>
        <NotificationProvider>
          <RootNavigator />
        </NotificationProvider>
      </AuthProvider>
    </PaperProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppProviders />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    gap: 12,
  },
  loaderText: {
    fontSize: 16,
    fontWeight: "500",
    textAlign: "center",
  },
  errorText: {
    fontSize: 14,
    textAlign: "center",
  },
});
