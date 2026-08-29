import { Component, input, HostBinding } from '@angular/core';

@Component({
  selector: 'nx-badge',
  standalone: true,
  template: `<ng-content />`,
})
export class BadgeComponent {
  variant = input<'violet' | 'cyan' | 'lime' | 'lavender' | 'dark'>('violet');
  size = input<'sm' | 'md'>('sm');

  @HostBinding('class')
  get hostClasses(): string {
    const base =
      'inline-flex items-center font-semibold font-sans rounded-pill whitespace-nowrap';

    const sizeMap: Record<string, string> = {
      sm: 'px-3 py-1 text-xs',
      md: 'px-4 py-1.5 text-sm',
    };

    const variantMap: Record<string, string> = {
      // The electric cyan and the acid lime are display colours: as label text
      // on a pale chip they land near 1.5:1. Each keeps its own hue for the
      // chip and switches to an ink-safe relative for the text itself.
      violet: 'bg-nexo-violet/10 text-electric-indigo dark:bg-nexo-violet/20 dark:text-[#c3bbff]',
      cyan: 'bg-electric-cyan/20 text-[#0E7A9E] dark:bg-electric-cyan/15 dark:text-electric-cyan',
      lime: 'bg-acid-lime/30 text-[#4F6B00] dark:bg-acid-lime/20 dark:text-[#c7ea4b]',
      lavender: 'bg-soft-lavender/50 text-electric-indigo dark:bg-nexo-violet/20 dark:text-[#c3bbff]',
      dark: 'bg-ink text-white dark:bg-dark-surface-high dark:text-dark-text',
    };

    return `${base} ${sizeMap[this.size()]} ${variantMap[this.variant()]}`.trim();
  }
}
