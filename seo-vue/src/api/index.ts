import type { Group, OverallStatistics, Phrase, PositionHistory, Project, SearchEngine, StatMode } from '@/types'

// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
const API_BASE_URL = '/api'

const httpGet = async <T>(path: string): Promise<T> => {
  const res = await fetch(`${API_BASE_URL}${path}`)
  if (!res.ok) throw new Error(`GET ${path} failed with status ${res.status}`)
  return res.json() as Promise<T>
}

const httpPost = async <T>(path: string, body: unknown): Promise<T> => {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`POST ${path} failed with status ${res.status}`)
  return res.json() as Promise<T>
}

export const api = {
  async getProjects(): Promise<Project[]> {
    return httpGet<Project[]>('/projects')
  },

  async getProject(id: number): Promise<Project | null> {
    const projects = await api.getProjects()
    return projects.find(p => p.id === id) ?? null
  },

  async createProject(data: Partial<Project>): Promise<Project> {
    return httpPost<Project>('/projects', data)
  },

  async getGroups(projectId: number): Promise<Group[]> {
    return httpGet<Group[]>(`/projects/${projectId}/groups`)
  },

  async getPhrases(groupId: number): Promise<Phrase[]> {
    return httpGet<Phrase[]>(`/groups/${groupId}/phrases`)
  },

  async getPhraseHistory(phraseId: number): Promise<PositionHistory[]> {
    return httpGet<PositionHistory[]>(`/phrases/${phraseId}/history`)
  },

  async getStatistics(projectId: number, mode: StatMode): Promise<OverallStatistics> {
    return httpGet<OverallStatistics>(`/projects/${projectId}/statistics?mode=${mode}`)
  },

  async getSearchEngines(): Promise<SearchEngine[]> {
    return httpGet<SearchEngine[]>('/search-engines')
  },

  async getSections(): Promise<string[]> {
    return httpGet<string[]>('/sections')
  },
}
