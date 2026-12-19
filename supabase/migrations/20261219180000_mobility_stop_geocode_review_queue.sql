-- Expose a conservative, read-only queue for human review of OSM stop matches.
-- Candidate geocodes are never promoted by this view. Only status='verified'
-- records may be consumed as confirmed coordinates by downstream services.

create or replace view public.mobility_stop_geocode_review_queue
with (security_invoker = true)
as
with ranked as (
  select
    g.id as match_id,
    g.mobility_stop_id,
    g.osm_stop_id,
    g.match_score,
    g.match_method,
    g.matched_label,
    g.network_codes,
    g.review_note,
    s.canonical_name,
    o.name as osm_name,
    o.osm_type,
    o.osm_id,
    o.source_url as osm_source_url,
    extensions.st_y(o.location::extensions.geometry) as latitude,
    extensions.st_x(o.location::extensions.geometry) as longitude,
    row_number() over (
      partition by g.mobility_stop_id
      order by g.match_score desc, g.osm_stop_id
    ) as candidate_rank,
    count(*) over (partition by g.mobility_stop_id) as candidate_count_for_stop,
    lead(g.match_score) over (
      partition by g.mobility_stop_id
      order by g.match_score desc, g.osm_stop_id
    ) as second_best_score,
    count(*) over (partition by g.osm_stop_id) as candidate_count_for_osm
  from public.mobility_stop_geocode_matches g
  join public.mobility_stops s on s.id = g.mobility_stop_id
  join public.mobility_osm_stops o on o.id = g.osm_stop_id
  where g.status = 'candidate'
),
scored as (
  select
    ranked.*,
    match_score - second_best_score as score_margin
  from ranked
)
select
  match_id,
  mobility_stop_id,
  canonical_name,
  osm_stop_id,
  osm_type,
  osm_id,
  osm_name,
  latitude,
  longitude,
  osm_source_url,
  match_score,
  match_method,
  matched_label,
  network_codes,
  review_note,
  candidate_rank,
  candidate_count_for_stop,
  candidate_count_for_osm,
  second_best_score,
  score_margin,
  case
    when candidate_rank > 1 then 'alternate_candidate'
    when match_score >= 0.90
      and candidate_count_for_stop = 1
      and candidate_count_for_osm = 1
      and (second_best_score is null or score_margin >= 0.15)
      then 'priority_manual_review'
    when candidate_count_for_stop > 1
      or candidate_count_for_osm > 1
      or coalesce(score_margin, 1) < 0.15
      then 'ambiguous_manual_review'
    else 'low_confidence_manual_review'
  end as review_bucket
from scored;

comment on view public.mobility_stop_geocode_review_queue is
  'Read-only human-review queue. Priority means only a review order, never verification or passenger-graph eligibility. Candidate coordinates must not be used as confirmed stop coordinates.';

revoke all on public.mobility_stop_geocode_review_queue from public, anon, authenticated;
grant select on public.mobility_stop_geocode_review_queue to service_role;
