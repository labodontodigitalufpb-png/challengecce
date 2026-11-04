# Contas, recuperação e acesso de professor

## Estado da entrega

Implementação local pronta; ativação no Supabase remoto **pendente de aprovação explícita**. O projeto indicado pelo usuário foi reativado no plano gratuito. A tentativa de aplicar a migração foi rejeitada pela revisão automática porque o projeto também contém tabelas e gatilhos de outro aplicativo. Nenhuma migração OCC foi aplicada. Não foram enviados convites nem mensagens por e-mail, criadas senhas ou contas reais, nem publicados sites.

## O que foi implementado

- Cadastro com nome/pseudônimo, e-mail, senha e confirmação, via Supabase Auth. Não existe opção de escolher ser professor no cadastro público.
- Login e saída de conta, erros de conexão e recuperação por e-mail; nova senha após evento `PASSWORD_RECOVERY`.
- O e-mail do primeiro professor é informado em uma operação administrativa privada na tabela `occ_private.teacher_emails`, fora da migração pública. A migração não cria a senha ou a conta: o titular se cadastra e confirma o e-mail. Se a conta já existir, pode entrar ou recuperar sua senha.
- Professor pode adicionar casos com upload privado, editar descrição/justificativa/classificação/créditos, revisar três distratores, aprovar, remover e restaurar casos.
- Remoção é arquivamento: exclui de novos sorteios e do atlas de usuários autenticados, preservando as partidas e referências históricas.
- Aprovação exige autorização educacional e confirmação explícita de diagnóstico histopatológico. A importação das 23 fotos atuais cria rascunhos; não inventa confirmação histológica ou créditos.
- Armazenamento privado com URLs assinadas por uma hora; uploads limitados a 25 MB, MIME permitido e verificação local de assinatura do arquivo. Nenhum filtro modifica a morfologia.
- Participante vê somente o próprio histórico; professor pode ver estatísticas e filtrar por participante. E-mails não são expostos nas tabelas de desempenho. O resultado é calculado no servidor a partir do gabarito congelado em cada questão, nunca de pontos enviados pelo navegador.
- Participantes autenticados jogam com casos aprovados no servidor. Visitantes continuam com o acervo demonstrativo local e não geram registros remotos. Esta distinção é explícita na tela.

## Migração concreta para aprovação

Arquivo: `supabase/migrations/20261104191401_oral_challenge_accounts.sql`.

Cria somente tabelas com prefixo `occ_`, funções públicas com prefixo `occ_`, schema privado `occ_private` e bucket privado `occ-clinical`. Ativa RLS e concede apenas permissões necessárias. Funções privilegiadas ficam no schema não exposto e possuem validações de identidade; as funções públicas são wrappers `SECURITY INVOKER`.

O projeto existente possui `on_auth_user_created` chamando `private.handle_new_user()`, que cadastra novos usuários como pacientes/profissionais de outro aplicativo. Para evitar que participantes do Oral Cancer Challenge gerem prontuários indevidos, a migração **recria esse gatilho com a mesma função e uma condição adicional**: executá-lo somente quando `raw_user_meta_data.app` for diferente de `oral-cancer-challenge`. Cadastros deste app enviam essa identificação. O marcador **não concede privilégios**; permissões de professor dependem do e-mail verificado na tabela privada. O gatilho anterior continua funcionando para cadastros dos demais apps. Nenhuma tabela anterior, conta ou prontuário é apagado.

A verificação automática de aprovação bloqueou essa alteração compartilhada. É necessária autorização explícita para essa modificação, ou a escolha de um projeto separado dedicado ao aplicativo. Não tentar aplicar por outro canal sem essa autorização.

## Ativação após aprovação

1. Aplicar a migração versionada ao projeto escolhido e verificar advisors/RLS. Fazer exportação/backup das definições do gatilho anterior antes da aplicação.
2. Criar `.env.local` (ignorado pelo Git) com `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`. Somente chave pública; nunca `service_role` no navegador.
3. No painel Supabase Auth → URL Configuration, adicionar **sem remover as URLs dos outros aplicativos** as URLs de desenvolvimento `http://127.0.0.1:5173/` e `http://localhost:5173/`. Para publicação futura, adicionar a URL HTTPS real. O projeto usa PKCE; links devem ser abertos no navegador que iniciou o fluxo.
4. Conferir confirmação de e-mail, cadastro habilitado, política de senha (mínimo recomendado de 12 caracteres) e limites do serviço de e-mail. Configurar SMTP próprio para entrega a participantes externos quando necessário; não contratar serviços pagos sem autorização.
5. Autorizar o e-mail do titular por operação administrativa privada. O titular cadastra e confirma seu e-mail autorizado; autentica, abre Área do professor e importa o acervo como rascunhos. Revisa os dados e aprova pelo menos dez casos para habilitar partidas autenticadas.
6. Verificar cadastro e recuperação com caixas de e-mail reais do titular; esses testes não podem ser certificados somente com mocks ou PostgreSQL local.

O envio gratuito padrão do Supabase possui restrições de destinatários e de taxa. A entrega de e-mails precisa ser validada no projeto e pode depender de SMTP. A ferramenta disponível não expõe configuração de URLs/SMTP do Auth; ela precisa ser conferida no painel do projeto.

## Testes e limites

Testes locais executam as políticas em PostgreSQL embutido (PGlite), com schemas Auth/Storage simulados, verificando que participantes não se promovem, não criam casos, não leem outros participantes, não enviam pontos arbitrários e não reescrevem respostas. Também verificam histórico após arquivamento, banco insuficiente, armazenamento privado e aprovação condicionada.

Testes de interface cobrem cadastro, confirmação das senhas, recuperação e atualização de senha. Eles simulam a API Auth e não comprovam entrega real de mensagens, redirects reais ou autenticação no projeto remoto. Até a ativação, as telas locais informam que as contas não estão configuradas e mantêm o treino visitante funcionando.

O dashboard inicial limita consultas a 500 partidas / 5.000 questões e respostas. Não inclui ainda matriz de confusão, exportação, turmas, convites de novos professores ou pesquisa. Históricos preservam snapshots do gabarito, opções e versão da época da partida. A sessão cloud iniciada e abandonada aparece como em andamento; retomada após recarregar não está implementada nesta entrega.

Os arquivos originais do acervo inicial continuam no protótipo local para o modo visitante/importação. Não publicar esse protótipo estático como se tivesse a proteção do bucket privado; uma eventual publicação deve retirar o acervo do diretório público ou restringir o modo demonstrativo conforme a política de uso aprovada.

Referências: [Supabase Auth](https://supabase.com/docs/reference/javascript/auth-signup), [recuperação de senha](https://supabase.com/docs/reference/javascript/auth-resetpasswordforemail), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [Storage privado](https://supabase.com/docs/guides/storage/serving/downloads).

## Resultado da verificação desta entrega

- `npm test`: **21 testes aprovados**, incluindo PostgreSQL/RLS real em PGlite e formulários Auth com API simulada.
- `npm run build`: **aprovado**.
- Auditoria de dependências na instalação: nenhuma vulnerabilidade conhecida.
- Projeto remoto reativado e consultado como `ACTIVE_HEALTHY`, mas migração OCC rejeitada pela revisão automática e não aplicada.
- Não há `.env.local` ativando contas contra um banco ainda não migrado. A chave obtida foi apenas a pública; nenhuma chave privilegiada foi adicionada ao código.
- Chrome em viewport de 390 px: cadastro com quatro campos, aviso de configuração pendente e submit desabilitado; área de professor exige conta e não expõe upload sem autorização. Sem rolagem horizontal nas duas telas.

## Concessão privada do acesso docente

O repositório não contém o e-mail real do professor. Após autorização e aplicação da migração, o responsável executa no SQL Editor autenticado uma concessão usando o e-mail confirmado. Exemplo fictício (substituir privadamente):

```sql
insert into occ_private.teacher_emails(email)
values (lower('professor@example.invalid'))
on conflict (email) do nothing;
```

Na máquina original, a concessão solicitada pelo titular está guardada em `supabase/local/teacher-email.sql`, pasta ignorada pelo Git. Esse arquivo não foi aplicado ao projeto remoto e não deve ser publicado. A validação de professor exige e-mail confirmado; o endereço de exemplo não concede acesso a um usuário real.
