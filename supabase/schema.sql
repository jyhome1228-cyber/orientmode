-- Only server-side service-role access. Require approved data retention before enabling.
create extension if not exists pgcrypto;
create table if not exists public.orientive_inquiries (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 kind text not null,
 contact_name text not null,
 contact_phone text not null,
 contact_email text not null,
 property_name text not null,
 category text, region text, room_details text, photo_link text, program text,
 business_name text, business_registration text, service text,
 details text not null,
 status text not null default 'new' check (status in ('new','in_review','replied','closed'))
);
create index if not exists orientive_inquiries_created_idx on public.orientive_inquiries(created_at desc);
alter table public.orientive_inquiries enable row level security;
revoke all on table public.orientive_inquiries from anon, authenticated;
-- No anon/authenticated access policies. Grant only via service role on a protected server.

-- For existing installations: add optional lead qualification columns without dropping data.
alter table public.orientive_inquiries add column if not exists business_name text;
alter table public.orientive_inquiries add column if not exists business_registration text;
alter table public.orientive_inquiries add column if not exists service text;


-- ============================================================
-- Admin console and visitor statistics upgrade (2026-12-16)
-- Run once in Supabase SQL Editor, preserving all existing inquiries.
-- ============================================================
alter table public.orientive_inquiries add column if not exists updated_at timestamptz not null default now();
alter table public.orientive_inquiries add column if not exists admin_note text not null default '';

-- Retain existing rows; adapt the former ('in_review','replied') status set.
do $status_migrate$
declare constraint_name text;
begin
 for constraint_name in
  select conname from pg_constraint
  where conrelid='public.orientive_inquiries'::regclass
    and contype='c' and pg_get_constraintdef(oid) like '%status%'
 loop
  execute format('alter table public.orientive_inquiries drop constraint %I',constraint_name);
 end loop;
end $status_migrate$;
update public.orientive_inquiries set status='in_progress' where status='in_review';
update public.orientive_inquiries set status='contacted' where status='replied';
alter table public.orientive_inquiries drop constraint if exists orientive_inquiries_status_admin_check;
alter table public.orientive_inquiries add constraint orientive_inquiries_status_admin_check
 check (status in ('new','contacted','in_progress','on_hold','closed'));
create index if not exists orientive_inquiries_status_idx on public.orientive_inquiries(status);
grant select, insert, update, delete on public.orientive_inquiries to service_role;

-- Only hashed anonymous browser-tab session identifiers are saved.
-- NO IP addresses, user-agent values, full referrer URLs or client contact details.
create table if not exists public.orientive_visits (
 id bigint generated always as identity primary key,
 created_at timestamptz not null default now(),
 minute_bucket timestamptz not null,
 session_hash char(64) not null,
 path varchar(180) not null,
 channel varchar(24) not null default 'direct',
 referrer_domain varchar(120)
);
create unique index if not exists orientive_visits_dedupe
 on public.orientive_visits(session_hash,path,minute_bucket);
create index if not exists orientive_visits_created
 on public.orientive_visits(created_at desc);
alter table public.orientive_visits enable row level security;
revoke all on public.orientive_visits from anon, authenticated;
grant select, insert, update, delete on public.orientive_visits to service_role;
grant usage, select on sequence public.orientive_visits_id_seq to service_role;

-- Aggregates are in Korea Standard Time (Asia/Seoul).
-- Sessions describe distinct browser-tab IDs, NOT unique individual people.
create or replace function public.orientive_analytics_report()
returns jsonb language plpgsql stable security definer
set search_path = public
as $report$
declare
 today_kr date := (now() at time zone 'Asia/Seoul')::date;
begin
 return (
 with events as (
  select (created_at at time zone 'Asia/Seoul')::date as day, session_hash,path,channel
  from public.orientive_visits
  where created_at >= now() - interval '405 days'
 ),
 days as (select (today_kr-i)::date period from generate_series(13,0,-1) g(i)),
 d as (
  select b.period,count(distinct e.session_hash)::bigint sessions,count(e.session_hash)::bigint views
  from days b left join events e on e.day=b.period group by b.period
 ),
 weeks as (
  select (date_trunc('week',today_kr::timestamp)::date-i*7)::date period
  from generate_series(11,0,-1) g(i)
 ),
 w as (
  select b.period,count(distinct e.session_hash)::bigint sessions,count(e.session_hash)::bigint views
  from weeks b left join events e on e.day>=b.period and e.day<b.period+7 group by b.period
 ),
 months as (
  select (date_trunc('month',today_kr::timestamp)-i*interval '1 month')::date period
  from generate_series(11,0,-1) g(i)
 ),
 m as (
  select b.period,count(distinct e.session_hash)::bigint sessions,count(e.session_hash)::bigint views
  from months b left join events e on e.day>=b.period and e.day<(b.period+interval '1 month')::date group by b.period
 )
 select jsonb_build_object(
  'summary',jsonb_build_object(
   'today',jsonb_build_object('sessions',(select count(distinct session_hash) from events where day=today_kr),
                              'views',(select count(*) from events where day=today_kr)),
   'week',jsonb_build_object('sessions',(select count(distinct session_hash) from events where day>=date_trunc('week',today_kr::timestamp)::date and day<=today_kr),
                             'views',(select count(*) from events where day>=date_trunc('week',today_kr::timestamp)::date and day<=today_kr)),
   'month',jsonb_build_object('sessions',(select count(distinct session_hash) from events where day>=date_trunc('month',today_kr::timestamp)::date and day<=today_kr),
                              'views',(select count(*) from events where day>=date_trunc('month',today_kr::timestamp)::date and day<=today_kr))
  ),
  'daily',coalesce((select jsonb_agg(jsonb_build_object('label',to_char(period,'MM.DD'),'period',period,'sessions',sessions,'views',views) order by period) from d),'[]'::jsonb),
  'weekly',coalesce((select jsonb_agg(jsonb_build_object('label',to_char(period,'MM.DD'),'period',period,'sessions',sessions,'views',views) order by period) from w),'[]'::jsonb),
  'monthly',coalesce((select jsonb_agg(jsonb_build_object('label',to_char(period,'YYYY.MM'),'period',period,'sessions',sessions,'views',views) order by period) from m),'[]'::jsonb),
  'channels',coalesce((select jsonb_agg(jsonb_build_object('channel',channel,'views',views) order by views desc) from
    (select channel,count(*)::bigint views from events where day>=today_kr-29 group by channel order by views desc limit 8) c),'[]'::jsonb),
  'pages',coalesce((select jsonb_agg(jsonb_build_object('path',path,'views',views) order by views desc) from
    (select path,count(*)::bigint views from events where day>=today_kr-29 group by path order by views desc limit 8) p),'[]'::jsonb),
  'as_of',now()
 )
 );
end;
$report$;
revoke execute on function public.orientive_analytics_report() from public, anon, authenticated;
grant execute on function public.orientive_analytics_report() to service_role;

-- Monthly retention task: call this protected routine through a scheduled server job.
create or replace function public.orientive_prune_visits()
returns integer language plpgsql security definer set search_path=public
as $retention$
declare deleted_count integer;
begin
 delete from public.orientive_visits where created_at < now()-interval '13 months';
 get diagnostics deleted_count=row_count;
 return deleted_count;
end;
$retention$;
revoke execute on function public.orientive_prune_visits() from public, anon, authenticated;
grant execute on function public.orientive_prune_visits() to service_role;
