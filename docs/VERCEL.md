# Publicação na Vercel

Configuração pronta em `vercel.json`: Vite, `npm ci`, `npm run build` e saída `dist`. Os hooks de build geram o índice de imagens locais. `.vercelignore` exclui fotos clínicas, concessões privadas de professor, arquivos de ambiente e artefatos locais também dos envios pela CLI.

A versão pública distribui somente o código e as logos. Sem imagens e sem Supabase configurado, o atlas exibe espaços reservados, o desafio informa banco insuficiente e as contas permanecem desativadas. Não adicionar as fotografias privadas à publicação estática.

## Pelo GitHub

1. Entre na Vercel e escolha Add New → Project.
2. Importe `labodontodigitalufpb-png/challengecce`.
3. Use as configurações do arquivo `vercel.json`, com Node.js 22.x ou versão compatível mais recente.
4. Publique sem variáveis Supabase enquanto a migração e a autorização do Auth compartilhado estiverem pendentes.

## Pela CLI oficial autenticada

```sh
npx vercel login
npx vercel --prod
```

O `.vercelignore` impede o envio das fotos presentes na máquina local. Por defesa adicional, a publicação pode partir de uma cópia limpa de `git archive HEAD`, que não contém fotografias nem arquivos privados.

Para habilitar contas futuramente: aplicar a migração após aprovação, configurar as duas variáveis públicas do `.env.example` na Vercel, adicionar o domínio HTTPS de produção aos redirects do Supabase Auth e validar confirmação/recuperação por e-mail. Nunca adicionar uma chave `service_role` ao frontend.
