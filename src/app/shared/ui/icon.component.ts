import { Component, input, computed, ChangeDetectionStrategy } from '@angular/core';

/**
 * Shape of one icon in the registry. Every icon is a 24x24 stroke drawing in
 * the Feather idiom the product already used — this only changes how they get
 * to the screen, not how they look.
 */
interface IconDef {
  paths?: string[];
  circles?: { cx: number; cy: number; r: number; solid?: boolean }[];
  lines?: { x1: number; y1: number; x2: number; y2: number }[];
  polylines?: string[];
  polygons?: string[];
  rects?: { x: number; y: number; w: number; h: number; r?: number }[];
}

/**
 * The icon set, in one place.
 *
 * Icons used to travel as SVG markup strings rendered through `[innerHTML]`.
 * Angular's HTML sanitizer strips `<svg>`, so every one of those icons was
 * silently removed from the DOM and the surviving tinted box read as an empty
 * coloured square. Declaring the geometry as data and rendering real SVG
 * elements in a template keeps the sanitizer out of the path entirely.
 */
const ICONS: Record<string, IconDef> = {
  // --- Navigation -----------------------------------------------------------
  home: {
    paths: ['m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
    polylines: ['9 22 9 12 15 12 15 22'],
  },
  book: {
    paths: ['M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20'],
  },
  chart: {
    lines: [
      { x1: 18, y1: 20, x2: 18, y2: 10 },
      { x1: 12, y1: 20, x2: 12, y2: 4 },
      { x1: 6, y1: 20, x2: 6, y2: 14 },
    ],
  },
  bookmark: {
    paths: ['m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z'],
  },
  settings: {
    circles: [{ cx: 12, cy: 12, r: 3 }],
    paths: [
      'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z',
    ],
  },
  calendar: {
    rects: [{ x: 3, y: 4, w: 18, h: 18, r: 2 }],
    lines: [
      { x1: 16, y1: 2, x2: 16, y2: 6 },
      { x1: 8, y1: 2, x2: 8, y2: 6 },
      { x1: 3, y1: 10, x2: 21, y2: 10 },
    ],
  },
  inbox: {
    polylines: ['22 12 16 12 14 15 10 15 8 12 2 12'],
    paths: ['M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z'],
  },
  clock: {
    circles: [{ cx: 12, cy: 12, r: 10 }],
    polylines: ['12 6 12 12 16 14'],
  },
  dollar: {
    paths: ['M12 2v20', 'M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6'],
  },
  bookOpen: {
    paths: [
      'M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z',
      'M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z',
    ],
  },

  // --- Metrics and content --------------------------------------------------
  users: {
    paths: [
      'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2',
      'M23 21v-2a4 4 0 0 0-3-3.87',
      'M16 3.13a4 4 0 0 1 0 7.75',
    ],
    circles: [{ cx: 9, cy: 7, r: 4 }],
  },
  userPlus: {
    paths: ['M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2'],
    circles: [{ cx: 8.5, cy: 7, r: 4 }],
    lines: [
      { x1: 20, y1: 8, x2: 20, y2: 14 },
      { x1: 23, y1: 11, x2: 17, y2: 11 },
    ],
  },
  checkCircle: {
    paths: ['M22 11.08V12a10 10 0 1 1-5.93-9.14'],
    polylines: ['22 4 12 14.01 9 11.01'],
  },
  edit: {
    paths: ['M12 20h9', 'M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z'],
  },
  star: {
    polygons: ['12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2'],
  },
  target: {
    circles: [
      { cx: 12, cy: 12, r: 10 },
      { cx: 12, cy: 12, r: 6 },
      { cx: 12, cy: 12, r: 2 },
    ],
  },
  award: {
    circles: [{ cx: 12, cy: 8, r: 7 }],
    polylines: ['8.21 13.89 7 23 12 20 17 23 15.79 13.88'],
  },
  trendingUp: {
    polylines: ['23 6 13.5 15.5 8.5 10.5 1 18', '17 6 23 6 23 12'],
  },
  search: {
    circles: [{ cx: 11, cy: 11, r: 8 }],
    lines: [{ x1: 21, y1: 21, x2: 16.65, y2: 16.65 }],
  },
  compass: {
    circles: [{ cx: 12, cy: 12, r: 10 }],
    polygons: ['16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76'],
  },
  messageCircle: {
    paths: ['M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z'],
  },

  // --- Controls -------------------------------------------------------------
  menu: {
    lines: [
      { x1: 3, y1: 6, x2: 21, y2: 6 },
      { x1: 3, y1: 12, x2: 21, y2: 12 },
      { x1: 3, y1: 18, x2: 21, y2: 18 },
    ],
  },
  close: {
    lines: [
      { x1: 18, y1: 6, x2: 6, y2: 18 },
      { x1: 6, y1: 6, x2: 18, y2: 18 },
    ],
  },
  logout: {
    paths: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4'],
    polylines: ['16 17 21 12 16 7'],
    lines: [{ x1: 21, y1: 12, x2: 9, y2: 12 }],
  },
  arrowRight: {
    lines: [{ x1: 5, y1: 12, x2: 19, y2: 12 }],
    polylines: ['12 5 19 12 12 19'],
  },
  chevronRight: {
    polylines: ['9 18 15 12 9 6'],
  },
};

/**
 * A single icon.
 *
 * `<nx-icon name="chart" [size]="20" />`
 *
 * Colour comes from `currentColor`, so an icon takes the text colour of
 * whatever contains it and never needs its own palette.
 */
@Component({
  selector: 'nx-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      [attr.width]="size()"
      [attr.height]="size()"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      [attr.stroke-width]="strokeWidth()"
      stroke-linecap="round"
      stroke-linejoin="round"
      [attr.aria-hidden]="label() ? null : 'true'"
      [attr.role]="label() ? 'img' : null"
      [attr.aria-label]="label() || null"
      focusable="false"
    >
      @for (d of def().paths ?? []; track d) {
        <path [attr.d]="d" />
      }
      @for (c of def().circles ?? []; track $index) {
        <circle
          [attr.cx]="c.cx"
          [attr.cy]="c.cy"
          [attr.r]="c.r"
          [attr.fill]="c.solid ? 'currentColor' : null"
        />
      }
      @for (l of def().lines ?? []; track $index) {
        <line [attr.x1]="l.x1" [attr.y1]="l.y1" [attr.x2]="l.x2" [attr.y2]="l.y2" />
      }
      @for (p of def().polylines ?? []; track p) {
        <polyline [attr.points]="p" />
      }
      @for (p of def().polygons ?? []; track p) {
        <polygon [attr.points]="p" />
      }
      @for (r of def().rects ?? []; track $index) {
        <rect
          [attr.x]="r.x"
          [attr.y]="r.y"
          [attr.width]="r.w"
          [attr.height]="r.h"
          [attr.rx]="r.r ?? null"
          [attr.ry]="r.r ?? null"
        />
      }
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-shrink: 0;
    }
  `,
})
export class IconComponent {
  /** Registry key. An unknown name renders nothing rather than throwing. */
  name = input.required<string>();

  /** Rendered box in px; the drawing scales with it. */
  size = input<number>(20);

  /**
   * Line weight. The default is deliberately a touch lighter than the 2 the
   * markup strings used: at 16-20px on a tinted chip, 2 reads heavy.
   */
  strokeWidth = input<number>(1.75);

  /** Set only when the icon is the sole carrier of meaning. */
  label = input<string>('');

  protected readonly def = computed<IconDef>(() => ICONS[this.name()] ?? {});
}

/** Exported for tests: every name the registry answers to. */
export const ICON_NAMES = Object.keys(ICONS);
