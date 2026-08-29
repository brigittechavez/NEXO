import { Component, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { CardComponent } from '../../shared/ui/card.component';
import { BadgeComponent } from '../../shared/ui/badge.component';
import { MetricCardComponent } from '../../shared/ui/metric-card.component';
import { SessionCardComponent } from '../../shared/ui/session-card.component';
import { MenteeCardComponent } from '../../shared/ui/mentee-card.component';
import { SkeletonComponent } from '../../shared/ui/skeleton.component';
import { IconComponent } from '../../shared/ui/icon.component';
import {
  DEMO_MENTOR,
  DEMO_MENTOR_ACTIVE_MENTEES,
  DEMO_MENTOR_UPCOMING_SESSIONS,
  DEMO_MENTOR_METRICS,
} from '../../core/data/demo.data';

@Component({
  selector: 'app-dashboard-mentor',
  standalone: true,
  imports: [
    RouterLink,
    DatePipe,
    CardComponent,
    BadgeComponent,
    MetricCardComponent,
    SessionCardComponent,
    MenteeCardComponent,
    SkeletonComponent,
    IconComponent,
  ],
  template: `
    <div class="mx-auto max-w-7xl">
      <!-- Header. Same shape as the mentee's: eyebrow, serif greeting, a line
           that says what is actually waiting. -->
      <header class="mb-8">
        <p
          class="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-nexo-violet dark:text-electric-cyan"
        >
          {{ todayLabel() }}
        </p>
        <h1 class="mt-2 font-serif text-[2rem] leading-[1.1] text-ink md:text-[2.5rem] dark:text-dark-text">
          Hola, {{ mentorName }}
        </h1>
        <p class="mt-1.5 text-[0.95rem] text-muted-text dark:text-dark-muted">
          {{ headerSummary() }}
        </p>
      </header>

      <!-- Pending follow-ups alert -->
      @if (pendingFollowUps().length > 0) {
        <div class="mb-6 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-card-lg p-4 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-amber-600 flex-shrink-0">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <span class="text-sm text-amber-800 dark:text-amber-200 font-medium">
              Tienes {{ pendingFollowUps().length }} seguimiento(s) pendiente(s) por completar
            </span>
          </div>
          <a routerLink="/dashboard/mentor/seguimientos" class="text-sm font-semibold text-amber-700 dark:text-amber-300 hover:underline whitespace-nowrap">
            Ver seguimientos
          </a>
        </div>
      }

      <!-- Section 1: Upcoming Sessions -->
      <section class="mb-10">
        <div class="flex items-center justify-between mb-4">
          <h2 class="section-head__title">Próximas sesiones</h2>
          <span class="section-head__rule" aria-hidden="true"></span>
          <a routerLink="/dashboard/mentor/mentees" class="text-sm font-semibold text-nexo-violet hover:underline">
            Ver todas
          </a>
        </div>
        @if (loading()) {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            @for (i of [1, 2, 3]; track i) {
              <div class="bg-white dark:bg-dark-surface rounded-card-lg p-5 shadow-soft-sm">
                <div class="flex items-start gap-4">
                  <nx-skeleton width="44px" height="44px" borderRadius="50%"></nx-skeleton>
                  <div class="flex-1 space-y-2">
                    <nx-skeleton width="60%" height="16px"></nx-skeleton>
                    <nx-skeleton width="90%" height="12px"></nx-skeleton>
                    <nx-skeleton width="40%" height="12px"></nx-skeleton>
                  </div>
                </div>
              </div>
            }
          </div>
        } @else if (upcomingSessions().length === 0) {
          <nx-card [hover]="false">
            <div class="text-center py-8">
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="text-muted-text/40 mx-auto mb-3">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              <p class="text-muted-text dark:text-dark-muted font-medium">No hay sesiones programadas</p>
              <p class="text-sm text-muted-text/60 dark:text-dark-muted/60 mt-1">Cuando tus alumnos agenden sesiones, aparecerán aqui</p>
            </div>
          </nx-card>
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            @for (session of upcomingSessions(); track session.id) {
              <nx-session-card
                [menteeName]="getMenteeName(session.menteeId)"
                [menteeAvatar]="getMenteeAvatar(session.menteeId)"
                [objective]="session.objective"
                [date]="session.date"
                [time]="session.time"
                [duration]="session.duration"
                [status]="session.status"
              ></nx-session-card>
            }
          </div>
        }
      </section>

      <!-- Section 2: Active Mentees & Progress -->
      <section class="mb-10">
        <div class="flex items-center justify-between mb-4">
          <h2 class="section-head__title">Alumnos activos</h2>
          <span class="section-head__rule" aria-hidden="true"></span>
          <a routerLink="/dashboard/mentor/mentees" class="text-sm font-semibold text-nexo-violet hover:underline">
            Gestionar
          </a>
        </div>
        @if (loading()) {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            @for (i of [1, 2, 3]; track i) {
              <div class="bg-white dark:bg-dark-surface rounded-card-lg p-5 shadow-soft-sm">
                <div class="flex items-start gap-4">
                  <nx-skeleton width="48px" height="48px" borderRadius="50%"></nx-skeleton>
                  <div class="flex-1 space-y-2">
                    <nx-skeleton width="50%" height="16px"></nx-skeleton>
                    <nx-skeleton width="80%" height="12px"></nx-skeleton>
                    <nx-skeleton width="100%" height="6px"></nx-skeleton>
                  </div>
                </div>
              </div>
            }
          </div>
        } @else if (activeMentees().length === 0) {
          <nx-card [hover]="false">
            <div class="text-center py-8">
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="text-muted-text/40 mx-auto mb-3">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
              <p class="text-muted-text dark:text-dark-muted font-medium">Aún no tienes alumnos activos</p>
              <p class="text-sm text-muted-text/60 dark:text-dark-muted/60 mt-1">Publica tus mentorías para empezar a recibir solicitudes</p>
            </div>
          </nx-card>
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            @for (mentee of activeMentees(); track mentee.menteeId) {
              <nx-mentee-card
                [name]="mentee.menteeName"
                [avatar]="mentee.menteeAvatar"
                [goal]="mentee.goal"
                [progress]="mentee.progress"
                [lastSession]="mentee.nextSession"
              ></nx-mentee-card>
            }
          </div>
        }
      </section>

      <!-- Section 3: Pending Follow-ups (compact) -->
      <section class="mb-10">
        <div class="flex items-center justify-between mb-4">
          <h2 class="section-head__title">Seguimientos pendientes</h2>
          <span class="section-head__rule" aria-hidden="true"></span>
          <a routerLink="/dashboard/mentor/seguimientos" class="text-sm font-semibold text-nexo-violet hover:underline">
            Ver todos
          </a>
        </div>
        @if (pendingFollowUps().length === 0) {
          <nx-card [hover]="false">
            <div class="text-center py-6">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="text-muted-text/40 mx-auto mb-2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
              <p class="text-muted-text dark:text-dark-muted text-sm">Sin seguimientos pendientes</p>
            </div>
          </nx-card>
        } @else {
          <div class="space-y-3">
            @for (fu of pendingFollowUps(); track fu.id) {
              <nx-card [hover]="true">
                <div class="flex items-center justify-between gap-4">
                  <div class="flex items-center gap-3 min-w-0">
                    <div class="w-9 h-9 rounded-full bg-nexo-violet/10 flex items-center justify-center flex-shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-nexo-violet">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
                      </svg>
                    </div>
                    <div class="min-w-0">
                      <p class="text-sm font-semibold text-ink dark:text-dark-text truncate">{{ fu.menteeName }} — {{ fu.type }}</p>
                      <p class="text-xs text-muted-text dark:text-dark-muted truncate">{{ fu.message }}</p>
                    </div>
                  </div>
                  <div class="flex items-center gap-2 flex-shrink-0">
                    <nx-badge variant="lavender" size="sm">{{ fu.dueDate | date:'dd MMM' }}</nx-badge>
                  </div>
                </div>
              </nx-card>
            }
          </div>
        }
      </section>

      <!-- Section 4: New Bookings -->
      <section class="mb-10">
        <div class="flex items-center justify-between mb-4">
          <h2 class="section-head__title">Nuevas reservas</h2>
          <span class="section-head__rule" aria-hidden="true"></span>
        </div>
        @if (newBookings().length === 0) {
          <nx-card [hover]="false">
            <div class="text-center py-6">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="text-muted-text/40 mx-auto mb-2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              <p class="text-muted-text dark:text-dark-muted text-sm">No hay nuevas reservas recientes</p>
            </div>
          </nx-card>
        } @else {
          <div class="space-y-3">
            @for (booking of newBookings(); track booking.id) {
              <nx-card [hover]="true">
                <div class="flex items-center gap-4">
                  <img
                    [src]="getMenteeAvatar(booking.menteeId)"
                    [alt]="getMenteeName(booking.menteeId)"
                    class="w-10 h-10 rounded-full object-cover flex-shrink-0 bg-surface"
                  />
                  <div class="min-w-0 flex-1">
                    <p class="text-sm font-semibold text-ink dark:text-dark-text">{{ getMenteeName(booking.menteeId) }}</p>
                    <p class="text-xs text-muted-text dark:text-dark-muted">{{ booking.objective }}</p>
                  </div>
                  <span class="text-xs text-muted-text dark:text-dark-muted whitespace-nowrap">{{ booking.date | date:'dd MMM' }} · {{ booking.time }}</span>
                </div>
              </nx-card>
            }
          </div>
        }
      </section>

      <!-- Section 5: Metrics -->
      <section class="mb-10">
        <div class="section-head">
          <h2 class="section-head__title">Métricas</h2>
          <span class="section-head__rule" aria-hidden="true"></span>
        </div>
        @if (loading()) {
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            @for (i of [1, 2, 3, 4]; track i) {
              <div class="bg-white dark:bg-dark-surface rounded-card-lg p-5 shadow-soft-sm">
                <nx-skeleton width="44px" height="44px" borderRadius="12px"></nx-skeleton>
                <div class="mt-3 space-y-2">
                  <nx-skeleton width="60%" height="24px"></nx-skeleton>
                  <nx-skeleton width="80%" height="12px"></nx-skeleton>
                </div>
              </div>
            }
          </div>
        } @else {
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <nx-metric-card
              label="Sesiones completadas"
              [value]="metrics().completedSessions"
              [icon]="sessionsIcon"
              color="violet"
              trend="up"
              trendValue="+12 este mes"
            />
            <nx-metric-card
              label="Alumnos activos"
              [value]="metrics().activeMentees"
              [icon]="menteesIcon"
              color="cyan"
            />
            <nx-metric-card
              label="Calificación promedio"
              [value]="metrics().averageRating"
              [icon]="starIcon"
              color="lime"
              [progress]="metrics().averageRating * 20"
              trend="up"
              trendValue="+0.1"
            />
            <nx-metric-card
              label="Tasa de finalización"
              [value]="metrics().completionRate + '%'"
              [icon]="checkIcon"
              color="ink"
              [progress]="metrics().completionRate"
              trend="up"
              trendValue="+2%"
            />
          </div>
        }
      </section>

      <!-- Section 6: Recent Activity -->
      <section class="mb-10">
        <div class="section-head">
          <h2 class="section-head__title">Actividad reciente</h2>
          <span class="section-head__rule" aria-hidden="true"></span>
        </div>
        @if (recentActivity().length === 0) {
          <nx-card [hover]="false">
            <div class="text-center py-6">
              <p class="text-muted-text dark:text-dark-muted text-sm">Sin actividad reciente</p>
            </div>
          </nx-card>
        } @else {
          <div class="space-y-3">
            @for (activity of recentActivity(); track activity.id) {
              <div class="row-item">
                <span class="row-item__icon !rounded-full" [class]="activity.iconBg">
                  <nx-icon [name]="activity.icon" [size]="16" />
                </span>
                <span class="min-w-0 flex-1">
                  <span class="row-item__title block text-sm !font-medium">{{ activity.text }}</span>
                  <span class="row-item__meta">{{ activity.time }}</span>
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
export class DashboardMentorComponent {
  protected readonly todayLabel = computed(() =>
    new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })
      .format(new Date())
  );

  protected readonly headerSummary = computed(() => {
    const sessions = this.upcomingSessions().length;
    const follow = this.pendingFollowUps().length;
    const parts: string[] = [];
    if (sessions > 0) parts.push(sessions === 1 ? '1 sesión agendada' : sessions + ' sesiones agendadas');
    if (follow > 0)
      parts.push(follow === 1 ? '1 seguimiento por cerrar' : follow + ' seguimientos por cerrar');
    return parts.length ? 'Tienes ' + parts.join(' y ') + '.' : 'Sin pendientes por ahora.';
  });

  protected readonly sessionsIcon = 'calendar';
  protected readonly menteesIcon = 'users';
  protected readonly starIcon = 'star';
  protected readonly checkIcon = 'checkCircle';

  protected readonly mentorName = DEMO_MENTOR.name;
  protected readonly loading = signal(true);
  protected readonly activeMentees = signal(DEMO_MENTOR_ACTIVE_MENTEES);
  protected readonly upcomingSessions = signal(DEMO_MENTOR_UPCOMING_SESSIONS);
  protected readonly metrics = signal(DEMO_MENTOR_METRICS);

  protected readonly pendingFollowUps = signal([
    { id: 'fu-1', menteeName: 'María García', type: 'Revisión de tarea', message: 'Revisar avance del proyecto e-commerce en Angular', dueDate: new Date('2025-08-23') },
    { id: 'fu-2', menteeName: 'Luis Paredes', type: 'Check-in', message: 'Verificar progreso en preparación de entrevistas FAANG', dueDate: new Date('2025-08-26') },
  ]);

  protected readonly newBookings = computed(() =>
    this.upcomingSessions().filter(s => {
      const sessionDate = new Date(s.date);
      const now = new Date();
      const diffDays = (sessionDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      return diffDays <= 7 && diffDays >= 0;
    })
  );

  protected readonly recentActivity = signal([
    { id: 'a-1', text: 'María García completó la sesión sobre entrevista técnica', time: 'Hace 2 horas', icon: 'checkCircle', iconBg: 'bg-green-500/12 text-[#15803D] dark:text-[#4ade80]' },
    { id: 'a-2', text: 'Andrea Vásquez reservó una sesión de React hooks avanzados', time: 'Hace 5 horas', icon: 'calendar', iconBg: 'bg-nexo-violet/12 text-electric-indigo dark:text-[#a094ff]' },
    { id: 'a-3', text: 'Luis Paredes dejó una calificación de 5 estrellas', time: 'Ayer', icon: 'star', iconBg: 'bg-amber-400/18 text-amber-600 dark:text-amber-400' },
    { id: 'a-4', text: 'Nueva solicitud de mentoría de María García', time: 'Hace 2 días', icon: 'userPlus', iconBg: 'bg-electric-cyan/20 text-[#0E7A9E] dark:text-electric-cyan' },
  ]);

  constructor() {
    setTimeout(() => this.loading.set(false), 600);
  }

  protected getMenteeName(menteeId: string): string {
    return this.activeMentees().find(m => m.menteeId === menteeId)?.menteeName || 'Alumno';
  }

  protected getMenteeAvatar(menteeId: string): string {
    return this.activeMentees().find(m => m.menteeId === menteeId)?.menteeAvatar || '';
  }
}
