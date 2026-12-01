import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MAX_ATTEMPTS, PlansReturnPage, POLL_MS } from './plans-return-page';

describe('PlansReturnPage', () => {
  let fixture: ComponentFixture<PlansReturnPage>;
  let backend: HttpTestingController;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(PlansReturnPage);
    backend = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => vi.useRealTimers());

  const me = (subscription: unknown) => ({ id: '1', email: 'a@b.c', emailConfirmed: true, subscription });
  const answer = (subscription: unknown) => backend.match('/api/account/me').forEach((r) => r.flush(me(subscription)));
  const text = () => {
    fixture.detectChanges();

    return (fixture.nativeElement as HTMLElement).textContent ?? '';
  };
  const pro = { planCode: 'pro', planName: 'Pro', status: 'Trialing', currentPeriodEnd: '2026-12-07T00:00:00Z' };

  it('espera o webhook e mostra o plano quando ele chega', () => {
    vi.advanceTimersByTime(0);
    answer(null);
    expect(text()).toContain('Confirmando o pagamento');

    vi.advanceTimersByTime(POLL_MS);
    answer(pro);
    expect(text()).toContain('O plano Pro está valendo');
  });

  it('se o webhook não vem, diz a verdade e não manda pagar de novo', () => {
    vi.advanceTimersByTime(0);

    for (let i = 0; i <= MAX_ATTEMPTS; i++) {
      answer(null);
      vi.advanceTimersByTime(POLL_MS);
    }

    expect(text()).toContain('ainda não foi confirmado');
    expect(text()).toContain('Não é preciso pagar de novo');
  });

  it('para de perguntar depois de confirmar', () => {
    vi.advanceTimersByTime(0);
    answer(pro);
    vi.advanceTimersByTime(POLL_MS * 5);

    expect(backend.match('/api/account/me')).toHaveLength(0);
  });
});
