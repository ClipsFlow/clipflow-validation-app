import { HttpErrorResponse } from '@angular/common/http';

/**
 * A falha de uma chamada, como a tela precisa: o `code` estável da API decide o
 * que fazer; a mensagem é para mostrar. A API já escreve em português e para o
 * usuário, então a mensagem dela vale.
 */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string | null,
    message: string,
    readonly details: Record<string, unknown> = {},
  ) {
    super(message);
  }

  get isOffline(): boolean {
    return this.status === 0;
  }

  static from(error: unknown): ApiError {
    if (error instanceof ApiError) {
      return error;
    }

    if (!(error instanceof HttpErrorResponse)) {
      return new ApiError(-1, null, 'Algo deu errado. Tente de novo.');
    }

    if (error.status === 0) {
      return new ApiError(0, null, 'Sem conexão com o ClipFlow. Confira a internet e tente de novo.');
    }

    const body = (typeof error.error === 'object' && error.error !== null ? error.error : {}) as Record<string, unknown>;
    const code = typeof body['code'] === 'string' ? body['code'] : null;

    return new ApiError(error.status, code, ApiError.messageOf(error.status, body), body);
  }

  private static messageOf(status: number, body: Record<string, unknown>): string {
    // ValidationProblem traz o texto em detail; ProblemDetails, em title.
    const detail = body['detail'];
    const title = body['title'];

    if (typeof detail === 'string' && detail) {
      return detail;
    }

    if (typeof title === 'string' && title && status < 500) {
      return title;
    }

    switch (status) {
      case 404:
        return 'Não encontrado.';
      case 429:
        return 'Muitas tentativas. Espere um minuto e tente de novo.';
      case 502:
      case 503:
      case 504:
        return 'O ClipFlow está indisponível agora. Tente de novo em instantes.';
      default:
        return 'Algo deu errado. Tente de novo.';
    }
  }
}
