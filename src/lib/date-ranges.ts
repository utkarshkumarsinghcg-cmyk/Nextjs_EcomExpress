/**
 * Consistent server-local date range helpers for RevenueEntry aggregations.
 * Week boundaries follow ISO convention: Monday 00:00:00.000 -> next Monday 00:00:00.000.
 */
export interface DashboardDateRanges {
  now: Date;
  todayStart: Date;
  yesterdayStart: Date;
  thisWeekStart: Date;
  lastWeekStart: Date;
  lastWeekEnd: Date;
  thisMonthStart: Date;
  sevenDaysAgoStart: Date;
}

export function getStartOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getStartOfMondayWeek(date: Date): Date {
  const d = getStartOfDay(date);
  const day = d.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday);
  return d;
}

export function getDashboardDateRanges(referenceDate: Date = new Date()): DashboardDateRanges {
  const now = new Date(referenceDate);
  const todayStart = getStartOfDay(now);

  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);

  const thisWeekStart = getStartOfMondayWeek(now);

  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);

  const lastWeekEnd = new Date(thisWeekStart);

  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);

  const sevenDaysAgoStart = new Date(todayStart);
  sevenDaysAgoStart.setDate(sevenDaysAgoStart.getDate() - 6);

  return {
    now,
    todayStart,
    yesterdayStart,
    thisWeekStart,
    lastWeekStart,
    lastWeekEnd,
    thisMonthStart,
    sevenDaysAgoStart,
  };
}
