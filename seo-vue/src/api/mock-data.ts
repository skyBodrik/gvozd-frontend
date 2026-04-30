import type { Group, OverallStatistics, Phrase, PositionHistory, Project, SearchEngine, StatMode, StatPoint } from '@/types'

// ---- Projects ----
export const mockProjects: Project[] = [
  {
    id: 1, name: 'kanwork.ru — Авто сервис', section: 'Основной раздел',
    domain: 'kanwork.ru', checkFrequency: 'weekly', checkDays: [2],
    checkTime: '14:00', createdAt: '2021-12-10', lastCheckedAt: '2026-04-06',
    status: 'active', totalPhrases: 165, visibility: 94,
    top3: 76, top10: 149, top30: 165, improvedPositions: 103, worsenedPositions: 120,
  },
  {
    id: 2, name: 'autoparts-spb.ru — Запчасти', section: 'Основной раздел',
    domain: 'autoparts-spb.ru', checkFrequency: 'daily', checkDays: [0,1,2,3,4],
    checkTime: '09:00', createdAt: '2022-03-15', lastCheckedAt: '2026-04-24',
    status: 'active', totalPhrases: 917, visibility: 30,
    top3: 73, top10: 210, top30: 450, improvedPositions: 85, worsenedPositions: 95,
  },
]

// ---- Groups ----
export const mockGroups: Group[] = [
  { id: 1, projectId: 1, name: 'Замена жидкостей', domain: 'kanwork.ru', totalPhrases: 6, visibility: 50 },
  { id: 2, projectId: 1, name: 'Свечи', domain: 'kanwork.ru', totalPhrases: 9, visibility: 44 },
  { id: 3, projectId: 1, name: 'Тормозная система', domain: 'kanwork.ru', totalPhrases: 12, visibility: 67 },
  { id: 4, projectId: 1, name: 'Двигатель', domain: 'kanwork.ru', totalPhrases: 15, visibility: 80 },
  { id: 5, projectId: 2, name: 'Доставка из Италии', domain: 'autoparts-spb.ru', totalPhrases: 8, visibility: 35 },
  { id: 6, projectId: 2, name: 'BMW запчасти', domain: 'autoparts-spb.ru', totalPhrases: 20, visibility: 25 },
]

// ---- Phrases ----
export const mockPhrases: Phrase[] = [
  { id: 1, groupId: 1, text: 'замена антифриза бмв', wordstatFrequency: 31,
    positions: [
      { engine: 'Yandex.ru', region: 'Санкт-Петербург', position: 2, change: 1, url: 'kanwork.ru/zamena-antifriza' },
      { engine: 'Google.ru', region: 'Санкт-Петербург', position: null, change: null, url: null },
    ]},
  { id: 2, groupId: 1, text: 'замена антифриза bmw', wordstatFrequency: 33,
    positions: [
      { engine: 'Yandex.ru', region: 'Санкт-Петербург', position: 1, change: 1, url: 'kanwork.ru/zamena-antifriza' },
      { engine: 'Google.ru', region: 'Санкт-Петербург', position: null, change: null, url: null },
    ]},
  { id: 3, groupId: 1, text: 'замена охлаждающей жидкости бмв', wordstatFrequency: 22,
    positions: [
      { engine: 'Yandex.ru', region: 'Санкт-Петербург', position: 3, change: 1, url: 'kanwork.ru/zamena-antifriza' },
      { engine: 'Google.ru', region: 'Санкт-Петербург', position: null, change: null, url: null },
    ]},
  { id: 4, groupId: 1, text: 'замена охлаждающей жидкости bmw', wordstatFrequency: 8,
    positions: [
      { engine: 'Yandex.ru', region: 'Санкт-Петербург', position: 2, change: 1, url: 'kanwork.ru/zamena-antifriza' },
      { engine: 'Google.ru', region: 'Санкт-Петербург', position: null, change: null, url: null },
    ]},
  { id: 5, groupId: 1, text: 'замена тормозной жидкости бмв', wordstatFrequency: 36,
    positions: [
      { engine: 'Yandex.ru', region: 'Санкт-Петербург', position: 3, change: 1, url: 'kanwork.ru/tormoznaya' },
      { engine: 'Google.ru', region: 'Санкт-Петербург', position: null, change: null, url: null },
    ]},
  { id: 6, groupId: 1, text: 'замена тормозной жидкости bmw', wordstatFrequency: 31,
    positions: [
      { engine: 'Yandex.ru', region: 'Санкт-Петербург', position: 3, change: 0, url: 'kanwork.ru/tormoznaya' },
      { engine: 'Google.ru', region: 'Санкт-Петербург', position: null, change: null, url: null },
    ]},
  { id: 7, groupId: 5, text: 'доставка из италии товаров', wordstatFrequency: 45,
    positions: [
      { engine: 'Yandex.ru', region: 'Москва', position: 21, change: -5, url: 'autoparts-spb.ru/italy' },
      { engine: 'Google.ru', region: 'Москва', position: 8, change: 0, url: 'autoparts-spb.ru/italy' },
    ]},
  { id: 8, groupId: 5, text: 'доставка в россию из италии', wordstatFrequency: 30,
    positions: [
      { engine: 'Yandex.ru', region: 'Москва', position: 42, change: 10, url: 'autoparts-spb.ru/italy' },
      { engine: 'Google.ru', region: 'Москва', position: 2, change: 0, url: 'autoparts-spb.ru/italy' },
    ]},
]

// ---- Statistics generator ----
function genStats(baseY: number, baseG: number, count = 12): StatPoint[] {
  const pts: StatPoint[] = []
  const now = new Date('2026-04-10')
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i * 14)
    pts.push({
      date: d.toISOString().split('T')[0],
      yandex: Math.max(1, baseY + Math.round((Math.random() - 0.5) * 10)),
      google: Math.max(1, baseG + Math.round((Math.random() - 0.5) * 8)),
    })
  }
  return pts
}

export const mockStats: Record<string, OverallStatistics> = {
  '1-visibility': { projectId: 1, mode: 'visibility', data: genStats(70, 62) },
  '1-top3':       { projectId: 1, mode: 'top3',       data: genStats(20, 15) },
  '1-top10':      { projectId: 1, mode: 'top10',      data: genStats(45, 38) },
  '1-top30':      { projectId: 1, mode: 'top30',      data: genStats(76, 65) },
  '2-visibility': { projectId: 2, mode: 'visibility', data: genStats(30, 28) },
  '2-top3':       { projectId: 2, mode: 'top3',       data: genStats(8, 6)   },
  '2-top10':      { projectId: 2, mode: 'top10',      data: genStats(22, 18) },
  '2-top30':      { projectId: 2, mode: 'top30',      data: genStats(45, 40) },
}

// ---- Phrase history generator ----
function genHistory(phraseId: number): PositionHistory[] {
  const hist: PositionHistory[] = []
  const now = new Date('2026-04-01')
  const isMoscow = phraseId === 7 || phraseId === 8
  const yRegion = isMoscow ? 'Москва' : 'Санкт-Петербург'
  const gRegion = isMoscow ? 'Москва' : 'Санкт-Петербург'

  for (let i = 9; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i * 7)
    const date = d.toISOString().split('T')[0]

    const yPos = phraseId === 7
      ? Math.max(1, 15 + Math.round(Math.sin(i * 0.8) * 30) + Math.round((Math.random() - 0.5) * 10))
      : Math.max(1, 2 + Math.round((Math.random() - 0.5) * 2))

    hist.push({ date, engine: 'Yandex.ru', region: yRegion, position: yPos })
    hist.push({ date, engine: 'Google.ru', region: gRegion, position: phraseId === 7 ? 8 : null })
  }
  return hist
}

export const mockPhraseHistory: Record<number, PositionHistory[]> = {
  1: genHistory(1), 2: genHistory(2), 3: genHistory(3), 4: genHistory(4),
  5: genHistory(5), 6: genHistory(6), 7: genHistory(7), 8: genHistory(8),
}

// ---- Search Engines ----
export const mockSearchEngines: SearchEngine[] = [
  { id: 'yandex', name: 'Yandex',  regions: ['Москва','Санкт-Петербург','Екатеринбург','Новосибирск','Казань'] },
  { id: 'google', name: 'Google',  regions: ['Москва','Санкт-Петербург','Екатеринбург','Новосибирск','Казань'] },
  { id: 'mail',   name: 'Mail.ru', regions: ['Москва','Санкт-Петербург','Екатеринбург'] },
  { id: 'rambler',name: 'Rambler', regions: ['Москва','Санкт-Петербург'] },
]

export const mockSections = ['Основной раздел', 'Клиенты', 'Тесты', 'Архив']
