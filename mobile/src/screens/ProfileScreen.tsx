import React, { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  listingRequestsApi,
  paymentsApi,
  getErrorMessage,
  type ListingRequest,
} from '../api/client';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { FadeIn, StaggerItem } from '../components/motion';
import { Screen } from '../components/Screen';
import { useAuth } from '../context/AuthContext';
import type { AppStackParamList } from '../navigation/types';
import type { PaymentHistoryItem } from '../types';
import { colors, radii, spacing, typography } from '../theme';
import { formatDate, formatINR, titleCase } from '../utils/format';

type Nav = NativeStackNavigationProp<AppStackParamList>;

export function ProfileScreen() {
  const { user, logout, refreshUser } = useAuth();
  const navigation = useNavigation<Nav>();
  const [requests, setRequests] = useState<ListingRequest[]>([]);
  const [payments, setPayments] = useState<PaymentHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);
      try {
        await refreshUser();
        const [mine, history] = await Promise.all([
          listingRequestsApi.mine(),
          paymentsApi.mine().catch(() => [] as PaymentHistoryItem[]),
        ]);
        setRequests(mine);
        setPayments(history.slice(0, 5));
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [refreshUser],
  );

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => logout(),
      },
    ]);
  };

  return (
    <Screen
      scroll
      loading={loading}
      refreshing={refreshing}
      onRefresh={() => load(true)}
      loadingLabel="Loading profile…"
    >
      <FadeIn>
        <Text style={styles.title}>Profile</Text>
      </FadeIn>

      <FadeIn delay={60}>
        <View style={styles.card}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(user?.name || 'U').slice(0, 1).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          {user?.phone ? <Text style={styles.meta}>{user.phone}</Text> : null}
          <Text style={styles.role}>{titleCase(user?.role ?? 'user')}</Text>
        </View>
      </FadeIn>

      <Button
        title="Request a plot listing"
        variant="copper"
        onPress={() => navigation.navigate('ListProperty')}
        style={styles.listBtn}
      />

      <Text style={styles.section}>Your listing requests</Text>
      {error ? (
        <EmptyState
          title="Could not load profile data"
          body={error}
          actionLabel="Retry"
          onAction={() => load(true)}
        />
      ) : null}

      {!error && requests.length === 0 ? (
        <EmptyState
          title="No listing requests yet"
          body="Only admins can publish plots. Submit a request for review."
          actionLabel="Request listing"
          onAction={() => navigation.navigate('ListProperty')}
        />
      ) : null}

      {requests.map((request, index) => (
        <StaggerItem key={request.id} index={index}>
          <Pressable
            style={styles.listing}
            onPress={() => {
              if (request.status === 'approved' && request.propertyId) {
                navigation.navigate('PropertyDetail', {
                  propertyId: request.propertyId,
                });
              }
            }}
          >
            <View style={styles.listingTop}>
              <Text style={styles.listingTitle}>{request.title}</Text>
              <StatusPill status={request.status} />
            </View>
            <Text style={styles.listingMeta}>
              {request.city}, {request.state} · {formatINR(request.totalValue)}
            </Text>
            <Text style={styles.listingMeta}>
              Submitted {formatDate(request.createdAt)}
            </Text>
            {request.adminNote ? (
              <Text style={styles.note}>Note: {request.adminNote}</Text>
            ) : null}
            {request.status === 'approved' && request.propertyId ? (
              <Text style={styles.link}>View live listing →</Text>
            ) : null}
          </Pressable>
        </StaggerItem>
      ))}

      <Text style={[styles.section, { marginTop: spacing.lg }]}>
        Recent payments
      </Text>
      {payments.length === 0 ? (
        <Text style={styles.empty}>No payments yet.</Text>
      ) : (
        payments.map((payment, index) => (
          <StaggerItem key={payment.id} index={index}>
            <View style={styles.payment}>
              <View style={styles.listingTop}>
                <Text style={styles.paymentOrder} numberOfLines={1}>
                  {payment.orderId}
                </Text>
                <StatusPill status={payment.status} />
              </View>
              <Text style={styles.listingMeta}>
                {formatINR(payment.amount)}
                {payment.createdAt ? ` · ${formatDate(payment.createdAt)}` : ''}
              </Text>
            </View>
          </StaggerItem>
        ))
      )}

      <Button
        title="Log out"
        variant="secondary"
        onPress={onLogout}
        style={styles.logout}
      />
    </Screen>
  );
}

function StatusPill({ status }: { status: string }) {
  const tone =
    status === 'approved' || status === 'success'
      ? styles.pillSuccess
      : status === 'rejected' || status === 'failed'
        ? styles.pillDanger
        : styles.pillPending;

  return (
    <View style={[styles.pill, tone]}>
      <Text style={styles.pillText}>{titleCase(status)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    ...typography.h1,
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
    alignItems: 'flex-start',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  avatarText: {
    color: colors.cream,
    fontWeight: '800',
    fontSize: 18,
  },
  name: {
    ...typography.h2,
  },
  email: {
    ...typography.bodyMuted,
    marginTop: 4,
  },
  meta: {
    ...typography.caption,
    marginTop: 4,
  },
  role: {
    marginTop: spacing.sm,
    color: colors.mint,
    fontWeight: '700',
  },
  listBtn: {
    marginBottom: spacing.lg,
  },
  section: {
    ...typography.h2,
    marginBottom: spacing.sm,
  },
  empty: {
    ...typography.bodyMuted,
    marginBottom: spacing.lg,
  },
  listing: {
    backgroundColor: colors.white,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  listingTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  listingTitle: {
    ...typography.h3,
    flex: 1,
  },
  listingMeta: {
    ...typography.caption,
    marginTop: 4,
  },
  note: {
    ...typography.caption,
    marginTop: 6,
    color: colors.copper,
  },
  link: {
    marginTop: spacing.sm,
    color: colors.mint,
    fontWeight: '700',
  },
  payment: {
    backgroundColor: colors.white,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  paymentOrder: {
    flex: 1,
    fontWeight: '600',
    color: colors.ink,
  },
  pill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillSuccess: {
    backgroundColor: '#D9F2E4',
  },
  pillDanger: {
    backgroundColor: '#F8D9D4',
  },
  pillPending: {
    backgroundColor: colors.sand,
  },
  pillText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.ink,
  },
  logout: {
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
  },
});
