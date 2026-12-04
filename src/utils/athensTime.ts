/**
 * Athens local time for the Contact page clock.
 *
 * Greece uses EET (UTC+2) and EEST (UTC+3) under the EU summer-time rule:
 * summer time runs from 01:00 UTC on the last Sunday of March to 01:00 UTC
 * on the last Sunday of October. The manual calculation is used only when
 * Intl time-zone support is unavailable, so the clock never shows a
 * hardcoded time.
 */

const lastSundayUtc = (year: number, monthIndex: number): number => {
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0));
  const day = lastDay.getUTCDate() - lastDay.getUTCDay();
  return Date.UTC(year, monthIndex, day, 1, 0, 0);
};

export function getAthensUtcOffsetHours(date: Date): 2 | 3 {
  const year = date.getUTCFullYear();
  const t = date.getTime();
  return t >= lastSundayUtc(year, 2) && t < lastSundayUtc(year, 9) ? 3 : 2;
}

const pad = (n: number) => String(n).padStart(2, '0');

export function formatAthensTimeManually(date: Date): string {
  const shifted = new Date(date.getTime() + getAthensUtcOffsetHours(date) * 3_600_000);
  return `${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}:${pad(shifted.getUTCSeconds())}`;
}

export function formatAthensTime(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Athens',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return formatAthensTimeManually(date);
  }
}
