import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { Button } from '../components/Button';
import { FadeIn } from '../components/motion';
import { Screen } from '../components/Screen';
import type { AuthStackParamList } from '../navigation/types';
import { colors, radii, spacing } from '../theme';

type Nav = NativeStackNavigationProp<AuthStackParamList, 'Welcome'>;

export function WelcomeScreen() {
  const navigation = useNavigation<Nav>();

  return (
    <Screen padded={false} edges={['top', 'left', 'right', 'bottom']}>
      <FadeIn style={{ flex: 1.15 }} from="down">
        <LinearGradient
          colors={['#142418', colors.forest, colors.mint]}
          locations={[0, 0.55, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.brandRow}>
            <View style={styles.mark}>
              <Text style={styles.markText}>P</Text>
            </View>
            <Text style={styles.brand}>PropertyStock</Text>
          </View>
          <Text style={styles.tagline}>
            Own a share of jameen and plots — not a high-rise flat. Invest from
            ₹20,000 and grow with the land.
          </Text>
          <View style={styles.chips}>
            <Text style={styles.chip}>Plots & farmland</Text>
            <Text style={styles.chip}>Fractional buys</Text>
            <Text style={styles.chip}>Sell anytime</Text>
          </View>
        </LinearGradient>
      </FadeIn>

      <FadeIn delay={120} style={styles.panel}>
        <Text style={styles.panelTitle}>Start investing in land</Text>
        <Text style={styles.panelBody}>
          Browse plots and jameen, invest proportionally, track appreciation,
          and sell holdings when you want liquidity.
        </Text>

        <Button
          title="Create account"
          onPress={() => navigation.navigate('Register')}
          style={styles.cta}
        />
        <Button
          title="Log in with demo user"
          variant="secondary"
          onPress={() => navigation.navigate('Login')}
        />
      </FadeIn>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flex: 1.15,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
    justifyContent: 'flex-end',
    paddingBottom: spacing.xl + 8,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: spacing.md,
  },
  mark: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(250,247,242,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  markText: {
    color: colors.cream,
    fontWeight: '800',
    fontSize: 18,
  },
  brand: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.cream,
    letterSpacing: -0.7,
  },
  tagline: {
    fontSize: 18,
    lineHeight: 28,
    color: 'rgba(250, 247, 242, 0.92)',
    maxWidth: 340,
    marginBottom: spacing.lg,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    color: colors.cream,
    backgroundColor: 'rgba(250,247,242,0.14)',
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    fontSize: 12,
    fontWeight: '600',
  },
  panel: {
    backgroundColor: colors.cream,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    marginTop: -28,
  },
  panelTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  panelBody: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
    marginBottom: spacing.xl,
  },
  cta: {
    marginBottom: spacing.sm,
  },
});
