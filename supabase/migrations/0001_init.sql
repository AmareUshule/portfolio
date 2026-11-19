-- =====================================================================
-- Portfolio CMS schema
--
-- Security model
--   * Row Level Security (RLS) is enabled on every table.
--   * The public (anon) role can only READ published/visible rows.
--   * No browser-facing role has INSERT/UPDATE/DELETE privileges at all.
--     All writes go through Cloudflare Functions that verify the admin
--     session and then use the server-only service_role key.
--   * The admin (authenticated + listed in admin_users) can additionally
--     READ drafts so the dashboard can list them.
-- =====================================================================

-- ---------- Reusable validated types ---------------------------------

create domain public.slug as text
  check (value ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(value) between 2 and 80);

create domain public.web_url as text
  check (value ~* '^https?://[^[:space:]]+$' and char_length(value) <= 500);

-- Storage object path, e.g. 'projects/my-project/cover.webp'. No traversal, no odd characters.
create domain public.storage_path as text
  check (value ~ '^[a-z0-9][a-z0-9/_.-]*$' and value !~ '\.\.' and char_length(value) <= 200);

-- ---------- Helpers ---------------------------------------------------

create function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- Admin allow-list ------------------------------------------

create table public.admin_users (
  user_id uuid primary key,
  created_at timestamptz not null default now()
);

-- SECURITY DEFINER so policies can check the allow-list without exposing the table.
create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

-- ---------- Profile (exactly one row) ---------------------------------

create table public.profile (
  id boolean primary key default true check (id),
  full_name text not null check (char_length(full_name) between 1 and 120),
  job_title text not null check (char_length(job_title) between 1 and 80),
  positioning text not null default '' check (char_length(positioning) <= 160),
  headline text not null default '' check (char_length(headline) <= 300),
  intro text not null default '' check (char_length(intro) <= 1500),
  about_sections jsonb not null default '[]'
    check (jsonb_typeof(about_sections) = 'array' and jsonb_array_length(about_sections) <= 12),
  location text not null default '' check (char_length(location) <= 120),
  email text check (email is null or email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  github_url public.web_url,
  linkedin_url public.web_url,
  photo_path public.storage_path,
  photo_alt text check (photo_alt is null or char_length(photo_alt) <= 200),
  cv_path public.storage_path,
  selected_technologies text[] not null default '{}' check (cardinality(selected_technologies) <= 20),
  updated_at timestamptz not null default now()
);

-- ---------- Projects --------------------------------------------------

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug public.slug not null unique,
  title text not null check (char_length(title) between 1 and 140),
  summary text not null default '' check (char_length(summary) <= 400),
  description_md text not null default '' check (char_length(description_md) <= 50000),
  problem text not null default '' check (char_length(problem) <= 3000),
  solution text not null default '' check (char_length(solution) <= 3000),
  contribution text not null default '' check (char_length(contribution) <= 3000),
  features text[] not null default '{}' check (cardinality(features) <= 30),
  category text not null check (char_length(category) between 1 and 40),
  status text not null default 'placeholder'
    check (status in ('placeholder', 'planned', 'in-progress', 'completed', 'deployed')),
  technologies text[] not null default '{}' check (cardinality(technologies) <= 30),
  cover_image_path public.storage_path,
  cover_alt text check (cover_alt is null or char_length(cover_alt) <= 200),
  gallery jsonb not null default '[]'
    check (jsonb_typeof(gallery) = 'array' and jsonb_array_length(gallery) <= 12),
  github_url public.web_url,
  live_url public.web_url,
  featured boolean not null default false,
  published boolean not null default false,
  published_at timestamptz,
  sort_order integer not null default 0,
  seo_title text check (seo_title is null or char_length(seo_title) <= 70),
  seo_description text check (seo_description is null or char_length(seo_description) <= 200),
  og_image_path public.storage_path,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index projects_public_idx on public.projects (sort_order, published_at desc) where published;

-- ---------- Posts (blog, tutorials, research updates, news) -----------

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  slug public.slug not null unique,
  title text not null check (char_length(title) between 1 and 160),
  excerpt text not null default '' check (char_length(excerpt) <= 400),
  body_md text not null default '' check (char_length(body_md) <= 200000),
  category text not null check (char_length(category) between 1 and 40),
  tags text[] not null default '{}' check (cardinality(tags) <= 12),
  cover_image_path public.storage_path,
  cover_alt text check (cover_alt is null or char_length(cover_alt) <= 200),
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  seo_title text check (seo_title is null or char_length(seo_title) <= 70),
  seo_description text check (seo_description is null or char_length(seo_description) <= 200),
  og_image_path public.storage_path,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- A published post must have a date and a body.
  constraint posts_published_complete
    check (status = 'draft' or (published_at is not null and char_length(body_md) > 0))
);

create index posts_public_idx on public.posts (published_at desc) where status = 'published';
create index posts_tags_idx on public.posts using gin (tags);

-- Stamp the publish date the first time something is published.
-- (One function per table: the two tables have different "published" columns.)
create function public.stamp_post_published_at() returns trigger
language plpgsql as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at = now();
  end if;
  return new;
end;
$$;

create function public.stamp_project_published_at() returns trigger
language plpgsql as $$
begin
  if new.published and new.published_at is null then
    new.published_at = now();
  end if;
  return new;
end;
$$;

create trigger posts_stamp before insert or update on public.posts
  for each row execute function public.stamp_post_published_at();
create trigger projects_stamp before insert or update on public.projects
  for each row execute function public.stamp_project_published_at();

-- ---------- Experience and education ----------------------------------

create table public.experience (
  id uuid primary key default gen_random_uuid(),
  organization text not null check (char_length(organization) between 1 and 140),
  title text not null check (char_length(title) between 1 and 140),
  start_date date,
  end_date date,
  is_current boolean not null default false,
  summary text not null default '' check (char_length(summary) <= 600),
  responsibilities text[] not null default '{}' check (cardinality(responsibilities) <= 20),
  technologies text[] not null default '{}' check (cardinality(technologies) <= 30),
  achievements text[] not null default '{}' check (cardinality(achievements) <= 20),
  sort_order integer not null default 0,
  visible boolean not null default true,
  updated_at timestamptz not null default now(),
  constraint experience_dates_ordered check (end_date is null or start_date is null or end_date >= start_date),
  constraint experience_current_has_no_end check (not is_current or end_date is null)
);

create table public.education (
  id uuid primary key default gen_random_uuid(),
  degree text not null check (char_length(degree) between 1 and 140),
  field text not null default '' check (char_length(field) <= 140),
  institution text check (institution is null or char_length(institution) <= 140),
  start_year smallint check (start_year is null or start_year between 1950 and 2100),
  end_year smallint check (end_year is null or end_year between 1950 and 2100),
  status text not null check (status in ('In progress', 'Completed')),
  sort_order integer not null default 0,
  visible boolean not null default true,
  updated_at timestamptz not null default now(),
  constraint education_years_ordered check (end_year is null or start_year is null or end_year >= start_year)
);

-- ---------- Skills ----------------------------------------------------

create table public.skill_categories (
  id uuid primary key default gen_random_uuid(),
  slug public.slug not null unique,
  label text not null check (char_length(label) between 1 and 60),
  description text not null default '' check (char_length(description) <= 300),
  -- Name of a Lucide icon from an allow-list kept in the app (validated server-side).
  icon text not null default 'layers' check (icon ~ '^[a-z0-9-]{1,40}$'),
  sort_order integer not null default 0,
  visible boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.skills (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.skill_categories (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  tier text check (tier is null or tier in ('core', 'working', 'familiar')),
  sort_order integer not null default 0,
  visible boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (category_id, name)
);

create index skills_category_idx on public.skills (category_id, sort_order);

-- ---------- Research, credentials, publications -----------------------

create table public.research_interests (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '' check (char_length(description) <= 400),
  sort_order integer not null default 0,
  visible boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.credentials (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in (
    'Professional certification', 'Training', 'Technical achievement',
    'Academic accomplishment', 'Award'
  )),
  title text not null check (char_length(title) between 1 and 200),
  issuer text check (issuer is null or char_length(issuer) <= 140),
  issued_on date,
  credential_url public.web_url,
  sort_order integer not null default 0,
  visible boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.publications (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in (
    'Research proposal', 'Published paper', 'Conference presentation',
    'Technical article', 'Academic project', 'Research document'
  )),
  title text not null check (char_length(title) between 1 and 250),
  venue text check (venue is null or char_length(venue) <= 200),
  year smallint check (year is null or year between 1950 and 2100),
  abstract text not null default '' check (char_length(abstract) <= 3000),
  doi text check (doi is null or doi ~ '^10\.[0-9]{4,9}/[^[:space:]]+$'),
  url public.web_url,
  file_path public.storage_path,
  sort_order integer not null default 0,
  visible boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ---------- Audit log (service role writes, admin reads) --------------

create table public.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid,
  action text not null check (char_length(action) <= 40),
  entity text not null check (char_length(entity) <= 60),
  entity_id text check (entity_id is null or char_length(entity_id) <= 80),
  detail jsonb
);

create index audit_log_at_idx on public.audit_log (at desc);

-- ---------- updated_at triggers ---------------------------------------

do $$
declare t text;
begin
  foreach t in array array[
    'profile', 'projects', 'posts', 'experience', 'education', 'skill_categories',
    'skills', 'research_interests', 'credentials', 'publications'
  ] loop
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.set_updated_at()',
      t || '_updated_at', t);
  end loop;
end $$;

-- =====================================================================
-- Privileges: start from nothing, grant read-only where needed
-- =====================================================================

revoke all on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;

grant select on
  public.profile, public.projects, public.posts, public.experience, public.education,
  public.skill_categories, public.skills, public.research_interests,
  public.credentials, public.publications
to anon, authenticated;

grant select on public.audit_log to authenticated;     -- still gated by RLS (admin only)
grant execute on function public.is_admin() to anon, authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- =====================================================================
-- Row Level Security
-- =====================================================================

alter table public.admin_users enable row level security;      -- no policies: service role only
alter table public.audit_log enable row level security;
alter table public.profile enable row level security;
alter table public.projects enable row level security;
alter table public.posts enable row level security;
alter table public.experience enable row level security;
alter table public.education enable row level security;
alter table public.skill_categories enable row level security;
alter table public.skills enable row level security;
alter table public.research_interests enable row level security;
alter table public.credentials enable row level security;
alter table public.publications enable row level security;

-- Public reads
create policy profile_public_read on public.profile
  for select to anon, authenticated using (true);

create policy projects_public_read on public.projects
  for select to anon, authenticated using (published);

create policy posts_public_read on public.posts
  for select to anon, authenticated
  using (status = 'published' and published_at <= now());

do $$
declare t text;
begin
  foreach t in array array[
    'experience', 'education', 'skill_categories', 'skills',
    'research_interests', 'credentials', 'publications'
  ] loop
    execute format(
      'create policy %I on public.%I for select to anon, authenticated using (visible)',
      t || '_public_read', t);
  end loop;
end $$;

-- Admin reads (drafts and hidden rows) for the dashboard
do $$
declare t text;
begin
  foreach t in array array[
    'projects', 'posts', 'experience', 'education', 'skill_categories', 'skills',
    'research_interests', 'credentials', 'publications', 'audit_log'
  ] loop
    execute format(
      'create policy %I on public.%I for select to authenticated using (public.is_admin())',
      t || '_admin_read', t);
  end loop;
end $$;

-- =====================================================================
-- Storage: one public bucket for images and the CV
-- Reads use public URLs. There are deliberately NO storage.objects policies,
-- so uploads and deletes are impossible from the browser and only the
-- service role (Cloudflare Functions) can write.
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
