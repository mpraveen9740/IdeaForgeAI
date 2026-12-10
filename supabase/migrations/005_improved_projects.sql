alter table public.originality_reports
  add constraint originality_reports_id_idea_user_unique
  unique (id, idea_id, user_id);

create table public.improved_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  idea_id uuid not null,
  originality_report_id uuid not null,
  generation_key uuid not null,
  version integer not null check (version > 0),
  is_saved boolean not null default false,
  improved_title text not null
    check (char_length(trim(improved_title)) between 3 and 160),
  improved_description text not null
    check (char_length(trim(improved_description)) between 20 and 2000),
  problem_statement text not null
    check (char_length(trim(problem_statement)) between 20 and 2500),
  proposed_solution text not null
    check (char_length(trim(proposed_solution)) between 20 and 2500),
  target_audience text not null
    check (char_length(trim(target_audience)) between 3 and 500),
  domain text not null check (char_length(trim(domain)) between 2 and 100),
  project_type text not null check (project_type in ('Software', 'Hardware', 'Hybrid')),
  key_features jsonb not null check (jsonb_typeof(key_features) = 'array'),
  differentiators jsonb not null check (jsonb_typeof(differentiators) = 'array'),
  innovation_strategy text not null
    check (char_length(trim(innovation_strategy)) between 10 and 2000),
  technologies text[] not null check (cardinality(technologies) > 0),
  required_skills text[] not null check (cardinality(required_skills) > 0),
  mvp_features jsonb not null check (jsonb_typeof(mvp_features) = 'array'),
  roadmap jsonb not null check (jsonb_typeof(roadmap) = 'array'),
  technical_challenges jsonb not null check (jsonb_typeof(technical_challenges) = 'array'),
  evidence_references jsonb not null check (jsonb_typeof(evidence_references) = 'array'),
  improvement_summary text not null
    check (char_length(trim(improvement_summary)) between 10 and 3000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint improved_projects_idea_owner_fkey
    foreign key (idea_id, user_id)
    references public.generated_ideas (id, user_id)
    on delete cascade,
  constraint improved_projects_report_owner_fkey
    foreign key (originality_report_id, idea_id, user_id)
    references public.originality_reports (id, idea_id, user_id)
    on delete cascade,
  constraint improved_projects_unique_user_idea_version
    unique (user_id, idea_id, version),
  constraint improved_projects_unique_generation_key
    unique (user_id, generation_key),
  constraint improved_projects_technologies_valid check (
    array_position(technologies, null) is null
    and array_position(technologies, '') is null
  ),
  constraint improved_projects_required_skills_valid check (
    array_position(required_skills, null) is null
    and array_position(required_skills, '') is null
  )
);

create index improved_projects_user_created_idx
  on public.improved_projects (user_id, created_at desc);
create index improved_projects_idea_version_idx
  on public.improved_projects (idea_id, user_id, version desc);
create index improved_projects_report_idx
  on public.improved_projects (originality_report_id, user_id);

create trigger improved_projects_set_updated_at
before update on public.improved_projects
for each row execute function public.set_updated_at();

alter table public.improved_projects enable row level security;

create policy "Users read improved versions for their own ideas"
  on public.improved_projects for select to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.generated_ideas
      where generated_ideas.id = improved_projects.idea_id
        and generated_ideas.user_id = (select auth.uid())
    )
    and exists (
      select 1
      from public.originality_reports
      where originality_reports.id = improved_projects.originality_report_id
        and originality_reports.idea_id = improved_projects.idea_id
        and originality_reports.user_id = (select auth.uid())
    )
  );

create policy "Users create improved versions for their own ideas"
  on public.improved_projects for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.generated_ideas
      where generated_ideas.id = improved_projects.idea_id
        and generated_ideas.user_id = (select auth.uid())
    )
    and exists (
      select 1
      from public.originality_reports
      where originality_reports.id = improved_projects.originality_report_id
        and originality_reports.idea_id = improved_projects.idea_id
        and originality_reports.user_id = (select auth.uid())
    )
  );

create policy "Users update improved versions for their own ideas"
  on public.improved_projects for update to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.generated_ideas
      where generated_ideas.id = improved_projects.idea_id
        and generated_ideas.user_id = (select auth.uid())
    )
  )
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.generated_ideas
      where generated_ideas.id = improved_projects.idea_id
        and generated_ideas.user_id = (select auth.uid())
    )
    and exists (
      select 1
      from public.originality_reports
      where originality_reports.id = improved_projects.originality_report_id
        and originality_reports.idea_id = improved_projects.idea_id
        and originality_reports.user_id = (select auth.uid())
    )
  );

create policy "Users delete improved versions for their own ideas"
  on public.improved_projects for delete to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.generated_ideas
      where generated_ideas.id = improved_projects.idea_id
        and generated_ideas.user_id = (select auth.uid())
    )
  );

revoke all on public.improved_projects from anon, public;
grant select, insert, update, delete on public.improved_projects to authenticated;
