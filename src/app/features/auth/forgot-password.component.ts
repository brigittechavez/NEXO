import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { LogoComponent } from '../../shared/ui/logo.component';
import { ButtonComponent } from '../../shared/ui/button.component';
import { AuthService } from '../../core/services/auth.service';

/**
 * Password recovery.
 *
 * Same shell and same card as login, narrowed to a single column: there is one
 * field and one decision here, so a visual panel beside it would be decoration
 * rather than context.
 */
@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, LogoComponent, ButtonComponent],
  template: `
    <div class="auth-card auth-card--single">
      <div class="auth-form">
        <a routerLink="/" class="inline-flex items-center gap-2 self-start">
          <app-logo variant="mark" [height]="28" alt="" />
          <span class="text-lg font-bold tracking-tight text-ink dark:text-dark-text">NEXO</span>
        </a>

        @if (!emailSent()) {
          <h1 class="mt-7 text-heading-md text-ink dark:text-dark-text">Recuperar contraseña</h1>
          <p class="mt-2 text-[0.95rem] leading-relaxed text-muted-text dark:text-dark-muted">
            Escribe el correo con el que entras a NEXO y te enviaremos un enlace para restablecer tu
            contraseña.
          </p>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="auth-panel mt-6 space-y-4">
            <div>
              <label class="auth-label" for="recover-email">Correo electrónico</label>
              <input
                id="recover-email"
                formControlName="email"
                type="email"
                autocomplete="email"
                placeholder="tu&#64;email.com"
                class="input-nexo"
                [class.input-error]="showError()"
                [attr.aria-invalid]="showError() ? true : null"
              />
              @if (showError()) {
                <p class="mt-1.5 text-sm text-red-500">
                  @if (form.get('email')?.errors?.['required']) {
                    El correo es obligatorio
                  } @else {
                    Ingresa un correo válido
                  }
                </p>
              }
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
                <svg
                  class="-ml-1 mr-1 h-4 w-4 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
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
                Enviando…
              } @else {
                Enviar enlace de recuperación
              }
            </nx-button>
          </form>
        } @else {
          <div class="auth-panel mt-7">
            <span
              class="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#22C55E"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </span>

            <h1 class="mt-5 text-heading-md text-ink dark:text-dark-text">Revisa tu correo</h1>
            <p class="mt-2 text-[0.95rem] leading-relaxed text-muted-text dark:text-dark-muted">
              Enviamos un enlace de recuperación a
              <strong class="text-ink dark:text-dark-text">{{ sentEmail() }}</strong
              >. Ábrelo desde este mismo dispositivo para volver a entrar.
            </p>
            <p class="mt-3 text-sm text-muted-text dark:text-dark-muted">
              ¿No llegó? Revisa la carpeta de spam o
              <button
                type="button"
                class="font-semibold text-nexo-violet hover:underline"
                (click)="reset()"
              >
                inténtalo con otro correo</button
              >.
            </p>

            <a routerLink="/login" class="btn-primary btn-lg mt-7 w-full">
              Volver al inicio de sesión
            </a>
          </div>
        }

        <a
          routerLink="/login"
          class="mt-8 inline-flex border-t border-black/10 pt-6 dark:border-white/10 items-center justify-center gap-1.5 text-sm font-semibold text-nexo-violet transition-colors hover:text-electric-indigo dark:text-electric-cyan"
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
          Volver al inicio de sesión
        </a>
      </div>
    </div>
  `,
})
export class ForgotPasswordComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);

  isLoading = signal(false);
  errorMessage = signal('');
  emailSent = signal(false);
  sentEmail = signal('');

  form: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  /** The field only turns red once the visitor has actually left it. */
  protected showError(): boolean {
    const control = this.form.get('email');
    return !!control && control.invalid && control.touched;
  }

  /** Back to the form without a reload, for a mistyped address. */
  protected reset(): void {
    this.emailSent.set(false);
    this.form.reset();
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      const email = this.form.get('email')?.value as string;
      const result = await this.authService.requestPasswordReset(email);

      if (!result.success) {
        this.errorMessage.set(result.error);
        return;
      }

      this.sentEmail.set(email);
      this.emailSent.set(true);
    } catch {
      this.errorMessage.set('No se pudo enviar el correo. Intenta de nuevo.');
    } finally {
      this.isLoading.set(false);
    }
  }
}
