"use client"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Wifi, WifiOff, HardDrive, FolderSyncIcon as Sync } from "lucide-react"
import { useConnectionStatus, useStorageInfo } from "@/hooks/use-offline-storage"

export function OfflineStatus() {
  const isOnline = useConnectionStatus()
  const storageInfo = useStorageInfo()

  return (
    <div className="space-y-4">
      {/* Connection Status */}
      <div className="flex items-center gap-2">
        {isOnline ? (
          <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
            <Wifi className="h-3 w-3 mr-1" />
            Online
          </Badge>
        ) : (
          <Badge variant="secondary" className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300">
            <WifiOff className="h-3 w-3 mr-1" />
            Offline
          </Badge>
        )}

        {storageInfo.pendingSyncCount > 0 && (
          <Badge variant="outline">
            <Sync className="h-3 w-3 mr-1" />
            {storageInfo.pendingSyncCount} saving locally
          </Badge>
        )}
      </div>

      {/* Offline Notice */}
      {!isOnline && (
        <Alert>
          <WifiOff className="h-4 w-4" />
          <AlertDescription>
            You're working offline. Your data is being saved locally and will sync when you're back online.
          </AlertDescription>
        </Alert>
      )}

      {/* Storage Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <HardDrive className="h-4 w-4" />
            Local Storage
          </CardTitle>
          <CardDescription>Data stored on this device</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Survey Sites:</span>
              <div className="font-medium">{storageInfo.sitesCount}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Survey Sessions:</span>
              <div className="font-medium">{storageInfo.sessionsCount}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Storage Used:</span>
              <div className="font-medium">{storageInfo.storageUsed}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Sync Status:</span>
              <div className="font-medium">
                {storageInfo.pendingSyncCount === 0 ? "Up to date" : `${storageInfo.pendingSyncCount} saving locally`}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export function ConnectionStatusBadge() {
  const isOnline = useConnectionStatus()

  return (
    <Badge variant="outline" className={isOnline ? "border-green-500" : "border-orange-500"}>
      {isOnline ? (
        <>
          <Wifi className="h-3 w-3 mr-1" />
          Online
        </>
      ) : (
        <>
          <WifiOff className="h-3 w-3 mr-1" />
          Offline
        </>
      )}
    </Badge>
  )
}
