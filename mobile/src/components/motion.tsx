import React, { useEffect } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { colors } from '../theme';

const ease = Easing.bezier(0.22, 1, 0.36, 1);

export function FadeIn({
  children,
  delay = 0,
  style,
  from = 'up',
}: {
  children: React.ReactNode;
  delay?: number;
  style?: StyleProp<ViewStyle>;
  from?: 'up' | 'down';
}) {
  const reduce = useReducedMotion();
  if (reduce) {
    return <Animated.View style={style}>{children}</Animated.View>;
  }

  const entering =
    from === 'down'
      ? FadeInDown.delay(delay).duration(420).easing(ease)
      : FadeInUp.delay(delay).duration(420).easing(ease);

  return (
    <Animated.View entering={entering} style={style}>
      {children}
    </Animated.View>
  );
}

export function StaggerItem({
  children,
  index = 0,
  style,
}: {
  children: React.ReactNode;
  index?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <FadeIn delay={Math.min(index * 70, 420)} style={style}>
      {children}
    </FadeIn>
  );
}

export function PulseLoader({ label }: { label?: string }) {
  const reduce = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reduce) return;
    progress.value = withRepeat(
      withTiming(1, { duration: 1100, easing: ease }),
      -1,
      false,
    );
  }, [progress, reduce]);

  const ringStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.5, 1], [0.35, 1, 0.35]),
    transform: [
      {
        rotate: `${progress.value * 360}deg`,
      },
    ],
  }));

  const barStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: interpolate(progress.value, [0, 1], [-48, 96]),
      },
    ],
  }));

  return (
    <Animated.View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 14,
      }}
    >
      <Animated.View
        style={[
          {
            width: 36,
            height: 36,
            borderRadius: 18,
            borderWidth: 2.5,
            borderColor: 'rgba(31,138,122,0.22)',
            borderTopColor: colors.mint,
          },
          ringStyle,
        ]}
      />
      <Animated.View
        style={{
          width: 120,
          height: 3,
          borderRadius: 999,
          overflow: 'hidden',
          backgroundColor: 'rgba(31,138,122,0.14)',
        }}
      >
        <Animated.View
          style={[
            {
              width: 48,
              height: '100%',
              borderRadius: 999,
              backgroundColor: colors.mint,
            },
            barStyle,
          ]}
        />
      </Animated.View>
      {label ? (
        <Animated.Text
          style={{ color: colors.muted, fontSize: 14, marginTop: 2 }}
        >
          {label}
        </Animated.Text>
      ) : null}
    </Animated.View>
  );
}

export function useFocusGlow(active: boolean) {
  const reduce = useReducedMotion();
  const focused = useSharedValue(active ? 1 : 0);

  useEffect(() => {
    focused.value = withTiming(active ? 1 : 0, {
      duration: reduce ? 0 : 220,
      easing: ease,
    });
  }, [active, focused, reduce]);

  const animatedStyle = useAnimatedStyle(() => ({
    borderColor: focused.value > 0.5 ? colors.mint : colors.border,
    transform: [
      {
        translateY: interpolate(focused.value, [0, 1], [0, -1]),
      },
    ],
    shadowOpacity: interpolate(focused.value, [0, 1], [0, 0.12]),
    shadowRadius: interpolate(focused.value, [0, 1], [0, 10]),
    shadowColor: colors.forest,
    shadowOffset: { width: 0, height: 6 },
    elevation: focused.value > 0.5 ? 3 : 0,
  }));

  return animatedStyle;
}

export function ScreenEnter({
  children,
  delay = 0,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const reduce = useReducedMotion();
  const opacity = useSharedValue(reduce ? 1 : 0);
  const translateY = useSharedValue(reduce ? 0 : 16);

  useEffect(() => {
    if (reduce) return;
    opacity.value = withDelay(delay, withTiming(1, { duration: 380, easing: ease }));
    translateY.value = withDelay(
      delay,
      withTiming(0, { duration: 420, easing: ease }),
    );
  }, [delay, opacity, reduce, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[{ flex: 1 }, animatedStyle, style]}>
      {children}
    </Animated.View>
  );
}
