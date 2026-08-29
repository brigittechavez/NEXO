import { Component, input } from '@angular/core';
import { IconComponent } from './icon.component';

/**
 * A compact metric, for places where `nx-metric-card` would be too tall.
 * Same tinted-chip language as the metric card, so the two read as one family.
 */
@Component({
  selector: 'nx-stat-card',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="panel flex items-center gap-3.5 p-4">
      @if (icon()) {
        <span class="metric__chip">
          <nx-icon [name]="icon()" [size]="18" />
        </span>
      }
      <div class="min-w-0 flex-1">
        <p class="metric__value !mt-0 !text-2xl">{{ value() }}</p>
        <p class="metric__label">{{ label() }}</p>
      </div>
      @if (trend()) {
        <span class="metric__trend" [class.metric__trend--down]="trend()!.direction === 'down'">
          <nx-icon
            [name]="trend()!.direction === 'up' ? 'trendingUp' : 'chart'"
            [size]="13"
            [strokeWidth]="2.25"
          />
          {{ trend()!.value }}
        </span>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
    `,
  ],
})
export class StatCardComponent {
  label = input<string>('');
  value = input<string | number>('');

  /** Registry name from `nx-icon`. */
  icon = input<string>('');
  trend = input<{ direction: 'up' | 'down'; value: string } | null>(null);
}
