import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { getErrorMessage, paymentsApi } from '../api/client';
import { Button } from '../components/Button';
import { FadeIn } from '../components/motion';
import { Screen } from '../components/Screen';
import type { AppStackParamList } from '../navigation/types';
import { colors, radii, spacing, typography } from '../theme';
import { formatINR, formatOwnership } from '../utils/format';

type Route = RouteProp<AppStackParamList, 'PaymentResult'>;
type Nav = NativeStackNavigationProp<AppStackParamList, 'PaymentResult'>;

export function PaymentResultScreen() {
  const { params } = useRoute<Route>();
  const navigation = useNavigation<Nav>();
  const [status, setStatus] = useState(params.status ?? 'pending');
  const [message, setMessage] = useState(params.message);
  const [verifying, setVerifying] = useState(false);

  const isSuccess = status === 'success';
  const isPending = status === 'pending';

  const verify = useCallback(async () => {
    if (!params.orderId) return;
    setVerifying(true);
    try {
      const result = await paymentsApi.verify(params.orderId);
      if (result.status === 'success') {
        setStatus('success');
        setMessage('Payment verified. Your land share is now active.');
      } else if (result.status === 'pending' || result.status === 'created') {
        setStatus('pending');
        setMessage('Payment is still processing. Try verify again in a moment.');
      } else {
        setStatus('failed');
        setMessage('Payment verification failed.');
      }
    } catch (err) {
      setStatus('failed');
      setMessage(getErrorMessage(err));
    } finally {
      setVerifying(false);
    }
  }, [params.orderId]);

  useEffect(() => {
    if ((params.autoVerify || params.status === 'pending') && params.orderId) {
      verify();
    }
  }, [params.autoVerify, params.orderId, params.status, verify]);

  return (
    <Screen>
      <FadeIn>
        <View style={styles.card}>
          <View
            style={[
              styles.badge,
              isSuccess && styles.badgeSuccess,
              status === 'failed' && styles.badgeFailed,
              isPending && styles.badgePending,
            ]}
          >
            <Text style={styles.badgeText}>
              {isSuccess ? 'Success' : isPending ? 'Pending' : 'Failed'}
            </Text>
          </View>

          <Text style={styles.title}>
            {isSuccess
              ? 'Investment confirmed'
              : isPending
                ? 'Awaiting payment'
                : 'Payment unsuccessful'}
          </Text>
          <Text style={styles.message}>
            {message ??
              (isSuccess
                ? 'Your fractional ownership is now in your portfolio.'
                : 'Something went wrong with this payment.')}
          </Text>

          {params.propertyTitle ? (
            <Detail label="Plot" value={params.propertyTitle} />
          ) : null}
          {params.amount != null ? (
            <Detail label="Amount" value={formatINR(params.amount)} />
          ) : null}
          {params.ownershipPercent != null ? (
            <Detail
              label="Ownership"
              value={formatOwnership(params.ownershipPercent)}
            />
          ) : null}
          {params.orderId ? (
            <Detail label="Order ID" value={params.orderId} />
          ) : null}
        </View>
      </FadeIn>

      {isPending && params.orderId ? (
        <Button
          title="Verify payment"
          onPress={verify}
          loading={verifying}
          style={styles.btn}
        />
      ) : null}

      <Button
        title="View portfolio"
        onPress={() =>
          navigation.navigate('MainTabs', { screen: 'Portfolio' })
        }
        style={styles.btn}
      />
      <Button
        title="Browse more plots"
        variant="secondary"
        onPress={() => navigation.navigate('MainTabs', { screen: 'Explore' })}
        style={styles.btn}
      />
      <Button
        title="Back to home"
        variant="ghost"
        onPress={() => navigation.popToTop()}
      />
    </Screen>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detail}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radii.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    marginBottom: spacing.md,
    backgroundColor: colors.sand,
  },
  badgeSuccess: {
    backgroundColor: '#D9F2E4',
  },
  badgeFailed: {
    backgroundColor: '#F8D9D4',
  },
  badgePending: {
    backgroundColor: '#F5E6D4',
  },
  badgeText: {
    fontWeight: '700',
    color: colors.ink,
    fontSize: 12,
  },
  title: {
    ...typography.h1,
    marginBottom: spacing.sm,
  },
  message: {
    ...typography.bodyMuted,
    marginBottom: spacing.lg,
  },
  detail: {
    marginBottom: spacing.sm,
  },
  detailLabel: {
    ...typography.caption,
  },
  detailValue: {
    fontWeight: '600',
    color: colors.ink,
    marginTop: 2,
  },
  btn: {
    marginBottom: spacing.sm,
  },
});
