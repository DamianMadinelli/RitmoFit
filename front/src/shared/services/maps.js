import { Linking, Platform, Alert } from 'react-native';
import * as Location from 'expo-location';

export async function openPlaceInMaps(place) {
  if (!place) return;
  // Si ya incluye "Argentina", usar tal cual; si no, agregar contexto
  const query = place.includes('Argentina') 
    ? encodeURIComponent(place)
    : encodeURIComponent(`${place}, Buenos Aires, Argentina`);

  try {
    if (Platform.OS === 'ios') {
      const googleUrl = `comgooglemaps://?q=${query}`;
      const appleUrl = `http://maps.apple.com/?q=${query}`;
      const canOpen = await Linking.canOpenURL(googleUrl);
      return Linking.openURL(canOpen ? googleUrl : appleUrl);
    } else {
      const geoUrl = `geo:0,0?q=${query}`;
      const mapsWeb = `https://www.google.com/maps/search/?api=1&query=${query}`;
      const canOpenGeo = await Linking.canOpenURL(geoUrl);
      return Linking.openURL(canOpenGeo ? geoUrl : mapsWeb);
    }
  } catch (err) {
    console.error('Error abriendo mapas:', err);
    Alert.alert('Error', 'No se pudo abrir Google Maps.');
  }
}

async function getMyLocation() {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return null;
    }
    
    // Primero intentar obtener la última ubicación conocida (instantáneo)
    try {
      const lastKnown = await Location.getLastKnownPositionAsync();
      if (lastKnown && lastKnown.coords) {
        console.log('[maps] Usando última ubicación conocida');
        return lastKnown.coords;
      }
    } catch (err) {
      console.log('[maps] No hay última ubicación conocida');
    }
    
    // Si no hay última ubicación, obtener actual con timeout corto
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Timeout')), 5000)
    );
    
    const locationPromise = Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Low, // Más rápido, menos preciso
    });
    
    const position = await Promise.race([locationPromise, timeoutPromise]);
    return position.coords;
  } catch (err) {
    console.error('Error obteniendo ubicación:', err);
    return null;
  }
}

export async function openDirectionsInMaps(destination) {
  if (!destination) return;
  
  // Obtener ubicación actual
  const coords = await getMyLocation();
  
  if (!coords) {
    // Si falla, abrir solo el destino
    return openPlaceInMaps(destination);
  }
  
  const origin = `${coords.latitude},${coords.longitude}`;
  const destinationQuery = destination.includes('Argentina')
    ? encodeURIComponent(destination)
    : encodeURIComponent(`${destination}, Buenos Aires, Argentina`);
  
  const url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destinationQuery}&travelmode=driving`;
  
  try {
    await Linking.openURL(url);
  } catch (err) {
    console.error('Error abriendo direcciones:', err);
    Alert.alert('Error', 'No se pudo abrir Google Maps.');
  }
}
