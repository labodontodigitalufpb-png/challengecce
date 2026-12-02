// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { beforeAll, afterAll, describe, it, expect } from 'vitest';
let db:PGlite;
const teacher='10000000-0000-0000-0000-000000000001',student='10000000-0000-0000-0000-000000000002',other='10000000-0000-0000-0000-000000000003';
const login=async(id:string)=>{await db.exec(`reset role;select set_config('request.jwt.claim.sub','${id}',false);set role authenticated;`);};
const query=async(sql:string)=>{const r=await db.query<Record<string,unknown>>(sql);return r.rows;};
beforeAll(async()=>{
 db=new PGlite();await db.exec(`create role authenticated;create role anon;create schema auth;create schema storage;
 create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,raw_user_meta_data jsonb);
 create schema private;create table private.legacy_signups(id uuid);
 create function private.handle_new_user() returns trigger language plpgsql security definer set search_path='' as $$ begin insert into private.legacy_signups values(new.id);return new;end $$;
 create trigger on_auth_user_created after insert on auth.users for each row execute function private.handle_new_user();
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema auth to authenticated;grant execute on function auth.uid() to authenticated;
 create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
 create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text);alter table storage.objects enable row level security;
 grant usage on schema storage to authenticated;grant select,insert,delete on storage.objects to authenticated;`);
 await db.exec(readFileSync('supabase/migrations/20261104191401_oral_challenge_accounts.sql','utf8'));
 await db.exec(readFileSync('supabase/migrations/20261126130845_occ_participant_background.sql','utf8'));
 await db.exec(readFileSync('supabase/migrations/20261126131951_occ_expand_professional_categories.sql','utf8'));
 await db.exec("insert into occ_private.teacher_emails(email) values ('professor@example.test')");
 await db.query(`insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values($1,'professor@example.test',now(),'{}'),($2,'student@example.test',now(),'{"role":"teacher","display_name":"Estudante","app":"oral-cancer-challenge"}'),($3,'other@example.test',now(),'{}')`,[teacher,student,other]);
},30000);
afterAll(async()=>{await db.close();});
describe.sequential('PostgreSQL — autenticação, RLS e pontuação',()=>{
 it('preserva cadastros do outro app e evita registrar participantes OCC como pacientes',async()=>{
  await db.exec('reset role');
  expect(await query(`select * from private.legacy_signups where id='${student}'`)).toHaveLength(0);
  expect(await query(`select * from private.legacy_signups where id='${other}'`)).toHaveLength(1);
 });
 it('metadata não concede acesso de professor; somente e-mail confirmado autorizado',async()=>{
  await login(student);expect(await query('select public.occ_is_teacher() as allowed')).toEqual([{allowed:false}]);
  await login(teacher);expect(await query('select public.occ_is_teacher() as allowed')).toEqual([{allowed:true}]);
 });
 it('participantes não criam casos e não alteram o perfil de outros usuários',async()=>{
  await login(student);
  await expect(db.exec(`insert into public.occ_cases(code,category_id,description,justification,histopathology,source,credit,image_path,distractors,created_by) values('bad','A1','d','j','h','s','c','x',array['A2','B1','B2'],'${student}')`)).rejects.toThrow();
  expect(await query(`select * from public.occ_profiles where id='${teacher}'`)).toHaveLength(0);
  await expect(db.exec(`insert into public.occ_profiles(id,display_name) values('${teacher}','Ataque')`)).rejects.toThrow();
 });
 it('professor pode adicionar casos; publicação exige autorização e histopatologia confirmada',async()=>{
  await login(teacher);
  await db.exec(`insert into public.occ_cases(code,category_id,description,justification,histopathology,source,credit,image_path,distractors,created_by) values('draft','A1','d','j','pendente','s','c','draft.jpg',array['A2','B1','B2'],'${teacher}')`);
  await expect(db.exec(`update public.occ_cases set published=true where code='draft'`)).rejects.toThrow();
  await db.exec(`insert into public.occ_cases(code,category_id,description,justification,histopathology,histopath_confirmed,source,credit,image_path,distractors,created_by,educational_authorized,published) select 'CASE-'||i,'A1','d','j','confirmado',true,'s','c','image-'||i||'.jpg',array['A2','B1','B2'],'${teacher}',true,true from generate_series(1,10) i`);
  await login(student);expect(await query('select * from public.occ_cases')).toHaveLength(10);
 });
 it('storage privado nega upload ao aluno e leitura de rascunhos',async()=>{
  await login(teacher);await db.exec(`insert into storage.objects(bucket_id,name) values('occ-clinical','draft.jpg'),('occ-clinical','image-1.jpg')`);
  await login(student);expect(await query('select name from storage.objects')).toEqual([{name:'image-1.jpg'}]);
  await expect(db.exec(`insert into storage.objects(bucket_id,name) values('occ-clinical','attack.jpg')`)).rejects.toThrow();
 });
 it('servidor valida respostas; aluno não forja pontos nem altera respostas e histórico sobrevive à remoção',async()=>{
  await login(student);const result=await query('select public.occ_start_game() as payload');
  const payload=result[0].payload as {session_id:string;questions:{id:string;options:string[];case:{id:string}}[]};expect(payload.questions).toHaveLength(10);
  const q=payload.questions[0];
  await expect(db.exec(`insert into public.occ_game_answers(question_id,selected,correct,elapsed_ms) values('${q.id}','A1',true,100)`)).rejects.toThrow();
  await expect(db.query('select public.occ_answer_question($1,$2,$3)',[q.id,'B7',100])).rejects.toThrow('Resposta inválida');
  await db.query('select public.occ_answer_question($1,$2,$3)',[q.id,'A1',1200]);
  const repeated=await query(`select public.occ_answer_question('${q.id}','A2',1) as answer`);expect((repeated[0].answer as {selected:string}).selected).toBe('A1');
  await login(other);expect(await query('select * from public.occ_game_sessions')).toHaveLength(0);expect(await query('select * from public.occ_game_answers')).toHaveLength(0);
  await expect(db.query('select public.occ_answer_question($1,$2,$3)',[q.id,'A1',100])).rejects.toThrow('Acesso negado');
  await login(teacher);await db.query('update public.occ_cases set archived=true where id=$1',[q.case.id]);expect((await query('select * from public.occ_game_answers')).length).toBe(1);
  await login(student);expect(await query('select * from public.occ_cases')).toHaveLength(9);await expect(db.exec('select public.occ_start_game()')).rejects.toThrow('dez casos');
 });
});


describe.sequential('Treino educacional gravado',()=>{
 it('grava o acervo demonstrativo sem confirmar histopatologia, valida respostas e permite visão docente',async()=>{
  await db.exec('reset role');
  await db.exec(readFileSync('supabase/migrations/20261126121809_occ_record_training.sql','utf8'));
  await login(student);
  const payload=(await query('select public.occ_start_game() as payload'))[0].payload as {session_id:string;questions:{id:string;case:{category_id:string;training_only:boolean;histopath_confirmed:boolean;published:boolean}}[]};
  expect(payload.questions).toHaveLength(10);
  expect(payload.questions.every(q=>q.case.training_only&&!q.case.histopath_confirmed&&!q.case.published)).toBe(true);
  for(const q of payload.questions)await db.query('select public.occ_answer_question($1,$2,$3)',[q.id,q.case.category_id,1200]);
  expect(await query(`select finished_at is not null as done from public.occ_game_sessions where id='${payload.session_id}'`)).toEqual([{done:true}]);
  await login(other);
  expect(await query(`select * from public.occ_game_sessions where id='${payload.session_id}'`)).toHaveLength(0);
  await expect(db.query('select public.occ_answer_question($1,$2,$3)',[payload.questions[0].id,'A1',10])).rejects.toThrow('Acesso negado');
  await login(teacher);
  expect(await query(`select * from public.occ_game_answers a join public.occ_game_questions q on q.id=a.question_id where q.session_id='${payload.session_id}'`)).toHaveLength(10);
  await login('');
  await expect(db.exec('select public.occ_start_game()')).rejects.toThrow('Autenticação necessária');
 });
});

it('armazena formação múltipla e experiência com leitura restrita e validação no banco',async()=>{
 await db.exec('reset role');
 const participant='10000000-0000-0000-0000-000000000004';
 await db.query(`insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values($1,'background@example.test',now(),$2)`,[participant,JSON.stringify({app:'oral-cancer-challenge',display_name:'Perfil de teste',professional_categories:['general_dentist','other_specialist'],professional_experience:'21_plus'})]);
 await login(participant);
 const own=await query('select professional_categories,professional_experience from public.occ_profiles');
 expect(own).toEqual([{professional_categories:['general_dentist','other_specialist'],professional_experience:'21_plus'}]);
 expect(await query('select public.occ_is_teacher() as allowed')).toEqual([{allowed:false}]);
 await expect(db.query('update public.occ_profiles set professional_categories=$1 where id=$2',[['teacher'],participant])).rejects.toThrow();
 await expect(db.query('update public.occ_profiles set professional_experience=$1 where id=$2',['invalid',participant])).rejects.toThrow();
 await login(student);expect(await query(`select id from public.occ_profiles where id='${participant}'`)).toHaveLength(0);
 await login(teacher);expect(await query(`select professional_experience from public.occ_profiles where id='${participant}'`)).toEqual([{professional_experience:'21_plus'}]);
 await db.exec('reset role');
});
it('aceita no banco as cinco novas profissões em conjunto e preserva o código de graduação existente',async()=>{
 await db.exec('reset role');
 const options=['undergraduate','medical_undergraduate','oral_health_technician','physician','head_neck_surgeon','otolaryngologist'];
 await db.query('update public.occ_profiles set professional_categories=$1 where id=$2',[options,student]);
 await login(student);
 expect((await query('select professional_categories from public.occ_profiles'))[0].professional_categories).toEqual(options);
 expect(await query('select public.occ_is_teacher() as allowed')).toEqual([{allowed:false}]);
 await db.exec('reset role');
});

it('usa vinte questões nas novas partidas e preserva a conclusão das partidas antigas',async()=>{
 await login(student);
 const old=(await query('select public.occ_start_game() as payload'))[0].payload as {session_id:string;questions:{id:string;case:{category_id:string}}[]};
 expect(old.questions).toHaveLength(10);
 await db.exec('reset role');
 await db.exec(readFileSync('supabase/migrations/20261202142306_occ_twenty_questions.sql','utf8'));
 await login(student);
 for(const q of old.questions)await db.query('select public.occ_answer_question($1,$2,$3)',[q.id,q.case.category_id,100]);
 expect(await query(`select finished_at is not null as done from public.occ_game_sessions where id='${old.session_id}'`)).toEqual([{done:true}]);
 const next=(await query('select public.occ_start_game() as payload'))[0].payload as typeof old;
 expect(next.questions).toHaveLength(20);
 expect(new Set(next.questions.map(q=>q.id)).size).toBe(20);
 for(const q of next.questions.slice(0,19))await db.query('select public.occ_answer_question($1,$2,$3)',[q.id,q.case.category_id,100]);
 expect(await query(`select finished_at is not null as done from public.occ_game_sessions where id='${next.session_id}'`)).toEqual([{done:false}]);
 const last=next.questions[19];await db.query('select public.occ_answer_question($1,$2,$3)',[last.id,last.case.category_id,100]);
 expect(await query(`select finished_at is not null as done from public.occ_game_sessions where id='${next.session_id}'`)).toEqual([{done:true}]);
});

it('armazena sexo e ainda graduando preservando perfis antigos e as permissões',async()=>{
 await db.exec('reset role');
 await db.exec(readFileSync('supabase/migrations/20261202142951_occ_registration_sex_graduation.sql','utf8'));
 const id='10000000-0000-0000-0000-000000000099';
 await db.query(`insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values($1,'sex-test@example.test',now(),$2)`,[id,JSON.stringify({app:'oral-cancer-challenge',sex:'other',professional_categories:['undergraduate'],professional_experience:'undergraduate'})]);
 expect(await query(`select sex,professional_experience from public.occ_profiles where id='${id}'`)).toEqual([{sex:'other',professional_experience:'undergraduate'}]);
 expect(await query(`select sex from public.occ_profiles where id='${student}'`)).toEqual([{sex:null}]);
 await expect(db.exec(`update public.occ_profiles set sex='invalid' where id='${id}'`)).rejects.toThrow();
 await login(other);expect(await query(`select * from public.occ_profiles where id='${id}'`)).toHaveLength(0);
 await login(teacher);expect(await query(`select sex from public.occ_profiles where id='${id}'`)).toEqual([{sex:'other'}]);
});

it('armazena região sem inferir cadastros antigos e preserva isolamento dos participantes',async()=>{
 await db.exec('reset role');
 await db.exec(readFileSync('supabase/migrations/20261202144332_occ_participant_region.sql','utf8'));
 const id='10000000-0000-0000-0000-000000000098';
 await db.query(`insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values($1,'region-test@example.test',now(),$2)`,[id,JSON.stringify({app:'oral-cancer-challenge',sex:'female',region:'brazil',professional_categories:['undergraduate'],professional_experience:'undergraduate'})]);
 expect(await query(`select region,sex from public.occ_profiles where id='${id}'`)).toEqual([{region:'brazil',sex:'female'}]);
 expect(await query(`select region from public.occ_profiles where id='${student}'`)).toEqual([{region:null}]);
 await expect(db.exec(`update public.occ_profiles set region='invalid' where id='${id}'`)).rejects.toThrow();
 await login(other);expect(await query(`select * from public.occ_profiles where id='${id}'`)).toHaveLength(0);
 await login(teacher);expect(await query(`select region from public.occ_profiles where id='${id}'`)).toEqual([{region:'brazil'}]);
});
