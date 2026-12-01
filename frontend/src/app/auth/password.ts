/** A política da API (ADR-0017): só comprimento, e dita antes da tentativa. */
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;
export const PASSWORD_HINT = `De ${PASSWORD_MIN} a ${PASSWORD_MAX} caracteres. Uma frase serve.`;
