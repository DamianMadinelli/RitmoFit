import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  TextInput,
} from 'react-native';
import { useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

/**
 * Modal para calificar una clase
 * Permite al usuario dar estrellas (1-5) y un comentario opcional
 * 
 * Props:
 * - visible: boolean - si el modal está visible
 * - onClose: () => void - callback al cerrar
 * - onSubmit: (estrellas, comentario) => Promise - callback al confirmar
 * - claseInfo: { disciplina, instructor, fecha, hora } - info de la clase
 * - loading: boolean - si está cargando
 * - error: string | null - mensaje de error
 */
export default function RatingModal({
  visible,
  onClose,
  onSubmit,
  claseInfo,
  loading = false,
  error = null,
}) {
  const theme = useTheme();
  const styles = createStyles(theme);
  
  const [estrellas, setEstrellas] = useState(0);
  const [comentario, setComentario] = useState('');
  const [localError, setLocalError] = useState(null);

  // Resetear estado al abrir/cerrar
  useEffect(() => {
    if (!visible) {
      setEstrellas(0);
      setComentario('');
      setLocalError(null);
    }
  }, [visible]);

  useEffect(() => {
    setLocalError(error);
  }, [error]);

  const handleSubmit = async () => {
    if (estrellas === 0) {
      setLocalError('Por favor selecciona una calificación');
      return;
    }

    try {
      setLocalError(null);
      await onSubmit(estrellas, comentario.trim());
      // El modal se cierra desde el padre
    } catch (err) {
      setLocalError(err.message || 'Error al guardar calificación');
    }
  };

  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>Calificar Clase</Text>
              <TouchableOpacity onPress={onClose} disabled={loading}>
                <MaterialCommunityIcons
                  name="close"
                  size={24}
                  color={theme.colors.onBackground}
                />
              </TouchableOpacity>
            </View>

            {/* Clase Info */}
            {claseInfo && (
              <View style={styles.claseInfo}>
                <Text style={styles.claseTitle}>
                  {claseInfo.disciplina || 'Clase'}
                </Text>
                <Text style={styles.claseMeta}>
                  👨‍🏫 {claseInfo.instructor || 'Instructor no especificado'}
                </Text>
                <Text style={styles.claseMeta}>
                  📍 {claseInfo.sede || 'Sede no especificada'}
                </Text>
                <Text style={styles.claseMeta}>
                  🕐 {claseInfo.hora || 'Hora no especificada'} - {formatDate(claseInfo.fecha)}
                </Text>
              </View>
            )}

            {/* Rating Stars */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>¿Qué te pareció la clase?</Text>
              <View style={styles.starsContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => setEstrellas(star)}
                    disabled={loading}
                    style={styles.starButton}
                  >
                    <MaterialCommunityIcons
                      name={star <= estrellas ? 'star' : 'star-outline'}
                      size={48}
                      color={
                        star <= estrellas
                          ? theme.colors.primary
                          : theme.colors.outline
                      }
                    />
                  </TouchableOpacity>
                ))}
              </View>
              {estrellas > 0 && (
                <Text style={styles.starsLabel}>
                  {estrellas} {estrellas === 1 ? 'estrella' : 'estrellas'}
                </Text>
              )}
            </View>

            {/* Comentario */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Comentario (opcional)</Text>
              <TextInput
                style={styles.input}
                placeholder="Comparte tu experiencia..."
                placeholderTextColor={theme.colors.outline}
                multiline
                numberOfLines={4}
                maxLength={100}
                value={comentario}
                onChangeText={setComentario}
                editable={!loading}
                textAlignVertical="top"
              />
              <Text style={styles.charCount}>
                {comentario.length}/100
              </Text>
            </View>

            {/* Error */}
            {localError && (
              <View style={styles.errorContainer}>
                <MaterialCommunityIcons
                  name="alert-circle"
                  size={20}
                  color={theme.colors.error}
                />
                <Text style={[styles.errorText, { color: theme.colors.error }]}>
                  {localError}
                </Text>
              </View>
            )}

            {/* Buttons */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={onClose}
                disabled={loading}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.button,
                  styles.submitButton,
                  (estrellas === 0 || loading) && styles.submitButtonDisabled,
                ]}
                onPress={handleSubmit}
                disabled={estrellas === 0 || loading}
              >
                {loading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text style={styles.submitButtonText}>Enviar Calificación</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 16,
    },
    container: {
      backgroundColor: theme.colors.background,
      borderRadius: 16,
      maxHeight: '85%',
      width: '100%',
      paddingHorizontal: 20,
      paddingVertical: 16,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    title: {
      fontSize: 20,
      fontWeight: '700',
      color: theme.colors.onBackground,
    },
    claseInfo: {
      backgroundColor: theme.colors.surfaceVariant,
      borderRadius: 12,
      padding: 12,
      marginBottom: 20,
    },
    claseTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.colors.onSurface,
      marginBottom: 8,
    },
    claseMeta: {
      fontSize: 13,
      color: theme.colors.onSurfaceVariant,
      marginBottom: 4,
    },
    section: {
      marginBottom: 20,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.colors.onBackground,
      marginBottom: 12,
    },
    starsContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginBottom: 8,
    },
    starButton: {
      padding: 8,
    },
    starsLabel: {
      textAlign: 'center',
      fontSize: 14,
      color: theme.colors.primary,
      fontWeight: '600',
    },
    input: {
      borderWidth: 1,
      borderColor: theme.colors.outline,
      borderRadius: 8,
      padding: 12,
      minHeight: 100,
      color: theme.colors.onBackground,
      fontSize: 14,
    },
    charCount: {
      textAlign: 'right',
      fontSize: 12,
      color: theme.colors.outline,
      marginTop: 6,
    },
    errorContainer: {
      flexDirection: 'row',
      backgroundColor: theme.colors.errorContainer,
      borderRadius: 8,
      padding: 12,
      marginBottom: 16,
      alignItems: 'center',
    },
    errorText: {
      fontSize: 14,
      marginLeft: 8,
      flex: 1,
    },
    buttonContainer: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 20,
      marginBottom: 8,
    },
    button: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancelButton: {
      borderWidth: 1,
      borderColor: theme.colors.outline,
      backgroundColor: 'transparent',
    },
    cancelButtonText: {
      color: theme.colors.onBackground,
      fontWeight: '600',
      fontSize: 14,
    },
    submitButton: {
      backgroundColor: theme.colors.primary,
    },
    submitButtonDisabled: {
      backgroundColor: theme.colors.surfaceVariant,
      opacity: 0.5,
    },
    submitButtonText: {
      color: 'white',
      fontWeight: '600',
      fontSize: 14,
    },
  });
