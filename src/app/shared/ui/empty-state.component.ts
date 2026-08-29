import { Component, input, output, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IconComponent } from './icon.component';

/**
 * Empty state, at two scales.
 *
 * `page`   — a whole view has nothing to show (no saved mentors, no results).
 * `inline` — a section inside a card is empty; the page around it is not.
 *
 * Both share the same voice and geometry so an empty NEXO never looks like a
 * broken NEXO. The mark sits on the same lavender sky the hero and the login
 * use, ringed the way the hero rings its portraits — so a screen with nothing
 * in it still reads as part of the product rather than as a gap.
 */
@Component({
  selector: 'nx-empty-state',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div [class]="containerClass()">
      <span class="empty-mark" [class]="markClass()">
        <nx-icon [name]="icon()" [size]="size() === 'page' ? 30 : 20" [strokeWidth]="1.5" />
      </span>

      <h2 [class]="titleClass()">{{ title() }}</h2>

      @if (message()) {
        <p [class]="messageClass()">{{ message() }}</p>
      }

      @if (actionLabel()) {
        <button
          type="button"
          [class]="size() === 'page' ? 'btn-primary btn-md' : 'btn-primary btn-sm'"
          (click)="handleAction()"
        >
          {{ actionLabel() }}
          <nx-icon name="arrowRight" [size]="16" [strokeWidth]="2" />
        </button>
      }

      @if (hint()) {
        <p class="mt-4 text-xs text-muted-text dark:text-dark-muted">{{ hint() }}</p>
      }
    </div>
  `,
})
export class EmptyStateComponent {
  private readonly router = inject(Router);

  /** Registry name from `nx-icon`. */
  icon = input<string>('messageCircle');
  title = input<string>('Sin resultados');
  message = input<string>(
    'No encontramos lo que buscas. Prueba con otros términos o explora nuestras categorías.'
  );
  actionLabel = input<string>('');
  actionRoute = input<string>('');

  /** One quiet line under the action, for a second, lower-commitment path. */
  hint = input<string>('');
  size = input<'page' | 'inline'>('page');

  action = output<void>();

  protected readonly containerClass = computed(() =>
    this.size() === 'page'
      ? 'flex flex-col items-center text-center px-6 py-16 sm:py-20'
      : 'flex flex-col items-center text-center px-4 py-12'
  );

  /** The rings need room: the outer one sits 1.375rem outside the mark. */
  protected readonly markClass = computed(() =>
    this.size() === 'page' ? 'h-20 w-20 mb-9 mt-5' : 'h-14 w-14 mb-8 mt-4'
  );

  protected readonly titleClass = computed(() =>
    this.size() === 'page'
      ? 'font-serif text-heading-lg text-ink dark:text-dark-text'
      : 'font-serif text-heading-md text-ink dark:text-dark-text'
  );

  protected readonly messageClass = computed(() =>
    this.size() === 'page'
      ? 'mt-3 mb-8 max-w-sm text-base leading-relaxed text-muted-text dark:text-dark-muted text-balance'
      : 'mt-2 mb-6 max-w-xs text-sm leading-relaxed text-muted-text dark:text-dark-muted text-balance'
  );

  protected handleAction(): void {
    if (this.actionRoute()) {
      this.router.navigate([this.actionRoute()]);
    }
    this.action.emit();
  }
}
