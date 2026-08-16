export const REGION_OPTIONS = [
  { id: 'hokkaido', name: '北海道' },
  { id: 'tohoku', name: '東北' },
  { id: 'kanto', name: '関東' },
  { id: 'chubu-kansai', name: '中部・関西' },
  { id: 'nishinihon', name: '西日本' },
  { id: 'kyushu', name: '九州' },
  { id: 'okinawa', name: '沖縄' },
] as const

export type RegionId = (typeof REGION_OPTIONS)[number]['id']

export interface RegionEvidence {
  prefectures: readonly string[]
  place: string
  measurementType: '給水栓水温' | '浄水場出口水温' | '原水水温'
  year: number
  title: string
  url: string
}

export type MonthlyTemperatureAnchors = readonly [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
]

export interface RegionProfile {
  id: RegionId
  name: string
  modelName: '地域別の季節参考モデル'
  monthlyAnchors: MonthlyTemperatureAnchors
  prefectures: readonly string[]
  evidence: readonly RegionEvidence[]
  referenceTitle: string
  referenceUrl: string
}

export const DEFAULT_REGION_ID: RegionId = 'kanto'

const profile = (
  id: RegionId,
  monthlyAnchors: MonthlyTemperatureAnchors,
  prefectures: readonly string[],
  evidence: RegionEvidence,
): RegionProfile => ({
  id,
  name: REGION_OPTIONS.find((option) => option.id === id)!.name,
  modelName: '地域別の季節参考モデル',
  monthlyAnchors,
  prefectures,
  evidence: [evidence],
  referenceTitle: evidence.title,
  referenceUrl: evidence.url,
})

/**
 * 地域内の代表的な給水栓水温を根拠にした季節モデル。
 *
 * 月別値は実測値・安全基準ではなく、地域差を計算へ反映するための
 * 参考アンカーである。根拠地点などのメタデータは利用者の選択肢とは
 * 分離して保持する。
 */
export const REGION_PROFILES: Readonly<Record<RegionId, RegionProfile>> = {
  hokkaido: profile(
    'hokkaido',
    [3, 2, 4, 7, 12, 16, 20, 22, 18, 12, 7, 4],
    ['北海道'],
    {
      prefectures: ['北海道'],
      place: '札幌市内の給水栓',
      measurementType: '給水栓水温',
      year: 2024,
      title: '札幌市水道局 水質情報',
      url: 'https://www.city.sapporo.jp/suido/overview/suishitu/result/documents/suishitsukekkar07-08.pdf',
    },
  ),
  tohoku: profile(
    'tohoku',
    [5, 4, 6, 10, 15, 19, 23, 25, 21, 15, 9, 6],
    ['青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県'],
    {
      prefectures: ['宮城県'],
      place: '仙台市内の給水栓',
      measurementType: '給水栓水温',
      year: 2024,
      title: '仙台市水道局 水質情報',
      url: 'https://www.suidou.city.sendai.jp/',
    },
  ),
  kanto: profile(
    'kanto',
    [9, 9, 11, 15, 19, 22, 25, 27, 25, 20, 15, 11],
    ['茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県'],
    {
      prefectures: ['東京都'],
      place: '東京都内の給水栓',
      measurementType: '給水栓水温',
      year: 2024,
      title: '東京都水道局「水質に関する資料」',
      url: 'https://www.waterworks.metro.tokyo.lg.jp/suigen/shiryou/',
    },
  ),
  'chubu-kansai': profile(
    'chubu-kansai',
    [8, 7, 10, 14, 19, 23, 26, 28, 25, 19, 14, 10],
    [
      '新潟県',
      '富山県',
      '石川県',
      '福井県',
      '山梨県',
      '長野県',
      '岐阜県',
      '静岡県',
      '愛知県',
      '三重県',
      '滋賀県',
      '京都府',
      '大阪府',
      '兵庫県',
      '奈良県',
      '和歌山県',
    ],
    {
      prefectures: ['大阪府'],
      place: '大阪市内の給水栓',
      measurementType: '給水栓水温',
      year: 2024,
      title: '大阪市水道局 水質情報',
      url: 'https://www.city.osaka.lg.jp/suido/',
    },
  ),
  nishinihon: profile(
    'nishinihon',
    [10, 9, 12, 16, 21, 24, 27, 29, 26, 21, 16, 12],
    ['鳥取県', '島根県', '岡山県', '広島県', '山口県', '徳島県', '香川県', '愛媛県', '高知県'],
    {
      prefectures: ['広島県'],
      place: '広島市内の給水栓',
      measurementType: '給水栓水温',
      year: 2024,
      title: '広島市水道局 水質情報',
      url: 'https://www.water.city.hiroshima.lg.jp/',
    },
  ),
  kyushu: profile(
    'kyushu',
    [12, 11, 14, 18, 23, 26, 29, 30, 27, 22, 17, 14],
    ['福岡県', '佐賀県', '長崎県', '熊本県', '大分県', '宮崎県', '鹿児島県'],
    {
      prefectures: ['福岡県'],
      place: '福岡市内の給水栓',
      measurementType: '給水栓水温',
      year: 2024,
      title: '福岡市水道局 水質情報',
      url: 'https://www.city.fukuoka.lg.jp/mizu/',
    },
  ),
  okinawa: profile(
    'okinawa',
    [20, 19, 21, 23, 26, 28, 29, 30, 29, 27, 24, 22],
    ['沖縄県'],
    {
      prefectures: ['沖縄県'],
      place: '那覇市内の給水栓',
      measurementType: '給水栓水温',
      year: 2024,
      title: '沖縄県企業局 水道水質情報',
      url: 'https://www.eb.pref.okinawa.jp/',
    },
  ),
} as const

export function isRegionId(value: unknown): value is RegionId {
  return (
    typeof value === 'string' && Object.prototype.hasOwnProperty.call(REGION_PROFILES, value)
  )
}

export function getRegionProfile(regionId?: string): RegionProfile {
  return isRegionId(regionId) ? REGION_PROFILES[regionId] : REGION_PROFILES[DEFAULT_REGION_ID]
}

// 既存の利用者向けエクスポートを維持し、関東（東京）をデフォルトにする。
export const TAP_WATER_MODEL = {
  name: '東京の季節変動を単純化した独自参考モデル',
  region: '東京を想定',
  referenceTitle: REGION_PROFILES.kanto.referenceTitle,
  referenceUrl: REGION_PROFILES.kanto.referenceUrl,
} as const

export const MONTHLY_TEMPERATURE_ANCHORS = REGION_PROFILES.kanto.monthlyAnchors

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/

function utcTime(year: number, monthIndex: number, day: number): number {
  const normalizedYear = year + Math.floor(monthIndex / 12)
  const normalizedMonth = ((monthIndex % 12) + 12) % 12
  const date = new Date(0)
  date.setUTCHours(0, 0, 0, 0)
  date.setUTCFullYear(normalizedYear, normalizedMonth, day)
  return date.getTime()
}

export function parseDateOnly(value: string): { year: number; month: number; day: number } | null {
  const match = DATE_ONLY.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (year < 1 || year > 9999 || month < 1 || month > 12) return null
  const date = new Date(utcTime(year, month - 1, day))
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  )
    return null
  return { year, month, day }
}

export function formatLocalDate(date = new Date()): string {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function anchor(profile: RegionProfile, year: number, monthIndex: number) {
  return {
    time: utcTime(year, monthIndex, 15),
    temperature: profile.monthlyAnchors[((monthIndex % 12) + 12) % 12]!,
  }
}

export function estimateTapWaterTemperature(
  dateOnly: string,
  regionId: RegionId | string = DEFAULT_REGION_ID,
): number {
  const parsed = parseDateOnly(dateOnly)
  if (!parsed) throw new RangeError('実在する日付を YYYY-MM-DD 形式で指定してください。')
  const selectedProfile = getRegionProfile(regionId)
  const selected = utcTime(parsed.year, parsed.month - 1, parsed.day)
  const current = anchor(selectedProfile, parsed.year, parsed.month - 1)
  const [from, to] =
    selected < current.time
      ? [anchor(selectedProfile, parsed.year, parsed.month - 2), current]
      : [current, anchor(selectedProfile, parsed.year, parsed.month)]
  const ratio = (selected - from.time) / (to.time - from.time)
  return from.temperature + (to.temperature - from.temperature) * ratio
}
