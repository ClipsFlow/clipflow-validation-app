import { DestroyRef, inject, Signal, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, Subscription } from 'rxjs';
import { ApiError } from './api-error';

/** O estado de um dado que a tela carrega: carregando, falhou ou pronto. */
export interface Load<T> {
  readonly value: Signal<T | null>;
  readonly error: Signal<ApiError | null>;
  readonly loading: Signal<boolean>;
  /** Recarrega sem apagar o que está na tela. */
  reload(): void;
  /** Troca o valor depois de uma ação, sem ir à rede. */
  set(value: T): void;
}

/** Carrega na criação do componente e cancela na destruição. */
export function load<T>(source: () => Observable<T>, options: { immediate?: boolean } = {}): Load<T> {
  const destroyRef = inject(DestroyRef);
  const value = signal<T | null>(null);
  const error = signal<ApiError | null>(null);
  const loading = signal(false);
  let running: Subscription | null = null;

  const reload = () => {
    running?.unsubscribe();
    loading.set(true);
    running = source()
      .pipe(takeUntilDestroyed(destroyRef))
      .subscribe({
        next: (result) => {
          value.set(result);
          error.set(null);
          loading.set(false);
        },
        error: (failure: unknown) => {
          error.set(ApiError.from(failure));
          loading.set(false);
        },
      });
  };

  if (options.immediate !== false) {
    reload();
  }

  return { value, error, loading, reload, set: (next) => value.set(next) };
}
