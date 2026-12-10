create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_full_name_length check (char_length(full_name) <= 120)
);

create table public.project_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  domains text[] not null,
  project_type text not null check (project_type in ('Software', 'Hardware', 'Hybrid')),
  programming_languages text[] not null default '{}',
  technical_skills text[] not null default '{}',
  experience_level text not null check (experience_level in ('Beginner', 'Intermediate', 'Advanced')),
  technologies text[] not null default '{}',
  interests text[] not null default '{}',
  team_size text not null,
  duration_hours integer not null check (duration_hours > 0),
  duration_label text not null check (char_length(trim(duration_label)) > 0),
  budget text,
  available_resources text[] not null default '{}',
  additional_requirements text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint project_requests_domains_nonempty check (cardinality(domains) > 0),
  constraint project_requests_team_size_nonempty check (char_length(trim(team_size)) > 0),
  constraint project_requests_domains_valid check (
    array_position(domains, null) is null
    and array_position(domains, '') is null
  ),
  unique (id, user_id)
);

create table public.generated_ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  request_id uuid not null,
  title text not null check (char_length(trim(title)) > 0),
  description text not null,
  domain text not null,
  project_type text not null check (project_type in ('Software', 'Hardware', 'Hybrid')),
  difficulty text not null check (difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  feasibility_score numeric(5, 2) not null check (feasibility_score between 0 and 100),
  innovation_score numeric(5, 2) not null check (innovation_score between 0 and 100),
  skill_match_score numeric(5, 2) not null check (skill_match_score between 0 and 100),
  estimated_hours integer not null check (estimated_hours > 0),
  technologies text[] not null default '{}',
  features jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  constraint generated_ideas_request_owner_fkey
    foreign key (request_id, user_id)
    references public.project_requests (id, user_id)
    on delete cascade,
  unique (id, user_id)
);

create table public.saved_ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  idea_id uuid not null,
  created_at timestamptz not null default now(),
  constraint saved_ideas_idea_owner_fkey
    foreign key (idea_id, user_id)
    references public.generated_ideas (id, user_id)
    on delete cascade,
  constraint saved_ideas_unique_user_idea unique (user_id, idea_id)
);

create table public.idea_evaluations (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid not null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  feasibility_score numeric(5, 2) not null check (feasibility_score between 0 and 100),
  innovation_score numeric(5, 2) not null check (innovation_score between 0 and 100),
  skill_match_score numeric(5, 2) not null check (skill_match_score between 0 and 100),
  time_suitability_score numeric(5, 2) not null check (time_suitability_score between 0 and 100),
  resource_compatibility_score numeric(5, 2) not null check (resource_compatibility_score between 0 and 100),
  final_score numeric(5, 2) not null check (final_score between 0 and 100),
  created_at timestamptz not null default now(),
  constraint idea_evaluations_idea_owner_fkey
    foreign key (idea_id, user_id)
    references public.generated_ideas (id, user_id)
    on delete cascade
);

create table public.project_roadmaps (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid not null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  roadmap jsonb not null check (jsonb_typeof(roadmap) in ('array', 'object')),
  created_at timestamptz not null default now(),
  constraint project_roadmaps_idea_owner_fkey
    foreign key (idea_id, user_id)
    references public.generated_ideas (id, user_id)
    on delete cascade
);

create index project_requests_user_created_idx
  on public.project_requests (user_id, created_at desc);
create index generated_ideas_user_created_idx
  on public.generated_ideas (user_id, created_at desc);
create index generated_ideas_request_idx
  on public.generated_ideas (request_id, user_id);
create index saved_ideas_user_created_idx
  on public.saved_ideas (user_id, created_at desc);
create index idea_evaluations_user_created_idx
  on public.idea_evaluations (user_id, created_at desc);
create index idea_evaluations_idea_idx
  on public.idea_evaluations (idea_id, user_id);
create index project_roadmaps_user_created_idx
  on public.project_roadmaps (user_id, created_at desc);
create index project_roadmaps_idea_idx
  on public.project_roadmaps (idea_id, user_id);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger project_requests_set_updated_at
before update on public.project_requests
for each row execute function public.set_updated_at();

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email
  )
  on conflict (id) do update
    set full_name = excluded.full_name,
        email = excluded.email;
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.project_requests enable row level security;
alter table public.generated_ideas enable row level security;
alter table public.saved_ideas enable row level security;
alter table public.idea_evaluations enable row level security;
alter table public.project_roadmaps enable row level security;

create policy "Users read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Users update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Users manage their own project requests"
  on public.project_requests for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users manage their own generated ideas"
  on public.generated_ideas for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users manage their own saved ideas"
  on public.saved_ideas for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users manage their own idea evaluations"
  on public.idea_evaluations for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users manage their own project roadmaps"
  on public.project_roadmaps for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.profiles, public.project_requests, public.generated_ideas,
  public.saved_ideas, public.idea_evaluations, public.project_roadmaps
  from anon, public;

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.project_requests,
  public.generated_ideas, public.saved_ideas, public.idea_evaluations,
  public.project_roadmaps to authenticated;
