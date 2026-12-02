-- Descriptive participant data only; these fields never grant teacher access.
alter table public.occ_profiles
 add column professional_categories text[] not null default '{}'::text[],
 add column professional_experience text,
 add constraint occ_profile_categories_valid check (
  cardinality(professional_categories) <= 4
  and array_position(professional_categories,null) is null
  and professional_categories <@ array['undergraduate','general_dentist','oral_diagnosis_specialist','other_specialist']::text[]
 ),
 add constraint occ_profile_experience_valid check (
  professional_experience is null or professional_experience in ('none','up_to_5','6_to_10','11_to_20','21_plus')
 );

-- Retain existing profile RLS: own profile or an authorized teacher can read.
-- This replaces only OCC's trigger function, leaving the shared Auth trigger intact.
create or replace function occ_private.new_profile() returns trigger
language plpgsql security definer set search_path='' as $$
declare categories text[] := '{}'::text[];
begin
 if new.raw_user_meta_data->>'app' is distinct from 'oral-cancer-challenge'
  and lower(new.email) not in (select email from occ_private.teacher_emails) then return new;end if;
 if new.raw_user_meta_data ? 'professional_categories' then
  if jsonb_typeof(new.raw_user_meta_data->'professional_categories') is distinct from 'array' then
   raise exception 'Invalid professional categories';
  end if;
  select coalesce(array_agg(value),'{}'::text[]) into categories
   from jsonb_array_elements_text(new.raw_user_meta_data->'professional_categories') as values(value);
 end if;
 insert into public.occ_profiles(id,display_name,professional_categories,professional_experience)
 values(new.id,left(coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'),''),'Participante'),100),
  categories,new.raw_user_meta_data->>'professional_experience');
 return new;
end $$;
revoke all on function occ_private.new_profile() from public;
