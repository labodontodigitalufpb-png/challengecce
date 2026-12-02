-- One-time reset explicitly authorized on 2026-11-26.
-- Preserve teachers, other apps, clinical cases, and registrations after the cutoff.
begin;
create temporary table occ_reset_targets as
 select p.id from public.occ_profiles p join auth.users u on u.id=p.id
 where p.created_at < '2026-11-26T13:08:45Z'
 and not exists(select 1 from occ_private.teacher_emails t where t.email=lower(u.email));
create temporary table occ_reset_summary as
 select (select count(*) from occ_reset_targets) as participants,
 (select count(*) from public.occ_game_sessions s join occ_reset_targets t on s.user_id=t.id) as games,
 (select count(*) from auth.users u where not exists(select 1 from occ_reset_targets t where t.id=u.id)) as preserved_auth,
 (select count(*) from public.profiles) as other_app_profiles,
 (select count(*) from public.occ_cases) as clinical_cases,
 (select count(*) from auth.users u join occ_private.teacher_emails t on lower(u.email)=t.email) as teachers;
do $$ begin
 if (select participants from occ_reset_summary) <> 63 then raise exception 'Unexpected participant count; inspect before resetting';end if;
 if exists(select 1 from occ_reset_targets t join auth.users u on u.id=t.id
  where u.raw_user_meta_data->>'app' is distinct from 'oral-cancer-challenge')
 or exists(select 1 from occ_reset_targets t join public.profiles p on p.id=t.id)
 or exists(select 1 from occ_reset_targets t join public.occ_cases c on c.created_by=t.id)
 or exists(select 1 from occ_reset_targets t join storage.objects o on o.owner=t.id or o.owner_id=t.id::text)
 then raise exception 'Target has links outside participant data; abort reset';end if;
end $$;
-- Revoke refresh access before deleting accounts and their OCC histories.
delete from auth.refresh_tokens where user_id in (select id::text from occ_reset_targets);
delete from auth.sessions where user_id in (select id from occ_reset_targets);
delete from public.occ_game_answers a using public.occ_game_questions q,public.occ_game_sessions s,occ_reset_targets t
 where a.question_id=q.id and q.session_id=s.id and s.user_id=t.id;
delete from public.occ_game_questions q using public.occ_game_sessions s,occ_reset_targets t
 where q.session_id=s.id and s.user_id=t.id;
delete from public.occ_game_sessions where user_id in (select id from occ_reset_targets);
-- OCC profiles, identities, and password setup tokens cascade from auth.users.
delete from auth.users where id in (select id from occ_reset_targets);
do $$ begin
 if exists(select 1 from public.occ_profiles p join occ_reset_targets t on p.id=t.id)
 or exists(select 1 from auth.users u join occ_reset_targets t on u.id=t.id)
 or (select count(*) from auth.users) <> (select preserved_auth from occ_reset_summary)
 or (select count(*) from public.profiles) <> (select other_app_profiles from occ_reset_summary)
 or (select count(*) from public.occ_cases) <> (select clinical_cases from occ_reset_summary)
 or (select count(*) from auth.users u join occ_private.teacher_emails t on lower(u.email)=t.email) <> (select teachers from occ_reset_summary)
 then raise exception 'Reset verification failed';end if;
end $$;
commit;
select participants as deleted_participants,games as deleted_games,teachers as preserved_teachers,
 clinical_cases as preserved_cases,other_app_profiles as preserved_other_app_profiles from occ_reset_summary;
