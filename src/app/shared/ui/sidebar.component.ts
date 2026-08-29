import {
  Component,
  inject,
  signal,
  computed,
  PLATFORM_ID,
  afterNextRender,
  HostListener,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { LogoComponent } from './logo.component';
import { AvatarComponent } from './avatar.component';
import { IconComponent } from './icon.component';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'nx-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LogoComponent, AvatarComponent, IconComponent],
  template: `
    <button
      type="button"
      class="fixed left-4 top-4 z-50 inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/5 bg-white text-muted-text shadow-soft-sm transition-colors duration-200 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nexo-violet lg:hidden dark:border-white/10 dark:bg-dark-surface dark:hover:text-dark-text"
      (click)="toggleSidebar()"
      [attr.aria-expanded]="sidebarOpen()"
      aria-controls="nav-principal"
      [attr.aria-label]="sidebarOpen() ? 'Cerrar menú' : 'Abrir menú'"
    >
      <nx-icon [name]="sidebarOpen() ? 'close' : 'menu'" [size]="20" [strokeWidth]="2" />
    </button>

    @if (sidebarOpen()) {
      <div
        class="fixed inset-0 z-30 bg-ink/30 backdrop-blur-sm lg:hidden dark:bg-black/50"
        (click)="closeSidebar()"
      ></div>
    }

    <!-- Hiding it with visibility when closed on mobile keeps the off-screen
         drawer out of the tab order and the accessibility tree; it becomes
         visible again at lg, where the sidebar is permanent. -->
    <aside
      id="nav-principal"
      class="fixed left-0 top-0 z-40 flex h-full w-64 flex-col border-r border-surface bg-white transition-transform duration-300 lg:visible lg:translate-x-0 dark:border-dark-surface-high dark:bg-dark-surface"
      [class.-translate-x-full]="!sidebarOpen()"
      [class.invisible]="!sidebarOpen()"
      [class.translate-x-0]="sidebarOpen()"
    >
      <div class="flex h-16 items-center gap-2 px-6">
        <a routerLink="/" class="flex items-center gap-2">
          <app-logo variant="mark" [height]="24" alt="" />
          <span class="font-serif text-lg font-bold text-ink dark:text-dark-text">NEXO</span>
        </a>
      </div>

      <nav class="flex-1 overflow-y-auto px-6 py-4">
        <p
          class="mb-3 px-0.5 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted-text/80 dark:text-dark-muted/80"
        >
          {{ isMentor() ? 'Panel de mentor' : 'Mi espacio' }}
        </p>
        <ul class="space-y-1">
          @for (item of navItems(); track item.route) {
            <li>
              <a
                [routerLink]="item.route"
                routerLinkActive="is-active"
                [routerLinkActiveOptions]="{ exact: item.exact }"
                class="side-link"
                (click)="closeSidebar()"
              >
                <nx-icon class="side-link__icon" [name]="item.icon" [size]="18" />
                {{ item.label }}
              </a>
            </li>
          }
        </ul>
      </nav>

      <!-- Account and sign-out read as one surface rather than two loose rows
           pinned against the bottom edge. -->
      <div class="p-4">
        <div class="side-account">
          <div class="flex items-center gap-3">
            <nx-avatar [name]="userName()" size="sm" />
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-semibold text-ink dark:text-dark-text">
                {{ userName() }}
              </p>
              <p class="truncate text-xs text-muted-text dark:text-dark-muted">{{ userEmail() }}</p>
            </div>
          </div>
          <button type="button" class="side-logout" (click)="logout()">
            <nx-icon name="logout" [size]="16" />
            Cerrar sesión
          </button>
        </div>
      </div>
    </aside>
  `,
  styles: `
    :host {
      display: contents;
    }
  `,
})
export class SidebarComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly sidebarOpen = signal(false);

  /** Escape closes the mobile drawer, as any overlay is expected to. */
  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.sidebarOpen()) this.sidebarOpen.set(false);
  }

  /** Which panel the signed-in person is looking at. */
  readonly isMentor = signal(false);

  private static readonly MENTEE_NAV = [
    { route: '/dashboard', label: 'Dashboard', exact: true, icon: 'home' },
    { route: '/mentorias', label: 'Mis mentorías', exact: false, icon: 'book' },
    { route: '/progreso', label: 'Progreso', exact: false, icon: 'chart' },
    { route: '/guardados', label: 'Guardados', exact: false, icon: 'bookmark' },
    { route: '/configuracion', label: 'Configuración', exact: false, icon: 'settings' },
  ];

  /**
   * The mentor was being handed the mentee's own menu, so half of it pointed at
   * screens that are not part of that role's work — and the panel they were
   * actually on never showed as active.
   */
  private static readonly MENTOR_NAV = [
    { route: '/dashboard/mentor', label: 'Dashboard', exact: true, icon: 'home' },
    { route: '/dashboard/mentor/mentees', label: 'Mis mentees', exact: false, icon: 'users' },
    { route: '/dashboard/mentor/mentorias', label: 'Mentorías', exact: false, icon: 'book' },
    { route: '/dashboard/mentor/seguimientos', label: 'Seguimientos', exact: false, icon: 'inbox' },
    {
      route: '/dashboard/mentor/disponibilidad',
      label: 'Disponibilidad',
      exact: false,
      icon: 'calendar',
    },
    { route: '/configuracion', label: 'Configuración', exact: false, icon: 'settings' },
  ];

  readonly navItems = computed(() =>
    this.isMentor() ? SidebarComponent.MENTOR_NAV : SidebarComponent.MENTEE_NAV
  );

  userName = signal('Usuario');
  userEmail = signal('usuario@nexo.com');

  constructor() {
    afterNextRender(() => {
      if (isPlatformBrowser(this.platformId)) {
        const user = this.authService.currentUser();
        if (user) {
          this.userName.set(user.name);
          this.userEmail.set(user.email);
        }
        this.isMentor.set(this.authService.getUserRole() === 'mentor');
      }
    });
  }

  toggleSidebar(): void {
    this.sidebarOpen.update(v => !v);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  async logout(): Promise<void> {
    // Await the sign-out before navigating: with Supabase configured this is a
    // real network call, and leaving before it settles would navigate away with
    // the session still open.
    await this.authService.logout();
    await this.router.navigate(['/']);
  }
}
