-- Descriptive data; retain existing RLS and do not infer sex for existing participants.
alter table public.occ_profiles add column sex text check(sex is null or sex in ('male','female','other'));
alter table public.occ_profiles drop constraint occ_profile_experience_valid, add constraint occ_profile_experience_valid check(professional_experience is null or professional_experience in ('none','undergraduate','up_to_5','6_to_10','11_to_20','21_plus'));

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
 insert into public.occ_profiles(id,display_name,professional_categories,professional_experience,sex)
 values(new.id,left(coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'),''),'Participante'),100),
  categories,new.raw_user_meta_data->>'professional_experience',new.raw_user_meta_data->>'sex');
 return new;
end $$;
revoke all on function occ_private.new_profile() from public;
