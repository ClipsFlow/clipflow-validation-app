# ClipFlow: interface

A interface do ClipFlow, integrada ao
[clipflow-main](https://github.com/ClipsFlow/clipflow-main). É a aplicação usada nas
revisões de app do YouTube, do TikTok e do Instagram.

Este repositório tem **só a interface**. As APIs, os workers e o banco são do
`clipflow-main`; não há backend nem dado de mentira aqui.

## O que ela faz

| Tela | Funcionalidade do `clipflow-main` |
|---|---|
| Entrar, criar conta, redefinir senha, confirmar e-mail | Account: sessão por cookie HttpOnly, política de senha, recuperação |
| Clipes | andamento de cada vídeo, prévia, aprovar, reprovar, baixar, publicar de novo, publicação por rede |
| Canais | cadastrar, pausar, retomar, aprovação, nota mínima, enquadramento, uso do plano |
| Contas | conectar, reconectar e desconectar YouTube, TikTok e Instagram; clipes por vídeo |
| Plano | planos, uso do mês, assinar, trocar, cancelar, cartão |
| Ajustes | e-mail, senha, avisos por e-mail |

## Como rodar

Precisa do Docker com Compose 2.20 ou mais novo, e do `clipflow-main` na pasta ao lado:

```
projetos/
├── clipflow-main/
└── clipflow-validation-app/
```

```bash
bash ../clipflow-main/scripts/local/preparar-ambiente.sh   # uma vez: .env, chaves e bucket
docker compose up -d --build
```

A aplicação abre em http://localhost:8080 (`GATEWAY_PORT` no `.env` do `clipflow-main`). O
e-mail de confirmação chega no Mailpit, em http://localhost:8025.

As credenciais de terceiros (OpenAI, YouTube, TikTok, Instagram, Stripe) vão no `.env` do
`clipflow-main`. Sem elas a aplicação sobe, e o que depende delas diz que não está
disponível. O que cada uma exige está no `docs/deploy.md` de lá.

Só a interface, com recarga automática e o gateway em `:8080`:

```bash
cd frontend
npm ci
npm start      # http://localhost:4200
npm test
```

## De onde vem a interface

O dono dela é o `clipflow-main` (`frontend/`): a tela e a API que ela consome mudam no
mesmo PR. Aqui fica uma cópia, e `frontend/ORIGEM` diz de que commit.

```bash
bash scripts/sincronizar.sh
```

Mudança na interface se faz lá, e depois se sincroniza aqui.
