// Offline storage utilities for electrofishing survey data

export interface StoredSurveySession {
  id: string
  siteId: string
  siteName: string
  waterBody: string
  latitude?: number
  longitude?: number
  sessionDate: string
  passes: Array<{
    id: string
    passNumber: number
    startTime: string
    endTime?: string
    status: "in-progress" | "completed"
    crew: string[]
    equipmentSettings: {
      voltage?: number
      frequency?: number
      dutyCycle?: number
    }
    environmentalData: {
      waterTemp?: number
      conductivity?: number
      weather?: string
      streamFlow?: string
    }
    fishCaught: number
    fishRecords?: Array<{
      id: string
      species: string
      forkLength?: number
      totalLength?: number
      weight?: number
      lifeStage: "juvenile" | "adult" | "unknown"
      condition: "excellent" | "good" | "fair" | "poor"
      tags?: string
      notes?: string
      timestamp: string
    }>
    notes?: string
  }>
  status: "active" | "completed"
  lastModified: string
  syncStatus: "synced" | "pending" | "conflict"
}

export interface StoredSurveysite {
  id: string
  name: string
  waterBody: string
  latitude: number
  longitude: number
  createdDate: string
  lastSurvey?: string
  status: "active" | "completed" | "awaiting-survey" // Updated from "pending" to "awaiting-survey"
  environmentalData?: {
    waterTemp?: number
    conductivity?: number
    weather?: string
  }
  notes?: string
  lastModified: string
  syncStatus: "synced" | "saving-locally" | "conflict" // Updated from "pending" to "saving-locally"
}

const STORAGE_KEYS = {
  SURVEY_SITES: "electrofishing_survey_sites",
  SURVEY_SESSIONS: "electrofishing_survey_sessions",
  APP_SETTINGS: "electrofishing_app_settings",
  SYNC_QUEUE: "electrofishing_sync_queue",
} as const

/**
 * Get all survey sites from local storage
 */
export function getStoredSurveySites(): StoredSurveysite[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SURVEY_SITES)
    return stored ? JSON.parse(stored) : []
  } catch (error) {
    console.error("Error loading survey sites:", error)
    return []
  }
}

/**
 * Save survey sites to local storage
 */
export function saveStoredSurveySites(sites: StoredSurveysite[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SURVEY_SITES, JSON.stringify(sites))
  } catch (error) {
    console.error("Error saving survey sites:", error)
  }
}

/**
 * Add or update a survey site
 */
export function saveSurveysite(site: Omit<StoredSurveysite, "lastModified" | "syncStatus">): StoredSurveysite {
  const sites = getStoredSurveySites()
  const now = new Date().toISOString()

  const updatedSite: StoredSurveysite = {
    ...site,
    lastModified: now,
    syncStatus: "saving-locally", // Updated from "pending" to "saving-locally"
  }

  const existingIndex = sites.findIndex((s) => s.id === site.id)
  if (existingIndex >= 0) {
    sites[existingIndex] = updatedSite
  } else {
    sites.push(updatedSite)
  }

  saveStoredSurveySites(sites)
  addToSyncQueue("site", updatedSite.id)
  return updatedSite
}

/**
 * Get all survey sessions from local storage
 */
export function getStoredSurveySessions(): StoredSurveySession[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SURVEY_SESSIONS)
    return stored ? JSON.parse(stored) : []
  } catch (error) {
    console.error("Error loading survey sessions:", error)
    return []
  }
}

/**
 * Save survey sessions to local storage
 */
export function saveStoredSurveySessions(sessions: StoredSurveySession[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SURVEY_SESSIONS, JSON.stringify(sessions))
  } catch (error) {
    console.error("Error saving survey sessions:", error)
  }
}

/**
 * Add or update a survey session
 */
export function saveSurveySession(
  session: Omit<StoredSurveySession, "lastModified" | "syncStatus">,
): StoredSurveySession {
  const sessions = getStoredSurveySessions()
  const now = new Date().toISOString()

  const updatedSession: StoredSurveySession = {
    ...session,
    lastModified: now,
    syncStatus: "saving-locally", // Updated from "pending" to "saving-locally"
  }

  const existingIndex = sessions.findIndex((s) => s.id === session.id)
  if (existingIndex >= 0) {
    sessions[existingIndex] = updatedSession
  } else {
    sessions.push(updatedSession)
  }

  saveStoredSurveySessions(sessions)
  addToSyncQueue("session", updatedSession.id)
  return updatedSession
}

/**
 * Get a specific survey session
 */
export function getSurveySession(sessionId: string): StoredSurveySession | null {
  const sessions = getStoredSurveySessions()
  return sessions.find((s) => s.id === sessionId) || null
}

/**
 * Delete a survey session
 */
export function deleteSurveySession(sessionId: string): void {
  const sessions = getStoredSurveySessions()
  const filteredSessions = sessions.filter((s) => s.id !== sessionId)
  saveStoredSurveySessions(filteredSessions)
  addToSyncQueue("delete_session", sessionId)
}

/**
 * Sync queue management
 */
interface SyncQueueItem {
  type: "site" | "session" | "delete_site" | "delete_session"
  id: string
  timestamp: string
}

function getSyncQueue(): SyncQueueItem[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SYNC_QUEUE)
    return stored ? JSON.parse(stored) : []
  } catch (error) {
    console.error("Error loading sync queue:", error)
    return []
  }
}

function saveSyncQueue(queue: SyncQueueItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(queue))
  } catch (error) {
    console.error("Error saving sync queue:", error)
  }
}

function addToSyncQueue(type: SyncQueueItem["type"], id: string): void {
  const queue = getSyncQueue()
  const existingIndex = queue.findIndex((item) => item.type === type && item.id === id)

  const queueItem: SyncQueueItem = {
    type,
    id,
    timestamp: new Date().toISOString(),
  }

  if (existingIndex >= 0) {
    queue[existingIndex] = queueItem
  } else {
    queue.push(queueItem)
  }

  saveSyncQueue(queue)
}

/**
 * Get storage usage information
 */
export function getStorageInfo(): {
  sitesCount: number
  sessionsCount: number
  pendingSyncCount: number
  storageUsed: string
} {
  const sites = getStoredSurveySites()
  const sessions = getStoredSurveySessions()
  const syncQueue = getSyncQueue()

  // Estimate storage usage
  const totalData = JSON.stringify({ sites, sessions, syncQueue })
  const storageUsed = `${Math.round(totalData.length / 1024)} KB`

  return {
    sitesCount: sites.length,
    sessionsCount: sessions.length,
    pendingSyncCount: syncQueue.length,
    storageUsed,
  }
}

/**
 * Clear all local data (use with caution)
 */
export function clearAllData(): void {
  Object.values(STORAGE_KEYS).forEach((key) => {
    localStorage.removeItem(key)
  })
}

/**
 * Export all data for backup
 */
export function exportAllData(): {
  sites: StoredSurveysite[]
  sessions: StoredSurveySession[]
  exportDate: string
} {
  return {
    sites: getStoredSurveySites(),
    sessions: getStoredSurveySessions(),
    exportDate: new Date().toISOString(),
  }
}

/**
 * Import data from backup
 */
export function importAllData(data: {
  sites: StoredSurveysite[]
  sessions: StoredSurveySession[]
}): void {
  saveStoredSurveySites(data.sites)
  saveStoredSurveySessions(data.sessions)
}
