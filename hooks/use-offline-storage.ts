"use client"

import { useState, useEffect, useCallback } from "react"
import {
  getStoredSurveySites,
  saveSurveysite,
  saveSurveySession,
  getSurveySession,
  getStorageInfo,
  type StoredSurveysite,
  type StoredSurveySession,
} from "@/lib/offline-storage"

/**
 * Hook for managing survey sites with offline storage
 */
export function useOfflineSurveySites() {
  const [sites, setSites] = useState<StoredSurveysite[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Load sites from storage on mount
  useEffect(() => {
    const loadSites = () => {
      try {
        const storedSites = getStoredSurveySites()
        setSites(storedSites)
      } catch (error) {
        console.error("Error loading sites:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadSites()
  }, [])

  const addSite = useCallback((siteData: Omit<StoredSurveysite, "id" | "lastModified" | "syncStatus">) => {
    const newSite = saveSurveysite({
      ...siteData,
      id: `SITE${Date.now()}`,
    })
    setSites((prev) => [...prev, newSite])
    return newSite
  }, [])

  const updateSite = useCallback((siteId: string, updates: Partial<StoredSurveysite>) => {
    setSites((prev) => {
      const updatedSites = prev.map((site) => (site.id === siteId ? { ...site, ...updates } : site))
      const updatedSite = updatedSites.find((s) => s.id === siteId)
      if (updatedSite) {
        saveSurveysite(updatedSite)
      }
      return updatedSites
    })
  }, [])

  return {
    sites,
    isLoading,
    addSite,
    updateSite,
  }
}

/**
 * Hook for managing survey sessions with offline storage
 */
export function useOfflineSurveySession(siteId: string) {
  const [session, setSession] = useState<StoredSurveySession | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Generate session ID based on site and date
  const sessionId = `${siteId}_${new Date().toISOString().split("T")[0]}`

  // Load or create session
  useEffect(() => {
    const loadSession = () => {
      try {
        let existingSession = getSurveySession(sessionId)

        if (!existingSession) {
          // Create new session
          const sites = getStoredSurveySites()
          const site = sites.find((s) => s.id === siteId)

          existingSession = saveSurveySession({
            id: sessionId,
            siteId,
            siteName: site?.name || "Unknown Site",
            waterBody: site?.waterBody || "Unknown Water Body",
            latitude: site?.latitude,
            longitude: site?.longitude,
            sessionDate: new Date().toISOString().split("T")[0],
            passes: [],
            status: "active",
          })
        }

        setSession(existingSession)
      } catch (error) {
        console.error("Error loading session:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadSession()
  }, [sessionId, siteId])

  const updateSession = useCallback(
    (updates: Partial<StoredSurveySession>) => {
      if (!session) return

      const updatedSession = saveSurveySession({
        ...session,
        ...updates,
      })
      setSession(updatedSession)
    },
    [session],
  )

  const addPass = useCallback(
    (passData: StoredSurveySession["passes"][0]) => {
      if (!session) return

      const updatedPasses = [...session.passes, passData]
      updateSession({ passes: updatedPasses })
    },
    [session, updateSession],
  )

  const updatePass = useCallback(
    (passId: string, updates: Partial<StoredSurveySession["passes"][0]>) => {
      if (!session) return

      const updatedPasses = session.passes.map((pass) => (pass.id === passId ? { ...pass, ...updates } : pass))
      updateSession({ passes: updatedPasses })
    },
    [session, updateSession],
  )

  return {
    session,
    isLoading,
    updateSession,
    addPass,
    updatePass,
  }
}

/**
 * Hook for monitoring connection status
 */
export function useConnectionStatus() {
  const [isOnline, setIsOnline] = useState(true)

  useEffect(() => {
    const updateOnlineStatus = () => {
      setIsOnline(navigator.onLine)
    }

    // Set initial status
    updateOnlineStatus()

    // Listen for connection changes
    window.addEventListener("online", updateOnlineStatus)
    window.addEventListener("offline", updateOnlineStatus)

    return () => {
      window.removeEventListener("online", updateOnlineStatus)
      window.removeEventListener("offline", updateOnlineStatus)
    }
  }, [])

  return isOnline
}

/**
 * Hook for storage information
 */
export function useStorageInfo() {
  const [storageInfo, setStorageInfo] = useState(getStorageInfo())

  const refreshStorageInfo = useCallback(() => {
    setStorageInfo(getStorageInfo())
  }, [])

  // Refresh storage info periodically
  useEffect(() => {
    const interval = setInterval(refreshStorageInfo, 5000) // Every 5 seconds
    return () => clearInterval(interval)
  }, [refreshStorageInfo])

  return {
    ...storageInfo,
    refresh: refreshStorageInfo,
  }
}
