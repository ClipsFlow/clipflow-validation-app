import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { authInterceptor } from './auth.interceptor';
import { Session } from './session';

const REFRESH = '/api/account/auth/refresh';
const tokens = { accessToken: 't1', tokenType: 'Bearer', expiresIn: 900 };
const me = { id: '1', email: 'ana@exemplo.com', emailConfirmed: true, subscription: null };

describe('Session', () => {
  let backend: HttpTestingController;
  let session: Session;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    backend = TestBed.inject(HttpTestingController);
    session = TestBed.inject(Session);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('renasce do cookie ao abrir a página', async () => {
    const restored = session.restore();
    backend.expectOne(REFRESH).flush(tokens);
    backend.expectOne('/api/account/me').flush(me);
    await restored;

    expect(session.isAuthenticated()).toBe(true);
    expect(session.me()?.email).toBe('ana@exemplo.com');
  });

  it('sem cookie, abre sem sessão e sem erro', async () => {
    const restored = session.restore();
    backend.expectOne(REFRESH).flush(null, { status: 401, statusText: 'Unauthorized' });
    await restored;

    expect(session.isAuthenticated()).toBe(false);
  });

  it('entre abas, a renovação espera a vez', async () => {
    const asked: string[] = [];
    vi.stubGlobal('navigator', {
      ...navigator,
      locks: {
        request: async (name: string, run: () => Promise<unknown>) => {
          asked.push(name);

          return await run();
        },
      },
    });

    const renewed = firstValueFrom(session.renew());
    backend.expectOne(REFRESH).flush(tokens);

    expect(await renewed).toBe('t1');
    expect(asked).toEqual(['clipflow-session']);
  });

  it('sair limpa aqui mesmo com a rede fora', () => {
    session.renew().subscribe();
    backend.expectOne(REFRESH).flush(tokens);

    session.logout();
    backend.expectOne('/api/account/auth/logout').error(new ProgressEvent('offline'));

    expect(session.isAuthenticated()).toBe(false);
  });
});
