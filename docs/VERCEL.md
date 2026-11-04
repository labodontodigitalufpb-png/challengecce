# Publicação na Vercel

Configuração pronta em `vercel.json`: Vite, `npm ci`, `npm run build` e saída `dist`. Os hooks de build geram o índice de imagens locais. `.vercelignore` exclui concessões privadas de professor, arquivos de ambiente e artefatos locais dos envios pela CLI. Por solicitação posterior do responsável, as fotografias clínicas locais são incluídas no site da Vercel, mantendo-se fora do GitHub.

O repositório GitHub contém somente código e logos. A publicação Vercel via CLI inclui as 23 fotografias locais autorizadas; elas ficam acessíveis pelo site. Sem Supabase configurado, as contas permanecem desativadas, mas o atlas e o desafio com fotografias funcionam no modo visitante.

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

O `.vercelignore` permite enviar as fotografias do site e continua protegendo os arquivos de ambiente e a concessão docente privada. Uma publicação a partir do GitHub ou de `git archive HEAD` não contém as fotos: nesse caso, o atlas terá espaços reservados e o desafio ficará indisponível até a inclusão do acervo autorizado. Para manter as fotos sem colocá-las no GitHub, publicar pela CLI a partir da máquina que possui `public/clinical-images/`.

Para habilitar contas futuramente: aplicar a migração após aprovação, configurar as duas variáveis públicas do `.env.example` na Vercel, adicionar o domínio HTTPS de produção aos redirects do Supabase Auth e validar confirmação/recuperação por e-mail. Nunca adicionar uma chave `service_role` ao frontend.

## Publicação verificada

Frontend publicado em **https://challengecce.vercel.app** em 04/11/2026, no plano Hobby. Build remoto identificou 23 fotografias. Código e logos permanecem no GitHub; as fotografias foram incluídas somente no envio à Vercel. Login e gestão remota continuam pendentes de ativação do Supabase.
