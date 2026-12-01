import { Pipe, PipeTransform } from '@angular/core';

const STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
];

const formatter = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' });

/** Instante em relação a agora: "há 3 minutos", "em 2 dias". */
@Pipe({ name: 'relativeTime' })
export class RelativeTimePipe implements PipeTransform {
  transform(instant: string | null | undefined, now = Date.now()): string {
    if (!instant) {
      return '';
    }

    const seconds = (new Date(instant).getTime() - now) / 1000;

    for (const [unit, size] of STEPS) {
      if (Math.abs(seconds) >= size) {
        return formatter.format(Math.round(seconds / size), unit);
      }
    }

    return 'agora';
  }
}
