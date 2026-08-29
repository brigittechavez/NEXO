import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastComponent } from '../../shared/ui/toast.component';

/**
 * Shell for /login, /registro and /recuperar-contrasena.
 *
 * These three routes deliberately drop the public navbar and footer: the auth
 * card is meant to be the whole screen, and a header with "Entrar" sitting on
 * top of the login form is both redundant and a way out of the flow. The way
 * back home lives inside the card instead.
 */
@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet, ToastComponent],
  template: `
    <a
      href="#contenido"
      class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-5 focus:py-3 focus:bg-nexo-violet focus:text-white focus:rounded-pill focus:font-semibold focus:shadow-soft-lg"
    >
      Saltar al contenido
    </a>

    <div class="auth-shell">
      <div class="auth-shell__sky" aria-hidden="true"></div>
      <main id="contenido" class="w-full max-w-[1040px]">
        <router-outlet />
      </main>
    </div>

    <nx-toast />
  `,
})
export class AuthLayoutComponent {}
