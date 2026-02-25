import { format, getISOWeek, getISOWeekYear, startOfISOWeek, endOfISOWeek } from "date-fns";

export function getDayKey(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function getWeekKey(date: Date): string {
  return `${getISOWeekYear(date)}-W${String(getISOWeek(date)).padStart(2, "0")}`;
}

export function getWeekRange(weekKey: string): { start: Date; end: Date } {
  const [year, week] = weekKey.split("-W");
  const jan4 = new Date(Number(year), 0, 4);
  const weekStart = startOfISOWeek(jan4);
  const start = new Date(weekStart.getTime() + (Number(week) - 1) * 7 * 24 * 60 * 60 * 1000);
  const end = endOfISOWeek(start);
  return { start, end };
}
