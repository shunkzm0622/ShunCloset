-- Shun Closet v0.3 — run once in Supabase SQL Editor.
-- Private tables: accessible only through membership-checked RPCs below.
begin;
create schema if not exists shun_private;
revoke all on schema shun_private from public, anon, authenticated;
create table if not exists shun_private.closets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  revision bigint not null default 1,
  snapshot jsonb not null,
  invite text unique,
  invite_until timestamptz,
  updated_at timestamptz not null default now()
);
create table if not exists shun_private.members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  closet_id uuid not null references shun_private.closets(id) on delete cascade,
  role text not null check (role in ('Anh','Be')),
  unique(closet_id,role)
);
alter table shun_private.closets enable row level security;
alter table shun_private.members enable row level security;
revoke all on all tables in schema shun_private from public, anon, authenticated;

create or replace function shun_private.valid_snapshot(p jsonb)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(jsonb_typeof(p)='object'
    and jsonb_typeof(p->'items')='array'
    and jsonb_typeof(p->'outfits')='array'
    and jsonb_typeof(p->'logs')='array'
    and jsonb_typeof(p->'counters')='object'
    and jsonb_typeof(p->'categories')='array'
    and jsonb_typeof(p->'tags')='array'
    and jsonb_typeof(p->'audit')='array'
    and octet_length(p::text)<=12000000,false);
$$;
revoke all on function shun_private.valid_snapshot(jsonb) from public,anon,authenticated;

create or replace function public.shun_create(p_snapshot jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); c uuid;
begin
  if u is null then raise exception 'AUTH_REQUIRED'; end if;
  if not shun_private.valid_snapshot(p_snapshot) then raise exception 'INVALID_OR_TOO_LARGE'; end if;
  if exists(select 1 from shun_private.members where user_id=u) then raise exception 'ALREADY_MEMBER'; end if;
  insert into shun_private.closets(owner_id,snapshot) values(u,p_snapshot) returning id into c;
  insert into shun_private.members values(u,c,'Anh');
  return jsonb_build_object('room',c,'role','Anh','revision',1);
end $$;

create or replace function public.shun_invite()
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); c uuid; t text; expiry timestamptz;
begin
  if u is null then raise exception 'AUTH_REQUIRED'; end if;
  select id into c from shun_private.closets where owner_id=u for update;
  if c is null then raise exception 'OWNER_ONLY'; end if;
  if exists(select 1 from shun_private.members where closet_id=c and role='Be') then raise exception 'CLOSET_FULL'; end if;
  t:=replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-','');
  expiry:=now()+interval '24 hours';
  update shun_private.closets set invite=t,invite_until=expiry where id=c;
  return jsonb_build_object('code',t,'expires_at',expiry);
end $$;

create or replace function public.shun_join(p_code text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); c shun_private.closets%rowtype;
begin
  if u is null then raise exception 'AUTH_REQUIRED'; end if;
  if exists(select 1 from shun_private.members where user_id=u) then raise exception 'ALREADY_MEMBER'; end if;
  select * into c from shun_private.closets where invite=p_code and invite_until>now() for update;
  if c.id is null then raise exception 'INVALID_INVITE'; end if;
  if exists(select 1 from shun_private.members where closet_id=c.id and role='Be') then raise exception 'CLOSET_FULL'; end if;
  insert into shun_private.members values(u,c.id,'Be');
  update shun_private.closets set invite=null,invite_until=null where id=c.id;
  return jsonb_build_object('room',c.id,'role','Be','revision',c.revision);
end $$;

create or replace function public.shun_read()
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); c shun_private.closets%rowtype; r text; n integer;
begin
  if u is null then raise exception 'AUTH_REQUIRED'; end if;
  select m.role into r from shun_private.members m where m.user_id=u;
  select a.* into c from shun_private.closets a join shun_private.members m on m.closet_id=a.id where m.user_id=u;
  if c.id is null then return null; end if;
  select count(*) into n from shun_private.members where closet_id=c.id;
  return jsonb_build_object('room',c.id,'role',r,'revision',c.revision,'snapshot',c.snapshot,'members',n,'updated_at',c.updated_at);
end $$;

create or replace function public.shun_write(p_room uuid,p_revision bigint,p_snapshot jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); v bigint; ts timestamptz;
begin
  if u is null then raise exception 'AUTH_REQUIRED'; end if;
  if not exists(select 1 from shun_private.members where user_id=u and closet_id=p_room) then raise exception 'NOT_MEMBER'; end if;
  if not shun_private.valid_snapshot(p_snapshot) then raise exception 'INVALID_OR_TOO_LARGE'; end if;
  update shun_private.closets set snapshot=p_snapshot,revision=revision+1,updated_at=now()
    where id=p_room and revision=p_revision returning revision,updated_at into v,ts;
  if v is null then raise exception 'REVISION_CONFLICT'; end if;
  return jsonb_build_object('revision',v,'updated_at',ts);
end $$;

revoke all on function public.shun_create(jsonb),public.shun_invite(),public.shun_join(text),public.shun_read(),public.shun_write(uuid,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.shun_create(jsonb),public.shun_invite(),public.shun_join(text),public.shun_read(),public.shun_write(uuid,bigint,jsonb) to authenticated;
commit;
notify pgrst, 'reload schema';
