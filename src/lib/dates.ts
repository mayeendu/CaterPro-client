// Event dates are calendar days in Bangladesh time. Keep in step with CaterPro-server/src/utils/dates.ts.
const TIME_ZONE = "Asia/Dhaka";

export function todayInDhaka(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());
}

export function addDays(day: string, days: number): string {
  const d = new Date(`${day}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const eventDateFormat = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const dateTimeFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: TIME_ZONE });

// "Sat, 20 Dec 2026". Event dates are stored as UTC midnight, so format in UTC.
export function formatEventDate(value: string): string {
  return eventDateFormat.format(new Date(value));
}

// "17 Dec, 4:05 pm" in Bangladesh time.
export function formatDateTime(value: string): string {
  return dateTimeFormat.format(new Date(value));
}

export function timeAgo(value: string, now = Date.now()): string {
  const seconds = Math.max(0, Math.round((now - new Date(value).getTime()) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days < 30 ? `${days} d ago` : formatDateTime(value);
}
