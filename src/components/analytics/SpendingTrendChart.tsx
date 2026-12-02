import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { colors, spacing } from '@/constants/theme';
import {
  formatCompactPeso,
  getPeriodLabel,
  type AnalyticsPeriod,
  type PeriodSummary,
  type TrendBucket,
} from '@/utils/analytics';
import { formatCurrency } from '@/utils/currency';

interface SpendingTrendChartProps {
  buckets: TrendBucket[];
  summary: PeriodSummary;
  period: AnalyticsPeriod;
}

const CHART_HEIGHT = 156;

interface AnimatedBarProps {
  heightPx: number;
  isHighlighted: boolean;
  isDimmed: boolean;
  isEmpty: boolean;
}

function AnimatedBar({
  heightPx,
  isHighlighted,
  isDimmed,
  isEmpty,
}: AnimatedBarProps) {
  const animatedStyle = useAnimatedStyle(() => {
    return {
      height: withSpring(heightPx, {
        damping: 20,
        stiffness: 200,
        mass: 0.8,
      }),
      opacity: withSpring(isDimmed ? 0.3 : 1, {
        damping: 24,
        stiffness: 260,
      }),
    };
  }, [heightPx, isDimmed]);

  return (
    <Animated.View
      style={[
        styles.barFill,
        {
          backgroundColor: isEmpty
            ? colors.border
            : isHighlighted
              ? colors.primary
              : colors.expense,
        },
        animatedStyle,
      ]}
    />
  );
}

export function SpendingTrendChart({
  buckets,
  summary,
  period,
}: SpendingTrendChartProps) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const values = buckets.map((b) => b.expense);
  const maxVal = Math.max(...values, 1);
  const nonZeroCount = values.filter((v) => v > 0).length;
  const average =
    values.length > 0
      ? Math.round(values.reduce((sum, v) => sum + v, 0) / values.length)
      : 0;

  const activeBucket =
    selectedKey !== null
      ? (buckets.find((b) => b.key === selectedKey) ?? null)
      : null;

  const headlineValue =
    activeBucket !== null ? activeBucket.expense : summary.totalExpense;
  const headlineCaption =
    activeBucket !== null
      ? activeBucket.fullLabel
      : `${getPeriodLabel(period)} · ${summary.expenseCount} ${
          summary.expenseCount === 1 ? 'expense' : 'expenses'
        }`;

  const delta = summary.expenseChangePct;
  const deltaIsGood = delta !== null && delta <= 0;

  const avgBottomOffset =
    average > 0
      ? Math.min(CHART_HEIGHT - 16, (average / maxVal) * CHART_HEIGHT)
      : 0;

  return (
    <View style={styles.container}>
      {/* Top Meta Row */}
      <View style={styles.topRow}>
        <Text style={styles.eyebrow}>Total spent</Text>

        {activeBucket !== null ? (
          <Pressable onPress={() => setSelectedKey(null)} hitSlop={10}>
            <Text style={styles.resetText}>Reset</Text>
          </Pressable>
        ) : delta !== null ? (
          <View style={styles.deltaPill}>
            <Text
              style={[
                styles.deltaText,
                { color: deltaIsGood ? colors.income : colors.expense },
              ]}
            >
              {delta > 0 ? `+${delta}%` : `${delta}%`} vs prior
            </Text>
          </View>
        ) : null}
      </View>

      {/* Hero Figure — updates live when tapping a bar */}
      <View style={styles.heroBlock}>
        <Text
          style={styles.heroFigure}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {formatCurrency(headlineValue)}
        </Text>
        <Text style={styles.heroCaption}>{headlineCaption}</Text>
      </View>

      {/* Bar Chart Canvas */}
      <View style={styles.chartArea}>
        {average > 0 && nonZeroCount > 1 && (
          <View
            pointerEvents="none"
            style={[styles.avgLineWrap, { bottom: avgBottomOffset + 26 }]}
          >
            <View style={styles.avgLine} />
            <Text style={styles.avgLabel}>
              avg {formatCompactPeso(average)}
            </Text>
          </View>
        )}

        <View
          style={[
            styles.barsRow,
            buckets.length > 7 && styles.barsRowCompact,
          ]}
        >
          {buckets.map((bucket) => {
            const val = bucket.expense;
            const heightPx =
              val > 0 ? Math.max((val / maxVal) * CHART_HEIGHT, 8) : 3;
            const isSelected = activeBucket?.key === bucket.key;
            const isDimmed = activeBucket !== null && !isSelected;

            return (
              <Pressable
                key={bucket.key}
                onPress={() =>
                  setSelectedKey(isSelected ? null : bucket.key)
                }
                style={styles.barColumn}
                accessibilityRole="button"
                accessibilityLabel={`${bucket.fullLabel}: ${formatCurrency(val)}`}
              >
                <View style={styles.barSlot}>
                  <AnimatedBar
                    heightPx={heightPx}
                    isHighlighted={isSelected}
                    isDimmed={isDimmed}
                    isEmpty={val === 0}
                  />
                </View>

                <Text
                  style={[
                    styles.xLabel,
                    isSelected && styles.xLabelSelected,
                  ]}
                  numberOfLines={1}
                >
                  {bucket.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eyebrow: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  deltaPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 6,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  deltaText: {
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  resetText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  heroBlock: {
    gap: spacing.xs,
  },
  heroFigure: {
    color: colors.text,
    fontSize: 40,
    fontWeight: '700',
    letterSpacing: -1.2,
    fontVariant: ['tabular-nums'],
  },
  heroCaption: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '500',
  },
  chartArea: {
    position: 'relative',
    height: CHART_HEIGHT + 28,
    marginTop: spacing.xs,
  },
  avgLineWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
  },
  avgLine: {
    flex: 1,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
  },
  avgLabel: {
    color: colors.muted,
    backgroundColor: colors.background,
    fontSize: 10,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    paddingLeft: 6,
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: CHART_HEIGHT + 28,
    gap: spacing.sm,
    zIndex: 2,
  },
  barsRowCompact: {
    gap: spacing.xs,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
  },
  barSlot: {
    flex: 1,
    width: '100%',
    maxWidth: 32,
    justifyContent: 'flex-end',
  },
  barFill: {
    width: '100%',
    borderRadius: 5,
  },
  xLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '500',
    marginTop: 10,
  },
  xLabelSelected: {
    color: colors.primary,
    fontWeight: '700',
  },
});
