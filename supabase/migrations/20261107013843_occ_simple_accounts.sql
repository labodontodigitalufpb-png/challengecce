-- Private state, usable only by the server-side account endpoint.
create table occ_private.auth_limits (
 subject_hash text primary key check(length(subject_hash)=64),
 started_at timestamptz not null default now(),
 attempts integer not null default 1 check(attempts>0)
);
alter table occ_private.auth_limits enable row level security;
create table occ_private.password_setups (
 token_hash text primary key check(token_hash ~ '^[a-f0-9]{64}$'),
 user_id uuid not null references auth.users(id) on delete cascade,
 expires_at timestamptz not null,
 used_at timestamptz,
 created_at timestamptz not null default now()
);
alter table occ_private.password_setups enable row level security;
revoke all on occ_private.auth_limits, occ_private.password_setups from public, anon, authenticated;
grant usage on schema occ_private to service_role;
grant select,insert,update,delete on occ_private.auth_limits to service_role;
grant select,update on occ_private.password_setups to service_role;

create function public.occ_account_attempt(p_subject text,p_max integer,p_seconds integer)
returns boolean language plpgsql security invoker set search_path='' as $$
declare attempts integer;
begin
 if p_max<1 or p_seconds<1 or length(p_subject)<>64 then raise exception 'Invalid rate limit';end if;
 insert into occ_private.auth_limits as limits(subject_hash) values(p_subject)
 on conflict(subject_hash) do update set
  started_at=case when limits.started_at+make_interval(secs=>p_seconds)<now() then now() else limits.started_at end,
  attempts=case when limits.started_at+make_interval(secs=>p_seconds)<now() then 1 else least(limits.attempts+1,p_max+1) end
 returning limits.attempts into attempts;
 return attempts<=p_max;
end $$;
revoke all on function public.occ_account_attempt(text,integer,integer) from public,anon,authenticated;
grant execute on function public.occ_account_attempt(text,integer,integer) to service_role;

create function public.occ_consume_password_setup(p_hash text)
returns uuid language sql security invoker set search_path='' as $$
 update occ_private.password_setups set used_at=now()
 where token_hash=p_hash and used_at is null and expires_at>now()
 returning user_id;
$$;
revoke all on function public.occ_consume_password_setup(text) from public,anon,authenticated;
grant execute on function public.occ_consume_password_setup(text) to service_role;

-- A reserved teacher email must never acquire privileges through unverified public signup.
grant select on occ_private.teacher_emails to service_role;
create function public.occ_registration_allowed(p_email text)
returns boolean language sql stable security invoker set search_path='' as $$
 select not exists(select 1 from occ_private.teacher_emails where email=lower(trim(p_email)));
$$;
revoke all on function public.occ_registration_allowed(text) from public,anon,authenticated;
grant execute on function public.occ_registration_allowed(text) to service_role;
