-- Enable recorded educational training without asserting histopathological confirmation.
alter table public.occ_cases add column training_only boolean not null default false;
create policy cases_training_read on public.occ_cases for select to authenticated
 using(training_only and educational_authorized and not archived);

insert into public.occ_cases(code,category_id,image_path,source,credit,distractors,description,justification,histopathology,educational_authorized,training_only,created_by)
select seed.code,seed.category_id,seed.image_path,seed.source,seed.credit,seed.distractors,
 'Acervo educacional de treino', 'Classificação morfológica fornecida pelo responsável; uso em treino educacional.',
 'Confirmação documental pendente',true,true,
 (select u.id from auth.users u join occ_private.teacher_emails t on lower(u.email)=t.email where u.email_confirmed_at is not null order by u.id limit 1)
from (values
('DOCX-01','B1','/clinical-images/docx-01.jpg','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['B4','B5','B6']),
('DOCX-02','B1','/clinical-images/docx-02.png','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['B4','B5','B6']),
('DOCX-03','B1','/clinical-images/docx-03.jpg','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['B4','B5','B6']),
('DOCX-04','B2','/clinical-images/docx-04.jpeg','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['A2','B6','B3']),
('DOCX-05','B2','/clinical-images/docx-05.png','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['A2','B6','B3']),
('DOCX-06','B2','/clinical-images/docx-06.png','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['A2','B6','B3']),
('DOCX-07','B3','/clinical-images/docx-07.jpeg','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['B4','B7','A1']),
('DOCX-08','B3','/clinical-images/docx-08.jpg','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['B4','B7','A1']),
('DOCX-09','B4','/clinical-images/docx-09.jpeg','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['B1','B3','B7']),
('DOCX-10','B4','/clinical-images/docx-10.jpeg','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['B1','B3','B7']),
('DOCX-11','B5','/clinical-images/docx-11.jpeg','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['B1','B4','A1']),
('DOCX-12','B5','/clinical-images/docx-12.jpg','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['B1','B4','A1']),
('DOCX-13','B6','/clinical-images/docx-13.jpeg','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['B1','B2','B4']),
('DOCX-14','B7','/clinical-images/docx-14.jpeg','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['B4','B3','A2']),
('DOCX-15','B7','/clinical-images/docx-15.jpeg','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['B4','B3','A2']),
('DOCX-16','A2','/clinical-images/docx-16.jpeg','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['B2','B5','B7']),
('DOCX-17','A2','/clinical-images/docx-17.png','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['B2','B5','B7']),
('DOCX-18','A2','/clinical-images/docx-18.png','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['B2','B5','B7']),
('DOCX-19','A2','/clinical-images/docx-19.png','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['B2','B5','B7']),
('DOCX-20','A2','/clinical-images/docx-20.png','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['B2','B5','B7']),
('DOCX-21','A2','/clinical-images/docx-21.png','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['B2','B5','B7']),
('DOCX-22','A2','/clinical-images/docx-22.png','tipos.docx — fornecido pelo administrador','Crédito/autoria não informado',array['B2','B5','B7']),
('ATLAS-A1-01','A1','/clinical-images/atlas-a1-01.jpg','Fotografia fornecida pelo administrador','Crédito/autoria não informado',array['B3','B5','A2'])
) as seed(code,category_id,image_path,source,credit,distractors)
on conflict(code) do nothing;

create or replace function occ_private.start_game() returns jsonb language plpgsql security definer set search_path='' as $$
declare sid uuid; c record; pos integer:=0; result jsonb:='[]'; opts text[]; qid uuid; use_training boolean;
begin
 if auth.uid() is null then raise exception 'Autenticação necessária';end if;
 use_training := (select count(*) from public.occ_cases where published and educational_authorized and not archived)<10;
 if (select count(*) from public.occ_cases where educational_authorized and not archived and ((use_training and training_only) or (not use_training and published)))<10 then raise exception 'São necessários dez casos disponíveis para treino';end if;
 insert into public.occ_game_sessions(user_id) values(auth.uid()) returning id into sid;
 for c in select * from (select *,row_number() over(partition by category_id order by random()) as round from public.occ_cases where educational_authorized and not archived and ((use_training and training_only) or (not use_training and published))) pool order by round,random() limit 10 loop
  pos:=pos+1;
  select array_agg(x order by random()) into opts from unnest(array[c.category_id]||c.distractors) x;
  insert into public.occ_game_questions(session_id,position,case_id,snapshot,options) values(sid,pos,c.id,to_jsonb(c)-'created_by',opts) returning id into qid;
  result:=result||jsonb_build_array(jsonb_build_object('id',qid,'case',to_jsonb(c)-'created_by','options',opts));
 end loop;
 return jsonb_build_object('session_id',sid,'questions',result);
end $$;
