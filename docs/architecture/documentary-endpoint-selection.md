# Documentary endpoints in the journey selector

Status: partially implemented in PR #451 on `feat/unified-routing-contract-442`. The client-side selector/orchestration boundary is now implemented and covered by integration tests; documentary evidence is still not promoted to the confirmed passenger graph.

## Problem confirmed and correction delivered

The route form previously built `routeStopOptions` only from geographically usable/published stops and `edition.network.places`. Documentary `RemoteMobilityGraph.reference_stops` were loaded only by `CandidateBusPlannerPanel`, after both route points had already been selected. As a result, stops present only in the documentary graph and lacking coordinates could not be selected in the real route form.

PR #451 addresses this selector gap:

- The route tab lazily loads the documentary mobility graph and exposes a bounded index of up to 5,000 `reference_stops` in a distinct “Arrêts documentaires — position à confirmer” group.
- Each option retains its exact `reference_stops.id`, carries `lat: null` and `lon: null`, and includes declared aliases and line codes for search. Short reference IDs distinguish same-name choices in the selector.
- Documentary endpoints are stored separately from geographic `MapPoint` values. They are never adapted into fake `DakarEndpoint` coordinates, map points, geographic history or favorites.
- Two documentary endpoints start the candidate planner only; they do not call `/api/journeys` or the confirmed geographic router. A mixed geographic-reference/published + documentary pair can reach the candidate planner through the exact-name cross-catalogue resolver, while confirmed routing remains governed by its own endpoint contract.
- Documentary IDs resolve only by exact current ID. Stale IDs are rejected without label fallback. A geographic reference/published endpoint from another catalogue namespace can be mapped only by exact canonical name or declared alias; multiple matches remain ambiguous in the candidate topology planner. Generic map/GPS points are not promoted by name.
- Candidate results remain labelled as candidates and preserve unknown access, platform, walking and duration values. The UI warns when a geographic catalogue endpoint is bridged to the documentary graph by name.

## Remaining limits and rollout boundary

This is a client-side selection and orchestration improvement, not proof that any new passenger journey is physically usable.

- No Supabase migration or production data mutation was made.
- No documentary stop has been promoted into the confirmed passenger graph by this change.
- No GPS-to-stop snapping, physical platform/access identity, pedestrian connector, or inter-network transfer permission has been added or certified.
- An exact name/alias cross-catalogue match establishes a candidate identity only; it does not establish a shared physical stop, gate, quay, safe pedestrian path or transfer.
- The current real remote graph and its cross-catalogue ambiguities still require source-by-source review. Same-name records remain distinct by ID.
- Candidate paths do not acquire invented timetables, waiting times, walking legs or total travel durations.

## Tests and acceptance evidence

The branch tests cover:

- Coordinate-free documentary options, stable IDs, aliases, distinct same-name hints and rejection by the geographic endpoint resolver.
- Exact documentary ID resolution, stale-ID rejection, exact cross-catalogue name resolution and refusal of generic map points.
- Real-form integration for two documentary-only endpoints and for a geographic TER reference plus a documentary bus endpoint, without calling `/api/journeys` for candidate-only requests.
- Candidate-panel messaging for GPS endpoints that are not linked to verified quays.
- Existing confirmed route flows, request-key invalidation and build chunk-cycle safeguards.

PR #451 CI has passed the frontend tests, TypeScript/Vite build, Chromium journey smoke test, isolated PostgreSQL migration fixture, and private GTFS worker checks. Optional source-evidence steps that had no input were skipped; their absence is not evidence that the underlying transport data is complete.

## Next data-contract work

Before enabling arbitrary GPS routing or confirmed inter-network transfers, implement and review the separate geospatial evidence contract in `docs/architecture/geospatial-stop-evidence-contract.md`: versioned physical access points, directed pedestrian connectors, directed transfer permissions, provenance, validity periods, and human review. Keep candidate and confirmed result groups separate throughout.
