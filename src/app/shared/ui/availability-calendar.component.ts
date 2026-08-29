import { Component, input, output, signal, computed, effect, HostBinding } from '@angular/core';
import { Availability } from '../../core/models/mentor.model';
import { formatSlotDate, nextDateForWeekday } from '../../core/utils/availability.util';
import { IconComponent } from './icon.component';

/** One bookable moment: the weekday it came from, plus the date it resolves to. */
export interface SelectedSlot {
  day: string;
  time: string;
  date: Date;
}

@Component({
  selector: 'nx-availability-calendar',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div>
      <h3 class="font-heading text-xl font-bold text-ink dark:text-dark-text">
        Próximos slots disponibles
      </h3>
      <p class="mb-6 mt-2 text-sm text-muted-text dark:text-dark-muted">
        Elige un horario que te funcione
      </p>

      <div class="space-y-4" role="group" aria-label="Horarios disponibles">
        @for (group of groups(); track group.day) {
          <div
            class="rounded-card-lg border border-surface/50 bg-white p-4 dark:border-dark-surface-high/50 dark:bg-dark-surface"
          >
            <div class="mb-3 flex items-baseline justify-between gap-3">
              <div>
                <h4 class="font-semibold text-ink dark:text-dark-text">{{ group.day }}</h4>
                <!-- The real date the weekday resolves to, so nobody has to
                     guess which Tuesday this is. -->
                <p class="text-xs text-muted-text dark:text-dark-muted">{{ group.dateLabel }}</p>
              </div>
              <span class="text-xs text-muted-text dark:text-dark-muted">
                {{ group.startTime }} - {{ group.endTime }}
              </span>
            </div>
            <div class="flex flex-wrap gap-2">
              @for (slot of group.slots; track slot.time) {
                <button
                  type="button"
                  class="slot-chip"
                  [class.is-selected]="isSelected(slot.date)"
                  [attr.aria-pressed]="isSelected(slot.date)"
                  [attr.aria-label]="'Reservar el ' + group.dateLabel + ' a las ' + slot.time"
                  (click)="selectSlot(group.day, slot.time, slot.date)"
                >
                  @if (isSelected(slot.date)) {
                    <!-- A second, non-colour signal for the chosen slot. -->
                    <nx-icon name="checkCircle" [size]="14" [strokeWidth]="2.25" />
                  }
                  {{ slot.time }}
                </button>
              }
            </div>
          </div>
        }
      </div>

      @if (groups().length === 0) {
        <div class="rounded-card-lg bg-surface/30 py-10 text-center dark:bg-dark-surface-high/30">
          <span
            class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-nexo-violet/10 text-nexo-violet dark:text-[#a094ff]"
          >
            <nx-icon name="calendar" [size]="22" />
          </span>
          <p class="text-sm text-muted-text dark:text-dark-muted">
            No hay horarios disponibles por el momento
          </p>
        </div>
      }
    </div>
  `,
})
export class AvailabilityCalendarComponent {
  availability = input.required<Availability[]>();

  /**
   * Lets the parent restore an earlier choice, identified by the moment itself
   * rather than by a day label — the label is a display concern and differs
   * between screens.
   */
  selected = input<Date | null>(null);

  slotSelected = output<SelectedSlot>();

  private readonly internal = signal<number | null>(null);

  constructor() {
    // A restored selection has to land in the internal signal too, otherwise
    // the chip would lose its highlight the moment the visitor picks another.
    effect(() => {
      const incoming = this.selected();
      if (incoming) this.internal.set(incoming.getTime());
    });
  }

  /**
   * Weekly availability resolved onto the next real date for each weekday, so
   * a slot can never be offered on a day that has already gone.
   */
  protected readonly groups = computed(() =>
    this.availability()
      .map(entry => {
        const slots = this.generateSlots(entry)
          .map(time => ({ time, date: nextDateForWeekday(entry.day, time, new Date()) }))
          .filter((slot): slot is { time: string; date: Date } => slot.date !== null);

        return {
          day: entry.day,
          startTime: entry.startTime,
          endTime: entry.endTime,
          dateLabel: slots.length ? formatSlotDate(slots[0].date) : '',
          slots,
        };
      })
      .filter(group => group.slots.length > 0)
  );

  protected isSelected(date: Date): boolean {
    return this.internal() === date.getTime();
  }

  protected selectSlot(day: string, time: string, date: Date): void {
    this.internal.set(date.getTime());
    this.slotSelected.emit({ day, time, date });
  }

  protected generateSlots(slot: Availability): string[] {
    const [startH] = slot.startTime.split(':').map(Number);
    const [endH] = slot.endTime.split(':').map(Number);
    const slots: string[] = [];
    for (let h = startH; h < endH; h++) {
      slots.push(`${String(h).padStart(2, '0')}:00`);
      if (h + 1 < endH || endH - startH > 1) {
        slots.push(`${String(h).padStart(2, '0')}:30`);
      }
    }
    return slots;
  }

  @HostBinding('class')
  get hostClasses(): string {
    return 'block';
  }
}
