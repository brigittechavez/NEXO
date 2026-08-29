import { Component, input, computed } from '@angular/core';
import { IconComponent } from './icon.component';

/**
 * The KPI card used across both dashboards.
 *
 * It previously rendered its icon through `[innerHTML]`, which Angular's
 * sanitizer strips, leaving a solid coloured square with nothing inside it —
 * and the lime variant drew a white icon on a pale lime chip, so it would have
 * been invisible even had it survived. Icons now come from `nx-icon`, and each
 * tone pairs a tinted chip with an ink-safe accent.
 */
@Component({
  selector: 'nx-metric-card',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="panel metric" [class]="toneClass()">
      <div class="metric__top">
        <span class="metric__chip">
          <nx-icon [name]="icon()" [size]="18" />
        </span>

        @if (trend() !== 'none') {
          <span class="metric__trend" [class.metric__trend--down]="trend() === 'down'">
            <nx-icon
              [name]="trend() === 'up' ? 'trendingUp' : 'chart'"
              [size]="13"
              [strokeWidth]="2.25"
            />
            {{ trendValue() }}
          </span>
        }
      </div>

      <p class="metric__value">{{ value() }}</p>
      <p class="metric__label">{{ label() }}</p>

      <!-- Drawn only when the metric really is a ratio, so it stays a signal
           rather than an ornament every card carries. -->
      @if (ratio() !== null) {
        <div class="metric__meter">
          <span
            role="img"
            [attr.aria-label]="label() + ': ' + ratio() + '%'"
            [title]="ratio() + '%'"
          >
            <i [style.width.%]="ratio()"></i>
          </span>
        </div>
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
export class MetricCardComponent {
  label = input<string>('');
  value = input<string | number>('');

  /** Registry name from `nx-icon` — no longer a blob of SVG markup. */
  icon = input<string>('chart');

  trend = input<'up' | 'down' | 'none'>('none');
  trendValue = input<string>('');
  color = input<'violet' | 'cyan' | 'lime' | 'ink'>('violet');

  /** 0-100. Leave unset for a metric that is a plain count. */
  progress = input<number | null>(null);

  protected readonly toneClass = computed(() => `metric--${this.color()}`);

  protected readonly ratio = computed(() => {
    const value = this.progress();
    if (value === null || Number.isNaN(value)) return null;
    return Math.max(0, Math.min(100, Math.round(value)));
  });
}
