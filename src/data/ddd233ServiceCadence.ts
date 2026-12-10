/** Cadence and service windows explicitly confirmed by the project owner on 2026-12-10.
 * This is line-level service information shared by both directions, NOT stop-level
 * passage times. Do not feed it into SourceHours or countdown rendering.
 */
export const DDD_233_SERVICE = {
  status: 'owner-confirmed-line-level',
  confirmedOn: '2026-12-10',
  appliesToBothDirections: true,
  directions: ['outbound', 'inbound'] as const,
  days: {
    weekday: { first: '07:00', last: '21:00', headwayMinutes: 15 },
    saturday: { first: '07:30', last: '20:50', headwayMinutes: 20 },
    sunday: { first: '08:00', last: '20:55', headwayMinutes: 25 },
  },
  limitations: [
    'Line-level operating windows and headways only.',
    'No exact departure phase or per-stop elapsed times supplied.',
    'Must not generate stop countdowns or SourceGrid profiles.',
  ],
} as const
