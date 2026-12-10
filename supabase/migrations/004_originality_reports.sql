create table public.originality_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  idea_id uuid not null,
  similarity_level text not null check (
    similarity_level in ('low', 'medium', 'high', 'insufficient_evidence')
  ),
  evidence_confidence text not null check (
    evidence_confidence in ('low', 'medium', 'high')
  ),
  executive_summary text not null
    check (char_length(trim(executive_summary)) between 1 and 3000),
  closest_matches jsonb not null default '[]'::jsonb
    check (jsonb_typeof(closest_matches) = 'array'),
  common_patterns jsonb not null default '[]'::jsonb
    check (jsonb_typeof(common_patterns) = 'array'),
  differentiation_opportunities jsonb not null default '[]'::jsonb
    check (jsonb_typeof(differentiation_opportunities) = 'array'),
  validation_questions jsonb not null default '[]'::jsonb
    check (jsonb_typeof(validation_questions) = 'array'),
  sources jsonb not null default '[]'::jsonb
    check (jsonb_typeof(sources) = 'array'),
  search_queries text[] not null default '{}',
  limitations text not null,
  searched_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint originality_reports_idea_owner_fkey
    foreign key (idea_id, user_id)
    references public.generated_ideas (id, user_id)
    on delete cascade,
  constraint originality_reports_unique_user_idea unique (user_id, idea_id),
  constraint originality_reports_search_queries_nonempty check (
    array_position(search_queries, null) is null
    and array_position(search_queries, '') is null
  )
);

create index originality_reports_user_searched_idx
  on public.originality_reports (user_id, searched_at desc);
create index originality_reports_idea_idx
  on public.originality_reports (idea_id, user_id);

create trigger originality_reports_set_updated_at
before update on public.originality_reports
for each row execute function public.set_updated_at();

alter table public.originality_reports enable row level security;

create policy "Users read originality reports for their own ideas"
  on public.originality_reports for select to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.generated_ideas
      where generated_ideas.id = originality_reports.idea_id
        and generated_ideas.user_id = (select auth.uid())
    )
  );

create policy "Users create originality reports for their own ideas"
  on public.originality_reports for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.generated_ideas
      where generated_ideas.id = originality_reports.idea_id
        and generated_ideas.user_id = (select auth.uid())
    )
  );

create policy "Users update originality reports for their own ideas"
  on public.originality_reports for update to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.generated_ideas
      where generated_ideas.id = originality_reports.idea_id
        and generated_ideas.user_id = (select auth.uid())
    )
  )
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.generated_ideas
      where generated_ideas.id = originality_reports.idea_id
        and generated_ideas.user_id = (select auth.uid())
    )
  );

create policy "Users delete originality reports for their own ideas"
  on public.originality_reports for delete to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.generated_ideas
      where generated_ideas.id = originality_reports.idea_id
        and generated_ideas.user_id = (select auth.uid())
    )
  );

revoke all on public.originality_reports from anon, public;
grant select, insert, update, delete on public.originality_reports to authenticated;
