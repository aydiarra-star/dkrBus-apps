# Dakar cross-network stop anchors — read-only review (2026-12-19)

## Purpose

Prioritize physical stop/access reviews that can unlock useful DDD ↔ AFTU/TATA journey transfers. This is a review queue, **not** a list of admitted passenger transfers.

The snapshot was produced with read-only SQL against the DakarBus Supabase project on 2026-12-19. No production rows, geocoding decisions, passenger graph edges, or service patterns were modified.

## Admission rule

A shared canonical stop name, UUID, exact geocoder score, or nearby OSM point is not sufficient to create a transfer. Before admission, reviewers must establish:

1. The source stop identity really refers to the same physical boarding/alighting area for each network.
2. The OSM object is the correct stop/platform/station, not a homonym or unrelated platform.
3. A pedestrian path between the relevant boarding areas exists and is usable; measure it from a pedestrian graph or field observation.
4. The route sequence and direction are independently supported. A `reverse_derived` direction is not an independent published return timetable.
5. The evidence supports both directions where a bidirectional transfer is claimed.

Until then, keep the match and any transfer candidate-only; do not generate walking distance, walking time, interchange time, or a passenger-graph edge.

## Priority review queue

| Priority | Canonical stop | Candidate line evidence in current snapshot | OSM candidate evidence | Review decision |
|---|---|---|---|---|
| 1 | Terminus Liberté 5 | AFTU 77 and 78; DDD 6 | One exact-name OSM object, tagged `amenity=bus_station`, `public_transport=station`; point `(-17.4581869, 14.7235722)`, OSM node 5114785221 | Best first field-review target: a named bus station and candidate routes from both networks. Still not an admitted transfer; confirm actual bays/entrances and pedestrian access. |
| 2 | ZAC Mbao | AFTU 72; DDD 213 | One exact-name OSM bus-stop/platform node 4683236343 at `(-17.3021447, 14.7304126)`; no network/operator tag | High-value candidate with one mapped point. Confirm that both route stop records refer to this exact boarding location. |
| 3 | SIPS | AFTU 48, 66, 67, 81; DDD 16B, 217, 218 | One exact-name OSM node 4684726469 at `(-17.391191, 14.7431906)`; generic `highway=bus_stop` / `public_transport=stop_position`, no operator/network tag | Strong route-coverage candidate, weak operator attribution. Confirm which lines actually stop here and whether the physical boarding points coincide. |
| 4 | UCAD | AFTU 38, 58, 62; DDD 1, 7, 8, 20, 23 (plus a DDD 502 record requiring separate review) | Two exact-name OSM platforms tagged Dakar Dem Dikk, nodes 4666430963 and 4666430964, at `(-17.4620743, 14.6932398)` and `(-17.4621614, 14.6930841)` | Review as a cluster, not a single point. OSM currently attributes both mapped platforms to DDD; AFTU line-stop membership at the same canonical identity does not prove that AFTU boards at either platform. |
| 5 | Terminus Lat Dior | AFTU 82; DDD 11 | One exact-name OSM platform node 5706104492 at `(-17.441483, 14.6692555)`; no bus/operator tag | Useful candidate terminal. Confirm current operator use, platform identity, and whether both networks serve the same side/access. |
| 6 | Marché Tilène | AFTU 82; DDD 1, 4, 8 | Three exact-name OSM bus-stop/platform nodes 4666430951, 4666430952, 4666430953 at distinct coordinates; all tagged Dakar Dem Dikk | Do not collapse to one point. Review the three platforms against the exact route stop sequences and determine whether any AFTU boarding point is physically shared or walk-connected. |
| 7 | Arrêt Dial Mbaye | AFTU 36, 45, 49; DDD 221, 227 | Three exact-name OSM nodes at distinct positions; mixed DDD/no-network tags | Ambiguous multi-point cluster. Resolve the correct node per route before considering any transfer. |

### False-positive control: Castors

The same canonical label appears against AFTU and TATA records for lines 38, 39, 66, 71 and 75, but this is not evidence of an inter-network transfer: AFTU/TATA is one bus family in the passenger-facing product, and the two exact-name OSM candidates are not tied to an independently established DDD stop. Do not rank it as a DDD ↔ AFTU interchange from this match alone.

## Current transfer-registry snapshot

The read-only query of `mobility_transfers` returned exactly two records in this snapshot; both are `repository_declared`, `candidate`, with `accessibility_status=unknown`:

| Candidate transfer | Indicative distance stored | Walking duration |
|---|---:|---|
| TER Colobane ↔ BRT Place de la Nation | 1,400 m | Not recorded |
| TER Dakar ↔ BRT Petersen – Papa Gueye Fall | 1,000 m | Not recorded |

The records themselves describe these distances as indicative and say the exact pedestrian path still needs checking. They are not verified transfers and must not be presented as confirmed accessible connections. No DDD ↔ AFTU/TATA transfer appears in this transfer registry snapshot.

## Data-quality findings

- All geocode matches examined here remain `candidate`; none is a verified geocode match.
- The seven priorities above are selected from exact-name candidate matches with multiple network codes. Exact match score 1.0 is a text-match result, not a physical-access validation.
- Some OSM objects explicitly carry the Dakar Dem Dikk network/operator tag (UCAD and Marché Tilène). Their association to AFTU canonical stop identities comes from the source stop crosswalk; it does not independently establish an AFTU boarding point at those OSM objects.
- Some candidate line directions are `reverse_derived`. Treat those as derived route-order hypotheses, not independently published return services or timetables.
- AFTU and TATA rows can duplicate the same line family; count them once for network interchange analysis.
- No walking distance, walking duration, wait time, ride duration, or departure time is inferred in this review.

## Next operational action

Field-review Priority 1 (Terminus Liberté 5), then 2 (ZAC Mbao) and 3 (SIPS). For each, record separate boarding-point coordinates per operator/line, entrances/exits, pedestrian path geometry, observed walking distance, direction, date, and evidence source. Promote only the exact verified access relation; keep the rest documentary.

## Safety boundary for routing

This document does not authorize any transfer edge. It is an evidence-prioritization artifact only. The candidate itinerary planner may surface supported route sequences as documentary alternatives, but it must continue to leave departure times, waiting, walking, and total journey durations unknown where the source evidence is missing.
