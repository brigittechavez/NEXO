import { Injectable, computed, signal, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { isPast } from '../utils/availability.util';

/** What the visitor has chosen so far, before a booking exists. */
export interface BookingDraft {
  mentorId: string;
  mentorshipId: string | null;
  /** Real moment, resolved from the mentor's weekly availability. */
  date: Date | null;
  /** "19:30" — kept alongside the date because the UI shows it verbatim. */
  time: string | null;
  price: number | null;
  /** As the catalogue writes it — "60 min", not a count of minutes. */
  duration: string | null;
}

const STORAGE_KEY = 'nexo:booking-draft';

/**
 * The booking selection, in one place.
 *
 * The slot used to live in a local signal inside the availability calendar and
 * nowhere else: the profile threw the emitted value away, and the booking
 * wizard started from scratch. Anything the visitor picks before reaching the
 * wizard is held here instead, so it survives the navigation into the wizard —
 * and the round-trip through /login that the auth guard forces on a visitor.
 *
 * Persisted to `sessionStorage` rather than kept purely in memory, because that
 * login round-trip can be a full document load. It is deliberately session
 * scoped: an abandoned draft should not resurface days later.
 */
@Injectable({ providedIn: 'root' })
export class BookingDraftService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly state = signal<BookingDraft | null>(null);

  readonly draft = this.state.asReadonly();

  /** True once there is a slot that is still in the future. */
  readonly hasSlot = computed(() => {
    const draft = this.state();
    return !!draft?.date && !!draft.time && !isPast(draft.date);
  });

  /** The draft, but only if it belongs to this mentor. */
  draftFor(mentorId: string): BookingDraft | null {
    const draft = this.state();
    return draft && draft.mentorId === mentorId ? draft : null;
  }

  constructor() {
    this.restore();
  }

  /**
   * Records the chosen slot. A second call replaces the first, so there is
   * never more than one slot in play.
   */
  selectSlot(input: {
    mentorId: string;
    date: Date;
    time: string;
    mentorshipId?: string | null;
    price?: number | null;
    duration?: string | null;
  }): void {
    const previous = this.draftFor(input.mentorId);
    this.write({
      mentorId: input.mentorId,
      // Switching mentors drops the previous mentor's mentorship.
      mentorshipId: input.mentorshipId ?? previous?.mentorshipId ?? null,
      date: input.date,
      time: input.time,
      price: input.price ?? previous?.price ?? null,
      duration: input.duration ?? previous?.duration ?? null,
    });
  }

  /** Records the mentorship, keeping any slot already chosen for this mentor. */
  selectMentorship(input: {
    mentorId: string;
    mentorshipId: string;
    price?: number | null;
    duration?: string | null;
  }): void {
    const previous = this.draftFor(input.mentorId);
    this.write({
      mentorId: input.mentorId,
      mentorshipId: input.mentorshipId,
      date: previous?.date ?? null,
      time: previous?.time ?? null,
      price: input.price ?? null,
      duration: input.duration ?? null,
    });
  }

  clear(): void {
    this.state.set(null);
    if (!this.isBrowser) return;
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // A blocked storage must never break the booking flow.
    }
  }

  private write(draft: BookingDraft): void {
    this.state.set(draft);
    if (!this.isBrowser) return;
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...draft, date: draft.date ? draft.date.toISOString() : null })
      );
    } catch {
      // Storage is a convenience here; the in-memory signal is the source.
    }
  }

  private restore(): void {
    if (!this.isBrowser) return;
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Omit<BookingDraft, 'date'> & { date: string | null };
      const date = parsed.date ? new Date(parsed.date) : null;
      // A draft whose slot has since passed is worse than no draft at all.
      if (date && isPast(date)) {
        this.clear();
        return;
      }
      this.state.set({ ...parsed, date });
    } catch {
      this.clear();
    }
  }
}
