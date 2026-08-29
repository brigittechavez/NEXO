import { nextDateForWeekday, weekdayIndex, parseTime, isPast } from './availability.util';

describe('availability.util', () => {
  // Friday 28 August 2026, 12:00 local.
  const FRIDAY_NOON = new Date(2026, 7, 28, 12, 0, 0);

  describe('weekdayIndex', () => {
    it('reads the weekday names the catalogue uses', () => {
      expect(weekdayIndex('Lunes')).toBe(1);
      expect(weekdayIndex('Martes')).toBe(2);
      expect(weekdayIndex('Jueves')).toBe(4);
      expect(weekdayIndex('Viernes')).toBe(5);
    });

    it('accepts the unaccented spellings the demo data mixes in', () => {
      expect(weekdayIndex('Miercoles')).toBe(weekdayIndex('Miércoles'));
      expect(weekdayIndex('Sabado')).toBe(weekdayIndex('Sábado'));
    });

    it('reports an unknown name rather than guessing', () => {
      expect(weekdayIndex('Caturday')).toBe(-1);
    });
  });

  describe('parseTime', () => {
    it('parses a slot time', () => {
      expect(parseTime('19:30')).toEqual({ hours: 19, minutes: 30 });
      expect(parseTime('09:00')).toEqual({ hours: 9, minutes: 0 });
    });

    it('rejects what is not a time', () => {
      expect(parseTime('25:00')).toBeNull();
      expect(parseTime('19:99')).toBeNull();
      expect(parseTime('tarde')).toBeNull();
    });
  });

  describe('nextDateForWeekday', () => {
    it('resolves a weekday onto the next real date (§5)', () => {
      const tuesday = nextDateForWeekday('Martes', '19:30', FRIDAY_NOON)!;

      expect(tuesday.getDay()).toBe(2);
      expect(tuesday.getDate()).toBe(1);
      expect(tuesday.getMonth()).toBe(8); // September
      expect(tuesday.getFullYear()).toBe(2026);
      expect(tuesday.getHours()).toBe(19);
      expect(tuesday.getMinutes()).toBe(30);
    });

    it('never returns a date in the past', () => {
      for (const day of ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']) {
        for (const time of ['09:00', '13:30', '21:00']) {
          const resolved = nextDateForWeekday(day, time, FRIDAY_NOON)!;
          expect(resolved.getTime()).toBeGreaterThan(FRIDAY_NOON.getTime());
        }
      }
    });

    it('keeps today when the slot is still ahead of now', () => {
      const later = nextDateForWeekday('Viernes', '18:00', FRIDAY_NOON)!;

      expect(later.getDate()).toBe(28);
      expect(later.getMonth()).toBe(7);
    });

    it('rolls to next week when today’s slot has already passed', () => {
      const passed = nextDateForWeekday('Viernes', '10:00', FRIDAY_NOON)!;

      expect(passed.getDay()).toBe(5);
      expect(passed.getDate()).toBe(4);
      expect(passed.getMonth()).toBe(8);
    });

    it('builds the date from local parts, not from a UTC string', () => {
      // A midnight slot must stay on its own day in the local calendar; parsing
      // an ISO date would shift it a day west of Greenwich.
      const midnight = nextDateForWeekday('Martes', '00:00', FRIDAY_NOON)!;

      expect(midnight.getDay()).toBe(2);
      expect(midnight.getHours()).toBe(0);
    });

    it('returns null for input it cannot resolve', () => {
      expect(nextDateForWeekday('Caturday', '19:30', FRIDAY_NOON)).toBeNull();
      expect(nextDateForWeekday('Martes', 'tarde', FRIDAY_NOON)).toBeNull();
    });
  });

  describe('isPast', () => {
    it('separates before from after', () => {
      expect(isPast(new Date(2026, 7, 27), FRIDAY_NOON)).toBe(true);
      expect(isPast(new Date(2026, 7, 29), FRIDAY_NOON)).toBe(false);
    });
  });
});
