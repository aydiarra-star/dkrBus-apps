# Documentary endpoints in the journey selector

Status: implementation contract for issue #442. This document describes the missing selector-to-candidate boundary; it does not claim that documentary-only endpoints are already selectable in the application.

## Problem confirmed in the current flow

The route form builds `routeStopOptions` with `buildStopIndex(...)` from nearby/published stops and `edition.network.places`. The documentary `RemoteMobilityGraph.reference_stops` are loaded later by `CandidateBusPlannerPanel`, after both route points have already been selected. In addition, the route form's `selectRoutePoint` passes every selected option through `resolveEndpointCandidates`, which currently requires valid WGS84 coordinates and adapts the result to the geographic `MapPoint` contract.

Consequently, a stop that exists only in the documentary graph (for example, a canonical AFTU/TATA/DDD call without coordinates) cannot be selected in the real route form. The isolated candidate-panel test does not cover this selector integration.

## Required separation

Do not widen `MapPoint` to contain fake coordinates. Introduce a discriminated selection model at the form boundary:

- `geographic`: a resolved endpoint with valid coordinates and its existing identity/snapshot metadata. It may be passed to the confirmed local router and to the candidate engine when the documentary graph can resolve it.
- `documentary`: a selected `reference_stops.id` and canonical label, with source/network metadata when available, but no coordinate fields. It may be passed only to the documentary candidate engine.
- `unresolved` / `ambiguous`: no route endpoint is committed; explain the ambiguity or missing identity and allow the passenger to choose an exact option.

The selected item must retain its stable stop ID. A label is presentation only and must never become the identity key. If a canonical name maps to multiple graph IDs, require an explicit choice; do not silently fan out to all matches or choose the first.

## Selector data flow

1. Load the documentary graph asynchronously through the existing lazy graph loader and expose a bounded, normalized index of its `reference_stops` to the route selector.
2. Keep the existing local `buildStopIndex` unchanged for geographically usable options. Merge documentary options as a separate group (for example, “Arrêts documentaires — position à confirmer”), not as geographic stops.
3. Documentary options carry `kind: documentary`, `stopId`, `lat: null`, `lon: null`, and `selectable: true` only for the candidate endpoint picker. They must not be fed to `resolveEndpointCandidates` or converted to `DakarEndpoint`.
4. The UI displays the selected endpoint and its limitation. A documentary-only endpoint is not a valid input for the confirmed route engine; the candidate search can still run when both selected endpoints are resolvable in the documentary graph.
5. The candidate panel receives a typed candidate endpoint (`{ stopId }` for documentary IDs, or the stable selected stop ID for a geographic stop). It must not re-resolve by display name when an ID is available.
6. If one endpoint is geographic and the other documentary, the confirmed router may independently calculate only where its own contract permits; the candidate engine may evaluate the pair. Keep the two result groups separate.
7. GPS/map points remain geographic inputs. They can seed documentary search only after a separately reviewed access/egress binding resolves them to a documentary stop; distance or nearest-name matching is not sufficient.

## Form behavior and safety

- The submit action must distinguish “can run confirmed search” from “can run candidate search”; it must not block a candidate-only search merely because a documentary endpoint has no coordinates.
- A candidate-only selection must never enter `runJourneySearch`, history/favorites storage typed as geographic `MapPoint`, map recentering, or any function that assumes numeric `lat/lng`.
- Swapping endpoints must preserve each discriminated variant and stable ID.
- Clearing or changing either endpoint invalidates prior candidate results immediately; existing request-key/stale-response protection remains mandatory.
- If the documentary graph is unavailable, show its actual unavailable state. Do not silently drop the documentary option or imply that no bus route exists.
- If no exact stop ID can be resolved, show “non résolu” or “ambigu”; do not invent coordinates, aliases, transfer permissions, directions, schedules or walking legs.

## Required tests before implementation is accepted

### Domain and selector
- A documentary stop with `lat/lon = null` is selectable for candidate search but rejected by geographic endpoint resolution.
- Same-name documentary records with different IDs remain distinct and require explicit selection.
- An ID absent from the currently loaded graph is rejected as stale/unresolved.
- Search normalization handles accents, apostrophes, hyphens and declared aliases without fuzzy-promoting a different stop.
- Documentary options are visibly grouped and labelled “position/quai à confirmer”.

### Integration
- The real route form can select two documentary-only stops and starts the candidate planner without invoking the geographic router.
- A geographic TER endpoint plus documentary bus endpoint reaches only the eligible engines and keeps result groups separate.
- A documentary-only endpoint never reaches `runJourneySearch`, `toDakarEndpoint`, map positioning, geographic history or favorites.
- Swapping, clearing, reselecting and rapid successive searches preserve stable IDs and invalidate stale results.
- If the graph load fails, the UI reports candidate-engine unavailability and leaves confirmed route behavior unchanged.
- The existing TER/BRT confirmed journey flows, GPS behavior, map selection, history/favorites and mobile combobox accessibility remain green.

## Rollout boundary

Implement this as a client-side selection/orchestration change first. Do not create a Supabase migration, promote documentary records into the passenger graph, or add spatial transfers as part of this step. A separate data-contract change is required before GPS-to-stop snapping, public pedestrian access, platform identity or physical transfer can be asserted.
