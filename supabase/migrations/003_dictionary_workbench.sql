-- ============================================================================
-- Dictionary Workbench:
--   1. Dedicated `dictionary_editor` role (scoped ONLY to dictionary tables)
--   2. Alternative spellings & dialect variants (Pagro, Mo:ying, Délu, Sa:yang, Oyan, Dambug)
--   3. Public error/correction reporting table (`dictionary_reports`)
--   4. Updated search_dictionary & suggest_dictionary RPCs returning & matching
--      alternative spellings and dialect variants
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Allow 'dictionary_editor' in profiles.role if a CHECK constraint exists
-- ----------------------------------------------------------------------------
do $$
declare
  v_con record;
  v_def text;
  v_new_def text;
begin
  for v_con in
    select c.conname, pg_get_constraintdef(c.oid) as def
    from pg_constraint c
    where c.conrelid = 'public.profiles'::regclass
      and c.contype = 'c'
      and pg_get_constraintdef(c.oid) ilike '%role%'
  loop
    v_def := v_con.def;
    if v_def not ilike '%dictionary_editor%' then
      -- Append 'dictionary_editor' to an ARRAY[...] or IN (...) list inside CHECK (...)
      if v_def ~* 'ARRAY\[' then
        v_new_def := regexp_replace(v_def, '\]', ', ''dictionary_editor''::text]', 1);
      elsif v_def ~* '\)\s*\)$' then
        v_new_def := regexp_replace(v_def, '\)\s*\)$', ', ''dictionary_editor''))', 1);
      elsif v_def ~* '\)$' then
        v_new_def := regexp_replace(v_def, '\)$', ', ''dictionary_editor'')', 1);
      else
        v_new_def := null;
      end if;

      if v_new_def is not null then
        execute format('alter table public.profiles drop constraint %I', v_con.conname);
        execute format('alter table public.profiles add constraint %I %s', v_con.conname, v_new_def);
      end if;
    end if;
  end loop;
end
$$;

-- Ensure any authenticated user can read their own profile row
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles
  for select
  using (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- 2. Alternative spellings & dialect variants on dictionary_entries
-- ----------------------------------------------------------------------------
create or replace function public.mising_variants_plain(
  alt_spellings text[],
  dialects jsonb
)
returns text
language sql
immutable
parallel safe
as $$
  select trim(
    coalesce((
      select string_agg(public.mising_plain(s), ' | ')
      from unnest(coalesce(alt_spellings, '{}')) as s
      where trim(s) <> ''
    ), '')
    || ' | ' ||
    coalesce((
      select string_agg(public.mising_plain(elem->>'word'), ' | ')
      from jsonb_array_elements(coalesce(dialects, '[]'::jsonb)) as elem
      where coalesce(elem->>'word', '') <> ''
    ), ''),
    ' |'
  );
$$;

alter table public.dictionary_entries
  add column if not exists alternative_spellings text[] not null default '{}',
  add column if not exists dialect_variants jsonb not null default '[]'::jsonb,
  add column if not exists updated_by uuid references auth.users(id);

alter table public.dictionary_entries
  drop column if exists variants_plain;

alter table public.dictionary_entries
  add column variants_plain text generated always as (
    public.mising_variants_plain(alternative_spellings, dialect_variants)
  ) stored;

create index if not exists idx_dict_variants_plain_trgm
  on public.dictionary_entries using gin (variants_plain gin_trgm_ops);

-- ----------------------------------------------------------------------------
-- 3. Scoped RLS policies on dictionary_entries
--    `dictionary_editor` can ONLY access dictionary tables (not mimang, artisans,
--    shop_products, mising_terms, books, etc.).
-- ----------------------------------------------------------------------------
drop policy if exists "Staff can insert dictionary entries" on public.dictionary_entries;
create policy "Dictionary editors and staff can insert dictionary entries"
  on public.dictionary_entries
  for insert
  with check (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role in ('dictionary_editor', 'admin', 'editor')
    )
  );

drop policy if exists "Staff can update dictionary entries" on public.dictionary_entries;
create policy "Dictionary editors and staff can update dictionary entries"
  on public.dictionary_entries
  for update
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role in ('dictionary_editor', 'admin', 'editor')
    )
  );

drop policy if exists "Staff can delete dictionary entries" on public.dictionary_entries;
create policy "Dictionary editors and staff can delete dictionary entries"
  on public.dictionary_entries
  for delete
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role in ('dictionary_editor', 'admin', 'editor')
    )
  );

-- ----------------------------------------------------------------------------
-- 4. Public error reports & word correction suggestions
-- ----------------------------------------------------------------------------
create table if not exists public.dictionary_reports (
  id bigint generated by default as identity primary key,
  entry_id bigint references public.dictionary_entries(id) on delete set null,
  entry_word text not null default '',
  report_type text not null default 'inaccurate_definition'
    check (report_type in (
      'inaccurate_definition',
      'spelling_error',
      'pos_error',
      'missing_word',
      'dialect_or_variant',
      'other'
    )),
  suggested_word text not null default '',
  suggested_definition text not null default '',
  dialect text not null default ''
    check (dialect in ('', 'Pagro', 'Mo:ying', 'Délu', 'Sa:yang', 'Oyan', 'Dambug')),
  notes text not null default '',
  reporter_name text not null default '',
  status text not null default 'pending'
    check (status in ('pending', 'applied', 'reviewed', 'dismissed')),
  reviewer_note text not null default '',
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_dict_reports_status_created
  on public.dictionary_reports (status, created_at desc);

create index if not exists idx_dict_reports_entry_id
  on public.dictionary_reports (entry_id);

alter table public.dictionary_reports enable row level security;

drop policy if exists "Anyone can submit dictionary reports" on public.dictionary_reports;
create policy "Anyone can submit dictionary reports"
  on public.dictionary_reports
  for insert
  with check (
    status = 'pending'
    and reviewed_by is null
    and reviewed_at is null
  );

drop policy if exists "Dictionary editors can read reports" on public.dictionary_reports;
create policy "Dictionary editors can read reports"
  on public.dictionary_reports
  for select
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role in ('dictionary_editor', 'admin', 'editor')
    )
  );

drop policy if exists "Dictionary editors can update reports" on public.dictionary_reports;
create policy "Dictionary editors can update reports"
  on public.dictionary_reports
  for update
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role in ('dictionary_editor', 'admin', 'editor')
    )
  );

drop policy if exists "Dictionary editors can delete reports" on public.dictionary_reports;
create policy "Dictionary editors can delete reports"
  on public.dictionary_reports
  for delete
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role in ('dictionary_editor', 'admin', 'editor')
    )
  );

-- ----------------------------------------------------------------------------
-- 5. Updated search_dictionary & suggest_dictionary RPCs
-- ----------------------------------------------------------------------------
drop function if exists public.suggest_dictionary(text, text, integer);
drop function if exists public.search_dictionary(text, text, text, text, text, integer, integer);

create or replace function public.search_dictionary(
  p_query text default '',
  p_mode text default 'both',
  p_section text default null,
  p_pos text default null,
  p_category text default 'dictionary',
  p_limit integer default 40,
  p_offset integer default 0
)
returns table (
  id bigint,
  sort_order integer,
  word text,
  section text,
  pos text,
  pos_tags text[],
  definition text,
  senses jsonb,
  page integer,
  category text,
  meta jsonb,
  alternative_spellings text[],
  dialect_variants jsonb,
  match_type text,
  score real,
  total_count bigint
)
language plpgsql
as $$
declare
  v_q text := trim(coalesce(p_query, ''));
  v_lower text := lower(v_q);
  v_fold text := public.mising_fold(v_q);
  v_plain text := public.mising_plain(v_q);
  v_compact text := public.mising_compact(v_q);
  v_regex text := regexp_replace(v_lower, '([.*+?^${}()|[\]\\])', '\\\1', 'g');
  v_plain_regex text := regexp_replace(v_plain, '([.*+?^${}()|[\]\\])', '\\\1', 'g');
  v_ts tsquery;
  v_mode text := lower(coalesce(p_mode, 'both'));
  v_limit integer := least(greatest(coalesce(p_limit, 40), 1), 100);
  v_offset integer := greatest(coalesce(p_offset, 0), 0);
begin
  perform set_config('pg_trgm.similarity_threshold', '0.24', true);

  if v_q = '' then
    return query
    with base as (
      select d.*
      from public.dictionary_entries d
      where (p_category is null or p_category = 'all' or d.category = p_category)
        and (p_section is null or p_section = '' or p_section = 'all' or d.section = p_section)
        and (p_pos is null or p_pos = '' or p_pos = 'all' or p_pos = any(d.pos_tags))
    )
    select
      b.id,
      b.sort_order,
      b.word,
      b.section,
      b.pos,
      b.pos_tags,
      b.definition,
      b.senses,
      b.page,
      b.category,
      b.meta,
      b.alternative_spellings,
      b.dialect_variants,
      'browse'::text as match_type,
      0::real as score,
      count(*) over() as total_count
    from base b
    order by b.sort_order asc
    limit v_limit
    offset v_offset;
    return;
  end if;

  v_ts := websearch_to_tsquery('english', v_q);

  return query
  with scored as (
    select
      d.*,
      case
        when v_mode in ('both', 'mising') then
          case
            when d.word_lower = v_lower then 1000.0
            when d.word_fold = v_fold then 950.0
            when d.word_plain = v_plain then 900.0
            when d.variants_plain <> '' and length(v_plain) >= 1 and (
              d.variants_plain = v_plain
              or d.variants_plain ~ ('(^| \| )' || v_plain_regex || '($| \| )')
            ) then 880.0
            when length(v_compact) >= 2 and d.word_compact = v_compact then 850.0
            when length(v_plain) >= 1 and d.word_plain like v_plain || '%' then 740.0 - least(length(d.word_plain), 100)::real
            when length(v_compact) >= 2 and d.word_compact like v_compact || '%' then 690.0 - least(length(d.word_compact), 100)::real
            when d.variants_plain <> '' and length(v_plain) >= 2 and d.variants_plain like '%' || v_plain || '%' then 540.0
            when length(v_plain) >= 2 and d.word_plain like '%' || v_plain || '%' then 510.0 - least(length(d.word_plain), 80)::real
            when length(v_plain) >= 3 and d.word_plain % v_plain then (330.0 * similarity(d.word_plain, v_plain))::real
            when d.variants_plain <> '' and length(v_plain) >= 3 and d.variants_plain % v_plain then (300.0 * similarity(d.variants_plain, v_plain))::real
            else 0.0
          end
        else 0.0
      end as m_score,
      case
        when v_mode in ('both', 'mising') then
          case
            when d.word_lower = v_lower then 'exact'
            when d.word_fold = v_fold then 'variant'
            when d.word_plain = v_plain then 'variant'
            when d.variants_plain <> '' and length(v_plain) >= 1 and (
              d.variants_plain = v_plain
              or d.variants_plain ~ ('(^| \| )' || v_plain_regex || '($| \| )')
            ) then 'dialect_or_alt'
            when length(v_compact) >= 2 and d.word_compact = v_compact then 'variant'
            when length(v_plain) >= 1 and d.word_plain like v_plain || '%' then 'prefix'
            when length(v_compact) >= 2 and d.word_compact like v_compact || '%' then 'prefix'
            when d.variants_plain <> '' and length(v_plain) >= 2 and d.variants_plain like '%' || v_plain || '%' then 'dialect_or_alt'
            when length(v_plain) >= 2 and d.word_plain like '%' || v_plain || '%' then 'substring'
            when length(v_plain) >= 3 and d.word_plain % v_plain then 'fuzzy'
            when d.variants_plain <> '' and length(v_plain) >= 3 and d.variants_plain % v_plain then 'fuzzy'
            else null
          end
        else null
      end as m_type,
      case
        when v_mode in ('both', 'english') then
          case
            when lower(regexp_replace(d.definition, '[.\s]+$', '')) = v_lower then 830.0
            when length(v_lower) >= 2 and lower(d.definition) ~ ('\m' || v_regex || '\M') then 650.0
            when v_ts is not null and d.definition_tsv @@ v_ts then (470.0 + least(120.0, ts_rank_cd(d.definition_tsv, v_ts) * 100.0))::real
            when length(v_lower) >= 2 and lower(d.definition) like '%' || v_lower || '%' then 360.0
            when length(v_lower) >= 4 and lower(d.definition) % v_lower then (220.0 * similarity(lower(d.definition), v_lower))::real
            else 0.0
          end
        else 0.0
      end as e_score,
      case
        when v_mode in ('both', 'english') then
          case
            when lower(regexp_replace(d.definition, '[.\s]+$', '')) = v_lower then 'english_exact'
            when length(v_lower) >= 2 and lower(d.definition) ~ ('\m' || v_regex || '\M') then 'english_word'
            when v_ts is not null and d.definition_tsv @@ v_ts then 'english_fts'
            when length(v_lower) >= 2 and lower(d.definition) like '%' || v_lower || '%' then 'english_substring'
            when length(v_lower) >= 4 and lower(d.definition) % v_lower then 'english_fuzzy'
            else null
          end
        else null
      end as e_type
    from public.dictionary_entries d
    where (p_category is null or p_category = 'all' or d.category = p_category)
      and (p_section is null or p_section = '' or p_section = 'all' or d.section = p_section)
      and (p_pos is null or p_pos = '' or p_pos = 'all' or p_pos = any(d.pos_tags))
      and (
        (v_mode in ('both', 'mising') and (
          d.word_lower = v_lower
          or d.word_fold = v_fold
          or d.word_plain = v_plain
          or (length(v_compact) >= 2 and d.word_compact = v_compact)
          or (length(v_plain) >= 1 and d.word_plain like v_plain || '%')
          or (length(v_compact) >= 2 and d.word_compact like v_compact || '%')
          or (length(v_plain) >= 2 and d.word_plain like '%' || v_plain || '%')
          or (length(v_plain) >= 3 and d.word_plain % v_plain)
          or (d.variants_plain <> '' and length(v_plain) >= 2 and d.variants_plain like '%' || v_plain || '%')
          or (d.variants_plain <> '' and length(v_plain) >= 3 and d.variants_plain % v_plain)
        ))
        or
        (v_mode in ('both', 'english') and (
          lower(regexp_replace(d.definition, '[.\s]+$', '')) = v_lower
          or (length(v_lower) >= 2 and lower(d.definition) like '%' || v_lower || '%')
          or (v_ts is not null and d.definition_tsv @@ v_ts)
          or (length(v_lower) >= 4 and lower(d.definition) % v_lower)
        ))
      )
  ),
  ranked as (
    select
      s.*,
      case when s.m_score >= s.e_score then s.m_type else s.e_type end as best_type,
      greatest(s.m_score, s.e_score)::real as best_score
    from scored s
    where greatest(s.m_score, s.e_score) > 0
  )
  select
    r.id,
    r.sort_order,
    r.word,
    r.section,
    r.pos,
    r.pos_tags,
    r.definition,
    r.senses,
    r.page,
    r.category,
    r.meta,
    r.alternative_spellings,
    r.dialect_variants,
    r.best_type as match_type,
    r.best_score as score,
    count(*) over() as total_count
  from ranked r
  order by r.best_score desc, r.sort_order asc
  limit v_limit
  offset v_offset;
end;
$$;

create or replace function public.suggest_dictionary(
  p_query text,
  p_mode text default 'both',
  p_limit integer default 10
)
returns table (
  id bigint,
  word text,
  pos text,
  definition text,
  category text,
  section text,
  page integer,
  alternative_spellings text[],
  dialect_variants jsonb,
  match_type text,
  score real
)
language plpgsql
as $$
begin
  return query
  select
    s.id,
    s.word,
    s.pos,
    s.definition,
    s.category,
    s.section,
    s.page,
    s.alternative_spellings,
    s.dialect_variants,
    s.match_type,
    s.score
  from public.search_dictionary(
    p_query := p_query,
    p_mode := p_mode,
    p_section := null,
    p_pos := null,
    p_category := 'all',
    p_limit := least(greatest(coalesce(p_limit, 10), 1), 25),
    p_offset := 0
  ) s;
end;
$$;
