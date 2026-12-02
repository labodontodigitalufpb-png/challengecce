-- Region is descriptive; preserve existing RLS and leave historical values unknown.
alter table public.occ_profiles add column region text check(region is null or region in ('brazil','latin_america_except_brazil','north_america','asia','oceania'));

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
 insert into public.occ_profiles(id,display_name,professional_categories,professional_experience,sex,region)
 values(new.id,left(coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'),''),'Participante'),100),
  categories,new.raw_user_meta_data->>'professional_experience',new.raw_user_meta_data->>'sex',new.raw_user_meta_data->>'region');
 return new;
end $$;
revoke all on function occ_private.new_profile() from public;
