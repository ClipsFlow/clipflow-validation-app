import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { LoginPage } from './login-page';

describe('LoginPage', () => {
  let fixture: ComponentFixture<LoginPage>;
  let backend: HttpTestingController;
  let root: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', children: [] }]), provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(LoginPage);
    backend = TestBed.inject(HttpTestingController);
    root = fixture.nativeElement as HTMLElement;
  });

  const fill = async () => {
    fixture.detectChanges();

    for (const [selector, value] of [
      ['input[type=email]', 'ana@exemplo.com'],
      ['input[type=password]', 'uma senha longa'],
    ] as const) {
      const input = root.querySelector<HTMLInputElement>(selector)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }

    await fixture.whenStable();
    root.querySelector('form')!.dispatchEvent(new Event('submit'));
  };
  const succeed = async () => {
    backend.expectOne('/api/account/login').flush({ accessToken: 't', tokenType: 'Bearer', expiresIn: 900 });
    backend.expectOne('/api/account/me').flush({ id: '1', email: 'ana@exemplo.com', emailConfirmed: true, subscription: null });
    await fixture.whenStable();
  };

  it('credencial inválida tem uma mensagem só, que não diz qual das duas errou', async () => {
    await fill();
    backend
      .expectOne('/api/account/login')
      .flush({ title: 'qualquer detalhe', code: 'Account.Login.Locked' }, { status: 401, statusText: 'Unauthorized' });
    await fixture.whenStable();
    fixture.detectChanges();

    expect(root.textContent).toContain('E-mail ou senha inválidos.');
    expect(root.textContent).not.toContain('qualquer detalhe');
  });

  it('pede a sessão por cookie', async () => {
    await fill();

    expect(backend.expectOne('/api/account/login').request.headers.get('X-Session-Transport')).toBe('cookie');
  });

  it.each([
    ['/channels', '/channels'],
    ['https://malicioso.example', '/'],
    ['//malicioso.example', '/'],
    ['/\\malicioso.example', '/'],
    [undefined, '/'],
  ])('depois de entrar, %s leva a %s', async (returnUrl, destination) => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    fixture.componentRef.setInput('returnUrl', returnUrl);
    await fill();
    await succeed();

    expect(navigate).toHaveBeenCalledWith(destination);
  });
});
