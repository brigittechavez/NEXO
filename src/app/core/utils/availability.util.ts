/**
 * Weekly availability resolved onto real dates.
 *
 * A mentor's availability is declared as a weekday name plus a time window
 * ("Martes, 18:00-21:00"). Everything downstream of the picker — the checkout
 * summary, the confirmation, `Booking.date` — needs an actual `Date`, and the
 * slot the visitor taps has to land on a day that has not happened yet.
 */

/** Weekday names as the catalogue writes them, indexed the way `Date` does. */
const WEEKDAYS = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
] as const;

/** Accepts the unaccented spellings too, since the demo data mixes both. */
const ALIASES: Record<string, number> = {
  miercoles: 3,
  sabado: 6,
};

const normalise = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** 0 (Sunday) to 6 (Saturday), or -1 when the name is not a weekday. */
export function weekdayIndex(day: string): number {
  const wanted = normalise(day);
  const direct = WEEKDAYS.findIndex(name => normalise(name) === wanted);
  if (direct !== -1) return direct;
  return ALIASES[wanted] ?? -1;
}

/** `"19:30"` to `{ hours: 19, minutes: 30 }`; null when it is not a time. */
export function parseTime(time: string): { hours: number; minutes: number } | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return { hours, minutes };
}

/**
 * The next occurrence of `day` at `time`, at or after `from`.
 *
 * Built from local date parts rather than from an ISO string, so the result is
 * midnight-safe in the visitor's own timezone: `new Date('2026-09-01')` is
 * parsed as UTC and can land on the previous day west of Greenwich, which is
 * how a "next Tuesday" slot ends up showing as Monday.
 *
 * A slot whose time has already passed today rolls to the following week, so
 * this never returns a moment in the past.
 */
export function nextDateForWeekday(day: string, time: string, from: Date = new Date()): Date | null {
  const target = weekdayIndex(day);
  const parsed = parseTime(time);
  if (target === -1 || !parsed) return null;

  const candidate = new Date(
    from.getFullYear(),
    from.getMonth(),
    from.getDate(),
    parsed.hours,
    parsed.minutes,
    0,
    0
  );

  let ahead = (target - candidate.getDay() + 7) % 7;
  // Today counts only while the slot is still in the future.
  if (ahead === 0 && candidate.getTime() <= from.getTime()) ahead = 7;
  candidate.setDate(candidate.getDate() + ahead);

  return candidate;
}

/** "martes, 2 de septiembre" — the label shown next to a resolved slot. */
export function formatSlotDate(date: Date): string {
  return new Intl.DateTimeFormat('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
}

/** True when the moment has already passed. */
export function isPast(date: Date, now: Date = new Date()): boolean {
  return date.getTime() < now.getTime();
}
