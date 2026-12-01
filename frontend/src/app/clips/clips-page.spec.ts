import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ClipsPage } from './clips-page';

describe('ClipsPage', () => {
  let fixture: ComponentFixture<ClipsPage>;
  let backend: HttpTestingController;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(ClipsPage);
    backend = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => vi.useRealTimers());

  const vodRequests = () => backend.match('/api/clips/vods');
  const page = (items: unknown[]) => ({ items, page: 1, pageSize: 20, totalCount: items.length });

  it('acompanha o andamento de tempos em tempos e para ao sair da tela', () => {
    vi.advanceTimersByTime(0);
    const first = vodRequests();
    expect(first).toHaveLength(1);
    first.forEach((r) => r.flush([]));
    backend.match('/api/channels/vods').forEach((r) => r.flush([]));

    vi.advanceTimersByTime(15_000);
    expect(vodRequests()).toHaveLength(1);

    // O defeito mais comum desta tela: polling que sobrevive à navegação.
    fixture.destroy();
    vi.advanceTimersByTime(60_000);
    expect(vodRequests()).toHaveLength(0);
  });

  it('sem clipes e sem vídeos, diz o que esperar', () => {
    backend.match((r) => r.url === '/api/clips').forEach((r) => r.flush(page([])));
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Nenhum clipe ainda');
  });

  it('só oferece publicar onde ainda não está publicado', () => {
    const clip = {
      id: 'c1',
      vodId: 'v1',
      status: 'Ready',
      title: 'O lance',
      description: null,
      startSeconds: 60,
      durationSeconds: 30,
      viralityScore: 90,
      thumbnailUrl: null,
      createdAt: new Date(Date.now()).toISOString(),
      expiresAt: new Date(Date.now() + 2 * 86_400_000).toISOString(),
      approvalDeadline: null,
      publications: [{ platform: 'YouTubeShorts', status: 'Published', postUrl: 'https://y', thumbnailUrl: null, updatedAt: '' }],
    };
    const account = (id: string, platform: string) => ({ id, platform, displayName: id, status: 'Active', maxClipsPerVod: 3 });
    const offers = () => [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')].some((b) => b.textContent?.trim() === 'Publicar em');

    backend.match((r) => r.url === '/api/clips').forEach((r) => r.flush(page([clip])));
    backend.match('/api/social-accounts').forEach((r) => r.flush([account('canal', 'youtube')]));
    fixture.detectChanges();
    expect(offers()).toBe(false);
  });

  it('publicação que falhou pode ser refeita', () => {
    const clip = {
      id: 'c1',
      vodId: 'v1',
      status: 'Ready',
      title: 'O lance',
      description: null,
      startSeconds: 60,
      durationSeconds: 30,
      viralityScore: 90,
      thumbnailUrl: null,
      createdAt: new Date(Date.now()).toISOString(),
      expiresAt: new Date(Date.now() + 2 * 86_400_000).toISOString(),
      approvalDeadline: null,
      publications: [{ platform: 'TikTok', status: 'Failed', postUrl: null, thumbnailUrl: null, updatedAt: '' }],
    };

    backend.match((r) => r.url === '/api/clips').forEach((r) => r.flush(page([clip])));
    backend
      .match('/api/social-accounts')
      .forEach((r) => r.flush([{ id: 'a', platform: 'tiktok', displayName: 'a', status: 'Active', maxClipsPerVod: 3 }]));
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Publicar em');
  });

  it('clipe esperando decisão oferece assistir antes de aprovar', () => {
    backend
      .match((r) => r.url === '/api/clips')
      .forEach((r) =>
        r.flush(
          page([
            {
              id: 'c1',
              vodId: 'v1',
              status: 'PendingApproval',
              title: 'O lance',
              description: null,
              startSeconds: 60,
              durationSeconds: 30,
              viralityScore: 90,
              thumbnailUrl: null,
              createdAt: new Date(Date.now()).toISOString(),
              expiresAt: new Date(Date.now() + 2 * 86_400_000).toISOString(),
              approvalDeadline: new Date(Date.now() + 86_400_000).toISOString(),
              publications: [],
            },
          ]),
        ),
      );
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;

    expect(root.textContent).toContain('Esperando você');
    expect(root.textContent).toContain('Assistir e decidir');
    expect([...root.querySelectorAll('button')].some((b) => b.textContent?.trim() === 'Aprovar')).toBe(false);
  });
});
