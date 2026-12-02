import type { Transaction } from '@/types/transaction';
import { formatCurrency } from '@/utils/currency';
import { localDate } from '@/utils/dates';

export type AnalyticsPeriod = 'week' | 'month' | 'year';

export interface PeriodSummary {
  /** All amounts in integer centavos */
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  savingsRate: number;
  expenseChangePct: number | null;
  expenseCount: number;
  transactionCount: number;
}

export interface TrendBucket {
  key: string;
  label: string;
  fullLabel: string;
  /** Integer centavos (expenses only) */
  expense: number;
}

export interface CategoryBreakdownItem {
  category: string;
  /** Integer centavos */
  total: number;
  percentage: number;
  count: number;
}

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function addDays(base: Date, deltaDays: number): Date {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + deltaDays);
  return d;
}

function getMondayOfWeek(base: Date): Date {
  const offsetFromMonday = (base.getDay() + 6) % 7;
  return addDays(base, -offsetFromMonday);
}

export function getPeriodBounds(
  period: AnalyticsPeriod,
  now: Date = new Date(),
): { start: string; end: string; prevStart: string; prevEnd: string } {
  if (period === 'week') {
    const monday = getMondayOfWeek(now);
    const start = localDate(monday);
    const end = localDate(addDays(monday, 6));
    const prevStart = localDate(addDays(monday, -7));
    const prevEnd = localDate(addDays(monday, -1));
    return { start, end, prevStart, prevEnd };
  }

  if (period === 'month') {
    const year = now.getFullYear();
    const month = now.getMonth();
    const start = localDate(new Date(year, month, 1));
    const end = localDate(new Date(year, month + 1, 0));
    const prevStart = localDate(new Date(year, month - 1, 1));
    const prevEnd = localDate(new Date(year, month, 0));
    return { start, end, prevStart, prevEnd };
  }

  // Current calendar year
  const year = now.getFullYear();
  return {
    start: `${year}-01-01`,
    end: `${year}-12-31`,
    prevStart: `${year - 1}-01-01`,
    prevEnd: `${year - 1}-12-31`,
  };
}

/** Filter transactions by inclusive local YYYY-MM-DD range. */
export function filterTransactionsInRange(
  transactions: Transaction[],
  start: string,
  end: string,
): Transaction[] {
  return transactions.filter((tx) => tx.date >= start && tx.date <= end);
}

export function computePeriodSummary(
  current: Transaction[],
  previous: Transaction[],
): PeriodSummary {
  let totalIncome = 0;
  let totalExpense = 0;
  let expenseCount = 0;

  for (const tx of current) {
    if (tx.type === 'income') {
      totalIncome += tx.amount;
    } else {
      totalExpense += tx.amount;
      expenseCount += 1;
    }
  }

  let prevExpense = 0;
  for (const tx of previous) {
    if (tx.type === 'expense') {
      prevExpense += tx.amount;
    }
  }

  const netBalance = totalIncome - totalExpense;
  const savingsRate =
    totalIncome > 0
      ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100)
      : 0;

  const expenseChangePct =
    prevExpense > 0
      ? Math.round(((totalExpense - prevExpense) / prevExpense) * 100)
      : null;

  return {
    totalIncome,
    totalExpense,
    netBalance,
    savingsRate,
    expenseChangePct,
    expenseCount,
    transactionCount: current.length,
  };
}

/** Expense-only trend buckets for the selected period. */
export function computeSpendingTrend(
  transactions: Transaction[],
  period: AnalyticsPeriod,
  now: Date = new Date(),
): TrendBucket[] {
  const expenses = transactions.filter((tx) => tx.type === 'expense');

  if (period === 'week') {
    const monday = getMondayOfWeek(now);
    const buckets: TrendBucket[] = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(monday, i);
      const key = localDate(d);
      buckets.push({
        key,
        label: WEEKDAY_SHORT[d.getDay()],
        fullLabel: `${WEEKDAY_SHORT[d.getDay()]}, ${MONTH_SHORT[d.getMonth()]} ${d.getDate()}`,
        expense: 0,
      });
    }

    const byKey = new Map(buckets.map((b) => [b.key, b]));
    for (const tx of expenses) {
      const bucket = byKey.get(tx.date);
      if (bucket) bucket.expense += tx.amount;
    }
    return buckets;
  }

  if (period === 'month') {
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthName = MONTH_SHORT[month];

    // 4–5 weekly buckets covering the current calendar month (1-7, 8-14, 15-21, 22-28, 29-end)
    const ranges: [number, number][] = [
      [1, 7],
      [8, 14],
      [15, 21],
      [22, Math.min(28, daysInMonth)],
    ];
    if (daysInMonth > 28) {
      ranges.push([29, daysInMonth]);
    }

    const buckets: TrendBucket[] = ranges.map(([s, e], idx) => ({
      key: `wk-${idx + 1}`,
      label: `W${idx + 1}`,
      fullLabel: `${monthName} ${s}–${e}`,
      expense: 0,
    }));

    const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
    for (const tx of expenses) {
      if (!tx.date.startsWith(monthPrefix)) continue;
      const day = Number(tx.date.slice(8, 10));
      const idx = Math.min(Math.floor((day - 1) / 7), buckets.length - 1);
      if (buckets[idx]) buckets[idx].expense += tx.amount;
    }
    return buckets;
  }

  // Current year: all 12 calendar months (Jan–Dec)
  const year = now.getFullYear();

  const buckets: TrendBucket[] = [];
  for (let m = 0; m < 12; m++) {
    const key = `${year}-${String(m + 1).padStart(2, '0')}`;
    buckets.push({
      key,
      label: MONTH_SHORT[m][0],
      fullLabel: `${MONTH_SHORT[m]} ${year}`,
      expense: 0,
    });
  }

  const byKey = new Map(buckets.map((b) => [b.key, b]));
  for (const tx of expenses) {
    const bucket = byKey.get(tx.date.slice(0, 7));
    if (bucket) bucket.expense += tx.amount;
  }
  return buckets;
}

/** Category breakdown strictly excluding income transactions. */
export function computeCategoryBreakdown(
  transactions: Transaction[],
): CategoryBreakdownItem[] {
  const totals = new Map<string, { total: number; count: number }>();
  let grandTotal = 0;

  for (const tx of transactions) {
    if (tx.type !== 'expense') continue;
    grandTotal += tx.amount;
    const prev = totals.get(tx.category) ?? { total: 0, count: 0 };
    totals.set(tx.category, {
      total: prev.total + tx.amount,
      count: prev.count + 1,
    });
  }

  if (grandTotal === 0) return [];

  return Array.from(totals.entries())
    .map(([category, { total, count }]) => ({
      category,
      total,
      count,
      percentage: (total / grandTotal) * 100,
    }))
    .sort((a, b) => b.total - a.total);
}

/** Largest individual expenses (strictly excluding income). */
export function computeTopExpenses(
  transactions: Transaction[],
  limit = 5,
): Transaction[] {
  return transactions
    .filter((tx) => tx.type === 'expense')
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit);
}

/** Signed PHP formatter delegating to shared formatCurrency(centavos). */
export function formatSignedCurrency(centavos: number): string {
  if (centavos < 0) return `-${formatCurrency(Math.abs(centavos))}`;
  if (centavos > 0) return `+${formatCurrency(centavos)}`;
  return formatCurrency(0);
}

/** Compact PHP label for chart reference lines (e.g. ₱1.2k). */
export function formatCompactPeso(centavos: number): string {
  const pesos = centavos / 100;
  if (Math.abs(pesos) >= 1000) {
    const compact = (pesos / 1000).toFixed(Math.abs(pesos) >= 10000 ? 0 : 1);
    return `₱${compact}k`;
  }
  return `₱${Math.round(pesos).toLocaleString('en-PH')}`;
}

/** Format YYYY-MM-DD local date as short label (e.g. Dec 1). */
export function formatShortLocalDate(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  return `${MONTH_SHORT[monthIdx] ?? parts[1]} ${day}`;
}

export function getPeriodLabel(
  period: AnalyticsPeriod,
  now: Date = new Date(),
): string {
  if (period === 'week') {
    const monday = getMondayOfWeek(now);
    const sunday = addDays(monday, 6);
    return `${MONTH_SHORT[monday.getMonth()]} ${monday.getDate()} – ${MONTH_SHORT[sunday.getMonth()]} ${sunday.getDate()}`;
  }
  if (period === 'month') return `${MONTH_SHORT[now.getMonth()]} ${now.getFullYear()}`;
  return String(now.getFullYear());
}
