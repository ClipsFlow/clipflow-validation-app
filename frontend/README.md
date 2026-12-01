# Frontend do ClipFlow

Angular 21 com Angular Material. Uma pasta por área, espelhando a API:

```
src/app/
├── core/        sessão, interceptor, guards, erros, layout e componentes comuns
├── auth/        entrar, cadastrar, senha e confirmação de e-mail
├── clips/       clipes, andamento dos vídeos, aprovação
├── channels/    canais monitorados
├── accounts/    contas sociais
├── plans/       planos e assinatura
└── settings/    conta e avisos
```

```bash
npm ci
npm start        # http://localhost:4200, com proxy para o gateway em :8080
npm test
npm run build
```

**Sessão.** O access token fica só em memória; o refresh token, num cookie HttpOnly. Nada
vai para `localStorage`. O porquê está em `docs/frontend.md`.

**Origem única.** As chamadas são relativas: `ng serve`, o nginx do container e o
CloudFront repassam `/api` e `/oauth` ao gateway. Não há CORS.
