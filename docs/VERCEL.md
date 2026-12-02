# Publicação na Vercel

## Rótulo da região de formação em 02/12/2026

Deploy `dpl_HvjE9tvdBkGBGMZJpMsQpnLfVrWv`, READY em https://challengecce.vercel.app. Campo do cadastro e painel do professor usam Região de formação profissional; traduções e mensagem de validação atualizadas. Validação: 10 testes de cadastro/painel aprovados e build remoto concluído.

## Região e filtros completos em 02/12/2026

Deploy `dpl_5pFbqFVStukCmg4qwZr9FdJExow3`, READY em https://challengecce.vercel.app. Novo campo obrigatório Região no formulário: Brasil, América Latina (excetuando o Brasil), América do Norte, Ásia e Oceania. Área do professor combina filtros por participante, formação, tempo de graduação, sexo e região; sexo/região incluem Não informado para registros antigos. A seleção filtra perfis, partidas e indicadores. Migração occ_participant_region aplicada, API occ-account versão 5 ativa; ausência de região aceita na API para compatibilidade com clientes antigos. Dados históricos não inferidos. Validação: 62 testes, TypeScript e build remoto aprovados, cinco regiões persistidas em transação revertida e JavaScript de produção conferido por HTTP.

## Publicação em 02/12/2026

Deploy `dpl_24b5RamBvcsPGTtLRZ481nPh3MSi`, READY em https://challengecce.vercel.app. Inclui 113 fotografias autorizadas, treino de 20 questões e cadastro com Sexo (Masculino, Feminino, Outros) e Tempo de graduação (Ainda graduando e cinco faixas/estados incluindo o legado no histórico). Novos cadastros exibem Ainda graduando, Até 5 anos, Entre 6 e 10 anos, De 11 a 20 anos e 21 anos ou mais. As 90 novas fotografias também foram cadastradas no banco como treino educacional, sem presumir confirmação histopatológica. Validação: 58 testes, build remoto aprovado, 113 imagens verificadas por HTTP e textos do JavaScript publicado conferidos. Partida remota de 20 respostas concluída em transação revertida, sem deixar conta ou resultados de teste. Fotografias continuam excluídas do GitHub.

## Seletor de idiomas no mobile em 26/11/2026

Deploy `dpl_9epKfcJ5T2JcVQ3srq51r24GsHLn`, READY em https://challengecce.vercel.app. Seletor único com título Language e opções Português, Español e English; linha própria no cabeçalho até 760 px. Validação: 7 testes de idioma/interface e build aprovados; produção e alias confirmados pela CLI.

## Novas opções de formação em 26/11/2026

Deploy `dpl_8voRNcwXbKSXgT3qYA39iyKbg1MA`, READY em https://challengecce.vercel.app. Nove opções no cadastro e no filtro do professor, incluindo graduações em odontologia e medicina, técnico em saúde bucal, médico, cirurgião de cabeça e pescoço e otorrinolaringologista. Traduções em inglês e espanhol atualizadas. Migração de validação aplicada; função Edge `occ-account` versão 3 ativa. Verificação: 55 testes e build aprovados.

## Formação, experiência e inglês em 26/11/2026

Deploy `dpl_Gc8HeJ1H21h4vGKsnvZkFvp8gprR`, READY em https://challengecce.vercel.app. Cadastro com formação de marcação múltipla e experiência profissional obrigatórias; painel do professor com visualização dos campos e filtros correspondentes. Inclui a interface em inglês, além de português e espanhol, e as 23 fotografias autorizadas. Migração `occ_participant_background` aplicada e função Edge `occ-account` versão 2 ativa. Validação: 53 testes, build, cadastro técnico remoto removido após o teste e Chrome isolado em 390 px sem rolagem horizontal. Limpeza dos 63 cadastros antigos concluída, preservando o professor; detalhes em `CONTAS-E-PROFESSOR.md`.

## Treinos gravados em 26/11/2026

Deploy `dpl_CH8mxcFYgqEY6gRQ25T7cHBmErtN`, READY em `https://challengecce.vercel.app`. Participantes conectados usam partidas no servidor inclusive com o acervo educacional de treino. Migração `occ_record_training` aplicada; 23 casos habilitados para treino, sem confirmação histopatológica ou publicação presumida. Validação: 43 testes, build e teste transacional remoto de dez respostas, conclusão e isolamento entre participantes.

## Cadastro simplificado em 06/11/2026

Deploy `dpl_8o7VAuVYqsDEwRy9QhT8QtLUQLae`, READY. Cadastro de participantes sem confirmação por e-mail, via função Edge `occ-account`; tela para links individuais de definição de senha e botão de entrada na área do professor após autenticação. Ativação no Supabase compartilhado autorizada explicitamente. 40 testes e build aprovados; cadastro/login/troca de senha/uso único comprovados com conta técnica removida após o teste. Formulário de senha verificado em produção no Chrome isolado (390 px). Detalhes em `CONTAS-E-PROFESSOR.md`.

## Galeria completa e espanhol em 06/11/2026

Publicado o deploy `dpl_Ao7aoZDq9Jut1FqgZwWgRFcgD2x9` (READY) no domínio principal. A galeria de “Aprender os padrões” percorre o acervo completo com botões, teclado e gestos, inclusive na ampliação. O botão de idioma traduz a interface, descrições clínicas, contas, desempenho e administração para espanhol, preservando a tela/foto atual e salvando a preferência no navegador.

Validação: 27 testes aprovados, build aprovado, Chrome isolado de 390 px sem rolagem horizontal (390/390), avanço de fotos no atlas e no diálogo e persistência de espanhol após recarregar. HTML e JavaScript de produção conferidos por HTTP.

## Correção do acervo após login em 06/11/2026

Publicado em produção o fallback para as 23 fotografias demonstrativas quando não há casos publicados no Supabase. O treino demonstrativo fica disponível após login e informa que não salva desempenho. Deploy `dpl_8pb5u1c6RStGemiumVV3uJoMtExL`, READY em `https://challengecce.vercel.app`. Validação local: 24 testes e build aprovados; build remoto confirmou 23 fotografias.

## Atualização de contas em 06/11/2026

Com autorização do responsável, a migração Supabase foi aplicada, as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` foram salvas no ambiente Production e o site foi republicado pela CLI com as fotografias locais. Deploy: `dpl_6iAsPzmGn3gTeyAUeCADqcqjJWfb`, READY, domínio `https://challengecce.vercel.app`. O formulário publicado tem cadastro habilitado e as 23 imagens foram verificadas por HTTP. Ver detalhes e pendência de confirmação de e-mail em `CONTAS-E-PROFESSOR.md`. As seções seguintes descrevem a publicação inicial, quando as contas estavam desativadas.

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
