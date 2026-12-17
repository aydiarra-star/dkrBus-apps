# Geospatial stop and access evidence contract

Status: design proposal for issue #442. This document does not change the remote database, passenger graph, or production data.

## Why this contract is needed

The current remote `RemoteMobilityGraph` exposes `reference_stops` as `id`, `canonical_name`, and aliases. `stop_network_memberships` exposes `has_geolocation`, but no coordinates, coordinate source, precision, or review state. A boolean cannot resolve a selected map coordinate to a boarding point, and it cannot distinguish a platform from a station centroid, a landmark, or a nearby road junction.

The routing UI already carries WGS84 coordinates for selected catalogue entries. The documentary candidate planner, however, cannot safely resolve an arbitrary GPS/map endpoint against the remote stop graph. Do not solve this by geocoding names at runtime or selecting the nearest stop without evidence.

## Separate concepts

Do not store all geography in one coordinate pair on `reference_stops`. A canonical stop name may cover several networks, directions, platforms, station entrances, or separated road-side boarding points.

Use distinct records for:

1. **Reference stop identity** — the canonical logical stop and its aliases.
2. **Access point / platform evidence** — a specific physical point where a passenger can board, alight, enter, or change platforms.
3. **Directed pedestrian connector** — a reviewed public path between two access points, including station exits, crossings, gates, and barriers.
4. **Directed transfer permission** — permission to change from a specific incoming call/platform to a specific outgoing call/platform. This is not implied by shared names or coordinates.

A place centroid, hospital, market, village, route waypoint, road junction, or generic map pin is not a boarding point.

## Proposed access-point record

A future table or equivalent versioned source should provide the following fields:

| Field | Requirement | Meaning |
|---|---|---|
| `id` | required, stable | Access-point identity; never a display label |
| `reference_stop_id` | required | Canonical logical stop |
| `network_id` | nullable | Network using this physical access point |
| `line_id` / `direction_id` | nullable | Narrower attribution where the evidence is line- or direction-specific |
| `access_type` | required enum | `boarding_platform`, `alighting_platform`, `station_entrance`, `interchange_gate`, `landmark_anchor`, or `unverified_anchor` |
| `latitude`, `longitude` | nullable pair | WGS84 coordinate of this physical object, not the surrounding neighbourhood |
| `accuracy_m` | nullable | Source-claimed or measured horizontal accuracy; unknown stays null |
| `source_id` | required | Foreign key to the mobility source registry |
| `source_feature_id` | nullable | Stable external object/feature identifier (for example OSM node/way or operator feature ID) |
| `coordinate_method` | required enum | `operator_published`, `official_gis`, `field_survey`, `osm_platform`, `osm_stop_position`, `manual_map_review`, or `other_documentary` |
| `evidence_status` | required enum | `candidate`, `verified`, `rejected`, `superseded` |
| `observed_at` | required | When the source/evidence was observed |
| `reviewed_at` | nullable | When a reviewer validated this specific point |
| `valid_from`, `valid_to` | nullable | Operational validity window, distinct from observation time |
| `review_note` | nullable | Short reason for admission, ambiguity, or rejection |

Constraints:

- Latitude and longitude must both be null or both be present.
- Present coordinates must satisfy WGS84 bounds: latitude [-90, 90], longitude [-180, 180].
- `verified` requires a source, an observation date, and a review record; a coordinate alone cannot set this status.
- A verified `boarding_platform` or `alighting_platform` must be attributed to an actual stop identity. A landmark anchor can never be promoted to a platform by proximity.
- Multiple access points may belong to one reference stop. Never collapse opposite carriageways or separated platforms into a single centroid.
- Preserve source coordinates and IDs; do not silently overwrite an old point when evidence changes. Supersede it and retain history.
- Do not infer a reverse direction or reverse transfer from one directional record.

## Proposed directed pedestrian connector

A connector must link two explicit access-point IDs and carry:

- stable ID, `from_access_point_id`, `to_access_point_id`;
- directed path geometry or a versioned sequence of pedestrian graph edge IDs;
- distance in metres only when computed from that path;
- source ID, source feature IDs, observation date, evidence status and reviewer;
- access restrictions, crossing/barrier observations, and step-free status (`yes`, `no`, `unknown`);
- elapsed walking time only if measured or supported by an explicitly approved model, with the method and uncertainty recorded.

A straight-line distance is not a pedestrian connector. A path in one direction does not authorize the reverse direction. Unknown walking time remains null; do not substitute distance divided by an assumed walking speed in the confirmed itinerary.

## Proposed directed transfer permission

A transfer permission must identify the exact incoming and outgoing platform/call identities and direction. It must record whether it is:

- same-platform, with explicit platform identity and no walk edge; or
- between platforms, with a directed pedestrian connector.

Minimum interchange time is nullable and requires a source or a measured operational rule. A common station name, stop name, route crossing, shared canonical stop ID, or small geographic distance is insufficient.

## Admission rules for GPS/map endpoints

For a passenger coordinate:

1. Validate WGS84 coordinates.
2. Search only within a configured radius against `verified` access points that are valid for the requested service date and allowed mode.
3. Return a ranked candidate list with the access-point ID, network, platform/access type, distance, source, and review status.
4. Require explicit selection when multiple plausible access points remain.
5. Connect the passenger coordinate to the access point only through an admitted public pedestrian path. If only a straight-line distance is available, show an unresolved endpoint or a clearly labelled non-routable suggestion.
6. Apply the same rules independently to the destination egress point.
7. Keep the resolved access-point IDs and source snapshot in the request identity/cache key. A stale response must not overwrite a newer endpoint selection.

Do not use a fixed proximity threshold as proof of physical access. A threshold only limits candidate discovery; it does not admit a walk edge.

## Remote graph/API evolution

The existing `has_geolocation` boolean is too weak to support routing. During migration:

- Keep it for backward compatibility, but derive it only from the existence of at least one currently verified coordinate for the relevant membership.
- Add a versioned `access_points` collection and its source/review metadata to the remote graph contract.
- Add directed `pedestrian_connectors` and `transfer_permissions` separately; do not overload the current `transfers` relation unless its schema carries exact platform endpoints, direction, proof status, and source.
- Validate optional new fields strictly. If a new field is malformed, reject that graph snapshot rather than silently dropping invalid access evidence.
- Keep old snapshots usable for documentary lookup, but they must not resolve arbitrary GPS endpoints.
- Include the geospatial evidence version in the graph snapshot/cache identity.

No migration should be applied until the remote schema owner confirms the existing table names, source registry constraints, RLS policies, and publication function. This repository's current SQL migrations cover the private GTFS worker/staging system; they do not establish the live central mobility-graph schema.

## Rollout and acceptance tests

1. **Inventory only:** export candidate coordinates and source IDs without changing passenger graph admission.
2. **Human review:** verify each platform/access point, direction attribution, and validity; reject station/village/market centroids as boarding points.
3. **Read-only API:** publish versioned access points with provenance; verify cache and snapshot validation.
4. **Endpoint discovery:** test GPS points near a verified platform, near a station entrance, between two platforms, near an ambiguous stop pair, outside the coverage area, and against stale snapshots.
5. **Pedestrian evidence:** test directed connectors with gates/crossings, blocked paths, step-free unknowns, and no reverse edge.
6. **Transfer evidence:** test same-platform changes separately from between-platform transfers and require dated service witnesses where a scheduled transfer is claimed.
7. **Passenger graph admission:** only after the above tests pass may reviewed access/transfer edges enter the confirmed graph.

Required invariants:

- No source ID or review metadata means no verified access point.
- No verified platform means no confirmed boarding/alighting endpoint.
- No directed pedestrian connector means no confirmed walk/transfer between distinct access points.
- No explicit reverse evidence means no reverse transfer.
- No supported time means null duration, never zero.
- Candidate/documentary access evidence remains outside the confirmed passenger graph.

## Dakar-specific audit leads (not admitted links)

Existing repository audits provide useful investigation targets, not passenger-graph edges:

- **Colobane:** TER station and bus-station objects are mapped about 307 m apart in straight-line distance. The TER passenger exit, exact AFTU/DDD bays, legal crossings, and continuous pedestrian path are not established. Lines 30 and 33 have documentary AFTU catalogue/detail agreement at the bus station; other lines remain conflicted or unlocated.
- **AFTU 42 / BRT Police des Parcelles:** both sources name the sector, but the AFTU boarding point and its relationship to the BRT platforms are not identified. Keep as a review candidate.
- **AFTU 53 / Keur Massar–Sébikotane:** several published waypoints have only village, market, facility, or road-junction anchors. These are useful for geographic review, not boarding coordinates. P11 and the AFTU terminus are not assumed to be the same platform.
- **AFTU 1 / Lat Dior and HLM Grand Yoff/Grand Médine:** conflicting published terminus labels mean the northern endpoint must remain ungeocoded until operator clarification.

These examples must be revisited against current sources before any admission decision; historical coordinates do not become current platform evidence automatically.
