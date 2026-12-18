# Live mobility graph audit — routing readiness

Date: 2026-12-18  
Scope: read-only audit of the connected Dakar Bus Supabase project and the graph contract consumed by `src/routing/candidateBusTopology.ts`.  
Mutation: **none**. No SQL writes, migrations, imports, publication, or production-data changes were made.

## Executive decision

The application already has a sizeable documentary graph, but it is **not yet a verified passenger-routing graph**. The bottleneck is now measurable:

- The database contains 346 line records, 520 direction records and 4,904 ordered line-stop calls. This is enough material to run topology experiments.
- All five network records (`aftu`, `brt`, `ddd`, `tata`, `ter`) are still `candidate`.
- There are no `verified` or `published` stop records in the passenger stop table.
- AFTU and DDD stop geography is extremely sparse: only 12 AFTU and 10 DDD stop identities have coordinates; TATA has 11. BRT has 23 and TER 13.
- The two transfer records in the database are both candidates, have no source ID, have no walking time, and describe 1,000 m and 1,400 m separations. They are not verified pedestrian paths.
- AFTU/TATA/DDD service patterns are candidate estimates, not verified schedules.
- The remote AFTU line 58 data conflicts with the current official catalogue and with the separately user-validated 49-stop SAHM–COMICO material.

Therefore, the current graph may support **documentary stop-to-stop candidate paths**, but it must not claim verified door-to-door journeys or guaranteed transfers. The route UI must continue to separate confirmed, published-direct, and documentary-candidate groups.

## Read-only database snapshot

### Stored volume

| Network | Line records | Direction records | Ordered calls | Stop identities with coordinates |
|---|---:|---:|---:|---:|
| AFTU | 144 (candidate + archived versions) | 216 | 1,972 | 12 |
| TATA | 124 (candidate + archived versions) | 186 | 1,500 | 11 |
| DDD | 75 (candidate + archived versions) | 113 | 1,360 | 10 |
| BRT | 2 | 3 | 46 | 23 |
| TER | 1 | 2 | 26 | 13 |
| **Total** | **346** | **520** | **4,904** | — |

The line-record totals include archived copies and must not be interpreted as the number of unique active public lines. AFTU has 72 candidate line records plus 72 archived counterparts; TATA has 62 plus 62; DDD has 38 candidate and 37 archived records.

### Schedule and geometry tables

The live database currently has:
- `mobility_trips`: 0 rows.
- `mobility_stop_times`: 0 rows.
- `mobility_service_calendars`: 0 rows.
- `mobility_calendar_exceptions`: 0 rows.
- `mobility_shapes`: 0 rows.
- `mobility_line_stops`: 4,904 rows.
- `mobility_stops`: 1,169 rows.

This means the graph has ordered stop sequences but no imported vehicle trips, stop-level departure/arrival times, service calendars, or bus route geometries. Candidate headway patterns are not a substitute for GTFS trips/stop_times. The present system can establish that a candidate route follows an ordered stop sequence; it cannot calculate a reliable bus departure, arrival, ride duration, route geometry, or GPS access path from the current database.

### Admission status

- Network records: 5/5 candidate.
- Stop records: 0 verified, 0 published.
- The candidate AFTU directions include 72 source-documented outbound claims and 72 reverse-derived claims.
- The candidate TATA directions include 62 source-documented outbound claims and 62 reverse-derived claims.
- The candidate DDD data includes 38 source-documented directions, 34 reverse-derived directions and 4 unknown-method directions.
- BRT and TER each have a source-documented candidate direction and a reverse-derived candidate direction; BRT also has an empty unknown-method direction.
- Service patterns: AFTU 144 candidate estimated-frequency records; TATA 124 candidate estimated-frequency records; DDD 152 candidate estimated-frequency records; BRT 7 verified published-frequency records; TER 6 verified published-frequency records.

A candidate estimated-frequency record is not an operator-confirmed timetable. The verified BRT/TER service patterns are useful inputs, but they do not upgrade candidate line or stop records.

### Transfers

The database currently contains only two transfer records:

| From | To | Distance | Walking time | Source | Status |
|---|---|---:|---:|---|---|
| TER Dakar | BRT Petersen – Papa Gueye Fall | 1,000 m | unknown | none | candidate |
| TER Colobane | BRT Place de la Nation | 1,400 m | unknown | none | candidate |

These distances are not a reviewed pedestrian path, station-exit route, crossing validation, or accessibility assessment. The routing engine must not treat them as verified walk edges or calculate walking time from them.

### AFTU line 58 conflict

The connected graph currently contains two competing source-documented outbound claims for AFTU line 58:

- Fass Mbao (Rail-Ba) → SHAM, with a 12-stop sequence through Route nationale 1, Fass Mbao, Sicap Mbao, Diamaguène, Poste Thiaroye, Péage, Échangeur Hann, Avenue Bourguiba, École Normale and UCAD.
- A shorter Fass Mbao → SHAM variant with a 7-stop sequence.

Each also has a reverse-derived candidate sequence. The database does not contain the separately validated 49-stop SAHM → COMICO sequence and partial 41-stop return list from the project evidence.

The current AFTU catalogue lists line 57 as SAHM–COMICO and line 58 as Diamalaye–Cité Gendarmerie (Jaxaay). The AFTU detail page numbered 58 instead describes Fass Mbao–SHAM. Do not merge these claims by number, overwrite the 49-stop project evidence, or activate either route as verified until termini and direction are reconciled.

Sources checked:
- AFTU current catalogue: https://aftu-senegal.org/infos-pratiques/
- AFTU detailed route page 58: https://aftu-senegal.org/map/dakar-urbain-ligne-58/

## Official GTFS and black-box validation lead

The CETUD's official data-system page states that it has digitized Dakar's public-transport network into GTFS files containing schedules, stops, routes, trips, fares and services, with the stated aim of supporting open data and passenger applications: https://cetud.sn/observatoire/systeme-de-donnees/

The page does **not** expose a direct GTFS download URL. The repository must not invent one, scrape a private endpoint, or treat the statement as proof that a public feed is currently downloadable. Keep this as the highest-priority official data-acquisition lead. No CETUD contact/request has been sent.

CETUD also announced its official CETUD Mobilités app on 16 November 2026. Its public description says it plans trips across AFTU, Dakar Dem Dikk, BRT, TER and other networks, combines public transport with walking, and compares duration, cost and walking time:
- Official announcement: https://cetud.sn/cetud-mobilites-une-application-pour-simplifier-vos-deplacements/
- App Store listing: https://apps.apple.com/fr/app/cetud-mobilit%C3%A9s/id6814449080
- Google Play listing: https://play.google.com/store/apps/details?id=sn.cetud.move

This app is a potential **black-box reference for validating selected origin/destination journeys**, not a source whose results should be copied blindly. For each comparison, capture the same date/time, endpoints, selected networks, route legs, transfer location, walk duration and total duration; investigate disagreements rather than automatically treating either output as ground truth. Its public listing does not establish that an API or downloadable feed is open to third-party apps.

## OSM geocode-match quality audit

The OSM sync has imported 1,111 objects. The current candidate-match table contains 498 candidate pairs across 201 mobility stop identities:
- 37 exact-name pairs.
- 461 fuzzy-name pairs.
- 422 pairs have a similarity score below 0.70.
- All matches remain `candidate`; the public coordinate RPC reads only `mobility_stops.location`, not candidate OSM matches. Therefore, these suggestions are not yet used as canonical boarding coordinates.

The current database function `refresh_mobility_osm_stop_matches` ranks by trigram similarity of the stop name/aliases only (threshold 0.45, up to three candidates). It does not currently filter for bus-specific OSM tags, compare the OSM network/operator to the mobility network, or use line-sequence/geographic context. This is safe only because matches remain candidates and are not automatically promoted.

The deployed `dakar-bus-osm-stops-sync` Edge Function and this SQL matcher are not currently represented in the repository's `supabase/functions` and `supabase/migrations` trees. They must be brought under version control before changing their behavior; do not hot-edit the live function or database. The next safe step is to vendor the deployed source and matcher definition into the repository, add SQL/Edge Function tests for bus-vs-rail filtering and network-aware matching, then deploy through the existing reviewed workflow.

Concrete false-positive / ambiguity examples from the current candidate set:
- **Bountou Pikine** has fuzzy matches (score 0.4667) to OSM objects named `Pikine` tagged `railway=platform`, `train=yes`, `operator=SETER`, `public_transport=platform`. These are TER railway platforms, not bus boarding points.
- **Petersen** has multiple exact-name OSM candidates tagged `network=SunuBRT`; the same name does not prove that the DDD/AFTU bus bay and BRT platform are the same physical access point.
- **UCAD** has multiple exact-name candidate points, with about 20 m maximum pairwise separation; separate platforms/directions must not be collapsed into one coordinate.
- **Marché Tilène** has nine candidate pairs across several mobility stop identities, with up to 318 m between candidate points. Exact name alone cannot identify the correct boarding side or route-specific stop.

Required improvement before any coordinate admission:
1. Exclude rail-only platforms unless the OSM object explicitly also supports bus service.
2. Prefer `highway=bus_stop`, `amenity=bus_station`, and bus-tagged `public_transport=platform/stop_position`; keep ambiguous objects as manual-review leads.
3. Compare OSM `network`/`operator` tags with the mobility network and line evidence.
4. Keep multiple physical access points per logical stop and direction; do not overwrite a stop coordinate with a single centroid.
5. Add route-sequence, nearby-stop order and map-review evidence before a candidate becomes a verified boarding/alighting point.
6. Keep candidate OSM geometry outside the passenger graph until a reviewer admits the specific access point.

No OSM match was promoted and no canonical stop coordinate was changed during this audit.

## First real cross-network candidate corridor

The connected database exposes one concrete, reproducible candidate path:

**Dakar TER → Keur Mbaye Fall → AFTU 55 → Croisement Keur Massar**

- TER direction `Dakar → Diamniadio`: Keur Mbaye Fall is call 9 in the current 13-stop TER reference sequence.
- AFTU line 55 source-documented direction: Keur Mbaye Fall is call 4 and Croisement Keur Massar is call 5. The stop identity at Keur Mbaye Fall is shared with the TER record, so the topology engine can join the two ride segments without inventing a station name match.
- AFTU's detailed page 55, dated 6 July 2026, publishes the 13-stop sequence from Terminus Rufisque Sonadis to Petersen and explicitly lists Keur Mbaye Fall immediately before Croisement Keur Massar: https://aftu-senegal.org/map/dakar-urbain-ligne-55/
- The shared stop is still a candidate stop, not a verified platform interchange. There is no reviewed pedestrian path, walking distance, walking time, or accessibility evidence. The result must therefore remain a candidate and must not display a guaranteed transfer or total duration.
- The opposite direction is present in the database only as reverse-derived candidates for both AFTU 55 and TER. It may be shown as a clearly labelled reverse candidate, never as an independently documented or verified service.

A regression test now reproduces the actual TER station order and AFTU 55 stop order in both directions. It asserts the one-change topology, candidate transfer status, null walking metrics, and null total time. This is a real-source-shaped fixture, not a claim that the live graph has been admitted to confirmed routing.

There are 344 shared stop IDs across more than one network in the current database; 79 are shared by at least three networks, but only 15 of those shared identities are geolocated and none is verified or published. These are investigation candidates, not 344 proven physical interchanges.

## Consequences for the route planner

1. **Keep direct topology search available for named, identifiable stops.** Consecutive documented calls can support a candidate ride even when there is no timetable. Keep time fields null.
2. **Do not resolve arbitrary GPS points to bus stops yet.** The current bus stop coordinate coverage is too sparse and almost all stop records are candidate. Exact-name resolution is not a GPS boarding-point resolution.
3. **Do not promote a shared name into a confirmed interchange.** A same-ID or same-name match can be shown only as a candidate unless a specific platform and directed pedestrian connector are verified.
4. **Do not infer return service as confirmed.** Reverse-derived directions may be shown only as explicitly labelled candidates; keep their provenance visible.
5. **Do not rank unlike evidence groups together.** Verified timed itineraries, published direct rides and documentary candidates have different semantics.
6. **Require line AND direction admission for a verified ride.** A verified direction on a candidate line is not a verified ride; this is now enforced in the candidate planner and covered by a regression test.
7. **Do not display estimated travel time as if it were calculated from observed service.** No run-time, headway, waiting, or total time should be fabricated from the current DDD/AFTU/TATA estimates.

## Next implementation sequence

### P0 — Make the existing candidate engine honest and testable

- Keep line status and direction status separate.
- A ride is verified only when both the line and its direction are verified.
- Preserve reverse-derived and incomplete direction provenance.
- Add a production-shaped fixture from an approved snapshot; synthetic graph fixtures alone are insufficient.
- Add end-to-end route tests for both directions and for direct, one-change and two-change paths.

### P1 — Reconcile and admit the actual bus graph

- Reconcile current AFTU catalogue rows against detailed route pages by termini and stop sequence, not by route number alone.
- Reconcile the DDD passenger catalogue and keep conflicting variants separate.
- Resolve AFTU/TATA cross-network duplicates using stable route identity, not line number alone.
- Geolocate only actual boarding/alighting points with source IDs and review status; keep landmarks and junctions out of the boarding graph.
- Validate a useful first set of transfer hubs (Petersen, Colobane, Baux Maraîchers, Thiaroye, UCAD and major BRT/TER interfaces) with platform-level access and directed pedestrian connectors.

### P2 — Add reliable journey times

- Use published GTFS trips/stop_times or operator-published timetables where available.
- For DDD/AFTU/TATA where timetables are not published, store explicit, dated frequency windows as estimates and show ranges rather than false exact departure times.
- Keep observed/estimated ride-time models separate from published schedules; require calibration evidence before displaying total travel time.
- Calculate a transfer itinerary's departure feasibility only when the two service patterns and transfer access are both sufficiently supported.

### P3 — Release gates

A network or corridor may enter confirmed routing only when its source, validity date, route direction, ordered calls, boarding/alighting access, service pattern and transfer rules have passed their respective checks. The rest can remain useful documentary candidates without blocking the whole network.

## Code change in this pass

The candidate planner previously copied `direction.status` into `sourceStatus`, even when the parent line record was still only a candidate. It now sets a ride's source status to `verified` only if **both** the line and the direction are verified. The UI also states whether the line and direction are both verified or still candidate. A regression test covers candidate-line/verified-direction, verified-line/verified-direction and verified-line/candidate-direction combinations.

This is a narrow safety fix; it does not alter the database or claim the existing AFTU/DDD graph is ready for confirmed routing.
