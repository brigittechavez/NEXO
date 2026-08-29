import { TestBed } from '@angular/core/testing';
import { BookingDraftService } from './booking-draft.service';

describe('BookingDraftService', () => {
  let draft: BookingDraftService;

  const future = (days = 3): Date => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(19, 30, 0, 0);
    return d;
  };

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    draft = TestBed.inject(BookingDraftService);
  });

  afterEach(() => sessionStorage.clear());

  it('starts with nothing selected, so no booking can be started (§10.1)', () => {
    expect(draft.draft()).toBeNull();
    expect(draft.hasSlot()).toBe(false);
  });

  it('records the chosen slot (§10.2)', () => {
    const date = future();
    draft.selectSlot({ mentorId: 'm1', date, time: '19:30', price: 180 });

    expect(draft.hasSlot()).toBe(true);
    expect(draft.draft()).toMatchObject({ mentorId: 'm1', time: '19:30', price: 180 });
    expect(draft.draft()!.date!.getTime()).toBe(date.getTime());
  });

  it('replaces the previous slot rather than keeping both (§10.3)', () => {
    draft.selectSlot({ mentorId: 'm1', date: future(2), time: '18:00' });
    const second = future(4);
    draft.selectSlot({ mentorId: 'm1', date: second, time: '20:30' });

    expect(draft.draft()!.time).toBe('20:30');
    expect(draft.draft()!.date!.getTime()).toBe(second.getTime());
  });

  it('keeps the slot when the mentorship is chosen afterwards', () => {
    const date = future();
    draft.selectSlot({ mentorId: 'm1', date, time: '19:30' });
    draft.selectMentorship({ mentorId: 'm1', mentorshipId: 'ms-1', price: 180, duration: '60 min' });

    expect(draft.draft()).toMatchObject({ mentorshipId: 'ms-1', time: '19:30', price: 180 });
    expect(draft.draft()!.date!.getTime()).toBe(date.getTime());
  });

  it('keeps the mentorship when the slot is chosen afterwards', () => {
    draft.selectMentorship({ mentorId: 'm1', mentorshipId: 'ms-1', price: 180, duration: '60 min' });
    draft.selectSlot({ mentorId: 'm1', date: future(), time: '19:30' });

    expect(draft.draft()).toMatchObject({ mentorshipId: 'ms-1', price: 180, duration: '60 min' });
  });

  it('only hands the draft back to the mentor it belongs to', () => {
    draft.selectSlot({ mentorId: 'm1', date: future(), time: '19:30' });

    expect(draft.draftFor('m1')).not.toBeNull();
    expect(draft.draftFor('m2')).toBeNull();
  });

  it('survives a reload, so a login round-trip does not lose it (§10.6)', () => {
    const date = future();
    draft.selectSlot({ mentorId: 'm1', date, time: '19:30', mentorshipId: 'ms-1', price: 180 });

    // A fresh instance, as if the document had been reloaded.
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const restored = TestBed.inject(BookingDraftService);

    expect(restored.hasSlot()).toBe(true);
    expect(restored.draftFor('m1')).toMatchObject({ time: '19:30', mentorshipId: 'ms-1' });
    expect(restored.draftFor('m1')!.date!.getTime()).toBe(date.getTime());
  });

  it('drops a slot that has since gone by (§10.8)', () => {
    const past = new Date();
    past.setDate(past.getDate() - 1);
    sessionStorage.setItem(
      'nexo:booking-draft',
      JSON.stringify({
        mentorId: 'm1',
        mentorshipId: null,
        date: past.toISOString(),
        time: '19:30',
        price: null,
        duration: null,
      })
    );

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const restored = TestBed.inject(BookingDraftService);

    expect(restored.hasSlot()).toBe(false);
    expect(restored.draft()).toBeNull();
  });

  it('clears once the booking is confirmed', () => {
    draft.selectSlot({ mentorId: 'm1', date: future(), time: '19:30' });
    draft.clear();

    expect(draft.draft()).toBeNull();
    expect(sessionStorage.getItem('nexo:booking-draft')).toBeNull();
  });
});
