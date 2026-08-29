import { Component, OnInit, signal, computed } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MentorDetail } from '../../core/data/mentors.data';
import { Mentorship } from '../../core/models/mentorship.model';
import { MentorService } from '../../core/services/mentor.service';
import { BookingStepIndicatorComponent, BookingStep } from '../../shared/ui/booking-step-indicator.component';
import { AvailabilityCalendarComponent } from '../../shared/ui/availability-calendar.component';
import { CheckoutSummaryComponent } from '../../shared/ui/checkout-summary.component';
import { SuccessStateComponent } from '../../shared/ui/success-state.component';
import { BookingDraftService } from '../../core/services/booking-draft.service';
import { IconComponent } from '../../shared/ui/icon.component';
import { SelectedSlot } from '../../shared/ui/availability-calendar.component';
import { formatSlotDate } from '../../core/utils/availability.util';
import { ErrorStateComponent } from '../../shared/ui/error-state.component';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [
    IconComponent,
    RouterLink,
    FormsModule,
    BookingStepIndicatorComponent,
    AvailabilityCalendarComponent,
    CheckoutSummaryComponent,
    SuccessStateComponent,
    ErrorStateComponent,
  ],
  template: `
    @if (error()) {
      <div class="min-h-[60vh] flex items-center justify-center">
        <nx-error-state
          title="No encontramos al mentor"
          message="El mentor que buscas no existe o no está disponible en este momento."
          retryLabel="Volver a explorar"
          (retry)="router.navigate(['/explorar'])"
        />
      </div>
    } @else if (mentor()) {
      <div class="min-h-screen bg-off-white dark:bg-dark-bg">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 py-8">
          <div class="mb-2">
            <a
              [routerLink]="['/mentor', mentor()!.id]"
              class="inline-flex items-center gap-1.5 text-sm text-muted-text dark:text-dark-muted hover:text-nexo-violet transition-colors"
            >
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="15 18 9 12 15 6"/>
              </svg>
              Volver al perfil
            </a>
          </div>

          <h1 class="font-heading font-bold text-2xl sm:text-3xl text-ink dark:text-dark-text mb-2">
            Reservar mentoría con {{ mentor()!.name }}
          </h1>
          <p class="text-muted-text dark:text-dark-muted mb-8">
            {{ stepDescriptions[currentStep()] }}
          </p>

          <nx-booking-step-indicator
            [steps]="steps"
            [currentStep]="currentStep()"
          />

          <div class="mt-8">
            @if (currentStep() === 0) {
              <div class="space-y-4">
                <h2 class="font-heading font-bold text-xl text-ink dark:text-dark-text mb-4">Elige el tipo de mentoría</h2>
                @for (ms of mentor()!.mentorshipDetails; track ms.id) {
                  <button
                    type="button"
                    class="option-card"
                    [class.is-selected]="selectedMentorship()?.id === ms.id"
                    [attr.aria-pressed]="selectedMentorship()?.id === ms.id"
                    (click)="selectMentorship(ms)"
                  >
                    <div class="flex items-start justify-between gap-4">
                      <div class="flex-1">
                        <h3 class="mb-1 flex items-center gap-2 font-semibold text-ink dark:text-dark-text">
                          @if (selectedMentorship()?.id === ms.id) {
                            <!-- A second cue beyond the violet edge. -->
                            <nx-icon
                              name="checkCircle"
                              [size]="16"
                              [strokeWidth]="2.25"
                              class="text-nexo-violet dark:text-[#a094ff]"
                            />
                          }
                          {{ ms.title }}</h3>
                        <p class="text-sm text-muted-text dark:text-dark-muted mb-3">{{ ms.description }}</p>
                        <div class="flex flex-wrap gap-2">
                          @for (item of ms.includes; track item) {
                            <span class="text-xs px-2.5 py-1 bg-surface/50 dark:bg-dark-surface-high/50 text-muted-text dark:text-dark-muted rounded-full">
                              {{ item }}
                            </span>
                          }
                        </div>
                      </div>
                      <div class="text-right flex-shrink-0">
                        @if (ms.isFree) {
                          <span class="text-lg font-bold text-emerald-600 dark:text-emerald-400">Gratis</span>
                        } @else {
                          <span class="text-lg font-bold text-ink dark:text-dark-text">S/ {{ ms.price }}</span>
                        }
                        <p class="text-xs text-muted-text dark:text-dark-muted mt-1">{{ ms.duration }}</p>
                      </div>
                    </div>
                  </button>
                }
                @if (mentor()!.mentorshipDetails.length === 0) {
                  <div class="text-center py-12 bg-surface/30 dark:bg-dark-surface-high/30 rounded-card-lg">
                    <p class="text-muted-text dark:text-dark-muted">Este mentor no tiene mentorías disponibles por el momento.</p>
                  </div>
                } @else {
                  <!-- Choosing a card marks it; advancing is a separate, explicit
                       act, so a mis-tap on a pack never skips the step. -->
                  <div class="step-footer">
                    <p class="step-footer__hint">
                      @if (selectedMentorship(); as ms) {
                        {{ ms.title }} ·
                        <strong class="text-ink dark:text-dark-text">
                          {{ ms.isFree ? 'Gratis' : 'S/ ' + ms.price }}
                        </strong>
                      } @else {
                        Elige una mentoría para continuar
                      }
                    </p>
                    <button
                      type="button"
                      class="btn-primary btn-md"
                      [disabled]="!selectedMentorship()"
                      (click)="nextStep()"
                    >
                      Elegir fecha
                      <nx-icon name="arrowRight" [size]="16" [strokeWidth]="2" />
                    </button>
                  </div>
                }
              </div>
            }

            @if (currentStep() === 1) {
              <div>
                @if (selectedSlot()) {
                  <!-- Arriving with a slot already picked on the profile, the
                       picker looked like it was asking all over again. -->
                  <div
                    class="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-input border border-nexo-violet/25 bg-nexo-violet/8 px-4 py-3 dark:bg-nexo-violet/15"
                  >
                    <nx-icon
                      name="checkCircle"
                      [size]="17"
                      class="text-nexo-violet dark:text-[#a094ff]"
                    />
                    <span class="text-sm font-semibold text-ink dark:text-dark-text">
                      {{ selectedDateLabel() }} · {{ selectedTime() }}
                    </span>
                    <span class="text-sm text-muted-text dark:text-dark-muted">
                      Ya elegiste este horario. Toca otro si quieres cambiarlo.
                    </span>
                  </div>
                }

                <nx-availability-calendar
                  [availability]="mentor()!.availability"
                  [selected]="selectedSlot()?.date ?? null"
                  (slotSelected)="onSlotSelected($event)"
                />
                <div class="step-footer">
                  <button type="button" class="btn-ghost btn-md" (click)="prevStep()">
                    Atrás
                  </button>
                  <p class="step-footer__hint text-right">
                    @if (selectedDate()) {
                      <strong class="text-ink dark:text-dark-text">
                        {{ selectedDateLabel() }} · {{ selectedTime() }}
                      </strong>
                    } @else {
                      Elige un horario para continuar
                    }
                  </p>
                  <button
                    type="button"
                    class="btn-primary btn-md"
                    [disabled]="!selectedDate()"
                    (click)="nextStep()"
                  >
                    Continuar
                    <nx-icon name="arrowRight" [size]="16" [strokeWidth]="2" />
                  </button>
                </div>
              </div>
            }

            @if (currentStep() === 2) {
              <!-- Three fields alone in a narrow column left the step looking
                   unfinished; the running summary fills the space with the
                   thing the answers are actually about. -->
              <div>
                <div class="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
                <div>
                  <h2 class="font-heading mb-2 text-xl font-bold text-ink dark:text-dark-text">
                    Cuéntanos sobre tu sesión
                  </h2>
                  <p class="mb-6 text-sm text-muted-text dark:text-dark-muted">
                    Esta información ayuda a {{ mentor()!.name }} a prepararse para tu mentoría.
                  </p>

                <div class="space-y-5">
                  <div>
                    <label class="block text-sm font-medium text-ink dark:text-dark-text mb-1.5">
                      ¿Cuál es tu objetivo principal?
                    </label>
                    <input
                      type="text"
                      class="w-full px-4 py-3 bg-surface dark:bg-dark-surface-high text-ink dark:text-dark-text placeholder-muted-text dark:placeholder-dark-muted rounded-input border-0 text-base font-sans transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-nexo-violet/30 focus:bg-white dark:focus:bg-dark-surface-high"
                      placeholder="Ej: Quiero aprender Angular desde cero"
                      [ngModel]="objective()"
                      (ngModelChange)="objective.set($event)"
                    />
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-ink dark:text-dark-text mb-1.5">
                      Contexto breve de tu situación
                    </label>
                    <textarea
                      rows="3"
                      class="w-full px-4 py-3 bg-surface dark:bg-dark-surface-high text-ink dark:text-dark-text placeholder-muted-text dark:placeholder-dark-muted rounded-input border-0 text-base font-sans transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-nexo-violet/30 focus:bg-white dark:focus:bg-dark-surface-high resize-none"
                      placeholder="Cuéntanos brevemente tu situación actual..."
                      [ngModel]="context()"
                      (ngModelChange)="context.set($event)"
                    ></textarea>
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-ink dark:text-dark-text mb-1.5">
                      ¿Qué esperas resolver en esta sesión?
                    </label>
                    <textarea
                      rows="3"
                      class="w-full px-4 py-3 bg-surface dark:bg-dark-surface-high text-ink dark:text-dark-text placeholder-muted-text dark:placeholder-dark-muted rounded-input border-0 text-base font-sans transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-nexo-violet/30 focus:bg-white dark:focus:bg-dark-surface-high resize-none"
                      placeholder="Describe qué resultados esperas..."
                      [ngModel]="expectations()"
                      (ngModelChange)="expectations.set($event)"
                    ></textarea>
                  </div>
                </div>
                </div>

                <!-- What has been chosen so far, kept in view while the form is
                     filled in. -->
                <aside class="panel h-fit p-5 lg:sticky lg:top-24">
                  <h3 class="mb-4 text-sm font-semibold text-ink dark:text-dark-text">
                    Tu reserva
                  </h3>
                  <dl class="space-y-3 text-sm">
                    <div class="flex items-baseline justify-between gap-3">
                      <dt class="text-muted-text dark:text-dark-muted">Mentor</dt>
                      <dd class="text-right font-medium text-ink dark:text-dark-text">
                        {{ mentor()!.name }}
                      </dd>
                    </div>
                    @if (selectedMentorship(); as ms) {
                      <div class="flex items-baseline justify-between gap-3">
                        <dt class="text-muted-text dark:text-dark-muted">Mentoría</dt>
                        <dd class="text-right font-medium text-ink dark:text-dark-text">
                          {{ ms.title }}
                        </dd>
                      </div>
                      <div class="flex items-baseline justify-between gap-3">
                        <dt class="text-muted-text dark:text-dark-muted">Duración</dt>
                        <dd class="text-right font-medium text-ink dark:text-dark-text">
                          {{ ms.duration }}
                        </dd>
                      </div>
                    }
                    <div class="flex items-baseline justify-between gap-3">
                      <dt class="text-muted-text dark:text-dark-muted">Fecha</dt>
                      <dd class="text-right font-medium text-ink dark:text-dark-text">
                        {{ selectedDateLabel() }}
                      </dd>
                    </div>
                    <div class="flex items-baseline justify-between gap-3">
                      <dt class="text-muted-text dark:text-dark-muted">Hora</dt>
                      <dd class="text-right font-medium text-ink dark:text-dark-text">
                        {{ selectedTime() }}
                      </dd>
                    </div>
                  </dl>
                  @if (selectedMentorship(); as ms) {
                    <div
                      class="mt-4 flex items-baseline justify-between gap-3 border-t border-black/8 pt-4 dark:border-white/10"
                    >
                      <span class="text-sm text-muted-text dark:text-dark-muted">Total</span>
                      <strong class="text-lg font-bold text-ink dark:text-dark-text">
                        {{ ms.isFree ? 'Gratis' : 'S/ ' + ms.price }}
                      </strong>
                    </div>
                  }
                </aside>
                </div>

                <div class="step-footer">
                  <button type="button" class="btn-ghost btn-md" (click)="prevStep()">
                    Atrás
                  </button>
                  <p class="step-footer__hint text-right">
                    @if (!objective()) {
                      Cuéntanos tu objetivo para continuar
                    }
                  </p>
                  <button
                    type="button"
                    class="btn-primary btn-md"
                    [disabled]="!objective()"
                    (click)="nextStep()"
                  >
                    Continuar
                    <nx-icon name="arrowRight" [size]="16" [strokeWidth]="2" />
                  </button>
                </div>
              </div>
            }

            @if (currentStep() === 3) {
              <div>
                <div class="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <div>
                  <h2 class="font-heading font-bold text-xl text-ink dark:text-dark-text mb-4">Revisa tu reserva</h2>
                  <nx-checkout-summary
                    [mentor]="mentor()!"
                    [mentorship]="selectedMentorship()!"
                    [date]="selectedDateLabel()"
                    [time]="selectedTime()!"
                    [objective]="objective()"
                    [processing]="processingPayment()"
                    [selectedPayment]="true"
                    (pay)="processPayment()"
                  />
                </div>

                <div class="flex flex-col justify-between">
                  <div class="bg-white dark:bg-dark-surface rounded-card-lg border border-surface/50 dark:border-dark-surface-high/50 p-6">
                    <h3 class="font-heading font-bold text-lg text-ink dark:text-dark-text mb-3">Lo que incluye</h3>
                    <ul class="space-y-2.5">
                      @for (item of selectedMentorship()!.includes; track item) {
                        <li class="flex items-start gap-2.5 text-sm text-muted-text dark:text-dark-muted">
                          <svg class="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="20 6 9 17 4 12"/>
                          </svg>
                          {{ item }}
                        </li>
                      }
                    </ul>
                  </div>

                </div>
                </div>

                <div class="step-footer step-footer--static">
                  <button
                    type="button"
                    class="btn-ghost btn-md"
                    [disabled]="processingPayment()"
                    (click)="prevStep()"
                  >
                    Atrás
                  </button>
                  <p class="step-footer__hint">
                    Confirma desde el resumen cuando todo esté correcto.
                  </p>
                </div>
              </div>
            }

            @if (currentStep() === 4) {
              <div class="min-h-[40vh] flex items-center justify-center">
                <nx-success-state
                  title="¡Reserva confirmada!"
                  [message]="'Tu sesión con ' + mentor()!.name + ' está agendada para el ' + selectedDateLabel() + ' a las ' + selectedTime() + '. Recibirás un correo con el link de la videoconferencia y los detalles de la mentoría.'"
                  actionLabel="Ver mis mentorías"
                  actionRoute="/mentorias"
                />
              </div>
            }
          </div>
        </div>
      </div>
    } @else {
      <div class="min-h-[60vh] flex items-center justify-center">
        <div class="text-center">
          <svg class="animate-spin w-8 h-8 text-nexo-violet mx-auto mb-4" viewBox="0 0 24 24" fill="none">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
          <p class="text-muted-text dark:text-dark-muted">Cargando información del mentor...</p>
        </div>
      </div>
    }
  `,
})
export class BookingComponent implements OnInit {
  readonly steps: BookingStep[] = [
    { label: 'Mentoría' },
    { label: 'Fecha' },
    { label: 'Detalles' },
    { label: 'Pago' },
    { label: 'Confirmación' },
  ];

  readonly mentor = signal<MentorDetail | null>(null);
  readonly error = signal(false);
  readonly currentStep = signal(0);

  readonly selectedMentorship = signal<Mentorship | null>(null);
  /** The label the wizard shows; kept as text because the summary renders it. */
  readonly selectedDate = signal<string | null>(null);
  readonly selectedTime = signal<string | null>(null);

  /** The real moment behind that label, and what the picker restores from. */
  readonly selectedSlot = signal<{ day: string; time: string; date: Date } | null>(null);



  readonly objective = signal('');
  readonly context = signal('');
  readonly expectations = signal('');

  readonly processingPayment = signal(false);

  readonly stepDescriptions: Record<number, string> = {
    0: 'Selecciona el tipo de mentoría que mejor se adapte a lo que necesitas.',
    1: 'Elige el día y hora que más te convenga.',
    2: 'Comparte los detalles para que tu mentor pueda prepararse.',
    3: 'Revisa todo y confirma tu reserva.',
    4: 'Tu reserva ha sido confirmada exitosamente.',
  };

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private mentorService: MentorService,
    private bookingDraft: BookingDraftService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error.set(true);
      return;
    }
    const found = this.mentorService.getMentorById(id);
    if (!found) {
      this.error.set(true);
      return;
    }
    this.mentor.set(found);

    if (found.mentorshipDetails.length === 1) {
      this.selectedMentorship.set(found.mentorshipDetails[0]);
    }

    // Whatever was chosen on the profile comes through the draft, so the wizard
    // opens on the first step that is still unanswered instead of asking again.
    const draft = this.bookingDraft.draftFor(found.id);
    if (draft) {
      if (draft.mentorshipId) {
        const ms = found.mentorshipDetails.find(x => x.id === draft.mentorshipId);
        if (ms) this.selectedMentorship.set(ms);
      }
      if (draft.date && draft.time) {
        this.selectedSlot.set({
          day: formatSlotDate(draft.date),
          time: draft.time,
          date: draft.date,
        });
        this.selectedDate.set(draft.date.toISOString());
        this.selectedTime.set(draft.time);
      }
    }

    this.currentStep.set(this.firstUnansweredStep());
  }

  /**
   * 0 pick a mentorship, 1 pick a slot, 2 describe the objective. The wizard
   * never skips past something the visitor has not actually answered.
   */
  private firstUnansweredStep(): number {
    if (!this.selectedMentorship()) return 0;
    if (!this.selectedDate() || !this.selectedTime()) return 1;
    return 2;
  }

  selectMentorship(ms: Mentorship): void {
    this.selectedMentorship.set(ms);
    const mentor = this.mentor();
    if (!mentor) return;
    this.bookingDraft.selectMentorship({
      mentorId: mentor.id,
      mentorshipId: ms.id,
      price: ms.price,
      duration: ms.duration,
    });
  }

  /** The picker now hands over a real date, not just a weekday name. */
  onSlotSelected(slot: SelectedSlot): void {
    this.selectedSlot.set(slot);
    this.selectedDate.set(slot.date.toISOString());
    this.selectedTime.set(slot.time);

    const mentor = this.mentor();
    if (!mentor) return;
    const ms = this.selectedMentorship();
    this.bookingDraft.selectSlot({
      mentorId: mentor.id,
      date: slot.date,
      time: slot.time,
      mentorshipId: ms?.id ?? null,
      price: ms?.price ?? mentor.price,
      duration: ms?.duration ?? null,
    });
  }

  /** "martes, 1 de septiembre" — what every screen after the picker shows. */
  readonly selectedDateLabel = computed(() => {
    const slot = this.selectedSlot();
    return slot ? formatSlotDate(slot.date) : '';
  });

  /**
   * What each step needs before it can be left. The step buttons are disabled
   * accordingly, and this is the second line of defence so no path — a stale
   * click, a restored draft — can land on a step whose inputs are missing.
   */
  canLeaveStep(step: number): boolean {
    switch (step) {
      case 0:
        return !!this.selectedMentorship();
      case 1:
        return !!this.selectedDate() && !!this.selectedTime();
      case 2:
        return !!this.objective();
      default:
        // Payment is left by paying, and the confirmation is the end of the
        // road. Refusing here is also what stops a double click on Continuar
        // from skipping the payment step entirely.
        return false;
    }
  }

  /**
   * A second click of Continuar lands on the next step, where its own
   * requirement is not met yet, so it is refused — which is why this needs no
   * timer to stop a double click from skipping ahead.
   */
  nextStep(): void {
    const curr = this.currentStep();
    if (!this.canLeaveStep(curr)) return;
    if (curr < this.steps.length - 1) {
      this.currentStep.set(curr + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  prevStep(): void {
    const curr = this.currentStep();
    // The confirmation is final; there is nothing to go back to from there.
    if (curr > 0 && curr < 4) {
      this.currentStep.set(curr - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  processPayment(): void {
    if (this.processingPayment()) return;
    this.processingPayment.set(true);

    setTimeout(() => {
      this.processingPayment.set(false);
      this.currentStep.set(4);
      // Cleared on success so a later visit to a profile starts fresh rather
      // than re-proposing a slot that has already been booked.
      this.bookingDraft.clear();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 2200);
  }
}
