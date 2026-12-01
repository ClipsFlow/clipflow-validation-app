import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from './api-error';

const failure = (status: number, error: unknown) => ApiError.from(new HttpErrorResponse({ status, error }));

describe('ApiError', () => {
  it('usa o código e a mensagem da API', () => {
    const error = failure(403, { code: 'Monitoring.Plan.ChannelLimitReached', title: 'Limite de canais atingido.', max: 3 });

    expect(error.code).toBe('Monitoring.Plan.ChannelLimitReached');
    expect(error.message).toBe('Limite de canais atingido.');
    expect(error.details['max']).toBe(3);
  });

  it('erro do servidor não mostra o texto técnico', () =>
    expect(failure(500, { title: 'System.NullReferenceException' }).message).toBe('Algo deu errado. Tente de novo.'));

  it('sem rede, diz que é a conexão', () => expect(failure(0, null).message).toContain('Sem conexão'));

  it('corpo que não é JSON não quebra', () => expect(failure(502, '<html>').message).toContain('indisponível'));
});
