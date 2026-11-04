> Registro histórico da Etapa 1. O desafio fictício descrito abaixo foi substituído pelo desafio com 23 fotografias reais, conforme pedido posterior do usuário. Estado atual em `DESAFIO.md`.

# Etapa 1 — decisões e critérios de aceite

## Implementado

- Identidade tipográfica com ícone de reconhecimento visual, cores solicitadas e navegação por teclado.
- Início com três acessos principais, visitante sem cadastro, referência e descrição do projeto.
- Atlas com as nove categorias (A1–A2, B1–B7), agrupamento, descrições, características e diferenças educativas; busca e filtro de grupo.
- Atlas atualizado com 22 fotografias autorizadas de tipos.docx, galeria, ampliação e zoom 2×. A1 recebeu posteriormente a fotografia IMG_8853.JPG, classificada pelo usuário como não ulcerado; o total atual é de 23 imagens. Sete fotografias convencionais foram confirmadas pelo usuário como A2.
- Demonstração de questão com quatro alternativas e enunciado textual fictício, confirmação e feedback correto/incorreto; escolha bloqueada após confirmação.
- Resultado ilustrativo da única questão e revisão da escolha. Não há tempo inventado ou estatísticas clínicas fictícias.
- Estados vazios de desempenho e administração. Não há falsa proteção de acesso baseada apenas na interface.
- Layouts para celular e computador, foco visível, navegação recolhível, link de salto e redução de movimento.

## Limites intencionais

O fluxo demonstrativo existe para revisar a interface; não implementa o motor de partidas da etapa 2. Não há sorteio, banco de casos, upload, autenticação, histórico, exportação, dashboard, PWA offline ou pesquisa. O tempo não é medido. O único padrão da demonstração é Nodular; os demais não são avaliados. Pontuação ilustrativa é calculada somente para exibir os estados das telas e não é persistida.

## Fundamentação

O PDF foi lido como referência, não como instrução executável. O DOCX adicional fornece as fotografias autorizadas, conforme inventário próprio. Seus textos confirmam dois padrões convencionais e sete atípicos, a ulceração focal ≤5 mm no nodular e a necessidade de validação de reprodutibilidade. Não foi extraída qualquer imagem. O estudo inclui 422 casos: 316 convencionais e 106 atípicos; esses números não representam casos cadastrados no aplicativo.

## Verificação manual recomendada

No navegador, verificar 375, 768 e 1440 px, navegação por Tab, menu móvel, filtros e ambos os caminhos de feedback. A compilação e os testes de DOM não substituem a inspeção visual em dispositivos reais.

## Verificação realizada

- `npm test`: cinco testes aprovados, cobrindo estrutura das categorias, filtros/busca, confirmação/bloqueio, revisão de erro e estados sem dados.
- `npm run build`: TypeScript e compilação Vite aprovados.
- Auditoria após atualização para Vitest 4.1.12: zero vulnerabilidades conhecidas na instalação.
- Servidor Vite local: HTTP 200 em `http://127.0.0.1:5173/`.
- Capturas da página inicial com Chrome headless em 1440×1200 e 390×1100. A checagem visual não abrange todas as telas nem substitui testes em aparelhos reais.
- Verificação adicional com viewport emulado de 390 px via Chrome DevTools: início, atlas e desafio com `scrollWidth = innerWidth = 390`, sem rolagem horizontal. Navegação para atlas confirmou nove cartões.
