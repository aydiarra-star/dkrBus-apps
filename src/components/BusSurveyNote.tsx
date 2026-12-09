import type { BusBoardDirection } from '../domain/busPassageBoard'

/** Source-specific survey annotations are kept out of the passenger interface. */
export function BusSurveyNote({ name, d }: { name: string; d: BusBoardDirection }) {
  void name
  void d
  return null
}
