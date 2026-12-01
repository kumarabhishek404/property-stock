import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { investmentsApi, getErrorMessage } from '../api/client';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { FadeIn, StaggerItem } from '../components/motion';
import { Screen } from '../components/Screen';
import type { AppStackParamList } from '../navigation/types';
import type { PortfolioSummary } from '../types';
import { colors, radii, spacing, typography } from '../theme';
import {
  formatINR,
  formatINRPrecise,
  formatOwnership,
  titleCase,
} from '../utils/format';

type Nav = NativeStackNavigationProp<AppStackParamList>;

export function PortfolioScreen() {
  const navigation = useNavigation<Nav>();
  const [portfolio, setPortfolio] = useState<PortfolioSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const data = await investmentsApi.portfolio();
      setPortfolio(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load portfolio'));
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

  const active =
    portfolio?.investments.filter((i) => i.status === 'active') ?? [];
  const sold =
    portfolio?.investments.filter((i) => i.status === 'sold') ?? [];

  return (
    <Screen
      scroll
      loading={loading}
      refreshing={refreshing}
      onRefresh={() => load(true)}
      padded={false}
      loadingLabel="Loading portfolio…"
    >
      <FadeIn from="down">
        <LinearGradient
          colors={[colors.ink, colors.forest]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <Text style={styles.heroLabel}>Your land portfolio</Text>
          <Text style={styles.heroValue}>
            {formatINR(portfolio?.totalInvested ?? 0)}
          </Text>
          <Text style={styles.heroSub}>
            Expected annual return{' '}
            {formatINRPrecise(portfolio?.expectedAnnualReturn ?? 0)}
          </Text>
          <View style={styles.statRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>
                {portfolio?.holdingsCount ?? 0}
              </Text>
              <Text style={styles.statLabel}>Active holdings</Text>
            </View>
          </View>
        </LinearGradient>
      </FadeIn>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Active holdings</Text>
        {error ? (
          <EmptyState
            title="Could not load portfolio"
            body={error}
            actionLabel="Retry"
            onAction={() => load(true)}
          />
        ) : null}

        {active.length === 0 && !error ? (
          <EmptyState
            title="No investments yet"
            body="Explore listed plots and invest fractionally to build your jameen portfolio."
            actionLabel="Explore plots"
            onAction={() =>
              navigation.navigate('MainTabs', { screen: 'Explore' })
            }
          />
        ) : null}

        {active.map((investment, index) => (
          <StaggerItem key={investment.id} index={index}>
            <View style={styles.card}>
              <Pressable
                onPress={() =>
                  navigation.navigate('PropertyDetail', {
                    propertyId: investment.propertyId,
                  })
                }
              >
                <View style={styles.cardTop}>
                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {investment.property?.title ?? 'Property'}
                  </Text>
                  <Text style={styles.status}>
                    {titleCase(investment.status)}
                  </Text>
                </View>
                <Text style={styles.location}>
                  {investment.property?.city}
                  {investment.property?.state
                    ? `, ${investment.property.state}`
                    : ''}
                </Text>
                <View style={styles.metrics}>
                  <View>
                    <Text style={styles.metaLabel}>Invested</Text>
                    <Text style={styles.metaValue}>
                      {formatINR(investment.amount)}
                    </Text>
                  </View>
                  <View style={styles.alignEnd}>
                    <Text style={styles.metaLabel}>Ownership</Text>
                    <Text style={styles.metaValue}>
                      {formatOwnership(investment.ownershipPercent)}
                    </Text>
                  </View>
                </View>
              </Pressable>
              <View style={styles.actions}>
                <Button
                  title="View plot"
                  variant="secondary"
                  onPress={() =>
                    navigation.navigate('PropertyDetail', {
                      propertyId: investment.propertyId,
                    })
                  }
                  style={styles.actionBtn}
                />
                <Button
                  title="Sell"
                  variant="copper"
                  onPress={() =>
                    navigation.navigate('SellHolding', {
                      investmentId: investment.id,
                    })
                  }
                  style={styles.actionBtn}
                />
              </View>
            </View>
          </StaggerItem>
        ))}

        {sold.length > 0 ? (
          <>
            <Text style={[styles.sectionTitle, { marginTop: spacing.lg }]}>
              Sold / closed
            </Text>
            {sold.map((investment, index) => (
              <StaggerItem key={investment.id} index={index}>
                <Pressable
                  style={styles.cardMuted}
                  onPress={() =>
                    navigation.navigate('PropertyDetail', {
                      propertyId: investment.propertyId,
                    })
                  }
                >
                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {investment.property?.title ?? 'Property'}
                  </Text>
                  <Text style={styles.listingMeta}>
                    {formatINR(investment.amount)} ·{' '}
                    {titleCase(investment.status)}
                  </Text>
                </Pressable>
              </StaggerItem>
            ))}
          </>
        ) : null}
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
  heroLabel: {
    color: 'rgba(250,247,242,0.8)',
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  heroValue: {
    color: colors.cream,
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  heroSub: {
    color: 'rgba(250,247,242,0.85)',
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  statRow: {
    flexDirection: 'row',
  },
  stat: {
    backgroundColor: 'rgba(250,247,242,0.12)',
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  statValue: {
    color: colors.cream,
    fontWeight: '700',
    fontSize: 18,
  },
  statLabel: {
    color: 'rgba(250,247,242,0.75)',
    fontSize: 12,
  },
  content: {
    padding: spacing.md,
  },
  sectionTitle: {
    ...typography.h2,
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  cardMuted: {
    backgroundColor: colors.sand,
    borderRadius: radii.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardTitle: {
    ...typography.h3,
    flex: 1,
  },
  status: {
    color: colors.success,
    fontWeight: '700',
    fontSize: 12,
  },
  location: {
    ...typography.caption,
    marginTop: 2,
    marginBottom: spacing.md,
  },
  metrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  alignEnd: {
    alignItems: 'flex-end',
  },
  metaLabel: {
    ...typography.caption,
  },
  metaValue: {
    fontWeight: '700',
    color: colors.ink,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  actionBtn: {
    flex: 1,
    minHeight: 44,
  },
  listingMeta: {
    ...typography.caption,
    marginTop: 4,
  },
});
