import React, { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { propertiesApi, getErrorMessage } from '../api/client';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { Input } from '../components/Input';
import { FadeIn, StaggerItem } from '../components/motion';
import { PropertyCard } from '../components/PropertyCard';
import { Screen } from '../components/Screen';
import type { AppStackParamList } from '../navigation/types';
import type { Property, PropertyType } from '../types';
import { colors, radii, spacing, typography } from '../theme';

type Nav = NativeStackNavigationProp<AppStackParamList>;

const TYPE_FILTERS: Array<{ label: string; value?: PropertyType }> = [
  { label: 'All' },
  { label: 'Land / Plots', value: 'land' },
  { label: 'Residential', value: 'residential' },
  { label: 'Commercial', value: 'commercial' },
  { label: 'Industrial', value: 'industrial' },
];

export function ExploreScreen() {
  const navigation = useNavigation<Nav>();
  const [properties, setProperties] = useState<Property[]>([]);
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [type, setType] = useState<PropertyType | undefined>('land');
  const [applied, setApplied] = useState({
    search: '',
    city: '',
    type: 'land' as PropertyType | undefined,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (
      isRefresh = false,
      filters?: { search: string; city: string; type: PropertyType | undefined },
    ) => {
      const next = filters ?? applied;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);
      try {
        const data = await propertiesApi.list({
          search: next.search.trim() || undefined,
          city: next.city.trim() || undefined,
          type: next.type,
        });
        setProperties(data);
        setApplied(next);
      } catch (err) {
        setError(getErrorMessage(err, 'Could not load properties'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [applied],
  );

  useFocusEffect(
    useCallback(() => {
      load(false, applied);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []),
  );

  const applyFilters = () => {
    load(false, { search, city, type });
  };

  const countLabel = useMemo(
    () => `${properties.length} listing${properties.length === 1 ? '' : 's'}`,
    [properties.length],
  );

  return (
    <Screen
      scroll
      loading={loading && properties.length === 0 && !error}
      refreshing={refreshing}
      onRefresh={() => load(true)}
      loadingLabel="Loading plots…"
    >
      <FadeIn>
        <Text style={styles.title}>Explore land</Text>
        <Text style={styles.subtitle}>
          Search plots, farmland, and jameen listings.
        </Text>
      </FadeIn>

      <FadeIn delay={60}>
        <Input
          placeholder="Search by title, city, or address"
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={applyFilters}
          returnKeyType="search"
          autoCapitalize="none"
        />
        <Input
          placeholder="Filter by city (e.g. Jaipur)"
          value={city}
          onChangeText={setCity}
          onSubmitEditing={applyFilters}
          returnKeyType="search"
          autoCapitalize="words"
        />
      </FadeIn>

      <FadeIn delay={100}>
        <View style={styles.filters}>
          {TYPE_FILTERS.map((item) => {
            const active = type === item.value;
            return (
              <Pressable
                key={item.label}
                onPress={() => setType(item.value)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </FadeIn>

      <View style={styles.metaRow}>
        <Text style={styles.count}>{countLabel}</Text>
        <Pressable onPress={applyFilters}>
          <Text style={styles.searchBtn}>Apply filters</Text>
        </Pressable>
      </View>

      {error ? (
        <EmptyState
          title="Could not load listings"
          body={error}
          actionLabel="Retry"
          onAction={() => load(true)}
        />
      ) : null}

      {!error && !loading && properties.length === 0 ? (
        <EmptyState
          title="No plots match"
          body="Try another city, clear filters, or browse all land types."
          actionLabel="Show all land"
          onAction={() => {
            setSearch('');
            setCity('');
            setType('land');
            load(false, { search: '', city: '', type: 'land' });
          }}
        />
      ) : null}

      {properties.map((property, index) => (
        <StaggerItem key={property.id} index={index}>
          <PropertyCard
            property={property}
            onPress={() =>
              navigation.navigate('PropertyDetail', {
                propertyId: property.id,
              })
            }
          />
        </StaggerItem>
      ))}

      {!loading && properties.length > 0 ? (
        <Button
          title="Refresh"
          variant="ghost"
          onPress={() => load(true)}
          style={styles.refresh}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    ...typography.h1,
    marginTop: spacing.sm,
  },
  subtitle: {
    ...typography.bodyMuted,
    marginBottom: spacing.md,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.xl,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.forest,
    borderColor: colors.forest,
  },
  chipText: {
    color: colors.ink,
    fontWeight: '600',
    fontSize: 13,
  },
  chipTextActive: {
    color: colors.cream,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  count: {
    ...typography.caption,
  },
  searchBtn: {
    color: colors.mint,
    fontWeight: '700',
  },
  refresh: {
    marginBottom: spacing.xl,
  },
});
