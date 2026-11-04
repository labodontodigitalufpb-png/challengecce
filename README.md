# Oral Cancer Challenge

**Recognize the Pattern** — aplicativo educacional em português brasileiro para estudar nove apresentações morfológicas do carcinoma espinocelular oral.

## Estado atual: desafio com fotografias e integração de contas preparada

Início, atlas das nove categorias com 23 fotografias autorizadas, busca, filtros, galeria e zoom; desafio de dez questões com sorteio equilibrado, confirmação, feedback, pontuação, temporização, resultados e revisão de erros. O usuário confirmou que cada fotografia corresponde a um caso distinto. Cada gabarito segue a classificação fornecida pelo usuário.

Sem Supabase configurado, o treino visitante e o último resultado permanecem apenas na memória da aba. A integração de contas, recuperação de senha, professor e histórico foi implementada, mas a migração remota aguarda aprovação específica por compartilhar um gatilho de Auth com outro aplicativo. Não há pesquisa em andamento. Os distratores propostos estão documentados em `docs/DESAFIO.md` para revisão científica. As fotografias não foram extraídas do artigo nem geradas artificialmente.

## Executar no VS Code

Requer Node.js 20.19+ ou 22.12+ e npm.

```sh
npm install
npm run dev
```

Abra o endereço informado no terminal (normalmente http://127.0.0.1:5173). Se a porta estiver ocupada, Vite usa a próxima disponível. Não é necessário arquivo `.env`, conta externa ou Supabase.

```sh
npm test
npm run build
npm run preview
```

A compilação estática é gerada em `dist/`. Nada é publicado automaticamente. Sem `.env.local`, o modo visitante funciona sem serviços externos. Com a migração aplicada e Supabase configurado, contas usam autenticação, imagens privadas e resultados persistentes. Não há service worker nesta versão. Nenhum segredo deve ser adicionado ao frontend.

## Organização

- `src/App.tsx`: composição das telas e navegação local sem dependência de roteador.
- `src/components`: componentes compartilhados e espaço reservado de imagem.
- `src/features/atlas/categories.ts`: nove categorias, descrições, características e comparações educativas.
- `src/types`: tipos de navegação e categorias.
- `src/styles.css`: identidade visual, Tailwind, layouts responsivos e acessibilidade.
- `tests`: verificações de conteúdo, navegação, filtros e percurso demonstrativo.
- `docs`: escopo e decisões científicas.
- `supabase/migrations`: reservado para etapa 3, sem migrações nesta etapa.

As pastas `src/pages`, `src/features/game`, `src/features/admin`, `src/features/dashboard`, `src/services` e `src/utils` estão reservadas para extração de módulos nas próximas etapas. Nesta versão pequena as telas ficam no componente principal. O documento usa `lang="pt-BR"`; tradução e catálogos internacionais serão incorporados futuramente, sem tradução automática de categorias científicas.

## Referência e limites científicos

Mendonca NF, Bonan PRF, Martelli Junior H, et al. Clinical Variability in Oral Squamous Cell Carcinoma: A Retrospective Analysis Proposing a Practical Morphological Classification. *Oral Diseases*. 2026. DOI: https://doi.org/10.1111/odi.70532.

As descrições foram conferidas no texto do PDF fornecido. A classificação é morfológica, não histopatológica, e necessita de validação adicional. As comparações do atlas são sínteses educativas, não critérios diagnósticos validados. A classificação de referência de casos futuros será definida por responsáveis humanos.

## Próximas etapas (requerem autorização)

A mecânica local da etapa 2 foi incorporada a pedido do usuário. Próximo passo: revisar os distratores propostos e, após autorização, integrar Supabase/Auth/Storage e permissões na etapa 3. Depois: administração (4), dashboard (5) e pesquisa (6). PWA e internacionalização permanecem pendentes. Nada é publicado automaticamente.

## Atualização do atlas

As sete fotografias convencionais foram classificadas pelo usuário como A2. A1 possui uma fotografia adicional, IMG_8853.JPG, classificada pelo usuário como convencional não ulcerado. A galeria permite percorrer todas as imagens, ampliar e aplicar zoom 2×. Créditos/autoria ainda não foram informados. O inventário está em `docs/IMAGENS-TIPOS.md` e `docs/imagens-tipos-inventario.json`. O atlas contém agora 23 arquivos, com pelo menos um exemplo em cada uma das nove categorias. Arquivos não equivalem necessariamente a casos distintos. A aplicação permanece local; o desafio agora utiliza as imagens reais.

## Contas e professor

Consulte `docs/CONTAS-E-PROFESSOR.md` para a implementação, a alteração compartilhada de Auth pendente de aprovação, a configuração dos redirects de e-mail e a ativação do primeiro professor. As telas estão em Entrar/cadastrar e Área do professor. Não há falsa autenticação local nem senhas embutidas.

## Fotografias fora do GitHub

Por orientação do responsável, este repositório público distribui o código e as logos, **sem as fotografias clínicas**. Os arquivos clínicos existentes ficam fora do GitHub. Por solicitação posterior do responsável, a publicação do site na Vercel inclui as 23 fotografias via CLI. Não mova fotos clínicas para o Git.

Uma cópia nova inicia com espaços reservados no atlas e bloqueia partidas locais sem dez fotografias disponíveis. Os comandos `dev`, `test` e `build` geram automaticamente um índice ignorado pelo Git com os arquivos encontrados em `public/clinical-images/`. Para restaurar o acervo local autorizado, copie os arquivos privados para essa pasta preservando os nomes usados em `src/features/atlas/images.ts` e reinicie o servidor ou compile novamente. A configuração Supabase continua opcional e sua migração remota permanece pendente de aprovação específica.

As classificações e inventários de arquivos estão no código/documentação; eles não equivalem aos arquivos fotográficos. Os testes unitários usam esses metadados, sem precisar distribuir imagens reais.

## Site com fotografias na Vercel

O responsável autorizou incluir o acervo clínico na versão do site, preservando sua exclusão do GitHub. Para atualizações com imagens, consulte `docs/VERCEL.md` e publique pela CLI a partir do ambiente com o acervo local. Deploys feitos apenas a partir do GitHub não contêm as fotos.
