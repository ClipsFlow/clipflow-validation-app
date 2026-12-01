import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { forkJoin, lastValueFrom } from 'rxjs';
import { authInterceptor } from './auth.interceptor';
import { Session } from './session';

const REFRESH = '/api/account/auth/refresh';
const token = (accessToken: string) => ({ accessToken, tokenType: 'Bearer', expiresIn: 900 });

describe('authInterceptor', () => {
  let http: HttpClient;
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
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    session = TestBed.inject(Session);
    session.renew().subscribe();
    backend.expectOne(REFRESH).flush(token('t1'));
  });

  afterEach(() => backend.verify());

  it('leva o access token nas chamadas da API', () => {
    http.get('/api/channels').subscribe();

    expect(backend.expectOne('/api/channels').request.headers.get('Authorization')).toBe('Bearer t1');
  });

  it('não manda o token para outro endereço', () => {
    http.get('https://outro.example/api/channels').subscribe();

    expect(backend.expectOne('https://outro.example/api/channels').request.headers.has('Authorization')).toBe(false);
  });

  it('no 401, renova e refaz a requisição sem o usuário perceber', async () => {
    const result = lastValueFrom(http.get('/api/channels'));
    backend.expectOne('/api/channels').flush(null, { status: 401, statusText: 'Unauthorized' });
    backend.expectOne(REFRESH).flush(token('t2'));
    const retried = backend.expectOne('/api/channels');

    expect(retried.request.headers.get('Authorization')).toBe('Bearer t2');
    retried.flush({ ok: true });
    expect(await result).toEqual({ ok: true });
  });

  it('requisições que tomam 401 juntas dividem uma renovação só', async () => {
    // Duas renovações em paralelo seriam lidas pelo servidor como reuso do refresh
    // token, que derruba a sessão inteira.
    const all = lastValueFrom(forkJoin([http.get('/api/channels'), http.get('/api/clips'), http.get('/api/social-accounts')]));

    for (const url of ['/api/channels', '/api/clips', '/api/social-accounts']) {
      backend.expectOne(url).flush(null, { status: 401, statusText: 'Unauthorized' });
    }

    backend.expectOne(REFRESH).flush(token('t2'));

    for (const url of ['/api/channels', '/api/clips', '/api/social-accounts']) {
      backend.expectOne(url).flush({});
    }

    expect(await all).toHaveLength(3);
  });

  it('renovação recusada encerra a sessão e leva ao login', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');
    const result = lastValueFrom(http.get('/api/channels'));
    backend.expectOne('/api/channels').flush(null, { status: 401, statusText: 'Unauthorized' });
    backend.expectOne(REFRESH).flush(null, { status: 401, statusText: 'Unauthorized' });

    await expect(result).rejects.toBeTruthy();
    expect(session.isAuthenticated()).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/login'], expect.anything());
  });

  it('rede fora na renovação não encerra a sessão', async () => {
    const result = lastValueFrom(http.get('/api/channels'));
    backend.expectOne('/api/channels').flush(null, { status: 401, statusText: 'Unauthorized' });
    backend.expectOne(REFRESH).flush(null, { status: 503, statusText: 'x' });

    await expect(result).rejects.toMatchObject({ status: 503 });
    expect(session.isAuthenticated()).toBe(true);
  });

  it('401 depois de renovar sobe como erro, sem ciclo', async () => {
    const result = lastValueFrom(http.get('/api/channels'));
    backend.expectOne('/api/channels').flush(null, { status: 401, statusText: 'Unauthorized' });
    backend.expectOne(REFRESH).flush(token('t2'));
    backend.expectOne('/api/channels').flush(null, { status: 401, statusText: 'Unauthorized' });

    await expect(result).rejects.toMatchObject({ status: 401 });
  });

  it('nada da sessão vai para o armazenamento do navegador', () => {
    expect(Object.keys(localStorage)).toEqual([]);
    expect(Object.keys(sessionStorage)).toEqual([]);
  });
});
