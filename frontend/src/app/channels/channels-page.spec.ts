import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ChannelsPage } from './channels-page';
import { Channel, PlanUsage } from './channels.models';

const channel: Channel = {
  id: 'c1',
  platform: 'YouTube',
  handle: '@canal',
  externalChannelId: 'UC1',
  status: 'Active',
  disabledReason: null,
  addedAt: '2026-11-01T00:00:00Z',
  lastCheckedAt: '2026-11-30T00:00:00Z',
  nextCheckAt: '2026-11-30T01:00:00Z',
  requiresApproval: false,
  minViralityScore: 60,
  framing: 'CenterCrop',
  detectedVodCount: 4,
};

describe('ChannelsPage', () => {
  let fixture: ComponentFixture<ChannelsPage>;
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(ChannelsPage);
    backend = TestBed.inject(HttpTestingController);
  });

  const text = () => (fixture.nativeElement as HTMLElement).textContent ?? '';
  const button = (label: string) =>
    [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')].find((b) => b.textContent?.trim() === label)!;
  const respond = async (items: Channel[], plan: PlanUsage) => {
    fixture.detectChanges();
    backend
      .expectOne((r) => r.url === '/api/channels')
      .flush({ items, page: 1, pageSize: 50, totalCount: items.length, plan });
    await fixture.whenStable();
    fixture.detectChanges();
  };

  it('mostra os canais e o uso contra o limite', async () => {
    await respond([channel], { maxChannels: 5, channelsInUse: 3 });

    expect(text()).toContain('@canal');
    expect(text()).toContain('Monitorando');
    expect(text()).toContain('3 de 5');
  });

  it('sem assinatura, leva aos planos', async () => {
    await respond([], { maxChannels: 0, channelsInUse: 0 });

    expect(text()).toContain('Sem assinatura ativa');
    expect(button('Adicionar canal').disabled).toBe(true);
  });

  it('sem canais, convida a adicionar', async () => {
    await respond([], { maxChannels: 3, channelsInUse: 0 });

    expect(text()).toContain('Nenhum canal ainda');
  });

  it('no limite, não deixa adicionar e diz por quê', async () => {
    await respond([channel], { maxChannels: 1, channelsInUse: 1 });

    expect(button('Adicionar canal').disabled).toBe(true);
    expect(text()).toContain('Limite do plano atingido');
  });

  it('falha ao carregar oferece tentar de novo', async () => {
    fixture.detectChanges();
    backend.expectOne((r) => r.url === '/api/channels').flush(null, { status: 503, statusText: 'x' });
    await fixture.whenStable();
    fixture.detectChanges();

    expect(text()).toContain('indisponível');
    button('Tentar de novo').click();
    backend.expectOne((r) => r.url === '/api/channels').flush({ items: [], page: 1, pageSize: 50, totalCount: 0, plan: { maxChannels: 1, channelsInUse: 0 } });
  });

  it('pausar troca o estado na tela', async () => {
    await respond([channel], { maxChannels: 5, channelsInUse: 1 });

    button('Pausar').click();
    backend.expectOne('/api/channels/c1/pause').flush({ ...channel, status: 'Paused' });
    await fixture.whenStable();
    fixture.detectChanges();

    expect(text()).toContain('Pausado');
    expect(button('Retomar')).toBeTruthy();
  });
});
