-- Novas partidas têm 20 questões; partidas antigas terminam conforme seu próprio tamanho.
alter table public.occ_game_questions drop constraint occ_game_questions_position_check;
alter table public.occ_game_questions add constraint occ_game_questions_position_check check(position between 1 and 20);

create or replace function occ_private.start_game() returns jsonb language plpgsql security definer set search_path='' as $$
declare sid uuid; c record; pos integer:=0; result jsonb:='[]'; opts text[]; qid uuid; use_training boolean;
begin
 if auth.uid() is null then raise exception 'Autenticação necessária';end if;
 use_training := (select count(*) from public.occ_cases where published and educational_authorized and not archived)<20;
 if (select count(*) from public.occ_cases where educational_authorized and not archived and ((use_training and training_only) or (not use_training and published)))<20 then raise exception 'São necessários vinte casos disponíveis para treino';end if;
 insert into public.occ_game_sessions(user_id) values(auth.uid()) returning id into sid;
 for c in select * from (select *,row_number() over(partition by category_id order by random()) as round from public.occ_cases where educational_authorized and not archived and ((use_training and training_only) or (not use_training and published))) pool order by round,random() limit 20 loop
  pos:=pos+1;
  select array_agg(x order by random()) into opts from unnest(array[c.category_id]||c.distractors) x;
  insert into public.occ_game_questions(session_id,position,case_id,snapshot,options) values(sid,pos,c.id,to_jsonb(c)-'created_by',opts) returning id into qid;
  result:=result||jsonb_build_array(jsonb_build_object('id',qid,'case',to_jsonb(c)-'created_by','options',opts));
 end loop;
 return jsonb_build_object('session_id',sid,'questions',result);
end $$;

create or replace function occ_private.answer_question(p_question uuid,p_selected text,p_elapsed integer) returns jsonb language plpgsql security definer set search_path='' as $$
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
 if (select count(*) from public.occ_game_answers ans join public.occ_game_questions qq on qq.id=ans.question_id where qq.session_id=s.id)= (select count(*) from public.occ_game_questions where session_id=s.id) then update public.occ_game_sessions set finished_at=now() where id=s.id;end if;
 return to_jsonb(a);
end $$;
