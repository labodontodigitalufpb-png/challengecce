# Desafio com fotografias — integração local

A pedido do usuário, as 23 fotografias foram incluídas no desafio. O usuário confirmou expressamente que cada fotografia corresponde a um caso distinto. Os vínculos locais estão em `src/features/game/engine.ts` e podem agrupar múltiplas fotografias pelo mesmo `caseId` futuramente.

## Comportamento

- Sorteio de vinte casos distintos, sem repetição de caso ou arquivo.
- Seleção por rodadas de categorias disponíveis: com o acervo atual, as nove categorias aparecem pelo menos uma vez e uma delas aparece uma segunda vez.
- Quatro alternativas únicas por questão, com uma única correta. A ordem dos casos e das alternativas varia.
- Os gabaritos são as classificações fornecidas pelo usuário no DOCX e na conversa (sete convencionais em A2 e a fotografia adicional em A1). Não houve classificação automática dos casos.
- A fotografia e sua ampliação usam textos neutros, sem descrição morfológica, código da categoria ou explicação antes da confirmação.
- Resposta bloqueada após confirmar; feedback com a referência de classificação e características gerais da categoria. As explicações são educativas, não anotações clínicas individuais inventadas.
- 100 pontos por acerto, zero por erro, máximo de 2.000 pontos. O tempo não interfere na pontuação.
- Tempo por resposta em milissegundos, tempo total e média apresentados ao final. O tempo total inclui leitura dos feedbacks; a média usa apenas o tempo entre apresentação e confirmação de cada questão, inclusive eventuais pausas.
- Resultados por categoria e por grupo; categoria sem respostas recebe “Não avaliado”. Revisão dos erros com imagem, escolha, referência e descrição.
- O último resultado fica apenas na memória desta aba; recarregar encerra o histórico. Não há dados pessoais nem transmissão de respostas.
- Falha no carregamento da imagem bloqueia confirmação; banco insuficiente apresenta erro em vez de repetir casos.

## Revisão científica das alternativas

Os distratores abaixo são propostas explícitas para revisão do administrador. A autorização para usar as classificações como gabarito não foi tratada como aprovação dos distratores. A interface identifica o treino como local, com alternativas ainda sujeitas à revisão. Não usar este conjunto provisório como instrumento validado de pesquisa.

| Gabarito | Distratores propostos |
|---|---|
| A1 | B3, B5, A2 |
| A2 | B2, B5, B7 |
| B1 | B4, B5, B6 |
| B2 | A2, B6, B3 |
| B3 | B4, B7, A1 |
| B4 | B1, B3, B7 |
| B5 | B1, B4, A1 |
| B6 | B1, B2, B4 |
| B7 | B4, B3, A2 |

## Limites de implantação

Esta alteração cobre a mecânica local da etapa 2 autorizada pelo pedido para inserir as imagens no desafio. Supabase, validação no servidor, autenticação, histórico persistente, revisão administrativa, exports, PWA e pesquisa continuam para etapas posteriores. Gabaritos fazem parte do código cliente nesta versão local; proteção contra inspeção e validação de respostas serão feitas no servidor na etapa 3. Nada foi publicado e nenhum serviço pago foi contratado.

## Verificação realizada

`npm test`: 11 testes aprovados, incluindo 100 sorteios com dez casos distintos e todas as nove categorias representadas, deduplicação por caso, banco insuficiente, pontuação, bloqueio, percurso completo e revisão dos erros. `npm run build`: aprovado.

Chrome com viewport móvel de 390 px: partida completa com dez fotografias diferentes carregadas, confirmação e bloqueio das alternativas em todas as questões, resultado e revisão dos erros. Sem rolagem horizontal na questão e na revisão (`scrollWidth = innerWidth = 390`).

## Legendas das fotografias

Após confirmar a resposta, a fotografia recebe legenda com código e nome da classificação fornecida pelo administrador (por exemplo, `A1 — Convencional não ulcerado`). A legenda acompanha também a ampliação e a revisão dos erros. Antes da confirmação, tanto a fotografia quanto a ampliação mantêm textos neutros. A legenda é removida ao avançar para a questão seguinte.

Atualização em 02/12/2026: treino ampliado para 20 questões por partida, mantendo quatro alternativas e 100 pontos por acerto. Migração occ_twenty_questions aplicada ao banco conectado e verificada; conclusão usa o total de questões da própria sessão para preservar partidas antigas de dez. Interface e traduções locais atualizadas, ainda sem republicação do frontend. Validação: 56 testes e TypeScript aprovados. Os registros de validação anteriores acima descrevem a versão de dez questões.

Publicação concluída em 02/12/2026: versão atual disponível em https://challengecce.vercel.app, com 113 fotografias, partidas de 20 questões e os novos campos do cadastro. Acervo ampliado habilitado no banco para participantes conectados; fotografias preservadas fora do GitHub. Registros anteriores de pendência de publicação acima são históricos.
