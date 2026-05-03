import { addDays, formatDistanceToNowStrict, isToday, startOfDay } from 'date-fns';

export const now = () => new Date();
export const todayStart = () => startOfDay(now());
export const inDays = (days: number, base: Date = now()) => addDays(base, days);
export const isDueToday = (date: Date) => isToday(date) || date <= now();
export const fromNow = (date: Date) => formatDistanceToNowStrict(date, { addSuffix: true });
