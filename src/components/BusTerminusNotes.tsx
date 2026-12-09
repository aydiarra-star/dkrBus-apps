import type { BusBoardDirection } from '../domain/busPassageBoard'

/** Internal review annotations are not displayed in the passenger application. */
export function DddVariantNote({ code }: { code: string }) {
  void code
  return null
}

/** Internal route-reference annotations are not displayed to passengers. */
export function AftuReferenceNote({ name, d }: { name: string; d: BusBoardDirection }) {
  void name
  void d
  return null
}
