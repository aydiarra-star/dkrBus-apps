# Unified passenger-routing contract

Status: implementation in progress for issue #442. Endpoint resolution is integrated into the route form; the three routing engines and their results are still separate. This document is a design constraint, not a claim that a unified router is implemented.

## 1. Product contract

A passenger enters an origin and destination once. The application must return one of three honest outcomes:

1. **Confirmed itinerary** — every ride segment, direction, service-time input and required transfer is admitted by the confirmed passenger network. Any displayed duration is computed from admitted time data.
2. **Documented candidate** — the ordered ride topology is supported by documentary evidence, but one or more service-time or physical-transfer facts are missing. Show it separately, identify exactly what is unknown, and never rank it as faster than a timed itinerary. A candidate may contain a topology-only transfer based on shared stop identity; it must be labelled as an unverified physical change, not as a walkable interchange.
3. **No reliable itinerary** — no admissible path exists, endpoints are ambiguous, or the remaining path would require an invented stop, transfer, walk or duration. Explain the limiting reason and offer a useful retry.

Never silently promote a candidate to confirmed. Never fabricate a fallback duration.

## 2. Current integration boundary

The current app has separate result paths: local `planDakarJourney`, the `/api/journeys` direct-service lookup, and `CandidateBusPlannerPanel` backed by the documentary graph. The candidate planner intentionally leaves departure, waiting, ride, walking and total seconds null. It resolves documentary endpoints by exact canonical name/alias or stop ID; it explicitly rejects generic GPS/map-pin labels. Separately, `planPlaceJourney` can discover nearby calls around a coordinate, but straight-line proximity is not an access/egress walk and those stop-to-stop sections remain separate from a confirmed door-to-door trip. Thus GPS/map selection is not wholly unsupported: the local router can explore nearby calls, but the documentary candidate planner cannot yet use those coordinates and the two results are not unified. The `/api/journeys` lookup is another independent direct-service result path. These paths must not be presented as one ranked door-to-door search.

The confirmed passenger router already has a stronger typed network model (`Place`, `PatternInput`, `FootwayInput`, platform bindings, directed same-platform changes and dated timetable/frequency services). Extend and adapt this model rather than creating another parallel graph or weakening its admission checks.

The endpoint-resolution contract in `src/routing/endpointResolution.ts` is now used by the route form's `selectRoutePoint` boundary. It distinguishes resolved, ambiguous and unresolved catalogue matches, preserves stable option IDs and published snapshot identity, and adapts a resolved option to the existing router endpoint shape. Tests cover duplicate names, non-selectable network labels, invalid coordinates, map landmarks (including non-prefixed IDs) and snapshotless published stops. A snapshotless published stop is kept as a coordinate/map endpoint rather than being promoted to a confirmed GTFS stop identity. This does not claim that a GPS coordinate has a verified pedestrian access path. The endpoint contract is integrated; the routing engines and their result presentation are not yet unified.

## 3. Canonical request and response

### Request

- `origin` and `destination`: typed endpoint references, each either a selected stop/place ID or a WGS84 coordinate with optional user label.
- `departureAt`: explicit local date/time plus IANA timezone; no implicit device/server timezone.
- `preferences`: maximum changes, walking tolerance, step-free requirement, allowed modes/networks, and whether candidates may be shown.
- `networkSnapshot`: immutable version/date identifier used for the entire calculation.

Raw text is an endpoint-resolution input, not a graph node. Coordinates must be resolved to eligible access/egress places through reviewed spatial evidence and configured limits; nearest-by-distance alone is not proof of a walkable connection.

### Endpoint resolution

Return a typed result: `resolved`, `ambiguous`, or `unresolved`. Include candidate place IDs, resolution method, distance, and evidence. Require explicit disambiguation when multiple identities remain plausible. A map pin or GPS point must not be rejected merely because it is not an exact stop name; it must instead resolve through a bounded, reviewed access/egress connector or return a clear unresolved result.

### Itinerary

Each itinerary contains ordered legs with stable IDs:
- `walk`: directed, reviewed public footway/access connector, distance, evidence, accessibility and elapsed time only when supported.
- `ride`: network, line, direction, from/to calls, ordered-stop evidence, service model, timing model and provenance.
- `transfer`: explicit directed transfer or same-platform permission, from/to call identities, minimum time only when supported, accessibility and evidence.

Every leg carries a proof status and structured reason codes. The itinerary carries overall class (`confirmed` or `candidate`), snapshot ID, warnings, change count, and optional metric components. Unknown metrics are null, never zero.

## 4. Admission and transfer invariants

- A ride edge exists only between consecutive calls in an admitted, ordered direction. Do not bridge sequence gaps, ambiguous identities, duplicate ranks or missing calls.
- Reverse direction is separate evidence. Never reverse a route automatically unless the source explicitly validates that direction.
- A shared stop name, canonical stop ID, proximity or common interchange label is not physical transfer proof.
- A transfer is directional. Do not synthesize its reverse.
- Same-platform transfer requires the exact alight/board call pair and platform permission. It does not imply a walk through a station or paid area.
- Walking requires a reviewed directed public path with access/barrier checks. Geometry alone may support a distance estimate but not a connection-catching time.
- Step-free claims must be explicit. Unknown accessibility does not satisfy a step-free request.
- Candidate documentary edges may form a separate topology search, but cannot enter the confirmed timed search until all required ride, service and transfer admission criteria pass.

## 5. Time and ranking

Use a time-dependent multi-criteria search over the admitted network. For confirmed journeys, calculate:
- access walk;
- wait until a valid service departure (or a sourced frequency expectation/range);
- in-vehicle time from reviewed offsets or an explicitly approved model;
- transfer walk and minimum interchange time;
- final egress walk;
- total elapsed time, changes and walking distance.

Do not convert a headway into an exact departure. Preserve uncertainty/ranges where service data only supports a range. If a duration component is unavailable, the confirmed timed result must not claim a complete door-to-door total.

Ranking policy:
1. satisfy hard constraints (service active, direction, accessibility, maximum changes/walk);
2. prefer confirmed over candidate results;
3. among confirmed, compare total elapsed time and uncertainty, then changes, walking burden and robustness;
4. among candidates, compare topology quality (evidence completeness, changes, known transfer quality, destination proximity) without inventing time savings.

Offer diverse alternatives only after removing duplicate or dominated paths. Keep at least one robust/direct alternative when genuinely available; do not pad results with speculative variants.

## 6. Search and performance constraints

- Resolve endpoints once per request and retain resolution evidence.
- Build immutable adjacency indexes per network snapshot; do not rebuild the full graph for every expansion.
- Bound candidate count, maximum changes, visited states and result count.
- Use deterministic tie-breaking so tests and UI remain stable.
- Cache only by snapshot, service date, endpoints and relevant preferences.
- Fail closed on malformed or stale snapshots; preserve the currently admitted local network if a remote candidate snapshot fails.
- Keep remote/documentary loading asynchronous and cancellable; stale responses must not overwrite a newer search.

## 7. Reference validation matrix

The fixtures must be based on actual admitted network records, not guessed journey names or coordinates. Record fixture source IDs and expected leg identities. Cover:

| Scenario | Required assertion |
|---|---|
| Direct TER/BRT/DDD journey | Correct direction, stops and service-time calculation |
| AFTU/TATA direct journey | Only admitted sequence; no invented duration |
| One-network, two-line change | Exact directed transfer proof required |
| Cross-network DDD/AFTU/TATA/TER/BRT | Both ride edges and physical transfer independently evidenced |
| Return direction | Uses independently documented reverse direction |
| GPS/map-pin origin or destination | Resolved through reviewed access/egress connector or explicit unresolved result |
| Duplicate stop names | Ambiguous until user selects a stop identity |
| Sequence gap/duplicate rank | No edge across the gap |
| Derived reverse direction | Not admitted as source-documented |
| Candidate-only service | Candidate label; no confirmed ETA or total time |
| Missing timetable/headway | Unknown wait, not zero or guessed |
| Unverified transfer | No confirmed path through it |
| Step-free request | Unknown/step barriers excluded |
| No path / stale snapshot | Honest no-route result; no fabricated fallback |
| Faster direct vs slower transfer | Correct time-dependent ranking |
| Duplicate/dominated alternatives | Deduplicated and bounded result set |

For each fixture, assert the exact sequence of line/direction/stop IDs, proof class, transfer IDs, metric nullability, and deterministic order. Add negative tests for every forbidden inference above.

## 8. Acceptance gates before merge

1. A documented end-to-end trace from the search UI through endpoint resolution, network snapshot admission, router and result rendering.
2. Confirmed and candidate results are visibly and semantically separate.
3. No confirmed journey contains an unverified ride, transfer or walk.
4. No unknown duration is rendered as zero, a precise ETA or a total time.
5. The reference matrix passes with fixture provenance and exact expected legs.
6. Existing routing, map, accessibility, countdown and mobile performance suites pass.
7. Build, all CI checks and smoke tests pass on the exact proposed head SHA.
8. No production database mutation is required for a client/router-only change.

## 9. Delivery sequence

1. Add characterization tests for the three existing result paths and their merge/render behavior.
2. Define endpoint resolution and canonical result types without changing current output.
3. Adapt the confirmed router behind one orchestration boundary.
4. Adapt documentary topology into candidate-only output using the same canonical leg shape.
5. Add reviewed spatial access/egress connectors and real multi-network transfer evidence.
6. Add time-dependent ranking only for metrics supported by admitted data.
7. Switch the UI to one search orchestration and validate on the reference matrix.
8. Retire the duplicate paths only after parity and regression evidence.

Do not begin with a ranking tweak. Do not merge this architecture note as a substitute for working routing behavior.
