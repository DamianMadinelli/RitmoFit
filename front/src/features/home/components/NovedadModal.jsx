import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, Dimensions } from 'react-native';
import { Modal, Button, useTheme } from 'react-native-paper';

const { height } = Dimensions.get('window');

export default function NovedadModal({ visible, onDismiss, novedad }) {
  const theme = useTheme();

  if (!novedad) return null;

  return (
    <Modal
      visible={visible}
      onDismiss={onDismiss}
      contentContainerStyle={[
        styles.modalContainer,
        { backgroundColor: 'rgba(0, 0, 0, 0.5)' },
      ]}
    >
      <View style={[styles.centeredView, { height }]}>
        <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {novedad.image && (
              <Image
                source={novedad.image}
                style={styles.image}
                resizeMode="cover"
              />
            )}

            <View style={styles.content}>
              <Text style={[styles.title, { color: theme.colors.onSurface }]}>
                {novedad.title}
              </Text>

              <Text style={[styles.description, { color: theme.colors.onSurfaceVariant }]}>
                {novedad.description}
              </Text>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Button
              mode="contained"
              onPress={onDismiss}
              style={styles.button}
            >
              Cerrar
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  container: {
    borderRadius: 16,
    maxHeight: '85%',
    width: '100%',
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  image: {
    width: '100%',
    height: 240,
    borderRadius: 12,
    marginBottom: 20,
  },
  content: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 16,
    lineHeight: 32,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 0,
    textAlign: 'left',
  },
  footer: {
    marginTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 12,
  },
  button: {
    borderRadius: 8,
  },
});
