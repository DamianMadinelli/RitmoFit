import React, { useState, useContext, useMemo, useEffect } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  Modal,
  FlatList,
  StyleSheet,
  Animated,
  PanResponder,
  Dimensions,
  BackHandler,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import secureStorage from "../../services/secureStorage";
import { setAuthToken } from "../../services/api";
import { AuthContext } from "../../contexts/AuthProvider";
import { useThemePreference } from "../../contexts/ThemeProvider";
import { ScheduleChangeNotification } from "../ScheduleChangeNotification";

const SCREEN_HEIGHT = Dimensions.get('window').height;
const SWIPE_THRESHOLD = 50;
/** @typedef {import('../../models/user').User} User */

/**
 * Muestra el header con el nombre del usuario, avatar y notificaciones.
 * "Expirar JWT" rompe el token para simular expiración.
 */

export default function Header({
  notifications = [],
  onOpenProfile,
  onLogout,
  onOpenNotifications,
  onNotificationPress,
  onDeleteNotification,
}) {
  // consultar el usuario logueado del contexto
  const auth = useContext(AuthContext);
  /** @type {User} */
  const user = auth?.user || { name: "Invitado" };
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const theme = useTheme();
  const styles = useHeaderStyles(theme);
  const { preference, setPreference } = useThemePreference();
  const unread = notifications.filter((n) => !n.read).length;

  // Animación para el modal de notificaciones
  const [translateY] = useState(new Animated.Value(SCREEN_HEIGHT));
  
  // Manejar el botón de back de Android
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (notifOpen) {
        closeNotificationModal();
        return true;
      }
      if (menuOpen) {
        setMenuOpen(false);
        return true;
      }
      return false;
    });

    return () => backHandler.remove();
  }, [notifOpen, menuOpen]);

  // Abrir modal con animación
  const openNotificationModal = () => {
    setNotifOpen(true);
    onOpenNotifications?.();
    Animated.spring(translateY, {
      toValue: 0,
      useNativeDriver: true,
      bounciness: 0,
    }).start();
  };

  // Cerrar modal con animación
  const closeNotificationModal = () => {
    Animated.timing(translateY, {
      toValue: SCREEN_HEIGHT,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      setNotifOpen(false);
    });
  };

  // PanResponder para arrastrar el modal hacia abajo
  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, gestureState) => {
      return Math.abs(gestureState.dy) > 5;
    },
    onPanResponderMove: (_, gestureState) => {
      if (gestureState.dy > 0) {
        translateY.setValue(gestureState.dy);
      }
    },
    onPanResponderRelease: (_, gestureState) => {
      if (gestureState.dy > SWIPE_THRESHOLD) {
        closeNotificationModal();
      } else {
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      }
    },
  }), [translateY]);

  const preferenceOrder = ["system", "light", "dark"];
  const preferenceMeta = {
    system: { label: "Automático" },
    light: { label: "Claro" },
    dark: { label: "Oscuro" },
  };

  const nextPreference = preferenceOrder.reduce((acc, value, index) => {
    const nextValue = preferenceOrder[(index + 1) % preferenceOrder.length];
    acc[value] = nextValue;
    return acc;
  }, {});

  const handleToggleTheme = () => {
    const nextValue = nextPreference[preference] ?? preferenceOrder[0];
    setPreference(nextValue);
  };

  return (
    <SafeAreaView edges={["top"]} style={styles.safe}>
      <View style={styles.row}>
        <Pressable
          onPress={openNotificationModal}
          style={styles.iconButton}
        >
          <MaterialCommunityIcons
            name="bell-outline"
            size={22}
            color={styles.iconColor.color}
          />
          {unread > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unread}</Text>
            </View>
          )}
        </Pressable>

        <View style={styles.spacer} />

        <Pressable onPress={() => setMenuOpen(true)} style={styles.profile}>
          <Text style={styles.name}>{user.name || "Invitado"}</Text>
          {user.photo && typeof user.photo === "string" ? (
            <Image
              source={{ uri: user.photo }}
              style={styles.avatarRight}
              accessibilityLabel="Foto de perfil"
            />
          ) : (
            <View style={styles.avatarPlaceholderRight}>
              <Text style={styles.avatarLetter}>
                {user.name?.charAt(0)?.toUpperCase() || "?"}
              </Text>
            </View>
          )}
        </Pressable>
      </View>

      <Modal visible={menuOpen} transparent animationType="fade">
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setMenuOpen(false)}
        >
          <View style={styles.menu}>
            <Pressable
              onPress={() => {
                setMenuOpen(false);
                onOpenProfile?.();
              }}
              style={styles.menuItem}
            >
              <Text style={styles.menuItemText}>Ver perfil</Text>
            </Pressable>
            <Pressable
              onPress={handleToggleTheme}
              style={[styles.menuItem, styles.themeSelector]}
            >
              <Text style={styles.menuItemText}>Tema</Text>
              <View
                style={[
                  styles.themeToggle,
                  { borderColor: theme.colors.outline },
                ]}
              >
                <View
                  style={[
                    styles.themeIndicator,
                    { backgroundColor: theme.colors.primary },
                  ]}
                />
                <Text
                  style={[styles.themeCurrent, { color: theme.colors.primary }]}
                >
                  {preferenceMeta[preference]?.label ?? preference}
                </Text>
              </View>
            </Pressable>
            <Pressable
              onPress={async () => {
                setMenuOpen(false);
                try {
                  // sobrescribe el token con un valor inválido y marca expiración pasada
                  await secureStorage.saveSession({
                    token: "__token_expirado__",
                    refreshToken: undefined,
                    expiresAt: new Date(Date.now() - 60_000),
                  });
                  setAuthToken("__token_expirado__");
                  console.log("[header] Token invalidado");
                } catch (e) {
                  console.warn("No se pudo invalidar el token", e);
                }
              }}
              style={styles.menuItem}
            >
              <Text style={styles.menuItemText}>Expirar JWT</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setMenuOpen(false);
                onLogout?.();
              }}
              style={styles.menuItem}
            >
              <Text style={styles.menuItemText}>Cerrar sesión</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>

      <Modal visible={notifOpen} transparent animationType="none">
        <Pressable 
          style={styles.notifBackdrop} 
          onPress={closeNotificationModal}
          activeOpacity={1}
        >
          <Animated.View 
            style={[
              styles.notifContainer,
              { transform: [{ translateY }] }
            ]}
            {...panResponder.panHandlers}
          >
            <Pressable onPress={(e) => e.stopPropagation()}>
              <View style={styles.notifDragHandle}>
                <View style={styles.notifDragBar} />
              </View>
              <View style={styles.notifHeader}>
                <Text style={styles.notifTitle}>Notificaciones</Text>
              </View>
              <FlatList
                data={notifications}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => {
                  // Si es una notificación de cambio de horario, usar componente especial
                  if (item.data?.type === 'schedule_change') {
                    return (
                      <ScheduleChangeNotification
                        notification={item}
                        onConfirm={() => {
                          closeNotificationModal();
                        }}
                        onReject={() => {
                          closeNotificationModal();
                        }}
                        onDismiss={(id) => {
                          if (onDeleteNotification) {
                            onDeleteNotification(id);
                          }
                        }}
                      />
                    );
                  }
                  
                  // Para otras notificaciones, usar el componente normal
                  return (
                    <SwipeableNotificationItem
                      item={item}
                      onPress={() => {
                        closeNotificationModal();
                        if (onNotificationPress) {
                          onNotificationPress(item);
                        }
                      }}
                      onDelete={() => {
                        if (onDeleteNotification) {
                          onDeleteNotification(item.id);
                        }
                      }}
                      theme={theme}
                      styles={styles}
                    />
                  );
                }}
                ListEmptyComponent={() => (
                  <Text style={styles.empty}>No hay notificaciones</Text>
                )}
              />
              <Pressable
                style={styles.closeBtn}
                onPress={closeNotificationModal}
              >
                <Text style={styles.closeLabel}>Cerrar</Text>
              </Pressable>
            </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

/**
 * Componente de notificación individual con swipe para eliminar
 */
function SwipeableNotificationItem({ item, onPress, onDelete, theme, styles }) {
  const [translateX] = useState(new Animated.Value(0));
  const [rowHeight, setRowHeight] = useState(0);

  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (_, gestureState) => {
      return Math.abs(gestureState.dx) > 10 && Math.abs(gestureState.dx) > Math.abs(gestureState.dy);
    },
    onPanResponderMove: (_, gestureState) => {
      if (gestureState.dx > 0) {
        translateX.setValue(gestureState.dx);
      }
    },
    onPanResponderRelease: (_, gestureState) => {
      if (gestureState.dx > 150) {
        // Deslizar para eliminar
        Animated.timing(translateX, {
          toValue: 500,
          duration: 200,
          useNativeDriver: true,
        }).start(() => {
          onDelete();
        });
      } else {
        // Volver a la posición original
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 10,
        }).start();
      }
    },
  }), [translateX, onDelete]);

  return (
    <View 
      style={styles.notifItemWrapper}
      onLayout={(e) => setRowHeight(e.nativeEvent.layout.height)}
    >
      {/* Fondo rojo que se muestra al deslizar */}
      <View style={[styles.deleteBackground, { height: rowHeight || 60 }]}>
        <MaterialCommunityIcons
          name="delete"
          size={24}
          color="#FFFFFF"
        />
        <Text style={styles.deleteBackgroundText}>Eliminar</Text>
      </View>

      {/* Notificación deslizable */}
      <Animated.View
        style={[
          styles.notifItemContainer,
          { transform: [{ translateX }] }
        ]}
        {...panResponder.panHandlers}
      >
        <Pressable
          style={styles.notifItem}
          onPress={onPress}
        >
          <Text style={styles.notifItemTitle}>{item.title}</Text>
          <Text style={styles.notifItemBody}>{item.body}</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const baseStyles = StyleSheet.create({
  safe: {
    borderBottomWidth: 1,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    height: 56,
  },
  iconButton: { padding: 6, position: "relative" },
  iconColor: {},
  badge: {
    position: "absolute",
    right: -2,
    top: -2,
    borderRadius: 8,
    paddingHorizontal: 5,
  },
  badgeText: { fontSize: 11 },
  spacer: { flex: 1 },
  profile: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 36, height: 36, borderRadius: 18, marginRight: 8 },
  avatarPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  avatarLetter: { fontWeight: "700" },
  name: { fontSize: 14 },
  avatarRight: { width: 36, height: 36, borderRadius: 18, marginLeft: 8 },
  avatarPlaceholderRight: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "flex-end",
  },
  menu: {
    padding: 12,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  menuItem: { paddingVertical: 12 },
  menuItemText: {},
  themeSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  themeLabel: {
    fontWeight: "600",
    marginRight: 12,
  },
  themeToggle: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  themeCurrent: {
    fontSize: 13,
    fontWeight: "600",
  },
  themeIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 8,
  },

  // Estilos del modal de notificaciones
  notifBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  notifContainer: {
    flex: 1,
    marginTop: 120,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  notifDragHandle: {
    alignItems: "center",
    paddingVertical: 12,
  },
  notifDragBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(0,0,0,0.2)",
  },
  notifHeader: { 
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
  },
  notifTitle: { 
    fontSize: 20, 
    fontWeight: "700",
  },
  
  // Estilos para el swipe
  notifItemWrapper: {
    position: "relative",
    overflow: "hidden",
  },
  deleteBackground: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: "#EF4444",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    flexDirection: "row",
    gap: 8,
  },
  deleteBackgroundText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },
  notifItemContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    paddingHorizontal: 16,
  },
  notifItem: {
    flex: 1,
    paddingVertical: 12,
  },
  notifItemTitle: { 
    fontWeight: "600",
    fontSize: 15,
    marginBottom: 4,
  },
  notifItemBody: {
    fontSize: 14,
    lineHeight: 20,
  },
  closeBtn: { 
    padding: 16, 
    alignItems: "center",
    marginTop: 8,
  },
  closeLabel: { 
    fontWeight: "600",
    fontSize: 16,
  },
  empty: { 
    padding: 32, 
    textAlign: "center",
    fontSize: 15,
  },
});

function useHeaderStyles(theme) {
  return useMemo(
    () => ({
      ...baseStyles,
      safe: {
        ...baseStyles.safe,
        backgroundColor: theme.colors.surface,
        borderBottomColor: theme.colors.outline,
      },
      badge: {
        ...baseStyles.badge,
        backgroundColor: theme.colors.error,
      },
      badgeText: {
        ...baseStyles.badgeText,
        color: theme.colors.onPrimary,
      },
      iconColor: {
        ...baseStyles.iconColor,
        color: theme.colors.onSurfaceVariant,
      },
      avatarPlaceholder: {
        ...baseStyles.avatarPlaceholder,
        backgroundColor: theme.colors.surfaceVariant ?? theme.colors.surface,
      },
      avatarPlaceholderRight: {
        ...baseStyles.avatarPlaceholderRight,
        backgroundColor: theme.colors.surfaceVariant ?? theme.colors.surface,
      },
      name: {
        ...baseStyles.name,
        color: theme.colors.onSurface,
      },
      menu: {
        ...baseStyles.menu,
        backgroundColor: theme.colors.surface,
      },
      menuItemText: {
        ...baseStyles.menuItemText,
        color: theme.colors.onSurface,
      },
      themeLabel: {
        ...baseStyles.themeLabel,
        color: theme.colors.onSurface,
      },
      notifBackdrop: {
        ...baseStyles.notifBackdrop,
      },
      notifContainer: {
        ...baseStyles.notifContainer,
        backgroundColor: theme.colors.surface,
      },
      notifDragHandle: {
        ...baseStyles.notifDragHandle,
      },
      notifDragBar: {
        ...baseStyles.notifDragBar,
        backgroundColor: theme.colors.onSurfaceVariant,
        opacity: 0.3,
      },
      notifHeader: {
        ...baseStyles.notifHeader,
        borderBottomColor: theme.colors.outlineVariant || theme.colors.outline,
      },
      notifItemWrapper: {
        ...baseStyles.notifItemWrapper,
      },
      deleteBackground: {
        ...baseStyles.deleteBackground,
      },
      deleteBackgroundText: {
        ...baseStyles.deleteBackgroundText,
      },
      notifItemContainer: {
        ...baseStyles.notifItemContainer,
        borderBottomColor: theme.colors.outlineVariant || theme.colors.outline,
        backgroundColor: theme.colors.surface,
      },
      notifItem: {
        ...baseStyles.notifItem,
      },
      notifTitle: {
        ...baseStyles.notifTitle,
        color: theme.colors.onSurface,
      },
      notifItemTitle: {
        ...baseStyles.notifItemTitle,
        color: theme.colors.onSurface,
      },
      notifItemBody: {
        ...baseStyles.notifItemBody,
        color: theme.colors.onSurfaceVariant,
      },
      empty: {
        ...baseStyles.empty,
        color: theme.colors.onSurfaceVariant,
      },
      closeLabel: {
        ...baseStyles.closeLabel,
        color: theme.colors.primary,
      },
    }),
    [theme]
  );
}
