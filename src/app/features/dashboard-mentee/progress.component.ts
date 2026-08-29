import { Component, signal, computed, inject } from '@angular/core';
import { ProgressService } from '../../core/services/progress.service';
import { ProgressBarComponent } from '../../shared/ui/progress-bar.component';
import { MetricCardComponent } from '../../shared/ui/metric-card.component';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { IconComponent } from '../../shared/ui/icon.component';
import {
  DEMO_MENTEE_GOAL,
  DEMO_MENTEE_SESSIONS,
} from '../../core/data/demo.data';

@Component({
  selector: 'app-mentee-progress',
  standalone: true,
  imports: [
    ProgressBarComponent,
    MetricCardComponent,
    PageHeaderComponent,
    IconComponent,
  ],
  template: `
    <div class="max-w-5xl mx-auto space-y-8">
      <nx-page-header size="app" title="Mi progreso" subtitle="Seguimiento de tu desarrollo profesional" />

      <!-- Metrics -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <nx-metric-card
          label="Progreso general"
          [value]="calculatedProgress() + '%'"
          [icon]="progressIcon"
          color="violet"
        />
        <nx-metric-card
          label="Tareas completadas"
          [value]="completedTasks() + '/' + totalTasks()"
          [icon]="taskIcon"
          color="cyan"
          trend="up"
          trendValue="+1 esta semana"
        />
        <nx-metric-card
          label="Sesiones realizadas"
          [value]="completedSessions()"
          [icon]="sessionIcon"
          color="lime"
        />
        <nx-metric-card
          label="Hitos alcanzados"
          [value]="completedMilestones() + '/' + totalMilestones()"
          [icon]="milestoneIcon"
          color="violet"
        />
      </div>

      <!-- Roadmap. The rail is coloured by the state of the step it leaves,
           so the line itself reports how far the plan has come before a single
           word is read: green behind, violet at the step in play, neutral ahead. -->
      <section>
        <div class="section-head">
          <h2 class="section-head__title">Mi hoja de ruta</h2>
          <span class="section-head__rule" aria-hidden="true"></span>
          <span class="text-xs font-semibold text-muted-text dark:text-dark-muted">
            {{ completedMilestones() }}/{{ totalMilestones() }} hitos
          </span>
        </div>

        <div class="panel px-5 py-3 sm:px-7 sm:py-4">
          <ol class="roadmap">
            @for (ms of milestones(); track ms.id; let i = $index) {
              <li
                class="step"
                [class.step--done]="ms.completed"
                [class.step--active]="!ms.completed && isCurrentMilestone(i)"
                [class.step--pending]="!ms.completed && !isCurrentMilestone(i)"
              >
                <span class="step__marker">
                  @if (ms.completed) {
                    <nx-icon name="checkCircle" [size]="17" [strokeWidth]="2" />
                  } @else {
                    {{ i + 1 }}
                  }
                </span>

                <div class="step__body">
                  <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <h3 class="step__title">{{ ms.title }}</h3>
                    @if (ms.completed) {
                      <span class="status status--done">Completado</span>
                    } @else if (isCurrentMilestone(i)) {
                      <span class="status status--active">En progreso</span>
                    } @else {
                      <span class="status">Pendiente</span>
                    }
                  </div>
                  <p class="step__note">
                    {{
                      ms.completed
                        ? 'Has completado este paso'
                        : isCurrentMilestone(i)
                          ? 'Estás trabajando en este paso'
                          : 'Aún no empieza'
                    }}
                  </p>
                </div>
              </li>
            }
          </ol>
        </div>
      </section>

      <!-- Progress Breakdown -->
      <section>
        <div class="section-head">
          <h2 class="section-head__title">Desglose del progreso</h2>
          <span class="section-head__rule" aria-hidden="true"></span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="panel p-5">
            <h3 class="mb-3 text-sm font-semibold text-ink dark:text-dark-text">Progreso por hitos</h3>
            <nx-progress-bar [value]="milestoneProgress()" color="violet" size="md" />
            <p class="mt-2 text-xs text-muted-text dark:text-dark-muted">
              {{ completedMilestones() }} de {{ totalMilestones() }} hitos completados (70% del progreso total)
            </p>
          </div>
          <div class="panel p-5">
            <h3 class="mb-3 text-sm font-semibold text-ink dark:text-dark-text">Progreso por tareas</h3>
            <nx-progress-bar [value]="taskProgress()" color="cyan" size="md" />
            <p class="mt-2 text-xs text-muted-text dark:text-dark-muted">
              {{ completedTasks() }} de {{ totalTasks() }} tareas completadas (30% del progreso total)
            </p>
          </div>
        </div>
      </section>

      <!-- Sessions Summary -->
      <section>
        <div class="section-head">
          <h2 class="section-head__title">Historial de sesiones</h2>
          <span class="section-head__rule" aria-hidden="true"></span>
        </div>
        @if (allSessions().length === 0) {
          <div class="panel py-10 text-center">
            <p class="text-sm text-muted-text dark:text-dark-muted">
              Aún no tienes sesiones registradas
            </p>
          </div>
        } @else {
          <div class="space-y-2.5">
            @for (session of allSessions(); track session.id) {
              <div class="row-item">
                <span
                  class="row-item__icon"
                  [class]="
                    session.status === 'completed'
                      ? '!bg-green-500/12 !text-[#15803D] dark:!text-[#4ade80]'
                      : session.status === 'upcoming'
                        ? ''
                        : '!bg-red-500/10 !text-red-600 dark:!text-red-400'
                  "
                >
                  <nx-icon
                    [name]="
                      session.status === 'completed'
                        ? 'checkCircle'
                        : session.status === 'upcoming'
                          ? 'calendar'
                          : 'close'
                    "
                    [size]="17"
                  />
                </span>
                <span class="min-w-0 flex-1">
                  <span class="row-item__title">{{ session.objective }}</span>
                  <span class="row-item__meta">
                    <nx-icon name="clock" [size]="13" [strokeWidth]="2" />
                    {{ formatDate(session.date) }}
                  </span>
                </span>
                <span
                  class="status"
                  [class.status--done]="session.status === 'completed'"
                  [class.status--soon]="session.status === 'upcoming'"
                >
                  {{
                    session.status === 'completed'
                      ? 'Completada'
                      : session.status === 'upcoming'
                        ? 'Próxima'
                        : 'Cancelada'
                  }}
                </span>
              </div>
            }
          </div>
        }
      </section>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `],
})
export class MenteeProgressComponent {
  private readonly progressService = inject(ProgressService);

  protected readonly goal = signal(DEMO_MENTEE_GOAL);
  protected readonly allSessions = signal(DEMO_MENTEE_SESSIONS);

  protected readonly completedMilestones = computed(
    () => this.goal().milestones.filter(m => m.completed).length
  );
  protected readonly totalMilestones = computed(() => this.goal().milestones.length);

  protected readonly completedTasks = computed(
    () => this.goal().tasks.filter(t => t.status === 'completed').length
  );
  protected readonly totalTasks = computed(() => this.goal().tasks.length);

  protected readonly completedSessions = computed(
    () => this.allSessions().filter(s => s.status === 'completed').length
  );

  protected readonly milestones = computed(() => this.goal().milestones);

  /** All progress maths lives in ProgressService — see its unit tests. */
  private readonly breakdown = computed(() => this.progressService.getBreakdown(this.goal()));

  protected readonly calculatedProgress = computed(() => this.breakdown().overall);
  protected readonly milestoneProgress = computed(() => this.breakdown().milestones);
  protected readonly taskProgress = computed(() => this.breakdown().tasks);

  private readonly currentMilestone = computed(() =>
    this.progressService.currentMilestoneIndex(this.milestones())
  );

  isCurrentMilestone(index: number): boolean {
    return this.currentMilestone() === index;
  }

  formatDate(date: Date): string {
    const d = new Date(date);
    return d.toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }

  protected readonly progressIcon = 'chart';
  protected readonly taskIcon = 'edit';
  protected readonly sessionIcon = 'users';
  protected readonly milestoneIcon = 'award';
}
