import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ProfileComponent } from '../profile/profile.component';
import { BookingComponent } from './booking.component';
import { BookingDraftService } from '../../core/services/booking-draft.service';
import { MENTOR_CARLOS } from '../../core/data/mentors.data';

/**
 * The journey the fix is about: profile → pick a slot → "Reservar ahora" →
 * the existing wizard, with the choice intact on arrival.
 *
 * Driven through the real router, because the bug lived in the seam between two
 * routed screens: the profile threw the slot away and its CTA never navigated.
 */
describe('Booking flow (profile → wizard)', () => {
  let draft: BookingDraftService;
  let router: Router;
  let harness: RouterTestingHarness;

  const PROFILE = `/mentor/${MENTOR_CARLOS.id}`;
  const WIZARD = `${PROFILE}/reservar`;

  const el = () => harness.routeNativeElement as HTMLElement;
  const chips = () => [...el().querySelectorAll<HTMLButtonElement>('.slot-chip')];
  const cta = () =>
    [...el().querySelectorAll<HTMLButtonElement>('button')].find(
      b => b.textContent!.trim() === 'Reservar ahora'
    )!;

  async function openProfile(): Promise<ProfileComponent> {
    const component = await harness.navigateByUrl(PROFILE, ProfileComponent);
    harness.detectChanges();
    return component;
  }

  async function clickChip(index: number): Promise<void> {
    chips()[index].click();
    harness.detectChanges();
    await harness.fixture.whenStable();
  }

  beforeEach(async () => {
    sessionStorage.clear();
    localStorage.clear();

    await TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'mentor/:id', component: ProfileComponent },
          { path: 'mentor/:id/reservar', component: BookingComponent },
        ]),
      ],
    }).compileComponents();

    draft = TestBed.inject(BookingDraftService);
    router = TestBed.inject(Router);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  it('offers slots on the profile', async () => {
    await openProfile();

    expect(chips().length).toBeGreaterThan(0);
  });

  it('does not start a booking while no slot is chosen (§10.1)', async () => {
    await openProfile();
    expect(draft.hasSlot()).toBe(false);

    cta().click();
    harness.detectChanges();
    await harness.fixture.whenStable();

    // It takes them to the picker instead of entering the wizard half-empty.
    expect(router.url).toBe(PROFILE);
    expect(el().textContent).toContain('Primero elige un horario');
  });

  it('stores mentor, date, time and price when a slot is clicked (§10.2)', async () => {
    await openProfile();
    const time = chips()[0].textContent!.trim();

    await clickChip(0);

    const stored = draft.draftFor(MENTOR_CARLOS.id)!;
    expect(stored).not.toBeNull();
    expect(stored.date).toBeInstanceOf(Date);
    expect(stored.time).toBe(time);
    expect(stored.price).toBe(MENTOR_CARLOS.price);
    expect(stored.date!.getTime()).toBeGreaterThan(Date.now());
  });

  it('replaces the earlier slot when another is chosen (§10.3)', async () => {
    await openProfile();

    await clickChip(0);
    const first = draft.draftFor(MENTOR_CARLOS.id)!.time;

    const secondTime = chips()[2].textContent!.trim();
    await clickChip(2);
    const second = draft.draftFor(MENTOR_CARLOS.id)!;

    expect(second.time).not.toBe(first);
    expect(second.time).toBe(secondTime);
  });

  it('enters the existing booking route once a slot is chosen (§10.4)', async () => {
    await openProfile();
    await clickChip(1);

    cta().click();
    harness.detectChanges();
    await harness.fixture.whenStable();

    expect(router.url).toBe(WIZARD);
  });

  it('hands the wizard the same mentor, date and time (§10.5)', async () => {
    await openProfile();
    await clickChip(1);
    const chosen = draft.draftFor(MENTOR_CARLOS.id)!;

    const wizard = await harness.navigateByUrl(WIZARD, BookingComponent);
    harness.detectChanges();

    expect(wizard.mentor()!.id).toBe(MENTOR_CARLOS.id);
    expect(wizard.selectedTime()).toBe(chosen.time);
    expect(wizard.selectedSlot()!.date.getTime()).toBe(chosen.date!.getTime());
  });

  it('shows that same slot on the wizard’s picker, already selected (§10.5)', async () => {
    await openProfile();
    await clickChip(1);
    const chosen = draft.draftFor(MENTOR_CARLOS.id)!;

    const wizard = await harness.navigateByUrl(WIZARD, BookingComponent);
    wizard.selectMentorship(MENTOR_CARLOS.mentorshipDetails[0]);
    wizard.currentStep.set(1);
    harness.detectChanges();
    await harness.fixture.whenStable();

    const active = chips().filter(c => c.getAttribute('aria-pressed') === 'true');
    expect(active).toHaveLength(1);
    expect(active[0].textContent!.trim()).toBe(chosen.time);
  });

  it('does not lose the selection across navigation (§10.6)', async () => {
    await openProfile();
    await clickChip(3);
    const chosen = draft.draftFor(MENTOR_CARLOS.id)!;

    // Away and back again, the way a login redirect bounces a visitor.
    await harness.navigateByUrl(WIZARD, BookingComponent);
    await harness.navigateByUrl(PROFILE, ProfileComponent);
    const wizard = await harness.navigateByUrl(WIZARD, BookingComponent);
    harness.detectChanges();

    expect(wizard.selectedTime()).toBe(chosen.time);
    expect(wizard.selectedSlot()!.date.getTime()).toBe(chosen.date!.getTime());
  });

  it('opens the wizard on the first unanswered step', async () => {
    await openProfile();
    await clickChip(0);

    const wizard = await harness.navigateByUrl(WIZARD, BookingComponent);
    harness.detectChanges();

    // Carlos offers several mentorships, so that choice is still outstanding.
    expect(wizard.currentStep()).toBe(0);

    wizard.selectMentorship(MENTOR_CARLOS.mentorshipDetails[0]);
    await harness.navigateByUrl(PROFILE, ProfileComponent);
    const again = await harness.navigateByUrl(WIZARD, BookingComponent);
    harness.detectChanges();

    // Mentorship and slot both answered, so it lands on the objective step.
    expect(again.currentStep()).toBe(2);
  });

  it('never carries a slot that has already gone by (§10.8)', async () => {
    await openProfile();
    await clickChip(0);

    expect(draft.hasSlot()).toBe(true);
    expect(draft.draftFor(MENTOR_CARLOS.id)!.date!.getTime()).toBeGreaterThan(Date.now());
  });

  it('does not advance two steps on a double click (§10.9)', async () => {
    const wizard = await harness.navigateByUrl(WIZARD, BookingComponent);
    wizard.selectMentorship(MENTOR_CARLOS.mentorshipDetails[0]);
    const start = wizard.currentStep();

    wizard.nextStep();
    wizard.nextStep();

    expect(wizard.currentStep()).toBe(start + 1);
  });

  it('does not start a second navigation while the first is in flight (§10.9)', async () => {
    await openProfile();
    await clickChip(0);

    const button = cta();
    button.click();
    button.click();
    harness.detectChanges();
    await harness.fixture.whenStable();

    expect(router.url).toBe(WIZARD);
  });

  it('clears the draft once the booking is confirmed', async () => {
    await openProfile();
    await clickChip(0);
    expect(draft.hasSlot()).toBe(true);

    const wizard = await harness.navigateByUrl(WIZARD, BookingComponent);
    wizard.selectMentorship(MENTOR_CARLOS.mentorshipDetails[0]);
    wizard.processPayment();
    await new Promise(resolve => setTimeout(resolve, 2400));

    expect(wizard.currentStep()).toBe(4);
    expect(draft.draft()).toBeNull();
  });
});
