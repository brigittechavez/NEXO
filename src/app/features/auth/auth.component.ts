import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { LogoComponent } from '../../shared/ui/logo.component';
import { ButtonComponent } from '../../shared/ui/button.component';

/**
 * Login and registration, composed as a single split card.
 *
 * The left half is editorial — a photograph of a real mentoring moment under a
 * violet scrim, with the headline placed on the empty wall the picture was shot
 * with. The right half is the form and nothing else. Behaviour is unchanged:
 * the same two reactive forms, the same demo adapter, the same routing.
 */
@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, LogoComponent, ButtonComponent],
  template: `
    <div class="auth-card">
      <!-- ===== Visual panel =====
           Same universe as the landing hero: its lavender sky, its portrait
           treatment and its drift. The hero draws closed orbits around the
           search; here the same hand draws open paths between people, because
           what this screen is about is the route, not the query. -->
      <aside class="auth-visual">
        <div class="auth-visual__content">
          <a routerLink="/" class="auth-visual__brand">
            <app-logo variant="mark" [height]="26" alt="" />
            <span class="text-lg text-ink dark:text-dark-text">NEXO</span>
          </a>

          <div class="auth-visual__lede">
            <h2
              class="font-serif text-[1.5rem] leading-[1.1] text-ink dark:text-dark-text lg:text-[2.5rem] lg:leading-[1.08]"
            >
              Aprende de quien ya recorrió el camino.
            </h2>
            <p
              class="auth-visual__support mt-4 max-w-[34ch] text-sm leading-relaxed text-muted-text dark:text-dark-muted"
            >
              Mentores con experiencia real, sesiones que terminan en objetivos concretos y un
              seguimiento que continúa después de la llamada.
            </p>
          </div>

          <!-- Trajectories and the people on them. Decorative: the headline
               already carries the meaning, so screen readers skip it. -->
          <div class="auth-scene" aria-hidden="true">
            <svg
              class="auth-scene__paths"
              viewBox="0 0 480 300"
              preserveAspectRatio="none"
              fill="none"
            >
              <path
                class="auth-path auth-path--1"
                pathLength="1"
                vector-effect="non-scaling-stroke"
                d="M-20 168C62 186 124 214 204 208C284 202 368 152 500 100"
              />
              <path
                class="auth-path auth-path--2"
                pathLength="1"
                vector-effect="non-scaling-stroke"
                d="M-20 252C70 244 150 206 240 190C330 174 410 168 500 180"
              />
              <path
                class="auth-path auth-path--3"
                pathLength="1"
                vector-effect="non-scaling-stroke"
                d="M-20 76C74 90 144 130 232 128C320 126 402 90 500 46"
              />
            </svg>

            @for (m of sceneMentors; track m.src) {
              <span class="auth-orb" [class]="m.place + ' ' + m.drift">
                <span class="hero-orb__ring">
                  <img
                    class="hero-orb__img"
                    [src]="m.src"
                    alt=""
                    width="240"
                    height="240"
                    loading="lazy"
                    decoding="async"
                  />
                </span>
              </span>
            }
          </div>

          <div class="auth-visual__facts">
            <div class="auth-visual__fact">
              <strong>500+</strong>
              <span>Mentores</span>
            </div>
            <div class="auth-visual__fact">
              <strong>2k+</strong>
              <span>Mentees</span>
            </div>
            <div class="auth-visual__fact">
              <strong>10k+</strong>
              <span>Sesiones</span>
            </div>
          </div>
        </div>
      </aside>

      <!-- ===== Form panel ===== -->
      <div class="auth-form">
        <a
          routerLink="/"
          class="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-muted-text transition-colors hover:text-ink dark:text-dark-muted dark:hover:text-dark-text"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M19 12H5" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Volver a NEXO
        </a>

        <h1 class="mt-5 text-heading-lg text-ink dark:text-dark-text">
          {{ isLogin() ? 'Bienvenido de vuelta' : 'Crea tu cuenta' }}
        </h1>
        <p class="mt-2 text-[0.95rem] text-muted-text dark:text-dark-muted">
          {{
            isLogin()
              ? 'Inicia sesión para continuar tu camino de aprendizaje.'
              : 'Empieza a conectar con mentores y oportunidades de crecimiento.'
          }}
        </p>

        <!-- Segmented control. The thumb slides between the two states rather
             than the labels swapping colour on their own. -->
        <div class="auth-tabs mt-6" role="tablist" [attr.data-active]="activeTab()">
          <span class="auth-tabs__thumb" aria-hidden="true"></span>
          <button
            type="button"
            role="tab"
            id="auth-tab-login"
            class="auth-tab"
            [attr.aria-selected]="isLogin()"
            aria-controls="auth-panel-login"
            (click)="setTab('login')"
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            role="tab"
            id="auth-tab-register"
            class="auth-tab"
            [attr.aria-selected]="!isLogin()"
            aria-controls="auth-panel-register"
            (click)="setTab('register')"
          >
            Crear cuenta
          </button>
        </div>

        <!-- ===== Login ===== -->
        @if (isLogin()) {
          <form
            [formGroup]="loginForm"
            (ngSubmit)="onLogin()"
            class="auth-panel mt-6 space-y-4"
            role="tabpanel"
            id="auth-panel-login"
            aria-labelledby="auth-tab-login"
          >
            <div>
              <label class="auth-label" for="login-email">Correo electrónico</label>
              <input
                id="login-email"
                formControlName="email"
                type="email"
                autocomplete="email"
                placeholder="tu&#64;email.com"
                class="input-nexo"
                [class.input-error]="showError(loginForm, 'email')"
                [attr.aria-invalid]="showError(loginForm, 'email') ? true : null"
              />
              @if (showError(loginForm, 'email')) {
                <p class="mt-1.5 text-sm text-red-500">
                  @if (loginForm.get('email')?.errors?.['required']) {
                    El correo es obligatorio
                  } @else {
                    Ingresa un correo válido
                  }
                </p>
              }
            </div>

            <div>
              <label class="auth-label" for="login-password">Contraseña</label>
              <div class="relative">
                <input
                  id="login-password"
                  formControlName="password"
                  [type]="showLoginPassword() ? 'text' : 'password'"
                  autocomplete="current-password"
                  placeholder="Tu contraseña"
                  class="input-nexo pr-12"
                  [class.input-error]="showError(loginForm, 'password')"
                  [attr.aria-invalid]="showError(loginForm, 'password') ? true : null"
                />
                <button
                  type="button"
                  class="auth-reveal"
                  [attr.aria-label]="
                    showLoginPassword() ? 'Ocultar contraseña' : 'Mostrar contraseña'
                  "
                  [attr.aria-pressed]="showLoginPassword()"
                  (click)="showLoginPassword.set(!showLoginPassword())"
                >
                  <ng-container [ngTemplateOutlet]="eyeIcon" />
                </button>
              </div>
              @if (showError(loginForm, 'password')) {
                <p class="mt-1.5 text-sm text-red-500">
                  @if (loginForm.get('password')?.errors?.['required']) {
                    La contraseña es obligatoria
                  } @else {
                    Mínimo 6 caracteres
                  }
                </p>
              }
            </div>

            <div class="flex justify-end">
              <a
                routerLink="/recuperar-contrasena"
                class="text-sm font-semibold text-nexo-violet transition-colors hover:text-electric-indigo dark:text-electric-cyan"
              >
                ¿Olvidaste tu contraseña?
              </a>
            </div>

            @if (errorMessage()) {
              <div
                class="rounded-input border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-900/20"
                role="alert"
              >
                <p class="text-sm text-red-600 dark:text-red-400">{{ errorMessage() }}</p>
              </div>
            }

            <nx-button
              class="w-full"
              variant="primary"
              size="lg"
              type="submit"
              [loading]="isLoading()"
              [disabled]="isLoading()"
            >
              @if (isLoading()) {
                <ng-container [ngTemplateOutlet]="spinner" />
                Entrando…
              } @else {
                Entrar
              }
            </nx-button>
          </form>
        }

        <!-- ===== Register ===== -->
        @if (!isLogin()) {
          <form
            [formGroup]="registerForm"
            (ngSubmit)="onRegister()"
            class="auth-panel mt-6 space-y-4"
            role="tabpanel"
            id="auth-panel-register"
            aria-labelledby="auth-tab-register"
          >
            <div>
              <label class="auth-label" for="register-name">Nombre completo</label>
              <input
                id="register-name"
                formControlName="name"
                type="text"
                autocomplete="name"
                placeholder="Tu nombre"
                class="input-nexo"
                [class.input-error]="showError(registerForm, 'name')"
                [attr.aria-invalid]="showError(registerForm, 'name') ? true : null"
              />
              @if (showError(registerForm, 'name')) {
                <p class="mt-1.5 text-sm text-red-500">El nombre es obligatorio</p>
              }
            </div>

            <div>
              <label class="auth-label" for="register-email">Correo electrónico</label>
              <input
                id="register-email"
                formControlName="email"
                type="email"
                autocomplete="email"
                placeholder="tu&#64;email.com"
                class="input-nexo"
                [class.input-error]="showError(registerForm, 'email')"
                [attr.aria-invalid]="showError(registerForm, 'email') ? true : null"
              />
              @if (showError(registerForm, 'email')) {
                <p class="mt-1.5 text-sm text-red-500">
                  @if (registerForm.get('email')?.errors?.['required']) {
                    El correo es obligatorio
                  } @else {
                    Ingresa un correo válido
                  }
                </p>
              }
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="auth-label" for="register-password">Contraseña</label>
                <div class="relative">
                  <input
                    id="register-password"
                    formControlName="password"
                    [type]="showRegisterPassword() ? 'text' : 'password'"
                    autocomplete="new-password"
                    placeholder="Mín. 6 caracteres"
                    class="input-nexo pr-12"
                    [class.input-error]="showError(registerForm, 'password')"
                    [attr.aria-invalid]="showError(registerForm, 'password') ? true : null"
                  />
                  <button
                    type="button"
                    class="auth-reveal"
                    [attr.aria-label]="
                      showRegisterPassword() ? 'Ocultar contraseña' : 'Mostrar contraseña'
                    "
                    [attr.aria-pressed]="showRegisterPassword()"
                    (click)="showRegisterPassword.set(!showRegisterPassword())"
                  >
                    <ng-container [ngTemplateOutlet]="eyeIcon" />
                  </button>
                </div>
                @if (showError(registerForm, 'password')) {
                  <p class="mt-1.5 text-sm text-red-500">
                    @if (registerForm.get('password')?.errors?.['required']) {
                      Obligatoria
                    } @else {
                      Mínimo 6 caracteres
                    }
                  </p>
                }
              </div>

              <div>
                <label class="auth-label" for="register-confirm">Confirmar</label>
                <input
                  id="register-confirm"
                  formControlName="confirmPassword"
                  [type]="showRegisterPassword() ? 'text' : 'password'"
                  autocomplete="new-password"
                  placeholder="Repite tu contraseña"
                  class="input-nexo"
                  [class.input-error]="showError(registerForm, 'confirmPassword') || passwordMismatch()"
                  [attr.aria-invalid]="
                    showError(registerForm, 'confirmPassword') || passwordMismatch() ? true : null
                  "
                />
                @if (showError(registerForm, 'confirmPassword')) {
                  <p class="mt-1.5 text-sm text-red-500">Confirma tu contraseña</p>
                } @else if (passwordMismatch()) {
                  <p class="mt-1.5 text-sm text-red-500">No coinciden</p>
                }
              </div>
            </div>

            <fieldset>
              <legend class="auth-label">Quiero unirme como…</legend>
              <div class="grid grid-cols-2 gap-3">
                @for (option of roleOptions; track option.value) {
                  <button
                    type="button"
                    class="auth-choice"
                    [attr.aria-pressed]="registerForm.get('role')?.value === option.value"
                    (click)="registerForm.patchValue({ role: option.value })"
                  >
                    <span
                      class="mb-2 flex h-8 w-8 items-center justify-center rounded-full transition-colors"
                      [class]="
                        registerForm.get('role')?.value === option.value
                          ? 'bg-nexo-violet text-white'
                          : 'bg-surface text-muted-text dark:bg-dark-surface dark:text-dark-muted'
                      "
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path [attr.d]="option.icon" />
                      </svg>
                    </span>
                    <span class="block text-sm font-semibold text-ink dark:text-dark-text">
                      {{ option.label }}
                    </span>
                    <span class="block text-xs text-muted-text dark:text-dark-muted">
                      {{ option.hint }}
                    </span>
                  </button>
                }
              </div>
            </fieldset>

            @if (errorMessage()) {
              <div
                class="rounded-input border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-900/20"
                role="alert"
              >
                <p class="text-sm text-red-600 dark:text-red-400">{{ errorMessage() }}</p>
              </div>
            }

            <nx-button
              class="w-full"
              variant="primary"
              size="lg"
              type="submit"
              [loading]="isLoading()"
              [disabled]="isLoading()"
            >
              @if (isLoading()) {
                <ng-container [ngTemplateOutlet]="spinner" />
                Creando cuenta…
              } @else {
                Crear cuenta
              }
            </nx-button>
          </form>
        }

        <!-- ===== Demo access ===== -->
        <p class="auth-rule mt-7">O entra con una cuenta demo</p>

        <div class="mt-4 grid gap-3 sm:grid-cols-2">
          @for (demo of demoOptions; track demo.role) {
            <button
              type="button"
              class="auth-choice auth-choice--row"
              [disabled]="isLoading()"
              (click)="demoLogin(demo.role)"
            >
              <span
                class="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full"
                [class]="demo.tone"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path [attr.d]="demo.icon" />
                </svg>
              </span>
              <span class="min-w-0">
                <span class="block text-xs font-semibold text-ink dark:text-dark-text">
                  {{ demo.label }}
                </span>
                <span class="block truncate text-[11px] text-muted-text dark:text-dark-muted">
                  {{ demo.hint }}
                </span>
              </span>
            </button>
          }
        </div>

        <p class="mt-6 text-center text-xs leading-relaxed text-muted-text dark:text-dark-muted">
          Al continuar aceptas nuestros
          <a
            routerLink="/como-funciona"
            class="font-medium text-nexo-violet hover:underline dark:text-electric-cyan"
          >
            términos
          </a>
          y nuestra
          <a
            routerLink="/como-funciona"
            class="font-medium text-nexo-violet hover:underline dark:text-electric-cyan"
            >política de privacidad</a
          >.
        </p>
      </div>
    </div>

    <!-- Shared icon templates: the same mark in four places, defined once. -->
    <ng-template #eyeIcon>
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    </ng-template>

    <ng-template #spinner>
      <svg class="-ml-1 mr-1 h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
        <circle
          class="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          stroke-width="4"
        ></circle>
        <path
          class="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        ></path>
      </svg>
    </ng-template>
  `,
})
export class AuthComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  activeTab = signal<'login' | 'register'>('login');
  isLoading = signal(false);
  errorMessage = signal('');

  readonly isLogin = computed(() => this.activeTab() === 'login');

  showLoginPassword = signal(false);
  showRegisterPassword = signal(false);

  /**
   * The four mentors on the visual panel. Real portraits already shipping with
   * the product — the same files the catalogue and the landing hero use — so
   * the people here are the people found on the other side of the login.
   * The drift classes come from the hero and carry the entrance too.
   */
  protected readonly sceneMentors = [
    {
      src: '/assets/images/mentors/mentor-m1-carlos-mendoza.webp',
      place: 'auth-orb--1',
      drift: 'hero-orb--driftA',
    },
    {
      src: '/assets/images/mentors/mentor-m7-fernanda-cardenas.webp',
      place: 'auth-orb--2',
      drift: 'hero-orb--driftC',
    },
    {
      src: '/assets/images/mentors/mentor-m9-andres-palacios.webp',
      place: 'auth-orb--3',
      drift: 'hero-orb--driftB',
    },
    {
      src: '/assets/images/mentors/mentor-m11-gabriela-torres.webp',
      place: 'auth-orb--4',
      drift: 'hero-orb--driftA',
    },
  ];

  /** Rendered by `@for`, so the two cards can only ever differ in their data. */
  protected readonly roleOptions = [
    {
      value: 'mentee' as const,
      label: 'Mentee',
      hint: 'Encontrar un mentor',
      icon: 'M12 2 2 7l10 5 10-5-10-5Z',
    },
    {
      value: 'mentor' as const,
      label: 'Mentor',
      hint: 'Acompañar a otros',
      icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z',
    },
  ];

  protected readonly demoOptions = [
    {
      role: 'mentee' as const,
      label: 'Mentee demo',
      hint: 'Explorar mentores',
      icon: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z',
      tone: 'bg-electric-cyan/15 text-[#1F8FBF]',
    },
    {
      role: 'mentor' as const,
      label: 'Mentor demo',
      hint: 'Ver panel de mentor',
      icon: 'M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z',
      tone: 'bg-nexo-violet/12 text-nexo-violet',
    },
  ];

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  registerForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required],
    role: ['mentee' as 'mentee' | 'mentor', Validators.required],
  });

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['tab'] === 'register') {
        this.activeTab.set('register');
      }
    });

    // /registro opens on the sign-up side without needing ?tab=register.
    if (this.router.url.startsWith('/registro')) {
      this.activeTab.set('register');
    }
  }

  /** A field only turns red once the visitor has actually left it. */
  protected showError(form: FormGroup, field: string): boolean {
    const control = form.get(field);
    return !!control && control.invalid && control.touched;
  }

  protected passwordMismatch(): boolean {
    const { password, confirmPassword } = this.registerForm.value;
    return !!confirmPassword && password !== confirmPassword;
  }

  /**
   * Where to land once the session exists. A guard that bounced someone here
   * mid-flow attaches `returnUrl`; honouring it is what keeps a booking that
   * was interrupted by the login from being lost.
   */
  private goAfterAuth(role: string | null): void {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    // Only same-origin paths, so the parameter can never send anyone off-site.
    if (returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//')) {
      void this.router.navigateByUrl(returnUrl);
      return;
    }
    void this.router.navigate([role === 'mentor' ? '/dashboard/mentor' : '/dashboard']);
  }

  setTab(tab: 'login' | 'register'): void {
    this.activeTab.set(tab);
    this.errorMessage.set('');
  }

  async onLogin(): Promise<void> {
    // The submit button is never disabled, so an incomplete form answers with
    // its own field messages rather than with a dead control.
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      const { email, password } = this.loginForm.value;
      const result = await this.authService.login(email, password);

      if (result.success) {
        this.goAfterAuth(this.authService.getUserRole());
      } else {
        this.errorMessage.set(result.error);
      }
    } catch {
      this.errorMessage.set('Hubo un error al iniciar sesión. Intenta de nuevo.');
    } finally {
      this.isLoading.set(false);
    }
  }

  async onRegister(): Promise<void> {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const { password, confirmPassword } = this.registerForm.value;
    if (password !== confirmPassword) {
      this.errorMessage.set('Las contraseñas no coinciden.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      const { name, email, role } = this.registerForm.value;
      const result = await this.authService.register(name, email, password, role);

      if (result.success) {
        if (role === 'mentor') {
          this.router.navigate(['/onboarding/mentor']);
        } else {
          this.router.navigate(['/onboarding/mentee']);
        }
      } else {
        this.errorMessage.set(result.error);
      }
    } catch {
      this.errorMessage.set('Hubo un error al crear la cuenta. Intenta de nuevo.');
    } finally {
      this.isLoading.set(false);
    }
  }

  async demoLogin(role: 'mentee' | 'mentor'): Promise<void> {
    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      // Demo access always uses the local demo profiles, so recruiters can get in
      // regardless of whether Supabase credentials are configured.
      await this.authService.loginAsDemo(role);

      this.goAfterAuth(role);
    } catch {
      this.errorMessage.set('Error al acceder al demo.');
    } finally {
      this.isLoading.set(false);
    }
  }
}
