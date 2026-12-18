-- BetterEd Client Portal: database and storage (run after schema.sql, in the same Supabase project).
-- Invitation only. Staff invite a person in Supabase (Authentication > Users > Invite user), then grant
-- them documents with public.portal_grant(email, document_id). Nobody can sign up into the portal.
-- Files live in a PRIVATE storage bucket. A signed-in person can create short-lived links only for
-- documents granted to them; everything else is refused by row-level security.

-- ---------- documents ----------
create table public.portal_documents (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]{2,80}$'),
  title text not null,
  subtitle text,
  client_name text not null,          -- e.g. 'Beginning with Children Charter School 2'
  page_count int not null check (page_count > 0),
  page_width int not null default 1275,  -- rendered page size in pixels (aspect ratio for the reader)
  page_height int not null default 1650,
  pdf_file text not null,             -- original PDF file name inside the document's folder
  published boolean not null default false,
  version text not null default '1',  -- bump when pages are re-rendered so browsers fetch new images
  links jsonb not null default '[]'::jsonb, -- the PDF's own links (table of contents and cross references), kept clickable in the reader
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.portal_documents enable row level security;

-- ---------- who can open what ----------
create table public.portal_access (
  user_id uuid not null references auth.users (id) on delete cascade,
  document_id text not null references public.portal_documents (id) on delete cascade,
  granted_at timestamptz not null default now(),
  primary key (user_id, document_id)
);
alter table public.portal_access enable row level security;
create policy "portal_access: read own" on public.portal_access for select to authenticated using ((select auth.uid()) = user_id);
create policy "portal_documents: read granted and published" on public.portal_documents for select to authenticated
  using (published and exists (select 1 from public.portal_access a where a.document_id = id and a.user_id = (select auth.uid())));
revoke insert, update, delete on public.portal_documents, public.portal_access from anon, authenticated;
grant select on public.portal_documents, public.portal_access to authenticated;

-- ---------- open log (so BetterEd can see the playbook is being used) ----------
create table public.portal_views (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  document_id text not null references public.portal_documents (id) on delete cascade,
  page int check (page is null or page > 0),
  event text not null check (event in ('open', 'page', 'download')),
  at timestamptz not null default now()
);
alter table public.portal_views enable row level security;
create policy "portal_views: log own granted" on public.portal_views for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.portal_access a where a.document_id = portal_views.document_id and a.user_id = (select auth.uid())));
revoke select, update, delete on public.portal_views from anon, authenticated;
grant insert (document_id, page, event) on public.portal_views to authenticated;

-- ---------- private storage ----------
-- Layout: client-portal/<document_id>/pages/p001.webp ... and client-portal/<document_id>/<pdf_file>
insert into storage.buckets (id, name, public) values ('client-portal', 'client-portal', false)
  on conflict (id) do update set public = false;
create policy "client-portal: read granted" on storage.objects for select to authenticated
  using (bucket_id = 'client-portal' and exists (
    select 1 from public.portal_access a join public.portal_documents d on d.id = a.document_id
    where a.user_id = (select auth.uid()) and d.published and d.id = (storage.foldername(name))[1]));
-- No insert, update or delete policies: only the service role (the publish script) writes files.

-- ---------- staff helpers (run in the SQL editor) ----------
create or replace function public.portal_grant(p_email text, p_document text) returns text
language plpgsql security definer set search_path = '' as $$
declare uid uuid;
begin
  select id into uid from auth.users where lower(email) = lower(trim(p_email));
  if uid is null then return 'No account for ' || p_email || '. Invite them first (Authentication > Users > Invite user).'; end if;
  insert into public.portal_access (user_id, document_id) values (uid, p_document) on conflict do nothing;
  return 'Granted ' || p_document || ' to ' || p_email;
end $$;
revoke execute on function public.portal_grant(text, text) from public, anon, authenticated;

create or replace function public.portal_revoke(p_email text, p_document text) returns text
language sql security definer set search_path = '' as $$
  delete from public.portal_access where document_id = p_document and user_id = (select id from auth.users where lower(email) = lower(trim(p_email)));
  select 'Revoked ' || p_document || ' from ' || p_email;
$$;
revoke execute on function public.portal_revoke(text, text) from public, anon, authenticated;

create or replace view public.portal_activity with (security_invoker = false) as
  select v.at, u.email, v.document_id, v.event, v.page from public.portal_views v join auth.users u on u.id = v.user_id order by v.at desc;
revoke all on public.portal_activity from anon, authenticated;

-- First document (created by scripts/portal-publish.py; shown here for reference):
--   id 'bwccs2-dean-of-students-playbook', title 'Dean of Students Playbook', subtitle 'Middle School',
--   client_name 'Beginning with Children Charter School 2', page_count 87
-- Grant Eloise after inviting her:
--   select public.portal_grant('<eloise email>', 'bwccs2-dean-of-students-playbook');
