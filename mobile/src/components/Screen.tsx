import React from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../theme';
import { PulseLoader, ScreenEnter } from './motion';

interface ScreenProps {
  children?: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  refreshing?: boolean;
  onRefresh?: () => void;
  loading?: boolean;
  loadingLabel?: string;
  edges?: ('top' | 'right' | 'bottom' | 'left')[];
}

export function Screen({
  children,
  scroll = false,
  padded = true,
  style,
  contentStyle,
  refreshing = false,
  onRefresh,
  loading = false,
  loadingLabel = 'Loading…',
  edges = ['top', 'left', 'right'],
}: ScreenProps) {
  if (loading) {
    return (
      <SafeAreaView style={[styles.safe, style]} edges={edges}>
        <PulseLoader label={loadingLabel} />
      </SafeAreaView>
    );
  }

  if (scroll) {
    return (
      <SafeAreaView style={[styles.safe, style]} edges={edges}>
        <ScreenEnter>
          <ScrollView
            contentContainerStyle={[
              padded && styles.padded,
              styles.scrollContent,
              contentStyle,
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            refreshControl={
              onRefresh ? (
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  tintColor={colors.mint}
                />
              ) : undefined
            }
          >
            {children}
          </ScrollView>
        </ScreenEnter>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, style]} edges={edges}>
      <ScreenEnter style={[padded && styles.padded, styles.fill, contentStyle]}>
        {children}
      </ScreenEnter>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  fill: {
    flex: 1,
  },
  padded: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
