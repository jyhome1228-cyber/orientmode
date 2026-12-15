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
