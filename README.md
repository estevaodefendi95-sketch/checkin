# Check-in

App pessoal de registro de treinos (plano híbrido estilo Hyrox): check diário por exercício, cargas, velocidade de corrida, cansaço, histórico e painel de evolução.

- Front-end: Vite + JavaScript, app instalável (PWA)
- Banco: Supabase, projeto **Conta azul**, schema `checkin` (tabelas `sessoes` e `acesso`)
- Acesso: login do Supabase; só contas listadas em `checkin.acesso` leem ou gravam (RLS)

## Rodar localmente
```
npm install
npm run dev
```

## Variáveis (opcionais)
O app já vem com a URL e a chave pública do projeto. Para trocar, defina na Vercel:
`VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (veja `.env.example`).
