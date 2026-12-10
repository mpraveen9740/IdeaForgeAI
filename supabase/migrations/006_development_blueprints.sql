alter table public.improved_projects
  add constraint improved_projects_id_idea_user_unique
  unique (id, idea_id, user_id);

create table public.development_blueprints (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  idea_id uuid not null,
  improved_project_id uuid not null,
  generation_key uuid not null,
  version integer not null check (version > 0),
  blueprint jsonb not null check (jsonb_typeof(blueprint) = 'object'),
  status text not null default 'draft' check (status in ('draft', 'finalized')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint development_blueprints_idea_owner_fkey
    foreign key (idea_id, user_id)
    references public.generated_ideas (id, user_id)
    on delete cascade,
  constraint development_blueprints_improved_project_owner_fkey
    foreign key (improved_project_id, idea_id, user_id)
    references public.improved_projects (id, idea_id, user_id)
    on delete cascade,
  constraint development_blueprints_unique_user_project_version
    unique (user_id, improved_project_id, version),
  constraint development_blueprints_unique_generation_key
    unique (user_id, generation_key)
);

create index development_blueprints_user_created_idx
  on public.development_blueprints (user_id, created_at desc);
create index development_blueprints_project_version_idx
  on public.development_blueprints (improved_project_id, user_id, version desc);
create unique index development_blueprints_single_finalized_idx
  on public.development_blueprints (user_id, improved_project_id)
  where status = 'finalized';

create trigger development_blueprints_set_updated_at
before update on public.development_blueprints
for each row execute function public.set_updated_at();

alter table public.development_blueprints enable row level security;

create policy "Users read blueprints for their own improved projects"
  on public.development_blueprints for select to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.improved_projects
      where improved_projects.id = development_blueprints.improved_project_id
        and improved_projects.idea_id = development_blueprints.idea_id
        and improved_projects.user_id = (select auth.uid())
    )
  );

create policy "Users create blueprints for their own improved projects"
  on public.development_blueprints for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.improved_projects
      where improved_projects.id = development_blueprints.improved_project_id
        and improved_projects.idea_id = development_blueprints.idea_id
        and improved_projects.user_id = (select auth.uid())
    )
  );

create policy "Users update blueprints for their own improved projects"
  on public.development_blueprints for update to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.improved_projects
      where improved_projects.id = development_blueprints.improved_project_id
        and improved_projects.idea_id = development_blueprints.idea_id
        and improved_projects.user_id = (select auth.uid())
    )
  )
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.improved_projects
      where improved_projects.id = development_blueprints.improved_project_id
        and improved_projects.idea_id = development_blueprints.idea_id
        and improved_projects.user_id = (select auth.uid())
    )
  );

create policy "Users delete blueprints for their own improved projects"
  on public.development_blueprints for delete to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.improved_projects
      where improved_projects.id = development_blueprints.improved_project_id
        and improved_projects.idea_id = development_blueprints.idea_id
        and improved_projects.user_id = (select auth.uid())
    )
  );

create function public.finalize_development_blueprint(p_blueprint_id uuid)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_improved_project_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required.' using errcode = '28000';
  end if;

  select improved_project_id
    into v_improved_project_id
    from public.development_blueprints
    where id = p_blueprint_id and user_id = v_user_id;

  if v_improved_project_id is null then
    raise exception 'Development blueprint not found.' using errcode = 'P0002';
  end if;

  perform 1
    from public.improved_projects
    where id = v_improved_project_id and user_id = v_user_id
    for update;

  perform 1
    from public.development_blueprints
    where improved_project_id = v_improved_project_id and user_id = v_user_id
    order by id
    for update;

  update public.development_blueprints
    set status = 'draft'
    where improved_project_id = v_improved_project_id
      and user_id = v_user_id
      and status = 'finalized'
      and id <> p_blueprint_id;

  update public.development_blueprints
    set status = 'finalized'
    where id = p_blueprint_id and user_id = v_user_id;

  return p_blueprint_id;
end;
$$;

revoke all on function public.finalize_development_blueprint(uuid)
  from public, anon, authenticated;
grant execute on function public.finalize_development_blueprint(uuid)
  to authenticated;

revoke all on public.development_blueprints from anon, public;
grant select, insert, update, delete on public.development_blueprints to authenticated;
