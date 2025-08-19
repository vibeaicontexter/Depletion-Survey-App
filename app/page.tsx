"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Plus,
  MapPin,
  Calendar,
  Thermometer,
  Settings,
  CheckCircle,
  X,
  Fish,
  FileText,
  Camera,
  Waves,
  Activity,
} from "lucide-react"
import { CreateSiteDialog } from "@/components/create-site-dialog"
import { SiteDetailsDialog } from "@/components/site-details-dialog"
import { ConnectionStatusBadge, OfflineStatus } from "@/components/offline-status"
import { useOfflineSurveySites } from "@/hooks/use-offline-storage"
import { useRouter, useSearchParams } from "next/navigation"
import { useState, useEffect } from "react"

export default function Dashboard() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { sites, isLoading, addSite } = useOfflineSurveySites()
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [showOfflineStatus, setShowOfflineStatus] = useState(false)
  const [completionMessage, setCompletionMessage] = useState<string | null>(null)
  const [selectedSite, setSelectedSite] = useState<any>(null)
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false)

  useEffect(() => {
    const completed = searchParams.get("completed")
    if (completed) {
      setCompletionMessage(completed)
      // Clear the URL parameter
      const newUrl = window.location.pathname
      window.history.replaceState({}, "", newUrl)
    }
  }, [searchParams])

  const handleCreateSite = (newSiteData: any) => {
    addSite({
      name: newSiteData.name,
      waterBody: newSiteData.waterBody,
      latitude: newSiteData.latitude,
      longitude: newSiteData.longitude,
      createdDate: new Date().toISOString().split("T")[0],
      status: "awaiting-survey",
      environmentalData: newSiteData.environmentalData,
      teamInfo: newSiteData.teamInfo,
      notes: newSiteData.notes,
    })
    setIsCreateDialogOpen(false)
  }

  const handleStartSurvey = (siteId: string) => {
    router.push(`/survey/${siteId}`)
  }

  const handleTemperatureConverter = () => {
    router.push("/temperature-converter")
  }

  const handleFishSpecies = () => {
    router.push("/fish-species")
  }

  const handleCameraDocumentation = () => {
    router.push("/camera")
  }

  const handleTermsOfUse = () => {
    router.push("/terms-of-use")
  }

  const handleViewDetails = (site: any) => {
    setSelectedSite(site)
    setIsDetailsDialogOpen(true)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-accent/20 text-accent-foreground border-accent/40"
      case "active":
        return "bg-primary/20 text-primary-foreground border-primary/40"
      case "awaiting-survey":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300 border-yellow-400"
      default:
        return "bg-muted text-muted-foreground border-border"
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-16">
            <div className="relative">
              <Waves className="h-12 w-12 text-primary mx-auto mb-6 animate-pulse" />
              <Activity className="h-6 w-6 text-accent absolute top-0 right-1/2 translate-x-8 animate-bounce" />
            </div>
            <div className="text-xl font-heading text-foreground mb-2">Loading AquaTech Survey Pro</div>
            <div className="text-muted-foreground">Initializing fisheries data collection platform...</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          {/* Hero Header */}
          <div className="relative overflow-hidden rounded-2xl p-8 mb-8 aquatic-gradient text-white">
            <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent"></div>
            <div className="relative z-10">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                      <Waves className="h-8 w-8 text-white" />
                    </div>
                    <h1 className="text-4xl lg:text-5xl font-heading font-bold">AquaTech Survey Pro</h1>
                  </div>
                  <p className="text-xl text-white/90 font-medium mb-2">Advanced Fisheries Technology Platform</p>
                  <p className="text-white/80 text-lg max-w-2xl">
                    Precision electrofishing depletion surveys with real-time data collection, population analysis, and
                    professional reporting tools
                  </p>
                </div>

                {/* Primary Action */}
                <div className="flex-shrink-0">
                  <Button
                    onClick={() => setIsCreateDialogOpen(true)}
                    size="lg"
                    className="bg-white text-primary hover:bg-white/90 modern-hover ripple-effect text-lg px-8 py-4 h-auto"
                  >
                    <Plus className="h-6 w-6 mr-2" />
                    New Survey Site
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card p-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              {/* Tool Navigation */}
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                  <Activity className="h-4 w-4" />
                  Research Tools
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleTemperatureConverter}
                    className="modern-hover border-primary/20 hover:border-primary hover:bg-primary/5 bg-transparent"
                  >
                    <Thermometer className="h-4 w-4 mr-2" />
                    Temperature
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleFishSpecies}
                    className="modern-hover border-primary/20 hover:border-primary hover:bg-primary/5 bg-transparent"
                  >
                    <Fish className="h-4 w-4 mr-2" />
                    Species Guide
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCameraDocumentation}
                    className="modern-hover border-primary/20 hover:border-primary hover:bg-primary/5 bg-transparent"
                  >
                    <Camera className="h-4 w-4 mr-2" />
                    Documentation
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleTermsOfUse}
                    className="modern-hover border-primary/20 hover:border-primary hover:bg-primary/5 bg-transparent"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Terms
                  </Button>
                </div>
              </div>

              {/* System Status */}
              <div className="flex items-center gap-4">
                <ConnectionStatusBadge />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowOfflineStatus(!showOfflineStatus)}
                  className="modern-hover border-accent/20 hover:border-accent hover:bg-accent/5"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  System Status
                </Button>
              </div>
            </div>
          </div>
        </div>

        {completionMessage && (
          <Alert className="mb-8 border-accent/40 bg-accent/10 glass-card">
            <CheckCircle className="h-5 w-5 text-accent" />
            <AlertDescription className="flex items-center justify-between">
              <span className="text-accent-foreground font-medium">
                Survey session for "{completionMessage}" completed successfully. Data saved locally.
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCompletionMessage(null)}
                className="h-auto p-2 text-accent hover:text-accent/80 hover:bg-accent/10"
              >
                <X className="h-4 w-4" />
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Offline Status Panel */}
        {showOfflineStatus && (
          <div className="mb-8">
            <OfflineStatus />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <Card className="fisheries-card modern-hover">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-heading font-semibold text-muted-foreground uppercase tracking-wide">
                Survey Sites
              </CardTitle>
              <div className="p-2 bg-primary/10 rounded-lg">
                <MapPin className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-heading font-bold text-primary mb-1">{sites.length}</div>
              <p className="text-sm text-muted-foreground">Active locations</p>
            </CardContent>
          </Card>

          <Card className="fisheries-card modern-hover">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-heading font-semibold text-muted-foreground uppercase tracking-wide">
                Completed
              </CardTitle>
              <div className="p-2 bg-accent/10 rounded-lg">
                <CheckCircle className="h-5 w-5 text-accent" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-heading font-bold text-accent mb-1">
                {sites.filter((s) => s.status === "completed").length}
              </div>
              <p className="text-sm text-muted-foreground">Finished surveys</p>
            </CardContent>
          </Card>

          <Card className="fisheries-card modern-hover">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-heading font-semibold text-muted-foreground uppercase tracking-wide">
                Awaiting Survey
              </CardTitle>
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Calendar className="h-5 w-5 text-yellow-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-heading font-bold text-yellow-600 mb-1">
                {sites.filter((s) => s.status === "awaiting-survey").length}
              </div>
              <p className="text-sm text-muted-foreground">Ready for collection</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {sites.map((site) => (
            <Card key={site.id} className="fisheries-card modern-hover">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl font-heading text-foreground mb-2">{site.name}</CardTitle>
                    <CardDescription className="flex items-center gap-2 text-base">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span className="font-medium">{site.waterBody}</span>
                    </CardDescription>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge className={`${getStatusColor(site.status)} font-medium px-3 py-1`}>
                      {site.status === "awaiting-survey" ? "Awaiting Survey" : site.status}
                    </Badge>
                    {site.syncStatus === "saving-locally" && (
                      <Badge variant="outline" className="text-xs border-accent/40 text-accent">
                        Saving Locally
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm space-y-2 p-3 bg-muted/30 rounded-lg">
                  <div className="font-medium text-foreground">Site ID: {site.id}</div>
                  <div className="text-muted-foreground">
                    📍 {site.latitude.toFixed(4)}, {site.longitude.toFixed(4)}
                  </div>
                  <div className="text-muted-foreground">
                    📅 Created: {new Date(site.createdDate).toLocaleDateString()}
                  </div>
                  {site.lastSurvey && (
                    <div className="text-muted-foreground">
                      🔬 Last Survey: {new Date(site.lastSurvey).toLocaleDateString()}
                    </div>
                  )}
                </div>

                {site.environmentalData && (
                  <div className="p-3 bg-primary/5 rounded-lg border border-primary/10">
                    <div className="text-sm space-y-1">
                      {site.environmentalData.waterTemp && (
                        <div className="flex items-center gap-2 text-primary">
                          <Thermometer className="h-3 w-3" />
                          <span className="font-medium">{site.environmentalData.waterTemp}°C</span>
                        </div>
                      )}
                      {site.environmentalData.conductivity && (
                        <div className="text-muted-foreground">⚡ {site.environmentalData.conductivity} μS/cm</div>
                      )}
                      {site.environmentalData.weather && (
                        <div className="text-muted-foreground">🌤️ {site.environmentalData.weather}</div>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 modern-hover border-primary/20 hover:border-primary hover:bg-primary/5 bg-transparent"
                    onClick={() => handleViewDetails(site)}
                  >
                    View Details
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 modern-hover ripple-effect"
                    onClick={() => handleStartSurvey(site.id)}
                  >
                    Start Survey
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {sites.length === 0 && (
          <Card className="text-center py-16 fisheries-card">
            <CardContent>
              <div className="mb-6">
                <div className="w-20 h-20 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
                  <Waves className="h-10 w-10 text-primary" />
                </div>
              </div>
              <h3 className="text-2xl font-heading font-bold mb-3 text-foreground">Ready to Begin Research</h3>
              <p className="text-muted-foreground mb-8 text-lg max-w-md mx-auto leading-relaxed">
                Create your first survey site to start collecting professional electrofishing depletion survey data with
                AquaTech Survey Pro
              </p>
              <Button
                onClick={() => setIsCreateDialogOpen(true)}
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90 modern-hover ripple-effect px-8 py-4 h-auto text-lg"
              >
                <Plus className="h-5 w-5 mr-2" />
                Create First Survey Site
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <CreateSiteDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onCreateSite={handleCreateSite}
      />

      <SiteDetailsDialog
        site={selectedSite}
        open={isDetailsDialogOpen}
        onOpenChange={setIsDetailsDialogOpen}
        onStartSurvey={handleStartSurvey}
      />
    </div>
  )
}
