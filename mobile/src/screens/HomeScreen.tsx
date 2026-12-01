import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { investmentsApi, propertiesApi, getErrorMessage } from '../api/client';
import { EmptyState } from '../components/EmptyState';
import { FadeIn, StaggerItem } from '../components/motion';
import { PropertyCard } from '../components/PropertyCard';
import { Screen } from '../components/Screen';
import { useAuth } from '../context/AuthContext';
import type { AppStackParamList } from '../navigation/types';
import type { Property } from '../types';
import { colors, radii, spacing, typography } from '../theme';
import { formatINR } from '../utils/format';

type Nav = NativeStackNavigationProp<AppStackParamList>;

export function HomeScreen() {
  const { user } = useAuth();
  const navigation = useNavigation<Nav>();
  const [properties, setProperties] = useState<Property[]>([]);
  const [invested, setInvested] = useState(0);
  const [holdings, setHoldings] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const [data, portfolio] = await Promise.all([
        propertiesApi.list(),
        investmentsApi.portfolio().catch(() => null),
      ]);
      setProperties(data.slice(0, 6));
      setInvested(portfolio?.totalInvested ?? 0);
      setHoldings(portfolio?.holdingsCount ?? 0);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load properties'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <Screen
      scroll
      loading={loading}
      refreshing={refreshing}
      onRefresh={() => load(true)}
      padded={false}
    >
      <FadeIn from="down">
        <LinearGradient
          colors={['#142418', colors.forest, colors.mint]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <Text style={styles.hello}>
            Hello, {user?.name?.split(' ')[0] ?? 'Investor'}
          </Text>
          <Text style={styles.heroTitle}>Discover plots worth owning</Text>
          <Text style={styles.heroBody}>
            Fractional jameen investing — ownership and land upside scale with
            what you put in.
          </Text>

          <View style={styles.stats}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Invested</Text>
              <Text style={styles.statValue}>{formatINR(invested)}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Holdings</Text>
              <Text style={styles.statValue}>{holdings}</Text>
            </View>
            <Pressable
              style={styles.statCard}
              onPress={() =>
                navigation.navigate('MainTabs', { screen: 'Portfolio' })
              }
            >
              <Text style={styles.statLabel}>Portfolio</Text>
              <Text style={styles.statLink}>Open →</Text>
            </Pressable>
          </View>
        </LinearGradient>
      </FadeIn>

      <View style={styles.content}>
        <FadeIn delay={80}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured plots</Text>
            <Text
              style={styles.link}
              onPress={() =>
                navigation.navigate('MainTabs', { screen: 'Explore' })
              }
            >
              See all
            </Text>
          </View>
        </FadeIn>

        {error ? (
          <EmptyState
            title="Could not load listings"
            body={error}
            actionLabel="Retry"
            onAction={() => load(true)}
          />
        ) : null}

        {!error && properties.length === 0 ? (
          <EmptyState
            title="No plots yet"
            body="Pull to refresh once the API has listed land inventory."
            actionLabel="Explore"
            onAction={() =>
              navigation.navigate('MainTabs', { screen: 'Explore' })
            }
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
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: radii.xl,
    borderBottomRightRadius: radii.xl,
  },
  hello: {
    color: 'rgba(250,247,242,0.85)',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  heroTitle: {
    color: colors.cream,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: spacing.sm,
  },
  heroBody: {
    color: 'rgba(250,247,242,0.9)',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  stats: {
    flexDirection: 'row',
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(250,247,242,0.12)',
    borderRadius: radii.md,
    padding: spacing.sm,
  },
  statLabel: {
    color: 'rgba(250,247,242,0.7)',
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  statValue: {
    color: colors.cream,
    fontWeight: '700',
    fontSize: 14,
  },
  statLink: {
    color: colors.cream,
    fontWeight: '700',
    fontSize: 14,
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h2,
  },
  link: {
    color: colors.mint,
    fontWeight: '700',
  },
  error: {
    color: colors.danger,
    marginBottom: spacing.md,
  },
  empty: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  emptyTitle: {
    ...typography.h3,
    marginBottom: spacing.xs,
  },
  emptyBody: {
    ...typography.bodyMuted,
  },
});
