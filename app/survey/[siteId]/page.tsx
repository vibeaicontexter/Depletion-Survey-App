"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Plus, Clock, Users, Zap, Download } from "lucide-react"
import { PassDataEntry } from "@/components/pass-data-entry"
import { PopulationResults } from "@/components/population-results"
import { DataExportDialog } from "@/components/data-export-dialog"
import { ConnectionStatusBadge } from "@/components/offline-status"
import { useOfflineSurveySession } from "@/hooks/use-offline-storage"
import { calculateZippinEstimate, calculateSpeciesEstimates } from "@/lib/population-calculations"
import type { ExportData } from "@/lib/data-export"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function SurveyPage({ params }: { params: { siteId: string } }) {
  const router = useRouter()
  const { session, isLoading, updateSession, addPass, updatePass } = useOfflineSurveySession(params.siteId)
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false)
  const [isCompleting, setIsCompleting] = useState(false)

  const handleStartNewPass = () => {
    if (!session) return

    const newPass = {
      id: `pass-${session.passes.length + 1}`,
      passNumber: session.passes.length + 1,
      startTime: new Date().toISOString(),
      status: "in-progress" as const,
      crew: [],
      equipmentSettings: {},
      environmentalData: {},
      fishCaught: 0,
      fishRecords: [],
    }

    addPass(newPass)
  }

  const handleCompletePass = (passId: string, updatedPassData: any) => {
    updatePass(passId, {
      ...updatedPassData,
      endTime: new Date().toISOString(),
      status: "completed" as const,
    })
  }

  const generateExportData = (): ExportData => {
    if (!session) {
      return {
        siteInfo: {
          siteId: params.siteId,
          siteName: "Unknown Site",
          waterBody: "Unknown",
          sessionDate: new Date().toISOString().split("T")[0],
        },
        passes: [],
        exportDate: new Date().toISOString(),
      }
    }

    const completedPasses = session.passes.filter((pass) => pass.status === "completed")

    try {
      const catches = completedPasses.map((pass) => pass.fishCaught)
      const overallEstimate = catches.length >= 2 ? calculateZippinEstimate(catches) : null

      const fishRecordsByPass = completedPasses.map((pass) => pass.fishRecords || [])
      const hasDetailedRecords = fishRecordsByPass.some((records) => records.length > 0)
      const speciesEstimates = hasDetailedRecords ? calculateSpeciesEstimates(fishRecordsByPass) : []

      const populationEstimates = []
      if (overallEstimate) populationEstimates.push(overallEstimate)
      populationEstimates.push(...speciesEstimates)

      return {
        siteInfo: {
          siteId: session.siteId,
          siteName: session.siteName,
          waterBody: session.waterBody,
          latitude: session.latitude,
          longitude: session.longitude,
          sessionDate: session.sessionDate,
          habitatType: session.habitatType,
          habitatDescription: session.habitatDescription,
        },
        teamInfo: {
          teamLeader: session.teamLeader,
          certifications: session.certifications,
          safetyEquipment: session.safetyEquipment,
        },
        passes: completedPasses.map((pass) => ({
          passNumber: pass.passNumber,
          startTime: pass.startTime,
          endTime: pass.endTime,
          duration: pass.endTime
            ? Math.round((new Date(pass.endTime).getTime() - new Date(pass.startTime).getTime()) / 1000 / 60)
            : 0,
          actualElectrofishingTime: pass.actualElectrofishingTime,
          crew: pass.crew || [],
          equipmentSettings: pass.equipmentSettings || {},
          environmentalData: pass.environmentalData || {},
          fishCaught: pass.fishCaught,
          fishRecords: pass.fishRecords?.map((fish) => ({
            species: fish.species,
            forkLength: fish.forkLength,
            totalLength: fish.totalLength,
            weight: fish.weight,
            lifeStage: fish.lifeStage,
            condition: fish.condition,
            tags: fish.tags,
            notes: fish.notes,
          })),
          fishInjuries: pass.fishInjuries,
          notes: pass.notes,
        })),
        populationEstimates: populationEstimates.length > 0 ? populationEstimates : undefined,
        exportDate: new Date().toISOString(),
      }
    } catch (error) {
      console.error("Error generating export data:", error)
      // Return basic export data if there's an error
      return {
        siteInfo: {
          siteId: session.siteId,
          siteName: session.siteName,
          waterBody: session.waterBody,
          sessionDate: session.sessionDate,
        },
        passes: completedPasses.map((pass) => ({
          passNumber: pass.passNumber,
          startTime: pass.startTime,
          endTime: pass.endTime,
          duration: pass.endTime
            ? Math.round((new Date(pass.endTime).getTime() - new Date(pass.startTime).getTime()) / 1000 / 60)
            : 0,
          crew: pass.crew || [],
          equipmentSettings: pass.equipmentSettings || {},
          environmentalData: pass.environmentalData || {},
          fishCaught: pass.fishCaught,
          fishRecords: pass.fishRecords || [],
        })),
        exportDate: new Date().toISOString(),
      }
    }
  }

  const handleCompleteSession = async () => {
    if (!session) return

    setIsCompleting(true)

    try {
      // Update session status to completed
      updateSession({
        status: "completed",
        completedAt: new Date().toISOString(),
      })

      // Show success message and redirect after a brief delay
      setTimeout(() => {
        router.push("/?completed=" + session.siteName)
      }, 1000)
    } catch (error) {
      console.error("Error completing session:", error)
      setIsCompleting(false)
    }
  }

  const handleExportClick = () => {
    try {
      console.log("Export button clicked")
      console.log("Completed passes:", session?.passes.filter((pass) => pass.status === "completed").length)
      console.log("Export data:", generateExportData())
      setIsExportDialogOpen(true)
    } catch (error) {
      console.error("Error opening export dialog:", error)
      alert("Error opening export dialog. Please check the console for details.")
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center py-12">
            <div className="text-lg">Loading survey session...</div>
          </div>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center py-12">
            <div className="text-lg">Survey session not found</div>
            <Button onClick={() => router.back()} className="mt-4">
              Back to Sites
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const currentPass = session.passes.find((pass) => pass.status === "in-progress")
  const completedPasses = session.passes.filter((pass) => pass.status === "completed")

  const getPassStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "in-progress":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  const formatDuration = (startTime: string, endTime?: string) => {
    const start = new Date(startTime)
    const end = endTime ? new Date(endTime) : new Date()
    const duration = Math.round((end.getTime() - start.getTime()) / 1000 / 60) // minutes
    return `${duration} min`
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Sites
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground">{session.siteName}</h1>
            <p className="text-muted-foreground">
              Survey Session - {new Date(session.sessionDate).toLocaleDateString()}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ConnectionStatusBadge />
            {completedPasses.length > 0 && (
              <Button variant="outline" onClick={handleExportClick}>
                <Download className="h-4 w-4 mr-2" />
                Export Data
              </Button>
            )}
            <Badge
              className={session.status === "active" ? "bg-blue-100 text-blue-800" : "bg-green-100 text-green-800"}
            >
              {session.status}
            </Badge>
            {session.syncStatus === "saving-locally" && ( // Updated from "pending" to "saving-locally"
              <Badge variant="outline" className="text-xs">
                Saving Locally {/* Updated from "Sync pending" to "Saving Locally" */}
              </Badge>
            )}
          </div>
        </div>

        {/* Survey Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Passes</CardTitle>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{session.passes.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Fish Caught</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{session.passes.reduce((sum, pass) => sum + pass.fishCaught, 0)}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Session Duration</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {session.passes.length > 0
                  ? formatDuration(session.passes[0].startTime, completedPasses[completedPasses.length - 1]?.endTime)
                  : "0 min"}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Population Results - Show when we have 2+ completed passes */}
        {completedPasses.length >= 1 && (
          <div className="mb-8">
            <PopulationResults passes={completedPasses} />
          </div>
        )}

        {/* Current Pass Entry */}
        {currentPass && (
          <Card className="mb-6 border-blue-200 dark:border-blue-800">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Pass {currentPass.passNumber} - In Progress</CardTitle>
                  <CardDescription>Started at {new Date(currentPass.startTime).toLocaleTimeString()}</CardDescription>
                </div>
                <Badge className={getPassStatusColor(currentPass.status)}>In Progress</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <PassDataEntry
                pass={currentPass}
                onComplete={(updatedPass) => handleCompletePass(currentPass.id, updatedPass)}
              />
            </CardContent>
          </Card>
        )}

        {/* Start New Pass */}
        {!currentPass && (
          <Card className="mb-6">
            <CardContent className="text-center py-8">
              <Zap className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {session.passes.length === 0 ? "Start First Pass" : `Start Pass ${session.passes.length + 1}`}
              </h3>
              <p className="text-muted-foreground mb-4">
                {session.passes.length === 0
                  ? "Begin your first electrofishing pass through this survey site"
                  : "Continue with the next depletion pass"}
              </p>
              <Button onClick={handleStartNewPass}>
                <Plus className="h-4 w-4 mr-2" />
                Start Pass {session.passes.length + 1}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Completed Passes */}
        {completedPasses.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Completed Passes</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {completedPasses.map((pass) => (
                <Card key={pass.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-base">Pass {pass.passNumber}</CardTitle>
                        <CardDescription>
                          {new Date(pass.startTime).toLocaleTimeString()} -{" "}
                          {pass.endTime && new Date(pass.endTime).toLocaleTimeString()}
                        </CardDescription>
                      </div>
                      <Badge className={getPassStatusColor(pass.status)}>Completed</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Duration:</span>
                      <span>{formatDuration(pass.startTime, pass.endTime)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Fish Caught:</span>
                      <span className="font-medium">{pass.fishCaught}</span>
                    </div>
                    {pass.fishRecords && pass.fishRecords.length > 0 && (
                      <div className="text-xs text-muted-foreground">
                        <div className="font-medium">Species:</div>
                        {Object.entries(
                          pass.fishRecords.reduce(
                            (acc, fish) => {
                              acc[fish.species] = (acc[fish.species] || 0) + 1
                              return acc
                            },
                            {} as Record<string, number>,
                          ),
                        ).map(([species, count]) => (
                          <div key={species}>
                            • {species}: {count}
                          </div>
                        ))}
                      </div>
                    )}
                    {pass.equipmentSettings.voltage && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Voltage:</span>
                        <span>{pass.equipmentSettings.voltage}V</span>
                      </div>
                    )}
                    {pass.crew.length > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Crew:</span>
                        <span>{pass.crew.join(", ")}</span>
                      </div>
                    )}
                    <Button variant="outline" size="sm" className="w-full mt-2 bg-transparent">
                      View Details
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Session Actions */}
        <div className="flex gap-4 mt-8 pt-6 border-t">
          <Button variant="outline" onClick={() => router.back()}>
            Save & Exit
          </Button>
          <Button
            onClick={handleCompleteSession}
            disabled={currentPass !== undefined || isCompleting}
            className={isCompleting ? "bg-green-600 hover:bg-green-700" : ""}
          >
            {isCompleting ? (
              <>
                <Clock className="h-4 w-4 mr-2 animate-spin" />
                Completing Session...
              </>
            ) : (
              "Complete Survey Session"
            )}
          </Button>
        </div>
      </div>

      <DataExportDialog
        open={isExportDialogOpen}
        onOpenChange={setIsExportDialogOpen}
        exportData={generateExportData()}
      />
    </div>
  )
}
