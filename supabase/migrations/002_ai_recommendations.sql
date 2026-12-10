alter table public.generated_ideas
  add column details jsonb not null default '{}'::jsonb;

alter table public.idea_evaluations
  add column problem_relevance_score numeric(5, 2) not null default 0
    check (problem_relevance_score between 0 and 100);

create function public.persist_generated_ideas(
  p_request_id uuid,
  p_ideas jsonb
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_request_id uuid;
  v_existing_count integer;
  v_idea jsonb;
  v_idea_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required.' using errcode = '28000';
  end if;

  if p_ideas is null or jsonb_typeof(p_ideas) is distinct from 'array' then
    raise exception 'Exactly five validated ideas are required.'
      using errcode = '22023';
  end if;

  if jsonb_array_length(p_ideas) <> 5 then
    raise exception 'Exactly five validated ideas are required.'
      using errcode = '22023';
  end if;

  select id
    into v_request_id
    from public.project_requests
    where id = p_request_id and user_id = v_user_id
    for update;

  if v_request_id is null then
    raise exception 'Project request not found.' using errcode = '42501';
  end if;

  select count(*)
    into v_existing_count
    from public.generated_ideas
    where request_id = p_request_id and user_id = v_user_id;

  if v_existing_count = 5 then
    return jsonb_build_object('created', false);
  end if;

  if v_existing_count <> 0 then
    raise exception 'This request has an incomplete recommendation set.'
      using errcode = '23514';
  end if;

  for v_idea in
    select value from jsonb_array_elements(p_ideas) as ideas(value)
  loop
    insert into public.generated_ideas (
      user_id,
      request_id,
      title,
      description,
      domain,
      project_type,
      difficulty,
      feasibility_score,
      innovation_score,
      skill_match_score,
      estimated_hours,
      technologies,
      features,
      details
    )
    values (
      v_user_id,
      p_request_id,
      v_idea ->> 'title',
      v_idea ->> 'description',
      v_idea ->> 'domain',
      v_idea ->> 'project_type',
      v_idea ->> 'difficulty',
      (v_idea ->> 'feasibility_score')::numeric,
      (v_idea ->> 'innovation_score')::numeric,
      (v_idea ->> 'skill_match_score')::numeric,
      (v_idea ->> 'estimated_hours')::integer,
      array(select jsonb_array_elements_text(v_idea -> 'technologies')),
      coalesce(v_idea -> 'features', '[]'::jsonb),
      coalesce(v_idea -> 'details', '{}'::jsonb)
    )
    returning id into v_idea_id;

    insert into public.idea_evaluations (
      idea_id,
      user_id,
      feasibility_score,
      innovation_score,
      skill_match_score,
      time_suitability_score,
      problem_relevance_score,
      resource_compatibility_score,
      final_score
    )
    values (
      v_idea_id,
      v_user_id,
      (v_idea -> 'evaluation' ->> 'feasibility_score')::numeric,
      (v_idea -> 'evaluation' ->> 'innovation_score')::numeric,
      (v_idea -> 'evaluation' ->> 'skill_match_score')::numeric,
      (v_idea -> 'evaluation' ->> 'time_suitability_score')::numeric,
      (v_idea -> 'evaluation' ->> 'problem_relevance_score')::numeric,
      (v_idea -> 'evaluation' ->> 'resource_compatibility_score')::numeric,
      (v_idea -> 'evaluation' ->> 'final_score')::numeric
    );
  end loop;

  return jsonb_build_object('created', true);
end;
$$;

revoke all on function public.persist_generated_ideas(uuid, jsonb)
  from public, anon, authenticated;
grant execute on function public.persist_generated_ideas(uuid, jsonb)
  to authenticated;
