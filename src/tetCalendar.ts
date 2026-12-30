export interface TetEvent {
  year: number
  date: string // YYYY-MM-DD (Mùng 1 Tết, GMT+7)
  canChi: string
  zodiac: string
  targetMs: number
}

const RAW_TET_DATES: Array<[number, string, string, string]> = [
  [2025, '2025-01-29', 'Ất Tỵ', '🐍'],
  [2026, '2026-02-17', 'Bính Ngọ', '🐴'],
  [2027, '2027-02-06', 'Đinh Mùi', '🐐'],
  [2028, '2028-01-26', 'Mậu Thân', '🐒'],
  [2029, '2029-02-13', 'Kỷ Dậu', '🐓'],
  [2030, '2030-02-03', 'Canh Tuất', '🐕'],
  [2031, '2031-01-23', 'Tân Hợi', '🐖'],
  [2032, '2032-02-11', 'Nhâm Tý', '🐀'],
  [2033, '2033-01-31', 'Quý Sửu', '🐂'],
  [2034, '2034-02-19', 'Giáp Dần', '🐅'],
  [2035, '2035-02-08', 'Ất Mão', '🐈'],
  [2036, '2036-01-28', 'Bính Thìn', '🐉'],
  [2037, '2037-02-15', 'Đinh Tỵ', '🐍'],
  [2038, '2038-02-04', 'Mậu Ngọ', '🐴'],
  [2039, '2039-01-24', 'Kỷ Mùi', '🐐'],
  [2040, '2040-02-12', 'Canh Thân', '🐒'],
]

export const TET_CALENDAR: TetEvent[] = RAW_TET_DATES.map(([year, date, canChi, zodiac]) => ({
  year,
  date,
  canChi,
  zodiac,
  targetMs: new Date(`${date}T00:00:00+07:00`).getTime(),
}))

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000

export function getActiveTet(nowMs: number = Date.now()): { event: TetEvent; isCelebrating: boolean } {
  for (const event of TET_CALENDAR) {
    if (nowMs < event.targetMs) {
      return { event, isCelebrating: false }
    }
    if (nowMs >= event.targetMs && nowMs < event.targetMs + THREE_DAYS_MS) {
      return { event, isCelebrating: true }
    }
  }
  const fallbackYear = new Date(nowMs).getFullYear() + 1
  return {
    event: {
      year: fallbackYear,
      date: `${fallbackYear}-02-01`,
      canChi: '',
      zodiac: '🧨',
      targetMs: new Date(`${fallbackYear}-02-01T00:00:00+07:00`).getTime(),
    },
    isCelebrating: false,
  }
}

export function formatTetDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-')
  return `${d}/${m}/${y}`
}
