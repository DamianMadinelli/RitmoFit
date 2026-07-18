import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme, Button } from "react-native-paper";
import NovedadesCarousel from "../components/NovedadesCarousel";
import MisProximasClases from "../components/MisProximasClases";
import NovedadModal from "../components/NovedadModal";
import { useHomeStyles } from "../styles/homeStyles";

export default function HomeScreen({ navigation }) {
  const theme = useTheme();
  const styles = useHomeStyles(theme);
  const [selectedNovedad, setSelectedNovedad] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const handleNovedadPress = (novedad) => {
    setSelectedNovedad(novedad);
    setModalVisible(true);
  };

  const handleModalDismiss = () => {
    setModalVisible(false);
    setTimeout(() => setSelectedNovedad(null), 300);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.section}>
            <NovedadesCarousel onNovedadPress={handleNovedadPress} />
          </View>

          <View style={styles.section}>
            <MisProximasClases navigation={navigation} />
          </View>

          <View style={styles.section}>
            <Button
              mode="contained"
              style={styles.primaryButton}
              contentStyle={styles.primaryButtonContent}
              labelStyle={styles.primaryButtonLabel}
              onPress={() => navigation.navigate("Sucursales")}
            >
              Sucursales
            </Button>
          </View>
        </View>
      </ScrollView>

      <NovedadModal
        visible={modalVisible}
        onDismiss={handleModalDismiss}
        novedad={selectedNovedad}
      />
    </SafeAreaView>
  );
}
