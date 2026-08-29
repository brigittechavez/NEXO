import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  // Carry where they were going. Without this a visitor who picks a slot and
  // presses "Reservar ahora" is sent to /login and then dropped on the
  // dashboard, with the booking they were in the middle of left behind.
  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url },
  });
};
