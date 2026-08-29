import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { BookingComponent } from './booking.component';
import { BookingDraftService } from '../../core/services/booking-draft.service';
import { ALL_MENTORS } from '../../core/data/mentors.data';

/**
 * Step 1 of the wizard. The cards marked a selection but the step had no way
 * out of it: no Continuar, no handler wired to one, so the flow stopped there.
 */
describe('Booking wizard — step 1 (Mentoría)', () => {
  let harness: RouterTestingHarness;
  let draft: BookingDraftService;

  // Lucía Quispe: a single session and a three-session pack at different prices.
  const MENTOR = ALL_MENTORS.find(m => m.id === 'm2')!;
  const SINGLE = MENTOR.mentorshipDetails[0];
  const PACK = MENTOR.mentorshipDetails[1];
  const WIZARD = `/mentor/${MENTOR.id}/reservar`;

  const el = () => harness.routeNativeElement as HTMLElement;
  const cards = () => [...el().querySelectorAll<HTMLButtonElement>('.option-card')];
  const cta = () =>
    [...el().querySelectorAll<HTMLButtonElement>('button')].find(b =>
      b.textContent!.trim().startsWith('Elegir fecha')
    )!;
  const back = () =>
    [...el().querySelectorAll<HTMLButtonElement>('button')].find(
      b => b.textContent!.trim() === 'Atrás'
    )!;

  async function openWizard(): Promise<BookingComponent> {
    const component = await harness.navigateByUrl(WIZARD, BookingComponent);
    harness.detectChanges();
    await harness.fixture.whenStable();
    return component;
  }

  async function click(button: HTMLButtonElement): Promise<void> {
    button.click();
    harness.detectChanges();
    await harness.fixture.whenStable();
  }

  beforeEach(async () => {
    sessionStorage.clear();
    localStorage.clear();

    await TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'mentor/:id/reservar', component: BookingComponent }]),
      ],
    }).compileComponents();

    draft = TestBed.inject(BookingDraftService);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  it('offers the mentor’s packages as options', async () => {
    await openWizard();

    expect(cards().length).toBe(MENTOR.mentorshipDetails.length);
    expect(el().textContent).toContain(PACK.title);
  });

  it('keeps the CTA disabled until something is chosen (§11.1)', async () => {
    const wizard = await openWizard();

    expect(cta()).toBeDefined();
    expect(cta().disabled).toBe(true);
    expect(wizard.currentStep()).toBe(0);
  });

  it('will not advance while nothing is chosen (§11.1)', async () => {
    const wizard = await openWizard();

    wizard.nextStep();
    harness.detectChanges();

    expect(wizard.currentStep()).toBe(0);
  });

  it('marks the card that was clicked (§11.2)', async () => {
    await openWizard();

    await click(cards()[1]);

    expect(cards()[1].getAttribute('aria-pressed')).toBe('true');
    expect(cards()[1].classList).toContain('is-selected');
    // Beyond the violet edge: a tick inside the chosen card.
    expect(cards()[1].querySelector('svg')).not.toBeNull();
  });

  it('leaves exactly one option selected (§11.6)', async () => {
    await openWizard();

    await click(cards()[0]);
    await click(cards()[1]);

    const pressed = cards().filter(c => c.getAttribute('aria-pressed') === 'true');
    expect(pressed).toHaveLength(1);
    expect(pressed[0]).toBe(cards()[1]);
  });

  it('enables the CTA once an option is chosen (§11.3)', async () => {
    await openWizard();

    await click(cards()[1]);

    expect(cta().disabled).toBe(false);
  });

  it('moves to step 2 when the CTA is used (§11.4)', async () => {
    const wizard = await openWizard();

    await click(cards()[1]);
    await click(cta());

    expect(wizard.currentStep()).toBe(1);
    expect(el().querySelector('nx-availability-calendar')).not.toBeNull();
  });

  it('does not advance on a second click of the card itself (§4)', async () => {
    const wizard = await openWizard();

    await click(cards()[1]);
    await click(cards()[1]);

    expect(wizard.currentStep()).toBe(0);
  });

  it('carries the chosen package into the booking state (§11.5, §11.8)', async () => {
    const wizard = await openWizard();

    await click(cards()[1]);

    expect(wizard.selectedMentorship()!.id).toBe(PACK.id);
    expect(draft.draftFor(MENTOR.id)).toMatchObject({
      mentorshipId: PACK.id,
      price: PACK.price,
      duration: PACK.duration,
    });
  });

  it('keeps the selection when stepping back from Fecha (§11.7, §10)', async () => {
    const wizard = await openWizard();

    await click(cards()[1]);
    await click(cta());
    expect(wizard.currentStep()).toBe(1);

    await click(back());

    expect(wizard.currentStep()).toBe(0);
    expect(wizard.selectedMentorship()!.id).toBe(PACK.id);
    expect(cards()[1].getAttribute('aria-pressed')).toBe('true');
    expect(cta().disabled).toBe(false);
  });

  it('updates price and duration when the package is changed (§10)', async () => {
    const wizard = await openWizard();

    await click(cards()[1]);
    expect(draft.draftFor(MENTOR.id)!.price).toBe(PACK.price);

    await click(cards()[0]);

    expect(wizard.selectedMentorship()!.id).toBe(SINGLE.id);
    expect(draft.draftFor(MENTOR.id)).toMatchObject({
      mentorshipId: SINGLE.id,
      price: SINGLE.price,
      duration: SINGLE.duration,
    });
    expect(SINGLE.price).not.toBe(PACK.price);
  });

  it('takes the chosen package’s price all the way to the checkout (§11.8)', async () => {
    const wizard = await openWizard();

    await click(cards()[1]);
    await click(cta());

    // Answer the remaining steps the way the screens do.
    wizard.onSlotSelected({ day: 'Martes', time: '19:30', date: futureTuesday() });
    wizard.nextStep();
    wizard.objective.set('Preparar la transición a Product Manager');
    wizard.nextStep();
    harness.detectChanges();
    await harness.fixture.whenStable();

    expect(wizard.currentStep()).toBe(3);
    expect(wizard.selectedMentorship()!.price).toBe(PACK.price);
    expect(el().textContent).toContain(String(PACK.price));
  });

  it('uses real buttons the keyboard can reach (§11.9)', async () => {
    await openWizard();

    for (const card of cards()) {
      expect(card.tagName).toBe('BUTTON');
      expect(card.getAttribute('type')).toBe('button');
      expect(card.hasAttribute('disabled')).toBe(false);
    }
    expect(cta().tagName).toBe('BUTTON');
    expect(cta().getAttribute('type')).toBe('button');
  });

  it('keeps the way forward in the pinned footer', async () => {
    await openWizard();

    // With three packages the CTA sat at the very bottom edge of a laptop
    // screen and read as absent. It belongs to .step-footer, which the
    // stylesheet pins; the pinning itself is checked in the browser run.
    const footer = el().querySelector('.step-footer')!;
    expect(footer).not.toBeNull();
    expect(footer.contains(cta())).toBe(true);
    // Nothing of the step comes after it.
    expect(footer.parentElement!.lastElementChild).toBe(footer);
  });

  it('says the slot was already chosen instead of asking again', async () => {
    const future = new Date();
    future.setDate(future.getDate() + 3);
    future.setHours(20, 30, 0, 0);
    draft.selectSlot({ mentorId: MENTOR.id, date: future, time: '20:30' });

    const wizard = await openWizard();
    await click(cards()[1]);
    await click(cta());

    expect(wizard.currentStep()).toBe(1);
    expect(el().textContent).toContain('Ya elegiste este horario');
    expect(el().textContent).toContain('20:30');
  });

  it('still lets the hour be changed on the date step', async () => {
    const wizard = await openWizard();
    await click(cards()[1]);
    await click(cta());

    const chips = () => [...el().querySelectorAll<HTMLButtonElement>('.slot-chip')];
    await click(chips()[0]);
    const first = wizard.selectedTime();

    await click(chips()[1]);

    expect(wizard.selectedTime()).not.toBe(first);
    expect(chips().filter(c => c.getAttribute('aria-pressed') === 'true')).toHaveLength(1);
  });

  it('reports the current step to assistive tech (§9)', async () => {
    await openWizard();

    const current = () => el().querySelector('[aria-current="step"]')!;
    expect(current().getAttribute('aria-label')).toContain('Mentoría');

    await click(cards()[1]);
    await click(cta());

    expect(current().getAttribute('aria-label')).toContain('Fecha');
  });
});

/** A Tuesday that is always ahead of now, for the date step. */
function futureTuesday(): Date {
  const d = new Date();
  d.setDate(d.getDate() + ((2 - d.getDay() + 7) % 7 || 7));
  d.setHours(19, 30, 0, 0);
  return d;
}
