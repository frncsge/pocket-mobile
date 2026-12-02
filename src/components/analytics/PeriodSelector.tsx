import { useState } from 'react';
import {
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { colors } from '@/constants/theme';
import type { AnalyticsPeriod } from '@/utils/analytics';

const PERIODS: { value: AnalyticsPeriod; label: string }[] = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
];

const INSET = 3;

interface PeriodSelectorProps {
  value: AnalyticsPeriod;
  onChange: (period: AnalyticsPeriod) => void;
}

export function PeriodSelector({ value, onChange }: PeriodSelectorProps) {
  const [containerWidth, setContainerWidth] = useState(0);

  const selectedIndex = PERIODS.findIndex((p) => p.value === value);
  const segmentWidth =
    containerWidth > 0 ? (containerWidth - INSET * 2) / PERIODS.length : 0;

  const handleLayout = (event: LayoutChangeEvent) => {
    setContainerWidth(event.nativeEvent.layout.width);
  };

  const thumbStyle = useAnimatedStyle(() => {
    return {
      width: segmentWidth,
      transform: [
        {
          translateX: withSpring(selectedIndex * segmentWidth, {
            damping: 22,
            stiffness: 260,
            mass: 0.7,
          }),
        },
      ],
    };
  }, [selectedIndex, segmentWidth]);

  return (
    <View
      onLayout={handleLayout}
      style={styles.container}
      accessibilityRole="tablist"
    >
      {segmentWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[styles.thumb, thumbStyle]}
        />
      )}

      {PERIODS.map((item) => {
        const selected = item.value === value;
        return (
          <Pressable
            key={item.value}
            onPress={() => onChange(item.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={styles.pill}
          >
            <Text
              style={[
                styles.label,
                selected ? styles.labelSelected : styles.labelInactive,
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: INSET,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    position: 'relative',
    height: 44,
    alignItems: 'center',
  },
  thumb: {
    position: 'absolute',
    top: INSET,
    bottom: INSET,
    left: INSET,
    borderRadius: 7,
    backgroundColor: colors.primary,
  },
  pill: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 13,
    letterSpacing: 0.2,
  },
  labelSelected: {
    color: colors.background,
    fontWeight: '700',
  },
  labelInactive: {
    color: colors.muted,
    fontWeight: '500',
  },
});
