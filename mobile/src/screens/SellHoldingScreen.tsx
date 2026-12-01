import React, { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { getErrorMessage, investmentsApi } from '../api/client';
import { Button } from '../components/Button';
import { FadeIn } from '../components/motion';
import { Input } from '../components/Input';
import { Screen } from '../components/Screen';
import type { AppStackParamList } from '../navigation/types';
import type { Investment } from '../types';
import { colors, radii, spacing, typography } from '../theme';
import {
  formatINR,
  formatOwnership,
  formatPercent,
} from '../utils/format';

type Route = RouteProp<AppStackParamList, 'SellHolding'>;
type Nav = NativeStackNavigationProp<AppStackParamList, 'SellHolding'>;

export function SellHoldingScreen() {
  const { params } = useRoute<Route>();
  const navigation = useNavigation<Nav>();
  const [investment, setInvestment] = useState<Investment | null>(null);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [selling, setSelling] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await investmentsApi.get(params.investmentId);
      setInvestment(data);
      setAmount(String(Math.round(Number(data.amount))));
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err), [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } finally {
      setLoading(false);
    }
  }, [navigation, params.investmentId]);

  React.useEffect(() => {
    load();
  }, [load]);

  const onSell = async () => {
    if (!investment) return;
    const sellAmount = Number(amount);
    const held = Number(investment.amount);

    if (!sellAmount || sellAmount < 1000) {
      Alert.alert('Invalid amount', 'Minimum sell amount is ₹1,000.');
      return;
    }
    if (sellAmount > held) {
      Alert.alert('Too high', `You only hold ${formatINR(held)}.`);
      return;
    }

    Alert.alert(
      'Confirm sale',
      `Sell ${formatINR(sellAmount)} of your holding in ${investment.property?.title ?? 'this property'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sell',
          style: 'destructive',
          onPress: async () => {
            setSelling(true);
            try {
              await investmentsApi.sell(investment.id, sellAmount);
              Alert.alert('Sold', 'Your holding has been updated.', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (err) {
              Alert.alert('Sale failed', getErrorMessage(err));
            } finally {
              setSelling(false);
            }
          },
        },
      ],
    );
  };

  if (loading || !investment) {
    return <Screen loading loadingLabel="Loading holding…" />;
  }

  const held = Number(investment.amount);
  const totalValue = Number(investment.property?.totalValue ?? 0);
  const sellNum = Number(amount) || 0;
  const remaining = Math.max(0, held - sellNum);
  const remainingOwnership =
    totalValue > 0 ? (remaining / totalValue) * 100 : 0;

  return (
    <Screen scroll>
      <FadeIn>
        <Text style={styles.title}>Sell holding</Text>
        <Text style={styles.subtitle}>
          {investment.property?.title ?? 'Property'}
        </Text>
      </FadeIn>

      <View style={styles.card}>
        <Row label="Current holding" value={formatINR(investment.amount)} />
        <Row
          label="Ownership"
          value={formatOwnership(investment.ownershipPercent)}
        />
        <Row
          label="Expected return"
          value={formatPercent(investment.property?.expectedReturnPercent)}
        />
      </View>

      <Input
        label="Amount to sell (₹)"
        keyboardType="numeric"
        value={amount}
        onChangeText={setAmount}
        hint={`Maximum ${formatINR(held)}`}
      />

      <View style={styles.preview}>
        <Row label="Remaining holding" value={formatINR(remaining)} />
        <Row
          label="Remaining ownership"
          value={formatOwnership(remainingOwnership)}
        />
      </View>

      <Button
        title="Sell"
        variant="danger"
        onPress={onSell}
        loading={selling}
        disabled={investment.status !== 'active'}
      />
      <Button
        title="Cancel"
        variant="ghost"
        onPress={() => navigation.goBack()}
        style={{ marginTop: spacing.sm }}
      />
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    ...typography.h1,
    marginTop: spacing.sm,
  },
  subtitle: {
    ...typography.bodyMuted,
    marginBottom: spacing.lg,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  preview: {
    backgroundColor: colors.sand,
    borderRadius: radii.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  rowLabel: {
    ...typography.bodyMuted,
  },
  rowValue: {
    fontWeight: '700',
    color: colors.ink,
  },
});
