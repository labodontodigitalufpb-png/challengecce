# Contas, recuperação e acesso de professor

## Ampliação das formações em 26/11/2026

O cadastro e os filtros do professor oferecem nove opções. “Aluno de graduação” passou a “Aluno de graduação em odontologia”, preservando seu código existente. Acrescentados aluno de graduação em medicina, técnico em saúde bucal, médico, cirurgião de cabeça e pescoço e otorrinolaringologista. Todas permitem seleção múltipla e possuem tradução em inglês e espanhol.

Migração `20261126131951_occ_expand_professional_categories.sql` aplicada e função Edge `occ-account` versão 3 ativa. A validação aceita as nove opções e mais de quatro marcações simultâneas. Sem mudança nas permissões. Validação: 55 testes e build aprovados; inserção transacional das nove opções aceita no banco remoto e revertida integralmente.

## Formação, experiência e limpeza em 26/11/2026

Cadastro exige uma ou mais formações (graduação, dentista sem especialização, especialista em diagnóstico oral e especialista em áreas não afins) e uma faixa de experiência após a graduação. A última faixa é “21 anos ou mais”, incluindo exatamente 21 anos. Os valores são códigos estáveis; rótulos disponíveis em português, espanhol e inglês. A formação declarada nunca concede acesso de professor.

A migração `20261126130845_occ_participant_background.sql` acrescentou `professional_categories` e `professional_experience` ao perfil OCC, com restrições de valores e as políticas de privacidade existentes. Somente a função de criação de perfis OCC foi atualizada; o gatilho do outro aplicativo permanece intacto. A função Edge `occ-account` versão 2 exige e valida os campos antes de criar a conta.

Na aba Desempenho da área do professor, o cadastro dos participantes mostra formação e experiência mesmo sem partidas. O filtro de formação aceita várias marcações (qualquer uma das marcadas); a experiência aceita uma faixa. Os filtros também restringem as estatísticas e partidas exibidas.

Limpeza autorizada explicitamente: 63 contas antigas de participantes excluídas, com revogação de sessões/refresh tokens. Não havia partidas associadas. Preservados uma conta de professor, 23 casos clínicos e três perfis do outro aplicativo. A operação pontual `scripts/reset-participants-20261126.sql` possui corte temporal e verificações de vínculos/contagens, não deve ser executada novamente.

Verificação: 53 testes aprovados, incluindo RLS, campos inválidos, seleção múltipla, filtros e limpeza com dados simulados. Build aprovado. Cadastro técnico remoto comprovou login imediato, persistência de várias formações e experiência, ausência de privilégio docente e isolamento do perfil. A conta técnica foi desconectada e excluída; a contagem final de participantes ficou em zero. Advisors sem novos avisos em relação ao estado anterior. Chrome isolado em 390 px confirmou quatro checkboxes, cinco faixas e ausência de rolagem horizontal em português e inglês.


## Registro dos treinos em 26/11/2026

A migração `occ_record_training` habilitou os 23 casos existentes como acervo educacional (`training_only`), sem marcar publicação ou confirmação histopatológica. Participantes conectados passam a iniciar todas as partidas no servidor. Quando há menos de dez casos aprovados ativos, o sorteio usa dez casos distintos do acervo de treino. O gabarito e os distratores ficam no banco, e as respostas são validadas pela RPC existente, sem aceitar pontos do navegador.

O histórico mantém a mesma proteção: participante consulta apenas seus dados; professor autorizado consulta o conjunto e filtra por participante. Visitantes continuam com treino local. Resultados locais anteriores não podem ser recuperados.

Validação: 43 testes aprovados e build aprovado. A verificação remota transacional iniciou uma partida com identidade de participante, registrou dez respostas corretas, confirmou a conclusão e negou leitura a outra identidade. A transação foi revertida, sem deixar partidas técnicas. Advisors sem novos avisos em relação ao estado anterior.


## Cadastro simplificado ativado com autorização em 06/11/2026

Após autorização explícita do responsável, a migração `occ_simple_accounts` foi aplicada ao projeto compartilhado e a função Edge `occ-account` foi publicada (versão 1, ACTIVE). O frontend foi publicado na Vercel como `dpl_8o7VAuVYqsDEwRy9QhT8QtLUQLae`, READY no domínio principal.

- Participantes criam uma conta com nome, e-mail e senha e entram imediatamente, sem e-mail de confirmação. O endpoint cria somente contas novas com o marcador OCC; contas existentes não têm a senha alterada por uma nova tentativa de cadastro.
- E-mails reservados a professores são recusados no cadastro público. A concessão docente continua administrativa e validada no servidor.
- A definição de senha sem e-mail exige um link individual emitido administrativamente: token aleatório de 256 bits, armazenado no banco somente como hash SHA-256, com validade e consumo atômico de uso único. A conta-alvo vem do registro privado, não dos dados recebidos do navegador. Falha após o consumo exige outro link.
- O token fica no fragmento da URL e é removido do endereço ao abrir a tela. Chaves administrativas ficam somente no ambiente da função Edge. O endpoint valida a entrada e limita tentativas por origem de rede/destinatário e um total diário de cadastros.
- Duas tabelas privadas com RLS e três RPCs `SECURITY INVOKER` são acessíveis somente pelo papel de servidor. Os avisos informativos do advisor sobre RLS sem políticas são intencionais: não há acesso para `anon`/`authenticated`. O aviso preexistente de proteção contra senhas vazadas desativada permanece.
- A configuração global de confirmação, o Site URL e os redirects dos outros aplicativos não foram modificados. A nova senha de uma conta existente também vale nos aplicativos que compartilham a mesma conta Auth, conforme informado e autorizado pelo responsável.

Verificação: 40 testes locais aprovados e build aprovado. Teste remoto com conta técnica temporária comprovou cadastro já confirmado, criação de perfil OCC, login imediato e ausência de permissão de professor; um link técnico permitiu trocar a senha, rejeitou reutilização e a nova senha autenticou. A conta técnica foi excluída após logout. O formulário publicado abriu “Criar nova senha” em Chrome isolado de 390 px, com dois campos de senha, remoção do token da URL e sem rolagem horizontal. O link real do professor foi emitido com validade de duas horas e permanece sem uso até ser aberto e enviado pelo titular. Nenhuma senha do titular foi escolhida, consultada ou alterada pelo agente.

A primeira ativação havia sido rejeitada pela revisão automática por exigir autorização específica no banco compartilhado. A aprovação explícita subsequente permitiu aplicar a mesma migração. As seções abaixo registram o histórico anterior.

## Atualização em 06/11/2026

O responsável autorizou explicitamente a alteração no Supabase compartilhado. A migração `oral_challenge_accounts` foi aplicada ao projeto `bdgrkiffzhrfzmfflgmd`. O gatilho anterior e sua função foram copiados para `supabase/local/auth-backup-20261106.json` (ignorado pelo Git) antes da aplicação.

Verificação remota: as seis tabelas OCC têm RLS habilitada, o bucket é privado e as quantidades de perfis/pacientes/profissionais anteriores permaneceram iguais. Um teste transacional de inserção em `auth.users` comprovou a criação do perfil OCC sem prontuário e a manutenção do cadastro do outro aplicativo; a transação foi revertida integralmente. O participante não recebeu acesso de professor. Nenhum e-mail foi enviado no teste.

Cadastro por e-mail está habilitado e exige confirmação. `.env.local` e as duas variáveis de produção da Vercel foram configurados apenas com URL e chave pública. Os 21 testes passaram e a compilação foi aprovada. Após autorização explícita para configurar e publicar na Vercel, o deploy `dpl_6iAsPzmGn3gTeyAUeCADqcqjJWfb` ficou READY no domínio de produção. Verificação em navegador isolado de 390 px: quatro campos de cadastro, botão habilitado, ausência do aviso de configuração pendente e ausência de rolagem horizontal. As 23 fotografias responderam como imagens válidas.

Ainda pendente: conferir no painel Supabase Auth → URL Configuration se `https://challengecce.vercel.app/` consta em Redirect URLs, adicionando-a sem remover URLs existentes e sem substituir o Site URL do outro aplicativo. A ferramenta Supabase disponível não expõe edição/leitura dessa configuração nem de SMTP. A entrega real e o retorno do e-mail de confirmação não foram testados; não foi criada uma conta real. As seções abaixo registram a entrega anterior e sua autorização então pendente.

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

## Cadastro atualizado em 02/12/2026

Campo Sexo de escolha única (Masculino, Feminino, Outros) obrigatório no novo formulário, armazenado no perfil e exibido apenas ao próprio participante/professores conforme RLS existente. Perfis antigos mantêm sexo nulo. Tempo de graduação oferece Ainda graduando, Até 5 anos, Entre 6 e 10 anos, De 11 a 20 anos, 21 anos ou mais; o código legado none continua válido e exibido como Não tem, sem reclassificação automática. A API aceita ausência de sexo para compatibilidade com o frontend anteriormente publicado, mas valida valores fornecidos. Migração occ_registration_sex_graduation aplicada e função occ-account versão 4 ativa. Interface e traduções atualizadas localmente, ainda sem republicação do frontend. Validação: 58 testes e TypeScript aprovados.

Publicação concluída em 02/12/2026: versão atual disponível em https://challengecce.vercel.app, com 113 fotografias, partidas de 20 questões e os novos campos do cadastro. Acervo ampliado habilitado no banco para participantes conectados; fotografias preservadas fora do GitHub. Registros anteriores de pendência de publicação acima são históricos.

Atualização publicada em 02/12/2026: cadastro com Região (Brasil, América Latina excetuando Brasil, América do Norte, Ásia, Oceania). Filtros de desempenho por participante, formação, tempo de graduação, sexo e região combinados; sexo/região incluem Não informado. Migração occ_participant_region aplicada e serviço occ-account v5 ativo. Cadastros antigos preservam região nula. Validação: 62 testes, TypeScript, build remoto e verificação de produção aprovados.
