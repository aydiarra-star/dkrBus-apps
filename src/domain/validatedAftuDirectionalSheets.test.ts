import { describe, expect, it } from 'vitest'
import {
  PROJECT_VALIDATED_SAHM_COMICO_SEQUENCE,
  validatedDirectionalSheetsFor,
} from './validatedAftuDirectionalSheets'

describe('AFTU SAHM–COMICO sequence identity', () => {
  it('keeps the 49-stop project sequence separate from catalogue lines 57 and 58', () => {
    expect(PROJECT_VALIDATED_SAHM_COMICO_SEQUENCE).toMatchObject({
      routeKey: 'sahm-comico-number-unresolved',
      origin: 'SAHM / Gueule Tapée',
      destination: 'COMICO Yeumbeul / Terminus 43',
      sourceStatus: 'project-validated-sequence-number-unresolved',
      sourceFile: 'aftu-58-directions.json',
    })
    expect(PROJECT_VALIDATED_SAHM_COMICO_SEQUENCE?.labels).toHaveLength(49)
    expect(validatedDirectionalSheetsFor('57')).toEqual({ outbound: null, inbound: null })
    expect(validatedDirectionalSheetsFor('58').outbound).toBeNull()
    expect(validatedDirectionalSheetsFor('58').inbound).toMatchObject({
      line: '58', side: 'inbound', sourceStatus: 'project-validated-sequence-number-unresolved',
      variant: { origin: 'SAHM / Gueule Tapée', destination: 'COMICO Yeumbeul / Terminus 43' },
    })
  })
})
