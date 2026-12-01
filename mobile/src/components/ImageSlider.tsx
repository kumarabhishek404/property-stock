import React, { useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radii, spacing } from '../theme';

const WIDTH = Dimensions.get('window').width;
const HEIGHT = 240;

type ImageSliderProps = {
  images?: string[];
  fallbackLabel?: string;
};

export function ImageSlider({ images = [], fallbackLabel }: ImageSliderProps) {
  const [index, setIndex] = useState(0);
  const slides = images.filter(Boolean);

  if (!slides.length) {
    return (
      <LinearGradient colors={[colors.forest, colors.mint]} style={styles.fallback}>
        <Text style={styles.fallbackText}>{fallbackLabel || 'PropertyStock'}</Text>
      </LinearGradient>
    );
  }

  return (
    <View style={styles.wrap}>
      <FlatList
        data={slides}
        keyExtractor={(item, i) => `${item}-${i}`}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <Image source={{ uri: item }} style={styles.image} />
        )}
        onMomentumScrollEnd={(e: NativeSyntheticEvent<NativeScrollEvent>) => {
          const next = Math.round(e.nativeEvent.contentOffset.x / WIDTH);
          setIndex(next);
        }}
      />

      {slides.length > 1 ? (
        <View style={styles.footer}>
          <View style={styles.dots}>
            {slides.map((_, i) => (
              <View
                key={i}
                style={[styles.dot, i === index ? styles.dotActive : null]}
              />
            ))}
          </View>
          <Text style={styles.counter}>
            {index + 1}/{slides.length}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: WIDTH,
    height: HEIGHT,
    backgroundColor: colors.sand,
  },
  image: {
    width: WIDTH,
    height: HEIGHT,
  },
  fallback: {
    width: WIDTH,
    height: HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    color: colors.cream,
    fontSize: 18,
    fontWeight: '700',
  },
  footer: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(250,247,242,0.45)',
  },
  dotActive: {
    width: 18,
    backgroundColor: colors.cream,
  },
  counter: {
    color: colors.cream,
    fontSize: 12,
    fontWeight: '600',
    backgroundColor: 'rgba(11,46,43,0.5)',
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },
});
