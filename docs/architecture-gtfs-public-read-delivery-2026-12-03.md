# Architecture decision — public GTFS read delivery on GitHub Pages

Date: 2026-12-03  
Base revision: `c6342d59b35db8b863e398abcc47f113631760aa`  
Status: **AUDIT ONLY — no network is activated by this document**

## Decision

Do not point the production browser at the current administration/read API and do not mark any operator `CONNECTED`. GitHub Pages is static hosting; the current API is a local administration server, not a production service. A static publication path is the lowest-cost next experiment, but it is **not a drop-in replacement** for the complete read API or the general journey endpoint.

Keep the current server API for local governance and review. Design a separate, public, read-only static export from the active publication ledger. Only export an already approved, currently valid, integrity-verified snapshot and its matching routing graph / passenger-day pack. Never export staging, actor credentials, sessions, review secrets, traffic configuration, community reports, or administration routes.

## Evidence checked

### 1. Publication is already guarded

`scripts/publish_gtfs.py` requires authenticated `publisher` role. It checks the reviewer's identity and refuses publication when reviewer and publisher are the same actor. The immutable snapshot is built only after the staging integrity, approval, validity, source type and `ACTIVE` service-status gates pass. Publication is recorded in an append-only, hash-chained journal. The graph is rebuilt after publication; a graph build failure is reported rather than silently hidden.

`scripts/snapshot_gtfs.py` independently requires an intact staged archive, an `APPROVED` review, current validity, a known source type and `service_status == ACTIVE`. Snapshot contents include the declared GTFS tables, a SQLite store and a manifest with hashes.

### 2. Existing API is deliberately local

`scripts/serve_admin_api.py` combines read endpoints with administration/governance endpoints. Its HTTP handler rejects Host headers other than loopback unless explicitly allow-listed. Its own documentation describes a local account, in-memory sessions, CSRF protection and local governance. This is a useful security boundary, not a public deployment configuration.

`vite.config.ts` proxies `/api` to `http://127.0.0.1:8787` for local development. Production CSP currently allows `connect-src 'self'` plus the registered ArcGIS hosts; no public API origin is configured. The Pages workflow builds a static `dist` artifact and deploys it to GitHub Pages. It does not deploy or operate the Python API.

### 3. Read API is not entirely static

`scripts/serve_read_api.py` exposes:
- publication and network status;
- route list and route detail;
- stop search, nearby stops and stop detail;
- direct journey search;
- a date-specific passenger-network pack.

Route and stop lists/details can be exported as static, snapshot-scoped JSON. A passenger-network pack is compiled for a specific service date and can also be exported as a static file, provided the exact snapshot and date are embedded and checked by the client.

However, `/api/journeys` accepts arbitrary place names or coordinates, requested date/time and walking radius, then searches the graph at request time. A static file cannot provide the same general behaviour without precomputing a bounded set of origin/destination/time combinations. Precomputing every possible coordinate or journey is not viable. The current graph's documented capability is also limited to direct rides; it does not promise guaranteed multi-leg transfers or realtime estimates.

## Safe static-publication design to implement next

1. **Separate exporter:** create a deterministic build command that reads only the active publication journal, verifies journal integrity, resolves the active snapshot, verifies the snapshot/database hashes, checks validity at the build timestamp, and confirms that the graph revision matches the same snapshot.
2. **Public manifest:** emit a versioned manifest containing snapshot ID, dataset ID/version, source/operator metadata, service validity window, timezone, generated timestamp, SHA-256 digests, explicit `realtime: false`, and an explicit capability list. No actor secrets or governance data.
3. **Static read resources:** export bounded route and stop resources plus the current passenger-day pack. Include the snapshot ID in every resource and reject mismatched IDs in the frontend. Prefer compact indexed files over a single oversized JSON document.
4. **No false empty success:** when there is no active publication, the journal is invalid, the snapshot is stale, or the graph does not match, emit an explicit unavailable manifest and no routable pack. Never fall back to staging or an old snapshot.
5. **Atomic Pages build:** run the exporter in the Pages build after checkout and before Vite build; upload only the validated public export alongside the frontend. Do not make publication itself an automatic consequence of a Pages deploy.
6. **Client migration:** add a dedicated static-data adapter with a configured base path. Keep the local governance console on the local API. Do not redirect write/auth endpoints to Pages. Retain the current honest unavailable state until the client can verify the manifest and resources.
7. **Journey capability boundary:** keep arbitrary `/api/journeys` unavailable in static mode. Either implement a separate hosted read-only query service later, or explicitly design a bounded offline planner against the published passenger pack and prove its transfer/geometry limitations. Do not claim full GTFS routing merely because a static pack loads.

## Acceptance checks before any activation

- Export fails closed for invalid journal, missing/expired snapshot, hash mismatch, absent graph, graph/snapshot revision mismatch, or missing passenger pack.
- Export contains no staging files, user credentials, session material, review tokens, or admin endpoints.
- All resources carry and validate one identical snapshot ID and service date where applicable.
- Frontend tests cover unavailable, stale, tampered, snapshot-changed and offline states.
- Pages build verifies exported checksums and includes the correct `/dkrBus-apps/` base path.
- No network is labelled active until its actual source, validity, geometry, stops, trips and operational scope have passed the existing review gates.

## What this audit does not establish

- It does not establish that any DDD, AFTU/TATA, BRT or TER feed has an approved active publication.
- It does not establish that the current real snapshot graph is routable.
- It does not make the direct-journey engine a multimodal transfer planner.
- It does not enable vehicle positions or realtime countdowns.
- It does not deploy a backend, spend money, publish GTFS data or change production behaviour.
