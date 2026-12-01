import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import {
  getErrorMessage,
  paymentsApi,
  propertiesApi,
} from '../api/client';
import { Button } from '../components/Button';
import { FadeIn } from '../components/motion';
import { ImageSlider } from '../components/ImageSlider';
import { Input } from '../components/Input';
import { Screen } from '../components/Screen';
import { PAYMENT_RETURN_URL } from '../config';
import type { AppStackParamList } from '../navigation/types';
import type { Property } from '../types';
import { colors, radii, spacing, typography } from '../theme';
import {
  formatINR,
  formatINRPrecise,
  formatNumber,
  formatOwnership,
  formatPercent,
  fundedPercent,
  titleCase,
} from '../utils/format';

type Route = RouteProp<AppStackParamList, 'PropertyDetail'>;
type Nav = NativeStackNavigationProp<AppStackParamList, 'PropertyDetail'>;

WebBrowser.maybeCompleteAuthSession();

export function PropertyDetailScreen() {
  const { params } = useRoute<Route>();
  const navigation = useNavigation<Nav>();
  const [property, setProperty] = useState<Property | null>(null);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await propertiesApi.get(params.propertyId);
      setProperty(data);
      setAmount(String(Math.round(Number(data.minInvestment))));
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err), [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } finally {
      setLoading(false);
    }
  }, [navigation, params.propertyId]);

  React.useEffect(() => {
    load();
  }, [load]);

  const amountNum = Number(amount) || 0;
  const totalValue = Number(property?.totalValue ?? 0);
  const expectedRate = Number(property?.expectedReturnPercent ?? 0);

  const preview = useMemo(() => {
    if (!totalValue || amountNum <= 0) {
      return { ownership: 0, expectedReturn: 0 };
    }
    return {
      ownership: (amountNum / totalValue) * 100,
      expectedReturn: (amountNum * expectedRate) / 100,
    };
  }, [amountNum, totalValue, expectedRate]);

  const goToResult = (payload: AppStackParamList['PaymentResult']) => {
    navigation.replace('PaymentResult', payload);
  };

  const onInvest = async () => {
    if (!property) return;
    const min = Number(property.minInvestment);
    const available = Number(property.availableValue);

    if (amountNum < min) {
      Alert.alert('Too low', `Minimum investment is ${formatINR(min)}`);
      return;
    }
    if (amountNum > available) {
      Alert.alert('Too high', `Only ${formatINR(available)} is available`);
      return;
    }

    setPaying(true);
    try {
      const order = await paymentsApi.buy({
        propertyId: property.id,
        amount: amountNum,
        platform: 'mobile',
      });

      if (order.mockMode) {
        const result = await paymentsApi.mockComplete(order.orderId);
        goToResult({
          status: result.status === 'success' ? 'success' : 'failed',
          orderId: order.orderId,
          amount: amountNum,
          propertyTitle: property.title,
          ownershipPercent: order.ownershipPercent,
          message:
            result.status === 'success'
              ? 'Mock payment completed. Your land share is now active.'
              : 'Payment could not be completed.',
        });
        return;
      }

      const checkoutUrl =
        order.checkoutUrl ||
        `https://sandbox.cashfree.com/pg/view/sessions/checkout?session_id=${encodeURIComponent(order.paymentSessionId)}`;

      const browserResult = await WebBrowser.openAuthSessionAsync(
        checkoutUrl,
        PAYMENT_RETURN_URL,
      );

      let returnedOrderId = order.orderId;
      if (browserResult.type === 'success' && browserResult.url) {
        const parsed = Linking.parse(browserResult.url);
        const fromUrl =
          (parsed.queryParams?.order_id as string | undefined) ||
          (parsed.queryParams?.orderId as string | undefined);
        if (fromUrl) returnedOrderId = fromUrl;
      }

      goToResult({
        status: 'pending',
        orderId: returnedOrderId,
        amount: amountNum,
        propertyTitle: property.title,
        ownershipPercent: order.ownershipPercent,
        autoVerify: true,
        message:
          browserResult.type === 'success'
            ? 'Returned from Cashfree. Verifying payment…'
            : 'Finish payment if needed, then we will verify your order.',
      });
    } catch (err) {
      Alert.alert('Payment failed', getErrorMessage(err));
    } finally {
      setPaying(false);
    }
  };

  if (!property && loading) {
    return <Screen loading loadingLabel="Loading plot details…" />;
  }

  if (!property) {
    return (
      <Screen>
        <Text style={styles.error}>Property not found</Text>
        <Button title="Go back" onPress={() => navigation.goBack()} />
      </Screen>
    );
  }

  const funded = fundedPercent(property.totalValue, property.availableValue);
  const exampleAmount = Math.max(Number(property.minInvestment) || 25000, 25000);

  return (
    <Screen scroll padded={false}>
      <ImageSlider images={property.images} fallbackLabel={property.city} />

      <FadeIn>
        <View style={styles.body}>
          <Text style={styles.type}>{titleCase(property.type)}</Text>
          <Text style={styles.title}>{property.title}</Text>
          <Text style={styles.location}>
            {property.address}
            {property.pincode ? ` · ${property.pincode}` : ''}
            {`\n${property.city}, ${property.state}`}
          </Text>

          <View style={styles.stats}>
            <Stat label="Total value" value={formatINR(property.totalValue)} />
            <Stat
              label="Expected return"
              value={formatPercent(property.expectedReturnPercent)}
              accent
            />
            <Stat label="Available" value={formatINR(property.availableValue)} />
            <Stat label="Min invest" value={formatINR(property.minInvestment)} />
          </View>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.min(funded, 100)}%` }]} />
          </View>
          <Text style={styles.progressText}>{funded.toFixed(0)}% funded</Text>

          <Text style={styles.section}>About this land</Text>
          <Text style={styles.description}>{property.description}</Text>

          {(property.areaSqft || property.bedrooms || property.bathrooms) && (
            <View style={styles.facts}>
              {property.areaSqft ? (
                <Text style={styles.fact}>
                  {formatNumber(property.areaSqft)} sqft
                </Text>
              ) : null}
              {property.bedrooms ? (
                <Text style={styles.fact}>{property.bedrooms} beds</Text>
              ) : null}
              {property.bathrooms ? (
                <Text style={styles.fact}>{property.bathrooms} baths</Text>
              ) : null}
            </View>
          )}

          {property.amenities && property.amenities.length > 0 ? (
            <View style={styles.amenitiesBlock}>
              <Text style={styles.section}>Highlights</Text>
              <View style={styles.amenities}>
                {property.amenities.map((item) => (
                  <Text key={item} style={styles.amenity}>
                    {item}
                  </Text>
                ))}
              </View>
            </View>
          ) : null}

          <View style={styles.investBox}>
            <Text style={styles.section}>Invest now</Text>
            <Text style={styles.investHint}>
              Example: {formatINR(exampleAmount)} of {formatINR(totalValue)} ={' '}
              {totalValue
                ? formatOwnership((exampleAmount / totalValue) * 100)
                : '0%'}{' '}
              ownership of this plot.
            </Text>

            <Input
              label="Investment amount (₹)"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
              placeholder={String(property.minInvestment)}
            />

            <View style={styles.preview}>
              <View style={styles.previewRow}>
                <Text style={styles.previewLabel}>Your ownership</Text>
                <Text style={styles.previewValue}>
                  {formatOwnership(preview.ownership)}
                </Text>
              </View>
              <View style={styles.previewRow}>
                <Text style={styles.previewLabel}>Expected annual return</Text>
                <Text style={[styles.previewValue, { color: colors.copper }]}>
                  {formatINRPrecise(preview.expectedReturn)}
                </Text>
              </View>
            </View>

            <Button
              title="Continue to payment"
              onPress={onInvest}
              loading={paying}
              disabled={property.status !== 'listed'}
            />
            {property.status !== 'listed' ? (
              <Text style={styles.unavailable}>
                This listing is not open for investment (
                {titleCase(property.status)}).
              </Text>
            ) : null}
          </View>
        </View>
      </FadeIn>
    </Screen>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, accent && { color: colors.copper }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    padding: spacing.md,
  },
  type: {
    color: colors.mint,
    fontWeight: '700',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: {
    ...typography.h1,
    marginTop: spacing.xs,
  },
  location: {
    ...typography.bodyMuted,
    marginBottom: spacing.md,
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  stat: {
    width: '48%',
    backgroundColor: colors.white,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  statLabel: {
    ...typography.caption,
  },
  statValue: {
    marginTop: 4,
    fontWeight: '700',
    color: colors.ink,
    fontSize: 16,
  },
  progressTrack: {
    height: 8,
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
    marginBottom: spacing.lg,
  },
  section: {
    ...typography.h2,
    marginBottom: spacing.sm,
  },
  description: {
    ...typography.body,
    marginBottom: spacing.md,
  },
  facts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  fact: {
    backgroundColor: colors.sand,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radii.sm,
    fontWeight: '600',
    color: colors.ink,
  },
  amenitiesBlock: {
    marginBottom: spacing.lg,
  },
  amenities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  amenity: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radii.sm,
    color: colors.ink,
    fontSize: 13,
    fontWeight: '600',
  },
  investBox: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.xl,
  },
  investHint: {
    ...typography.caption,
    marginBottom: spacing.md,
  },
  preview: {
    backgroundColor: colors.sand,
    borderRadius: radii.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  previewLabel: {
    ...typography.bodyMuted,
  },
  previewValue: {
    fontWeight: '700',
    color: colors.ink,
  },
  unavailable: {
    marginTop: spacing.sm,
    color: colors.danger,
    textAlign: 'center',
  },
  error: {
    color: colors.danger,
    marginBottom: spacing.md,
  },
});
