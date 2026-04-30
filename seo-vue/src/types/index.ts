// ============================================================
// SEO Rank Tracker — TypeScript Types
// ============================================================

export interface Project {
  id: number
  name: string
  section: string
  domain: string
  checkFrequency: 'daily' | 'weekly' | 'on_demand'
  checkDays: number[]   // 0=Пн … 6=Вс
  checkTime: string
  createdAt: string
  lastCheckedAt: string
  status: 'active' | 'paused' | 'error'
  totalPhrases: number
  visibility: number
  top3: number
  top10: number
  top30: number
  improvedPositions: number
  worsenedPositions: number
}

export interface Group {
  id: number
  projectId: number
  name: string
  domain: string
  totalPhrases: number
  visibility: number
}

export interface SearchEnginePosition {
  engine: string
  region: string
  position: number | null
  change: number | null
  url: string | null
}

export interface Phrase {
  id: number
  groupId: number
  text: string
  wordstatFrequency: number
  positions: SearchEnginePosition[]
}

export interface PositionHistory {
  date: string
  engine: string
  region: string
  position: number | null
}

export interface StatPoint {
  date: string
  yandex: number
  google: number
}

export interface OverallStatistics {
  projectId: number
  mode: StatMode
  data: StatPoint[]
}

export type StatMode = 'visibility' | 'top3' | 'top10' | 'top30'

export interface SearchEngine {
  id: string
  name: string
  regions: string[]
}

export interface SelectedSearchEngine {
  engine: string
  region: string
  domain: string
}

export interface NewProjectForm {
  section: string
  name: string
  checkFrequency: 'daily' | 'weekly' | 'on_demand'
  checkDays: number[]
  checkTime: string
  groupName: string
  domain: string
  additionalDomains: string
  phrases: string
  searchEngines: SelectedSearchEngine[]
}
