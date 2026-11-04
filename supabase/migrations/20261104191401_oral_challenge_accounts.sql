-- Dedicated OCC tables: does not alter unrelated project data.
create schema if not exists occ_private;
revoke all on schema occ_private from public;
grant usage on schema occ_private to authenticated;
create table occ_private.teacher_emails(email text primary key check(email=lower(email)));
-- Grant the first professor separately through a private administrative SQL operation.
create function occ_private.is_teacher() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users u join occ_private.teacher_emails t on lower(u.email)=t.email where u.id=(select auth.uid()) and u.email_confirmed_at is not null);
$$;
revoke all on function occ_private.is_teacher() from public;
grant execute on function occ_private.is_teacher() to authenticated;
create function public.occ_is_teacher() returns boolean language sql stable security invoker set search_path='' as $$ select occ_private.is_teacher(); $$;
revoke all on function public.occ_is_teacher() from public;
grant execute on function public.occ_is_teacher() to authenticated;

create table public.occ_profiles(id uuid primary key references auth.users(id) on delete cascade, display_name text not null check(length(display_name) between 1 and 100), professional_profile text not null default 'Não informado', created_at timestamptz not null default now());
alter table public.occ_profiles enable row level security;
grant select,insert,update on public.occ_profiles to authenticated;
create policy profiles_read on public.occ_profiles for select to authenticated using(id=(select auth.uid()) or (select occ_private.is_teacher()));
create policy profiles_insert on public.occ_profiles for insert to authenticated with check(id=(select auth.uid()));
create policy profiles_update on public.occ_profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));

create table public.occ_cases(
 id uuid primary key default gen_random_uuid(), code text not null unique check(length(code) between 1 and 80),
 category_id text not null check(category_id in ('A1','A2','B1','B2','B3','B4','B5','B6','B7')),
 description text not null check(length(description)>0), justification text not null check(length(justification)>0),
 histopathology text not null check(length(histopathology)>0), histopath_confirmed boolean not null default false, source text not null, credit text not null,
 educational_authorized boolean not null default false,
 distractors text[] not null check(cardinality(distractors)=3),
 image_path text not null unique, published boolean not null default false, archived boolean not null default false,
 answer_version integer not null default 1 check(answer_version>0),
 created_by uuid not null references auth.users(id), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check(not published or (educational_authorized and histopath_confirmed)), check(not(category_id=any(distractors))),
 check(distractors[1]<>distractors[2] and distractors[1]<>distractors[3] and distractors[2]<>distractors[3]),
 check(distractors <@ array['A1','A2','B1','B2','B3','B4','B5','B6','B7']::text[])
);
create index occ_cases_live_category on public.occ_cases(category_id) where published and educational_authorized and not archived;
alter table public.occ_cases enable row level security;
grant select,insert,update on public.occ_cases to authenticated;
create policy cases_read on public.occ_cases for select to authenticated using((published and educational_authorized and not archived) or (select occ_private.is_teacher()));
create policy cases_insert on public.occ_cases for insert to authenticated with check((select occ_private.is_teacher()) and created_by=(select auth.uid()));
create policy cases_update on public.occ_cases for update to authenticated using((select occ_private.is_teacher())) with check((select occ_private.is_teacher()));
-- No DELETE policy: removing means archive, preserving question snapshots.
create table public.occ_audit_logs(id bigint generated always as identity primary key, actor_id uuid, case_id uuid, action text not null, happened_at timestamptz not null default now(), previous jsonb, current jsonb);
alter table public.occ_audit_logs enable row level security;
grant select on public.occ_audit_logs to authenticated;
create policy audit_read on public.occ_audit_logs for select to authenticated using((select occ_private.is_teacher()));
create function occ_private.audit_case() returns trigger language plpgsql security definer set search_path='' as $$ begin
 if TG_OP='UPDATE' then
  new.updated_at=now();new.created_by=old.created_by;new.created_at=old.created_at;
  if new.category_id<>old.category_id or new.distractors<>old.distractors or new.justification<>old.justification then new.answer_version=old.answer_version+1;else new.answer_version=old.answer_version;end if;
 end if;
 insert into public.occ_audit_logs(actor_id,case_id,action,previous,current) values(auth.uid(),new.id,TG_OP,case when TG_OP='UPDATE' then to_jsonb(old) else null end,to_jsonb(new));return new;
 end $$;
revoke all on function occ_private.audit_case() from public;
create trigger occ_case_audit before insert or update on public.occ_cases for each row execute function occ_private.audit_case();

create table public.occ_game_sessions(id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id), started_at timestamptz not null default now(), finished_at timestamptz);
create index occ_game_user_time on public.occ_game_sessions(user_id,started_at desc);
create table public.occ_game_questions(id uuid primary key default gen_random_uuid(),session_id uuid not null references public.occ_game_sessions(id), position integer not null check(position between 1 and 10),case_id uuid not null references public.occ_cases(id),snapshot jsonb not null,options text[] not null,unique(session_id,position),unique(session_id,case_id));
create table public.occ_game_answers(question_id uuid primary key references public.occ_game_questions(id),selected text not null,correct boolean not null,elapsed_ms integer not null check(elapsed_ms>=0),answered_at timestamptz not null default now());
alter table public.occ_game_sessions enable row level security;
alter table public.occ_game_questions enable row level security;
alter table public.occ_game_answers enable row level security;
grant select on public.occ_game_sessions,public.occ_game_questions,public.occ_game_answers to authenticated;
create policy sessions_read on public.occ_game_sessions for select to authenticated using(user_id=(select auth.uid()) or (select occ_private.is_teacher()));
create policy questions_read on public.occ_game_questions for select to authenticated using(exists(select 1 from public.occ_game_sessions s where s.id=session_id));
create policy answers_read on public.occ_game_answers for select to authenticated using(exists(select 1 from public.occ_game_questions q where q.id=question_id));
-- Mutations of sessions/questions/answers only through checked RPCs; never client-supplied score.
create function occ_private.start_game() returns jsonb language plpgsql security definer set search_path='' as $$
declare sid uuid; c record; pos integer:=0; result jsonb:='[]'; opts text[]; qid uuid;
begin
 if auth.uid() is null then raise exception 'Autenticação necessária';end if;
 if (select count(*) from public.occ_cases where published and educational_authorized and not archived)<10 then raise exception 'São necessários dez casos aprovados distintos';end if;
 insert into public.occ_game_sessions(user_id) values(auth.uid()) returning id into sid;
 for c in select * from (select *,row_number() over(partition by category_id order by random()) as round from public.occ_cases where published and educational_authorized and not archived) pool order by round,random() limit 10 loop
  pos:=pos+1;
  select array_agg(x order by random()) into opts from unnest(array[c.category_id]||c.distractors) x;
  insert into public.occ_game_questions(session_id,position,case_id,snapshot,options) values(sid,pos,c.id,to_jsonb(c)-'created_by',opts) returning id into qid;
  result:=result||jsonb_build_array(jsonb_build_object('id',qid,'case',to_jsonb(c)-'created_by','options',opts));
 end loop;
 return jsonb_build_object('session_id',sid,'questions',result);
end $$;
revoke all on function occ_private.start_game() from public;
grant execute on function occ_private.start_game() to authenticated;
create function public.occ_start_game() returns jsonb language sql security invoker set search_path='' as $$ select occ_private.start_game(); $$;
revoke all on function public.occ_start_game() from public;grant execute on function public.occ_start_game() to authenticated;
create function occ_private.answer_question(p_question uuid,p_selected text,p_elapsed integer) returns jsonb language plpgsql security definer set search_path='' as $$
declare q public.occ_game_questions; s public.occ_game_sessions; a public.occ_game_answers;
begin
 if auth.uid() is null then raise exception 'Autenticação necessária';end if;
 select * into q from public.occ_game_questions where id=p_question;
 select * into s from public.occ_game_sessions where id=q.session_id for update;
 if s.id is null or s.user_id<>auth.uid() then raise exception 'Acesso negado';end if;
 select * into a from public.occ_game_answers where question_id=q.id;
 if a.question_id is not null then return to_jsonb(a);end if;
 if s.finished_at is not null or p_elapsed<0 or p_elapsed>86400000 or p_elapsed is null or not(p_selected=any(q.options)) or p_selected is null then raise exception 'Resposta inválida';end if;
 if exists(select 1 from public.occ_game_questions prev where prev.session_id=s.id and prev.position<q.position and not exists(select 1 from public.occ_game_answers ans where ans.question_id=prev.id)) then raise exception 'Confirme a questão anterior';end if;
 insert into public.occ_game_answers(question_id,selected,correct,elapsed_ms) values(q.id,p_selected,p_selected=q.snapshot->>'category_id',p_elapsed) returning * into a;
 if (select count(*) from public.occ_game_answers ans join public.occ_game_questions qq on qq.id=ans.question_id where qq.session_id=s.id)=10 then update public.occ_game_sessions set finished_at=now() where id=s.id;end if;
 return to_jsonb(a);
end $$;
revoke all on function occ_private.answer_question(uuid,text,integer) from public;
grant execute on function occ_private.answer_question(uuid,text,integer) to authenticated;
create function public.occ_answer_question(p_question uuid,p_selected text,p_elapsed integer) returns jsonb language sql security invoker set search_path='' as $$ select occ_private.answer_question(p_question,p_selected,p_elapsed); $$;
revoke all on function public.occ_answer_question(uuid,text,integer) from public;grant execute on function public.occ_answer_question(uuid,text,integer) to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('occ-clinical','occ-clinical',false,26214400,array['image/jpeg','image/png','image/webp']) on conflict(id) do nothing;
create policy occ_images_read on storage.objects for select to authenticated using(bucket_id='occ-clinical' and ((select occ_private.is_teacher()) or exists(select 1 from public.occ_cases c where c.image_path=name and c.published and c.educational_authorized and not c.archived) or exists(select 1 from public.occ_game_questions q where q.snapshot->>'image_path'=name)));
create policy occ_images_insert on storage.objects for insert to authenticated with check(bucket_id='occ-clinical' and (select occ_private.is_teacher()));
create policy occ_images_delete_orphans on storage.objects for delete to authenticated using(bucket_id='occ-clinical' and (select occ_private.is_teacher()) and not exists(select 1 from public.occ_cases c where c.image_path=name) and not exists(select 1 from public.occ_game_questions q where q.snapshot->>'image_path'=name));
create function occ_private.new_profile() returns trigger language plpgsql security definer set search_path='' as $$ begin
 if new.raw_user_meta_data->>'app' is distinct from 'oral-cancer-challenge' and lower(new.email) not in (select email from occ_private.teacher_emails) then return new;end if;
 insert into public.occ_profiles(id,display_name) values(new.id,left(coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'),''),'Participante'),100));return new;
end $$;
revoke all on function occ_private.new_profile() from public;
create trigger occ_new_profile after insert on auth.users for each row execute function occ_private.new_profile();
insert into public.occ_profiles(id,display_name) select id,left(coalesce(nullif(trim(raw_user_meta_data->>'display_name'),''),'Participante'),100) from auth.users where raw_user_meta_data->>'app'='oral-cancer-challenge' or lower(email) in (select email from occ_private.teacher_emails) on conflict(id) do nothing;

-- Preserve the prior application's signup behavior; OCC signups do not create patient records.
do $$ begin
 if exists(select 1 from pg_trigger where tgname='on_auth_user_created' and tgrelid='auth.users'::regclass) then
  execute 'drop trigger on_auth_user_created on auth.users';
  execute $ddl$create trigger on_auth_user_created after insert on auth.users for each row when (new.raw_user_meta_data->>'app' is distinct from 'oral-cancer-challenge') execute function private.handle_new_user()$ddl$;
 end if;
end $$;
