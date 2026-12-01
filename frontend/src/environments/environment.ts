/**
 * Produção: a aplicação e o gateway ficam na mesma origem (CloudFront, ou o nginx
 * do container), e as chamadas são relativas. Sem CORS, e o cookie da sessão é
 * do mesmo site.
 */
export const environment = {
  production: true,
  apiUrl: '',
};
