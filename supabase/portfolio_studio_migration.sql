-- Yashvi Portfolio Studio: safe additive migration.
-- Run in Supabase SQL Editor while signed in as project owner.

-- Version archive: previous published snapshots are retained here.
create table if not exists public.portfolio_content_history (
  id uuid primary key default gen_random_uuid(),
  source_content_id uuid,
  content jsonb not null,
  created_at timestamptz not null default now(),
  published_at timestamptz,
  created_by uuid references auth.users(id)
);
alter table public.portfolio_content_history enable row level security;
drop policy if exists "Admins read portfolio history" on public.portfolio_content_history;
create policy "Admins read portfolio history" on public.portfolio_content_history
  for select to authenticated using (public.is_portfolio_admin());
drop policy if exists "Admins insert portfolio history" on public.portfolio_content_history;
create policy "Admins insert portfolio history" on public.portfolio_content_history
  for insert to authenticated with check (public.is_portfolio_admin());
grant select, insert on public.portfolio_content_history to authenticated;

-- Publishing archives the previous live snapshot before promoting the draft.
create or replace function public.publish_portfolio_content()
returns void language plpgsql security definer set search_path = public as $$
declare draft_id uuid; live_id uuid;
begin
  if not public.is_portfolio_admin() then raise exception 'Unauthorized: administrator access required'; end if;
  select id into draft_id from public.portfolio_content where status='draft' for update;
  if draft_id is null then raise exception 'No saved draft found'; end if;
  select id into live_id from public.portfolio_content where status='published' for update;
  if live_id is not null then
    insert into public.portfolio_content_history(source_content_id,content,published_at,created_by)
    select id,content,updated_at,auth.uid() from public.portfolio_content where id=live_id;
    delete from public.portfolio_content where id=live_id;
  end if;
  update public.portfolio_content set status='published',updated_at=now(),updated_by=auth.uid() where id=draft_id;
end; $$;
revoke all on function public.publish_portfolio_content() from public, anon;
grant execute on function public.publish_portfolio_content() to authenticated;

-- Privacy-conscious event collection. No IP address, name, or email is collected.
create table if not exists public.portfolio_analytics_events (
  id bigint generated always as identity primary key,
  event_type text not null check (event_type in ('page_view','project_click','resume_download','contact_click')),
  page_path text not null default '/',
  target text,
  visitor_id text,
  device_type text check (device_type in ('mobile','tablet','desktop')),
  referrer text,
  created_at timestamptz not null default now()
);
create index if not exists portfolio_analytics_created_idx on public.portfolio_analytics_events(created_at desc);
create index if not exists portfolio_analytics_event_type_idx on public.portfolio_analytics_events(event_type);
alter table public.portfolio_analytics_events enable row level security;
drop policy if exists "Anyone can record portfolio events" on public.portfolio_analytics_events;
create policy "Anyone can record portfolio events" on public.portfolio_analytics_events
  for insert to anon, authenticated with check (
    event_type in ('page_view','project_click','resume_download','contact_click')
    and length(page_path) <= 300 and (target is null or length(target) <= 1000)
    and (visitor_id is null or length(visitor_id) <= 100)
  );
drop policy if exists "Admins read portfolio analytics" on public.portfolio_analytics_events;
create policy "Admins read portfolio analytics" on public.portfolio_analytics_events
  for select to authenticated using (public.is_portfolio_admin());
grant insert on public.portfolio_analytics_events to anon, authenticated;
grant select on public.portfolio_analytics_events to authenticated;

-- Optional storage bucket for future image/media uploads.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('portfolio-media','portfolio-media',true,52428800,array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','application/pdf'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "Public can view portfolio media" on storage.objects;
create policy "Public can view portfolio media" on storage.objects for select to anon,authenticated using (bucket_id='portfolio-media');
drop policy if exists "Admins upload portfolio media" on storage.objects;
create policy "Admins upload portfolio media" on storage.objects for insert to authenticated with check (bucket_id='portfolio-media' and public.is_portfolio_admin());
drop policy if exists "Admins update portfolio media" on storage.objects;
create policy "Admins update portfolio media" on storage.objects for update to authenticated using (bucket_id='portfolio-media' and public.is_portfolio_admin()) with check (bucket_id='portfolio-media' and public.is_portfolio_admin());
drop policy if exists "Admins delete portfolio media" on storage.objects;
create policy "Admins delete portfolio media" on storage.objects for delete to authenticated using (bucket_id='portfolio-media' and public.is_portfolio_admin());
