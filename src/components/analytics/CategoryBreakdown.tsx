import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '@/constants/theme';
import type { CategoryBreakdownItem } from '@/utils/analytics';
import { formatCurrency } from '@/utils/currency';

const CATEGORY_SWATCHES: Record<string, string> = {
  Food: colors.primary,
  Transportation: colors.secondary,
  Shopping: colors.expense,
  Entertainment: '#8FBCE6',
  Bills: '#E8C496',
  Health: colors.income,
  Other: colors.muted,
};

function getSwatch(category: string): string {
  return CATEGORY_SWATCHES[category] ?? colors.muted;
}

interface CategoryBreakdownProps {
  items: CategoryBreakdownItem[];
  totalExpense: number;
}

export function CategoryBreakdown({
  items,
  totalExpense,
}: CategoryBreakdownProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>By Category</Text>
        <Text style={styles.totalText}>{formatCurrency(totalExpense)}</Text>
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>No spending yet</Text>
          <Text style={styles.emptySubtitle}>
            Expenses added in this period will appear broken down by category.
          </Text>
        </View>
      ) : (
        <>
          {/* Proportional Segmented Bar */}
          <View style={styles.segmentedBar}>
            {items.map((item) => {
              const swatch = getSwatch(item.category);
              const dimmed =
                selectedCategory !== null &&
                selectedCategory !== item.category;

              return (
                <Pressable
                  key={item.category}
                  onPress={() =>
                    setSelectedCategory(
                      selectedCategory === item.category
                        ? null
                        : item.category,
                    )
                  }
                  style={[
                    styles.segment,
                    {
                      flex: Math.max(item.percentage, 3),
                      backgroundColor: swatch,
                      opacity: dimmed ? 0.25 : 1,
                    },
                  ]}
                  accessibilityLabel={`${item.category} ${Math.round(item.percentage)}%`}
                />
              );
            })}
          </View>

          {/* Editorial Category Rows */}
          <View style={styles.list}>
            {items.map((item, idx) => {
              const swatch = getSwatch(item.category);
              const isSelected = selectedCategory === item.category;
              const isDimmed = selectedCategory !== null && !isSelected;

              return (
                <Pressable
                  key={item.category}
                  onPress={() =>
                    setSelectedCategory(isSelected ? null : item.category)
                  }
                  style={({ pressed }) => [
                    styles.row,
                    idx < items.length - 1 && styles.rowBorder,
                    isSelected && styles.rowSelected,
                    (isDimmed || pressed) && {
                      opacity: pressed ? 0.65 : 0.4,
                    },
                  ]}
                >
                  <View style={styles.rowLeft}>
                    <View
                      style={[styles.dot, { backgroundColor: swatch }]}
                    />
                    <View style={styles.nameBlock}>
                      <Text style={styles.categoryName} numberOfLines={1}>
                        {item.category}
                      </Text>
                      <Text style={styles.countText}>
                        {item.count} {item.count === 1 ? 'item' : 'items'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.rowRight}>
                    <Text style={styles.amount}>
                      {formatCurrency(item.total)}
                    </Text>
                    <Text style={styles.pctText}>
                      {Math.round(item.percentage)}%
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  totalText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  emptyBox: {
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  emptySubtitle: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
  },
  segmentedBar: {
    flexDirection: 'row',
    height: 8,
    gap: 3,
  },
  segment: {
    height: '100%',
    borderRadius: 3,
  },
  list: {
    marginTop: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 54,
    paddingVertical: 10,
    paddingHorizontal: spacing.sm,
    marginHorizontal: -spacing.sm,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowSelected: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderBottomColor: 'transparent',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
    paddingRight: spacing.md,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  nameBlock: {
    flex: 1,
    gap: 2,
  },
  categoryName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  countText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '500',
  },
  rowRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  amount: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  pctText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
});
