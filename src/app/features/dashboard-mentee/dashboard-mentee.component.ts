import { Component, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardComponent } from '../../shared/ui/card.component';
import { BadgeComponent } from '../../shared/ui/badge.component';
import { MetricCardComponent } from '../../shared/ui/metric-card.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { ProgressBarComponent } from '../../shared/ui/progress-bar.component';
import {
  DEMO_MENTEE,
  DEMO_MENTEE_GOAL,
  DEMO_MENTEE_SESSIONS,
} from '../../core/data/demo.data';
import {
  ALL_MENTORS,
  MENTOR_CARLOS,
  MENTOR_DANIELA,
} from '../../core/data/mentors.data';
import { Booking } from '../../core/models/booking.model';

@Component({
  selector: 'app-dashboard-mentee',
  standalone: true,
  imports: [
    RouterLink,
    CardComponent,
    BadgeComponent,
    MetricCardComponent,
    ProgressBarComponent,
    IconComponent,
  ],
  template: `
    <div class="max-w-7xl mx-auto space-y-8">
      <!-- Header. An eyebrow above the greeting gives the page a first line
           that is about the person's situation, not about the product. -->
      <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p
            class="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-nexo-violet dark:text-electric-cyan"
          >
            {{ todayLabel() }}
          </p>
          <h1 class="mt-2 font-serif text-[2rem] leading-[1.1] text-ink md:text-[2.5rem] dark:text-dark-text">
            Hola, {{ menteeName() }}
          </h1>
          <p class="mt-1.5 text-[0.95rem] text-muted-text dark:text-dark-muted">
            {{ headerSummary() }}
          </p>
        </div>
        <a routerLink="/explorar" class="btn-secondary btn-sm shrink-0">
          <nx-icon name="search" [size]="16" [strokeWidth]="2" />
          Explorar mentores
        </a>
      </header>

      <!-- 1. Progress Overview -->
      <section>
        <div class="section-head">
          <h2 class="section-head__title">Progreso general</h2>
          <span class="section-head__rule" aria-hidden="true"></span>
          <a routerLink="/progreso" class="section-head__action">Ver detalle</a>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <nx-metric-card
            label="Progreso total"
            [value]="goalProgress() + '%'"
            [icon]="progressIcon"
            [progress]="goalProgress()"
            color="violet"
          />
          <nx-metric-card
            label="Hitos alcanzados"
            [value]="completedMilestones() + '/' + totalMilestones()"
            [icon]="milestoneIcon"
            [progress]="ratio(completedMilestones(), totalMilestones())"
            color="cyan"
          />
          <nx-metric-card
            label="Tareas completadas"
            [value]="completedTasks() + '/' + totalTasks()"
            [icon]="taskIcon"
            [progress]="ratio(completedTasks(), totalTasks())"
            color="lime"
          />
          <nx-metric-card
            label="Sesiones realizadas"
            [value]="completedSessions()"
            [icon]="sessionIcon"
            color="ink"
          />
        </div>
      </section>

      <!-- 2. Pending Tasks -->
      <section>
        <div class="section-head">
          <h2 class="section-head__title">Tareas pendientes</h2>
          <span class="section-head__rule" aria-hidden="true"></span>
          <a routerLink="/dashboard/tareas" class="section-head__action">Ver todas</a>
        </div>
        @if (pendingTasks().length === 0) {
          <nx-card [hover]="false">
            <div class="text-center py-8">
              <div
                class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-500/12 text-[#15803D] dark:text-[#4ade80]"
              >
                <nx-icon name="checkCircle" [size]="22" />
              </div>
              <p class="text-sm font-medium text-ink dark:text-dark-text">No hay tareas pendientes</p>
              <p class="text-xs text-muted-text dark:text-dark-muted mt-1">Excelente, has completado todas tus tareas</p>
            </div>
          </nx-card>
        } @else {
          <div class="space-y-3">
            @for (task of pendingTasks().slice(0, 3); track task.id) {
              <!-- Title and due date sit in one column, the state pill anchors
                   the right edge: three rows now share one baseline grid. -->
              <a [routerLink]="['/dashboard/tareas']" class="row-item">
                <span class="row-item__icon">
                  <nx-icon [name]="task.status === 'in_progress' ? 'edit' : 'clock'" [size]="17" />
                </span>
                <span class="min-w-0 flex-1">
                  <span class="row-item__title">{{ task.title }}</span>
                  <span class="row-item__meta">
                    <nx-icon name="calendar" [size]="13" [strokeWidth]="2" />
                    {{ formatDate(task.dueDate) }}
                  </span>
                </span>
                <span
                  class="status"
                  [class.status--active]="task.status === 'in_progress'"
                >
                  {{ task.status === 'in_progress' ? 'En progreso' : 'Pendiente' }}
                </span>
              </a>
            }
          </div>
        }
      </section>

      <!-- 3. Next Session -->
      @if (nextSession()) {
        <section>
          <div class="section-head">
            <h2 class="section-head__title">Próxima sesión</h2>
            <span class="section-head__rule" aria-hidden="true"></span>
            <a [routerLink]="['/dashboard/sesion', nextSession()!.id]" class="section-head__action">Ver detalle</a>
          </div>
          <nx-card [hover]="true">
            <div class="flex flex-col sm:flex-row sm:items-center gap-4">
              <div class="row-item__icon !h-12 !w-12 !rounded-full">
                <nx-icon name="calendar" [size]="22" />
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 mb-1">
                  <h4 class="text-sm font-semibold text-ink dark:text-dark-text">{{ getMentorName(nextSession()!.mentorId) }}</h4>
                  <nx-badge variant="violet" size="sm">{{ nextSession()!.duration }} min</nx-badge>
                </div>
                <p class="text-sm text-muted-text dark:text-dark-muted">{{ nextSession()!.objective }}</p>
                <p class="text-xs text-muted-text dark:text-dark-muted mt-1.5 flex items-center gap-1.5">
                  <nx-icon name="clock" [size]="13" [strokeWidth]="2" />
                  {{ formatDateTime(nextSession()!.date, nextSession()!.time) }}
                </p>
              </div>
              <a [routerLink]="['/dashboard/sesion', nextSession()!.id]" class="btn-primary btn-sm flex-shrink-0">
                Preparar sesión
              </a>
            </div>
          </nx-card>
        </section>
      }

      <!-- 4. Active Objectives -->
      <section>
        <div class="section-head">
          <h2 class="section-head__title">Objetivo activo</h2>
          <span class="section-head__rule" aria-hidden="true"></span>
          <a routerLink="/dashboard/objetivos" class="section-head__action">Ver todos</a>
        </div>
        <nx-card [hover]="true">
          <div class="space-y-4">
            <div>
              <div class="flex items-center gap-2 mb-1">
                <h4 class="text-base font-semibold text-ink dark:text-dark-text">{{ goal().title }}</h4>
                <nx-badge variant="violet" size="sm">{{ goal().category }}</nx-badge>
              </div>
              <p class="text-sm text-muted-text dark:text-dark-muted">{{ goal().description }}</p>
            </div>
            <nx-progress-bar [value]="goalProgress()" color="violet" size="md" label="Progreso del objetivo" />
            <div class="flex flex-wrap items-center gap-2">
              @for (ms of goal().milestones.slice(0, 3); track ms.id) {
                <span class="status" [class.status--done]="ms.completed">{{ ms.title }}</span>
              }
              @if (goal().milestones.length > 3) {
                <span class="text-xs text-muted-text dark:text-dark-muted">
                  +{{ goal().milestones.length - 3 }} más
                </span>
              }
            </div>
          </div>
        </nx-card>
      </section>

      <!-- 5. Recent Activity -->
      <section>
        <div class="section-head">
          <h2 class="section-head__title">Actividad reciente</h2>
          <span class="section-head__rule" aria-hidden="true"></span>
        </div>
        @if (recentSessions().length === 0) {
          <nx-card [hover]="false">
            <div class="text-center py-8">
              <p class="text-sm text-muted-text dark:text-dark-muted">Aun no tienes actividad reciente</p>
            </div>
          </nx-card>
        } @else {
          <div class="space-y-3">
            @for (session of recentSessions().slice(0, 3); track session.id) {
              <a [routerLink]="['/dashboard/sesion', session.id]" class="row-item">
                <span
                  class="row-item__icon"
                  [class]="
                    session.status === 'completed'
                      ? '!bg-green-500/12 !text-[#15803D] dark:!text-[#4ade80]'
                      : '!bg-red-500/10 !text-red-600 dark:!text-red-400'
                  "
                >
                  <nx-icon
                    [name]="session.status === 'completed' ? 'checkCircle' : 'close'"
                    [size]="17"
                  />
                </span>
                <span class="min-w-0 flex-1">
                  <span class="row-item__title">{{ session.objective }}</span>
                  <span class="row-item__meta">
                    {{ getMentorName(session.mentorId) }} · {{ formatDate(session.date) }}
                  </span>
                </span>
                <span class="status" [class.status--done]="session.status === 'completed'">
                  {{ session.status === 'completed' ? 'Completada' : 'Cancelada' }}
                </span>
              </a>
            }
          </div>
        }
      </section>

      <!-- 6. Recommended Mentors -->
      <section>
        <div class="section-head">
          <h2 class="section-head__title">Mentores recomendados</h2>
          <span class="section-head__rule" aria-hidden="true"></span>
          <a routerLink="/explorar" class="section-head__action">Ver todos</a>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          @for (mentor of recommendedMentors(); track mentor.id) {
            <a [routerLink]="['/mentor', mentor.id]" class="block">
              <nx-card [hover]="true">
                <div class="flex items-center gap-4">
                  <img [src]="mentor.photo" [alt]="mentor.name" class="w-12 h-12 rounded-full object-cover bg-surface" loading="lazy" />
                  <div class="flex-1 min-w-0">
                    <h4 class="text-sm font-semibold text-ink dark:text-dark-text truncate">{{ mentor.name }}</h4>
                    <p class="text-xs text-muted-text dark:text-dark-muted truncate">{{ mentor.title }}</p>
                    <div class="flex items-center gap-1 mt-1">
                      <svg class="text-lime-ink dark:text-acid-lime" xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                      </svg>
                      <span class="text-xs font-semibold text-ink dark:text-dark-text">{{ mentor.rating }}</span>
                      <span class="text-xs text-muted-text dark:text-dark-muted ml-1">{{ mentor.mentorships }} mentorias</span>
                    </div>
                  </div>
                </div>
              </nx-card>
            </a>
          }
        </div>
      </section>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `],
})
export class DashboardMenteeComponent {
  protected readonly mentee = DEMO_MENTEE;
  protected readonly goal = signal(DEMO_MENTEE_GOAL);
  protected readonly sessions = signal<Booking[]>(DEMO_MENTEE_SESSIONS);

  protected readonly menteeName = computed(() => this.mentee.name.split(' ')[0]);

  protected readonly goalProgress = computed(() => this.goal().progress);

  protected readonly completedMilestones = computed(
    () => this.goal().milestones.filter(m => m.completed).length
  );
  protected readonly totalMilestones = computed(() => this.goal().milestones.length);

  protected readonly completedTasks = computed(
    () => this.goal().tasks.filter(t => t.status === 'completed').length
  );
  protected readonly totalTasks = computed(() => this.goal().tasks.length);

  protected readonly completedSessions = computed(
    () => this.sessions().filter(s => s.status === 'completed').length
  );

  protected readonly pendingTasks = computed(
    () => this.goal().tasks.filter(t => t.status !== 'completed')
  );

  protected readonly nextSession = computed(() =>
    this.sessions()
      .filter(s => s.status === 'upcoming')
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0] ?? null
  );

  protected readonly recentSessions = computed(() =>
    this.sessions()
      .filter(s => s.status !== 'upcoming')
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  );

  protected readonly recommendedMentors = signal([
    MENTOR_CARLOS,
    MENTOR_DANIELA,
    ALL_MENTORS.find(m => m.id === 'm3')!,
  ]);

  /** A date line, so the greeting opens on the person's day rather than on a
      restatement of the screen's own name. */
  protected readonly todayLabel = computed(() =>
    new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })
      .format(new Date())
  );

  /** The subtitle now says what is actually waiting, not that this is a summary. */
  protected readonly headerSummary = computed(() => {
    const tasks = this.pendingTasks().length;
    const session = this.nextSession();
    const parts: string[] = [];
    if (tasks > 0) parts.push(tasks === 1 ? '1 tarea pendiente' : tasks + ' tareas pendientes');
    if (session) parts.push('tu próxima sesión ya está agendada');
    return parts.length ? 'Tienes ' + parts.join(' y ') + '.' : 'Todo al día. Buen momento para fijar el siguiente objetivo.';
  });

  /** Percentage for a metric's meter; null when there is nothing to divide. */
  protected ratio(done: number, total: number): number | null {
    return total > 0 ? Math.round((done / total) * 100) : null;
  }

  protected readonly progressIcon = 'chart';
  protected readonly milestoneIcon = 'award';
  protected readonly taskIcon = 'edit';
  protected readonly sessionIcon = 'users';

  private mentorNameCache = new Map<string, string>();

  getMentorName(mentorId: string): string {
    if (!this.mentorNameCache.has(mentorId)) {
      const mentor = ALL_MENTORS.find(m => m.id === mentorId);
      this.mentorNameCache.set(mentorId, mentor?.name ?? 'Mentor');
    }
    return this.mentorNameCache.get(mentorId)!;
  }

  formatDate(date: Date): string {
    const d = new Date(date);
    return d.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  formatDateTime(date: Date, time: string): string {
    const d = new Date(date);
    const dateStr = d.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' });
    return `${dateStr} a las ${time}`;
  }
}
