import { TestBed, ComponentFixture } from '@angular/core/testing';
import { AvailabilityCalendarComponent, SelectedSlot } from './availability-calendar.component';
import { Availability } from '../../core/models/mentor.model';

describe('AvailabilityCalendarComponent', () => {
  let fixture: ComponentFixture<AvailabilityCalendarComponent>;

  const AVAILABILITY: Availability[] = [
    { day: 'Martes', startTime: '18:00', endTime: '21:00' },
    { day: 'Jueves', startTime: '18:00', endTime: '20:00' },
    { day: 'Viernes', startTime: '09:00', endTime: '11:00' },
  ];

  async function render(availability = AVAILABILITY) {
    fixture = TestBed.createComponent(AvailabilityCalendarComponent);
    fixture.componentRef.setInput('availability', availability);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const chips = (el: HTMLElement) => [...el.querySelectorAll<HTMLButtonElement>('.slot-chip')];
  const selected = (el: HTMLElement) =>
    chips(el).filter(c => c.getAttribute('aria-pressed') === 'true');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AvailabilityCalendarComponent],
    }).compileComponents();
  });

  it('offers slots for each declared day', async () => {
    const el = await render();

    expect(chips(el).length).toBeGreaterThan(0);
    expect(el.textContent).toContain('Martes');
    expect(el.textContent).toContain('Jueves');
    expect(el.textContent).toContain('Viernes');
  });

  it('starts with nothing selected (§10.1)', async () => {
    const el = await render();

    expect(selected(el)).toHaveLength(0);
  });

  it('selects the slot that was clicked and emits a real date (§10.2)', async () => {
    const el = await render();
    let emitted: SelectedSlot | undefined;
    fixture.componentInstance.slotSelected.subscribe(s => (emitted = s));

    chips(el)[0].click();
    await fixture.whenStable();

    expect(selected(el)).toHaveLength(1);
    expect(emitted).toBeDefined();
    expect(emitted!.date).toBeInstanceOf(Date);
    expect(emitted!.time).toBe(chips(el)[0].textContent!.trim());
  });

  it('never offers a slot in the past (§10.8)', async () => {
    const el = await render();
    const now = Date.now();
    const dates: Date[] = [];
    fixture.componentInstance.slotSelected.subscribe(s => dates.push(s.date));

    for (const chip of chips(el)) {
      chip.click();
      await fixture.whenStable();
    }

    expect(dates.length).toBe(chips(el).length);
    for (const date of dates) {
      expect(date.getTime()).toBeGreaterThan(now);
    }
  });

  it('replaces the previous choice, leaving exactly one active (§10.3)', async () => {
    const el = await render();

    chips(el)[0].click();
    await fixture.whenStable();
    chips(el)[3].click();
    await fixture.whenStable();

    const active = selected(el);
    expect(active).toHaveLength(1);
    expect(active[0]).toBe(chips(el)[3]);
  });

  it('marks the selection for assistive tech, not only with colour (§10.7)', async () => {
    const el = await render();

    chips(el)[0].click();
    await fixture.whenStable();

    const chip = chips(el)[0];
    expect(chip.getAttribute('aria-pressed')).toBe('true');
    // A second, non-colour cue rides along with the selected chip.
    expect(chip.querySelector('svg')).not.toBeNull();
    expect(chips(el)[1].getAttribute('aria-pressed')).toBe('false');
  });

  it('uses real buttons, so the keyboard reaches them (§10.7)', async () => {
    const el = await render();

    for (const chip of chips(el)) {
      expect(chip.tagName).toBe('BUTTON');
      expect(chip.getAttribute('type')).toBe('button');
    }
  });

  it('names the date and time in each slot’s accessible label', async () => {
    const el = await render();

    const label = chips(el)[0].getAttribute('aria-label');
    expect(label).toMatch(/^Reservar el .+ a las \d{2}:\d{2}$/);
  });

  it('restores a selection handed down by the parent (§10.6)', async () => {
    const el = await render();
    let emitted: SelectedSlot | undefined;
    fixture.componentInstance.slotSelected.subscribe(s => (emitted = s));

    // Learn a real slot, then hand that same moment back as the parent would.
    chips(el)[2].click();
    await fixture.whenStable();
    const restored = emitted!;

    fixture.componentRef.setInput('selected', new Date(restored.date.getTime()));
    await fixture.whenStable();

    expect(selected(el)).toHaveLength(1);
    expect(selected(el)[0].textContent!.trim()).toBe(restored.time);
  });

  it('shows an empty state when the mentor has no availability', async () => {
    const el = await render([]);

    expect(chips(el)).toHaveLength(0);
    expect(el.textContent).toContain('No hay horarios disponibles');
  });
});
