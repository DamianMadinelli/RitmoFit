import React, { useRef, useState } from 'react';
import { View, StyleSheet, Image, Dimensions, ScrollView, TouchableOpacity } from 'react-native';

const { width } = Dimensions.get('window');



const NOVEDADES = [
  {
    id: 1,
    image: require('../assets/ritmofit.png'),
    title: 'Bienvenido a RitmoFit',
    description: 'Únete a nuestra comunidad de fitness y alcanza tus objetivos de salud. Con instructores certificados y un ambiente motivador, el éxito es seguro.',
  },
  {
    id: 2,
    image: require('../assets/ritmofit2.png'),
    title: '¡Ahorra en tu próxima clase!',
    description: 'Obtén un descuento especial del 20% en tus próximas 5 clases. Promoción válida solo este mes. ¡No te la pierdas!',
  },
  {
    id: 3,
    image: require('../assets/ritmofit3.png'),
    title: 'Nuevas clases disponibles',
    description: 'Hemos agregado nuevas disciplinas a nuestro horario. Descubre Pilates intenso, Zumba dance y clases de tonificación. Reserva tu lugar ahora.',
  },
];

export default function NovedadesCarousel({ onNovedadPress }) {
  const [index, setIndex] = useState(0);
  const scrollRef = useRef(null);

  const containerWidth = Math.round(width * 0.92);
  const containerHeight = Math.round(containerWidth * 0.48);

  const onScroll = (e) => {
    const x = e.nativeEvent.contentOffset.x;
    const i = Math.round(x / containerWidth);
    setIndex(i);
  };

  const handleNovedadPress = (novedad) => {
    onNovedadPress(novedad);
  };

  return (
    <>
      <View style={[styles.wrap, { width: containerWidth, height: containerHeight }]}>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={16}
          ref={scrollRef}
        >
          {NOVEDADES.map((novedad, i) => (
            <TouchableOpacity
              key={i}
              style={{ width: containerWidth, height: containerHeight }}
              onPress={() => handleNovedadPress(novedad)}
              activeOpacity={0.8}
            >
              <Image
                source={novedad.image}
                style={[styles.image, { width: containerWidth, height: containerHeight }]}
                resizeMode="cover"
              />
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.dots} pointerEvents="none">
          {NOVEDADES.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === index ? styles.dotActive : null]}
            />
          ))}
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#eee',
  },
  image: {
    borderRadius: 12,
  },
  dots: {
    position: 'absolute',
    bottom: 8,
    flexDirection: 'row',
    alignSelf: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.6)',
    marginHorizontal: 6,
  },
  dotActive: {
    backgroundColor: '#fff',
  },
});
