import { DurationPipe } from './duration.pipe';
import { RelativeTimePipe } from './relative-time.pipe';

describe('DurationPipe', () => {
  const pipe = new DurationPipe();

  it.each([
    [0, '0:00'],
    [42, '0:42'],
    [61.4, '1:01'],
    [4205, '1:10:05'],
  ])('%d vira %s', (seconds, text) => expect(pipe.transform(seconds)).toBe(text));
});

describe('RelativeTimePipe', () => {
  const pipe = new RelativeTimePipe();
  const now = Date.parse('2026-11-30T12:00:00Z');

  it.each([
    ['2026-11-30T11:57:00Z', 'há 3 minutos'],
    ['2026-11-30T12:00:20Z', 'agora'],
    ['2026-11-30T14:00:00Z', 'em 2 horas'],
    ['2026-12-01T13:00:00Z', 'amanhã'],
    [null, ''],
  ])('%s', (instant, text) => expect(pipe.transform(instant, now)).toBe(text));
});
