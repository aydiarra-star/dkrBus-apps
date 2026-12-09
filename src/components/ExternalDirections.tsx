import type { DakarEndpoint } from '../routing/placeConnections'

/** External map hand-offs are intentionally disabled in the passenger app. */
export function ExternalDirections({ from, to }: { from: DakarEndpoint; to: DakarEndpoint }) {
  void from
  void to
  return null
}
