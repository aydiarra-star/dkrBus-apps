# Production routing readiness snapshot — 2026-12-19

## Scope and method

Read-only audit of the DakarBus Supabase project `mdmuxzaewqzqutkqdylo`, schema `public`, performed on 2026-12-19. The queries inspect the mobility catalogue and transfer registry; they do not modify production data.

This snapshot is **not** a replacement for the passenger routing graph or the validated TER/BRT journey fixtures. It measures the current production knowledge graph's evidence coverage. Counts are database records, not counts of unique operating services. In particular, AFTU and TATA are separate network codes in this schema and must not be added together as if they were independent networks.

## Current catalogue snapshot

| Network code | Line records | Direction records | Directions with ordered stops | Distinct referenced stop IDs | Referenced stops with coordinates |
|---|---:|---:|---:|---:|---:|
| AFTU | 144 | 216 | 130 | 514 | 12 |
| TATA | 124 | 186 | 124 | 379 | 11 |
| DDD | 75 | 113 | 72 | 379 | 10 |
| BRT | 2 | 3 | 2 | 23 | 23 |
| TER | 1 | 2 | 2 | 13 | 13 |

All line and direction records in this snapshot have candidate status; there are no line or direction records with verified/published status in these tables. All 1,169 records in `mobility_stops` have candidate status; 36 have a stored location. The per-network stop counts overlap and should not be summed to infer a unique stop total.

### Service-pattern evidence

| Network | Pattern type | Status | Records |
|---|---|---|---:|
| AFTU | estimated_frequency | candidate | 144 |
| TATA | estimated_frequency | candidate | 124 |
| DDD | estimated_frequency | candidate | 152 |
| BRT | published_frequency | verified | 7 |
| TER | published_frequency | verified | 6 |

The `mobility_trips` table currently contains zero trip records. The verified TER/BRT frequency-pattern records are useful service evidence, but they are not individual trip departure times. Do not turn a frequency into a precise departure time or a guaranteed connection.

## Transfer registry

There are exactly two transfer records in the current snapshot. Both are candidate TER ↔ BRT records. Both carry an indicative walking-distance value; neither has a walking duration or an assessed accessibility status. There are no DDD ↔ AFTU/TATA transfer records in this registry snapshot.

Consequences:
- Do not display either transfer as a verified accessible pedestrian connection.
- Do not derive walking minutes from the distance without a validated pedestrian path and method.
- No DDD ↔ AFTU/TATA transfer may be inferred from similar stop names, shared aliases, or nearby OSM candidates alone.
- A shared canonical stop identity is not proof of a shared platform, entrance, crossing, or legal pedestrian path.

## Routing implications

1. **Keep the evidence tiers separate.** Verified local journeys, published direct services, and documentary candidates must remain distinct in both ranking and wording.
2. **Do not block candidate search solely because schedules are incomplete.** Candidate line/stop sequences can help discover a possible corridor, but candidate results must carry unknown departure, waiting, walking, and total-duration fields.
3. **Do not upgrade the catalogue based on this audit.** No production statuses, coordinates, line-stop links, or transfers were changed.
4. **Avoid presenting network record counts as service coverage.** The 144 AFTU and 124 TATA line records are not necessarily unique routes; their family relationship and possible duplicated records require identity-level reconciliation.
5. **Prioritize evidence that unlocks multiple origin-destination pairs.** First resolve physical boarding/access points for high-connectivity hubs (Liberté 5, ZAC Mbao, SIPS, UCAD, Petersen/Colobane) with separate platform coordinates and pedestrian links. Then validate both directions and source-backed service bounds for the associated corridors.
6. **Measure outcomes by origin-destination pairs, not PR count.** Each routing audit should report: tested pair, evidence tier returned, number of alternatives, changes, exact missing-evidence reason, and whether a candidate corridor was found without fabricating a time or transfer.

## Next validation tranche

Build a repeatable scenario matrix across Dakar's west/central/east/north/south corridors. Include at minimum:
- TER ↔ BRT direct/interchange examples already represented in the passenger graph;
- named AFTU/TATA endpoints with a source-documented direction but no coordinates;
- DDD ↔ AFTU/TATA hub candidates (Liberté 5, ZAC Mbao, SIPS, UCAD);
- GPS/map-point origins, which must remain unresolved until linked to a verified boarding point;
- reverse-direction queries, to ensure a derived reverse is never labelled as an independently published service.

For every pair, retain the raw engine outcome and classify it as verified, published direct, documentary candidate, ambiguous endpoint, or unavailable with reason. A candidate is useful only when its missing evidence is explicit; it must not be dressed up as a guaranteed journey.

## Limitations

This is a database snapshot, not an operator field survey. Coordinates, names, ordered stop membership, and status flags do not independently prove a usable passenger boarding point or transfer. The query did not inspect every source document, timetable, OSM geometry, or passenger-side fixture. Counts can change as new candidate data is ingested. Re-run the read-only queries before using these figures as a current operational KPI.
