import { useState } from 'react';
import * as Location from 'expo-location';
import { Alert } from 'react-native';

export function useLocation() {
  const [coords, setCoords] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permiso de ubicación denegado');
        Alert.alert('Permiso denegado', 'No se pudo acceder a la ubicación.');
        return null;
      }
      
      // Timeout de 10 segundos para obtener ubicación
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Timeout obteniendo ubicación')), 10000)
      );
      
      const locationPromise = Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      
      const position = await Promise.race([locationPromise, timeoutPromise]);
      setCoords(position.coords);
      return position.coords;
    } catch (err) {
      console.error('Error obteniendo ubicación:', err);
      setErrorMsg('Error al obtener ubicación');
      Alert.alert('Error', 'No se pudo obtener tu ubicación. Se abrirá Maps sin direcciones.');
      return null;
    }
  };

  return { coords, getLocation, errorMsg };
}
