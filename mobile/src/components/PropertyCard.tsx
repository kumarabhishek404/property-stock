import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { Property } from '../types';
import { colors, radii, spacing, typography } from '../theme';
import {
  formatINR,
  formatPercent,
  fundedPercent,
  titleCase,
} from '../utils/format';

interface PropertyCardProps {
  property: Property;
  onPress?: () => void;
}

export function PropertyCard({ property, onPress }: PropertyCardProps) {
  const image = property.images?.[0];
  const imageCount = property.images?.length ?? 0;
  const funded = fundedPercent(property.totalValue, property.availableValue);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.imageWrap}>
        {image ? (
          <Image source={{ uri: image }} style={styles.image} />
        ) : (
          <LinearGradient
            colors={[colors.forest, colors.mint]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.image}
          >
            <Text style={styles.placeholder}>{property.city}</Text>
          </LinearGradient>
        )}
        <LinearGradient
          colors={['transparent', 'rgba(11,46,43,0.45)']}
          style={styles.imageFade}
        />
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{titleCase(property.type)}</Text>
        </View>
        {imageCount > 1 ? (
          <View style={styles.photoCount}>
            <Text style={styles.photoCountText}>{imageCount} photos</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {property.title}
        </Text>
        <Text style={styles.location}>
          {property.city}, {property.state}
        </Text>

        <View style={styles.row}>
          <View>
            <Text style={styles.metaLabel}>Total value</Text>
            <Text style={styles.metaValue}>{formatINR(property.totalValue)}</Text>
          </View>
          <View style={styles.alignEnd}>
            <Text style={styles.metaLabel}>Expected return</Text>
            <Text style={[styles.metaValue, { color: colors.copper }]}>
              {formatPercent(property.expectedReturnPercent)}
            </Text>
          </View>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${funded}%` }]} />
        </View>
        <Text style={styles.progressText}>
          {funded.toFixed(0)}% funded · from {formatINR(property.minInvestment)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: spacing.md,
    shadowColor: colors.ink,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  pressed: {
    opacity: 0.94,
    transform: [{ scale: 0.995 }],
  },
  imageWrap: {
    height: 168,
    backgroundColor: colors.sand,
  },
  image: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageFade: {
    ...StyleSheet.absoluteFill,
  },
  placeholder: {
    color: colors.white,
    fontSize: 22,
    fontWeight: '700',
    opacity: 0.9,
  },
  badge: {
    position: 'absolute',
    left: spacing.sm,
    bottom: spacing.sm,
    backgroundColor: colors.cream,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '700',
  },
  photoCount: {
    position: 'absolute',
    right: spacing.sm,
    top: spacing.sm,
    backgroundColor: 'rgba(11,46,43,0.55)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  photoCountText: {
    color: colors.cream,
    fontSize: 11,
    fontWeight: '600',
  },
  body: {
    padding: spacing.md,
  },
  title: {
    ...typography.h3,
    marginBottom: 2,
  },
  location: {
    ...typography.caption,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  alignEnd: {
    alignItems: 'flex-end',
  },
  metaLabel: {
    ...typography.caption,
    marginBottom: 2,
  },
  metaValue: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
  },
  progressTrack: {
    height: 7,
    backgroundColor: colors.sand,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.mint,
  },
  progressText: {
    ...typography.caption,
    marginTop: spacing.xs,
  },
});
