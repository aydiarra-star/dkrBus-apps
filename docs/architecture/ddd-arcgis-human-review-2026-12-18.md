# DDD ArcGIS / published-route review queue — 2026-12-18

## Purpose and admission boundary

This document records a read-only comparison of the Dem Dikk ArcGIS layers with the published DDD route sequences. It is an evidence-review queue, **not passenger routing data**.

No route below is certified as currently operated, no direction is certified, and no return journey is inferred. A compatible ordered-name comparison is only a lead for human review. Do not promote these candidates to the passenger graph until stop identity, ordered sequence, current operation, direction and required geometry have each been independently reviewed.

## Source snapshot and limitations

ArcGIS FeatureServer: `Dem_dikk_mise_a_jour`, layers 0 (stops) and 1 (routes), extracted 2026-12-18.

- Stops: 777 source features; 775 geometries; 2 missing geometries.
- Routes: 25 source features; 24 geometries; 1 missing geometry.
- Stop-layer data last edit: 2024-09-24.
- Route-layer data last edit: 2019-01-11, although its schema was edited in 2024. The route geometry may therefore be historical.
- The extracted features preserve source object IDs and names. Geometry is evidence only; it does not certify current service, stop identity, direction, stop order or schedule.
- Candidate stop order was derived by ascending polyline chainage. That is a geometric ordering method, not proof of a commercial direction.

Published DDD route sequences were separately transcribed from the public DDD passenger information page. The 39 published sequences remain one published order only; no reverse sequence, frequency or timetable is inferred.

## Priority human-review queue

These seven lines were prioritized because the ordered-name comparison found the largest number of matching anchors among the compared candidates. Counts below are comparison anchors, not the number of stops fully verified.

| Line | Published stops | ArcGIS stop rows | Ordered anchors | Max point-to-line distance | Review note |
|---|---:|---:|---:|---:|---|
| 6 | 25 | 60 | 10 | 11.6 m | Strongest anchor count; still direction and current operation unverified. |
| 18 | 41 | 44 | 9 | 8.4 m | Strong ordered-name lead; several anchors are only approximate name matches. |
| 1 | 22 | 44 | 8 | 14.9 m | Strong anchor count; 44 ArcGIS rows versus 22 published stops needs reconciliation. |
| 23 | 40 | 54 | 8 | 10.5 m | Strong anchor count; inspect duplicated/extra stops and exact order. |
| 10 | 29 | 26 | 7 | 12.2 m | Strong anchor count; inspect missing/extra stops and ambiguous names. |
| 16B | 27 | 30 | 7 | 16.8 m | Strong anchor count; "Thiaroye" is not necessarily identical to "Thiaroye Sur Mer". |
| 121 | 25 | 31 | 7 | 10.9 m | Strong anchor count; reconcile six extra ArcGIS rows. |

### Matched anchor details

- **Line 6:** Camberene → Terminus Cambérène; Police de Parcelles Assainies → Police des Parcelles Assainies; Rond point 26 → U.26; Foire → Sud Foire; Rond point Liberté 6 → Liberté 6; Terminus Liberté 5; Allées Papa Gueye Fall; Avenue Faidherbe; Avenue André Peytavin → Avenue Peytavin; Avenue Jean Jaurès.
- **Line 18:** Avenue Cheikh Ahmadou Bamba → Avenue Cheikh Ahmadou Bamba Mbacké; Police Bel Air → Rocade Fann Bel Air; Grand Moulin de Dakar → Route de Grands Moulins; Gare de Dakar → Port de Dakar; Place de l’Indépendance → Hôtel de l’Indépendance; Avenue Georges Pompidou → Avenue George Pompidou; Avenue Cheikh Anta Diop; Avenue Bourguiba; Terminus Liberté 5 (Dieuppeul) → Dieuppeul. Some of these are approximate and must be checked against the source map and local stop identity.
- **Line 1:** Terminus Parcelles Assainies; Terrain Acapes; Rond point 26; VDN-Foire → VDN; UCAD; Marché Tilène; Place de l’Indépendance; Terminus Leclerc → Terminus Place du Général Leclerc.
- **Line 23:** Terminus des Parcelles → Terminus Parcelles Assainies; HLM Grand Médine; Acapes; Hôpital Mame Abdou → Rue Mame Abdou Aziz SY; Avenue Bourguiba; Avenue Cheikh Anta Diop; Gueule Tapée; Institut Pasteur.
- **Line 10:** Terminus Liberté 5 (Dieuppeul); Cité Derklé; Avenue Bourguiba; Rue Aimé Césaire; Corniche Ouest; Sorano → Théâtre National Daniel Sorano; Institut Pasteur.
- **Line 16B:** Terminus Malika; Thiaroye → Thiaroye Sur Mer; Avenue André Peytavin; Avenue Jean Jaurès; Hôpital Principal; Hôpital Le Dantec; Palais 1.
- **Line 121:** Terminus SCAT Urbam; Les deux voies de Liberté 6 → 2 voies Liberté 6; Canal 4; Allées Papa Guèye Fall; Avenue Faidherbe; Place de l’Indépendance; Terminus Leclerc.

## Other comparison outcomes

| Line | Published stops | ArcGIS stop rows | Ordered anchors | Status |
|---|---:|---:|---:|---|
| 2 | 35 | 32 | 2 | Unresolved |
| 4 | 26 | 29 | 4 | Forward order compatible |
| 5 | 15 | 18 | 2 | Unresolved |
| 7 | 21 | 33 | 5 | Forward order compatible |
| 8 | 28 | 49 | 3 | Forward order compatible |
| 9 | 24 | 36 | 5 | Forward order compatible |
| 11 | 16 | 23 | 2 | Unresolved |
| 12 | 20 | 40 | 5 | Forward order compatible |
| 16A | 19 | 13 | 2 | Unresolved |
| 4 | — | — | — | Listed above; not a priority candidate |
| 227 | 16 | 8 | 3 | Forward order compatible |
| 232 | 15 | 23 | 3 | Forward order compatible |

The comparison evaluated 18 candidate lines: 14 forward-order-compatible, 4 unresolved, 0 reverse-order-compatible. **Direction certification: none.**

## Mandatory exception handling

### Line 218 — mixed source group; quarantine

- 103 source rows, 70 unique name/coordinate positions and 66 duplicate rows.
- 52 rows are more than 100 m from the line-218 geometry; maximum distance 3,922.4 m.
- The source comparison shows substantial overlap with line 219 positions. The group must be split and reconciled using original source IDs and coordinates before any route sequence is considered.
- Do not use the line-218 group as a single route or reassign its stops automatically.

### Line 228 — route identity unresolved

- Four stop rows are grouped under line 228, but the route feature has no usable line name match.
- A separate unnamed route candidate (route object ID 10) is geometrically near three points within 25 m and one within 50–100 m (maximum 85.47 m).
- Proximity alone does not establish that this unnamed route is line 228. Keep the association unresolved.

### Line 217 and line 13

- Line 217: 29 of 30 stops are within 25 m of its candidate route; one is between 50 and 100 m. Review the outlier before considering sequence admission.
- Line 13 appears in two distinct source groups (22 and 23 rows). Keep the groups separate until their identities and relationship are established.

## AFTU/TATA-to-DDD stop-name crosswalk

The separate name crosswalk covers 5,432 source occurrences and 1,439 unique waypoint names:

- 17 exact-name candidates with a single location;
- 21 exact-name matches with multiple possible locations;
- 1,398 names without an exact DDD match;
- 18 fuzzy suggestions, of which only 3 have a single location cluster and 15 have multiple location clusters.

All exact and fuzzy matches remain review leads. Even a single coordinate cluster does not prove that the AFTU/TATA stop is the same boarding point, is on the correct side of the road, or is connected by a safe pedestrian path. No cross-network transfer may be generated from this name crosswalk alone.

## Review checklist before passenger-graph admission

For each candidate line, record a separate decision for each direction:

1. Match each published stop to the ArcGIS feature using source object ID, exact/normalized name and a reviewed geographic position.
2. Explain every missing, extra, duplicate or ambiguous stop; do not silently discard it.
3. Verify that the ordered sequence follows the published direction and identify the actual terminus pair.
4. Obtain current operational evidence for the line and each direction; historical ArcGIS geometry alone is insufficient.
5. Verify the walking path and boarding access for any interchange with another network. Straight-line proximity is not a pedestrian path.
6. Admit only the reviewed direction and stops. Keep the opposite direction unavailable until independently supported.
7. Add route tests for both directions and for each proposed transfer; assert that unsupported alternatives remain explicitly unavailable.
8. Add timetable/frequency data only from a separately validated schedule source. Never derive a countdown from geometry or stop order.

## Provenance artifacts

The CI audit artifacts for run `50321430857` contain the full raw exports, candidate sequences, ordered-name cross-check, stop-to-route distance report, AFTU/TATA name crosswalk and fuzzy review. The raw ArcGIS exports preserve source object IDs and hashes. These artifacts are the audit trail; this document is the human-review index, not a replacement for them.
