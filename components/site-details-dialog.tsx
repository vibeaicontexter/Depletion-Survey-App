"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { MapPin, Calendar, Thermometer, Users, FileText, Download } from "lucide-react"
import { useState } from "react"

interface SiteDetailsDialogProps {
  site: any
  open: boolean
  onOpenChange: (open: boolean) => void
  onStartSurvey: (siteId: string) => void
}

export function SiteDetailsDialog({ site, open, onOpenChange, onStartSurvey }: SiteDetailsDialogProps) {
  const [isExporting, setIsExporting] = useState(false)

  if (!site) return null

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "active":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "awaiting-survey":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  const handleExportSiteData = async () => {
    try {
      setIsExporting(true)

      // Create site data export
      const siteData = {
        siteInfo: {
          id: site.id,
          name: site.name,
          waterBody: site.waterBody,
          latitude: site.latitude,
          longitude: site.longitude,
          createdDate: site.createdDate,
          status: site.status,
          notes: site.notes || "",
        },
        environmentalData: site.environmentalData || {},
        teamInfo: site.teamInfo || {},
        exportDate: new Date().toISOString(),
        exportType: "Site Information",
      }

      // Export as CSV
      const csvContent = `Site Information Export
Generated: ${new Date().toLocaleString()}

Site Details:
Site ID,${site.id}
Site Name,${site.name}
Water Body,${site.waterBody}
Latitude,${site.latitude.toFixed(6)}°
Longitude,${site.longitude.toFixed(6)}°
Status,${site.status}
Created Date,${new Date(site.createdDate).toLocaleDateString()}
Notes,"${site.notes || "No notes"}"

Environmental Data:
Water Temperature (°C),${site.environmentalData?.waterTemp || "Not recorded"}
Conductivity (μS/cm),${site.environmentalData?.conductivity || "Not recorded"}
pH,${site.environmentalData?.ph || "Not recorded"}
Dissolved Oxygen (mg/L),${site.environmentalData?.dissolvedOxygen || "Not recorded"}
Turbidity (NTU),${site.environmentalData?.turbidity || "Not recorded"}
Weather,${site.environmentalData?.weather || "Not recorded"}
Habitat Description,"${site.environmentalData?.habitatDescription || "Not recorded"}"

Team Information:
Team Leader,${site.teamInfo?.teamLeader || "Not assigned"}
Shocker Operator,${site.teamInfo?.shockerOperator || "Not assigned"}
Netters,${site.teamInfo?.netters || "Not assigned"}
Data Recorder,${site.teamInfo?.dataRecorder || "Not assigned"}
`

      // Create and download CSV file
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
      const link = document.createElement("a")
      const url = URL.createObjectURL(blob)
      link.setAttribute("href", url)
      link.setAttribute("download", `site_${site.id}_${new Date().toISOString().split("T")[0]}.csv`)
      link.style.visibility = "hidden"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      console.log("Site data exported successfully")
    } catch (error) {
      console.error("Error exporting site data:", error)
      alert("Error exporting site data. Please try again.")
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-xl">{site.name}</DialogTitle>
              <p className="text-muted-foreground flex items-center gap-1 mt-1">
                <MapPin className="h-4 w-4" />
                {site.waterBody}
              </p>
            </div>
            <Badge className={getStatusColor(site.status)}>
              {site.status === "awaiting-survey" ? "Awaiting Survey" : site.status}
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Location Information
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Site ID:</span>
                <div className="font-mono">{site.id}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Created:</span>
                <div>{new Date(site.createdDate).toLocaleDateString()}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Latitude:</span>
                <div className="font-mono">{site.latitude.toFixed(6)}°</div>
              </div>
              <div>
                <span className="text-muted-foreground">Longitude:</span>
                <div className="font-mono">{site.longitude.toFixed(6)}°</div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Environmental Data */}
          {site.environmentalData && (
            <>
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Thermometer className="h-4 w-4" />
                  Environmental Conditions
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  {site.environmentalData.waterTemp && (
                    <div>
                      <span className="text-muted-foreground">Water Temperature:</span>
                      <div>
                        {site.environmentalData.waterTemp}°C (
                        {((site.environmentalData.waterTemp * 9) / 5 + 32).toFixed(1)}°F)
                      </div>
                    </div>
                  )}
                  {site.environmentalData.conductivity && (
                    <div>
                      <span className="text-muted-foreground">Conductivity:</span>
                      <div>{site.environmentalData.conductivity} μS/cm</div>
                    </div>
                  )}
                  {site.environmentalData.ph && (
                    <div>
                      <span className="text-muted-foreground">pH:</span>
                      <div>{site.environmentalData.ph}</div>
                    </div>
                  )}
                  {site.environmentalData.dissolvedOxygen && (
                    <div>
                      <span className="text-muted-foreground">Dissolved Oxygen:</span>
                      <div>{site.environmentalData.dissolvedOxygen} mg/L</div>
                    </div>
                  )}
                  {site.environmentalData.turbidity && (
                    <div>
                      <span className="text-muted-foreground">Turbidity:</span>
                      <div>{site.environmentalData.turbidity} NTU</div>
                    </div>
                  )}
                  {site.environmentalData.weather && (
                    <div>
                      <span className="text-muted-foreground">Weather:</span>
                      <div>{site.environmentalData.weather}</div>
                    </div>
                  )}
                </div>
                {site.environmentalData.habitatDescription && (
                  <div className="mt-3">
                    <span className="text-muted-foreground">Habitat Description:</span>
                    <div className="mt-1 p-2 bg-muted rounded text-sm">{site.environmentalData.habitatDescription}</div>
                  </div>
                )}
              </div>
              <Separator />
            </>
          )}

          {/* Team Information */}
          {site.teamInfo && (
            <>
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Team Information
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  {site.teamInfo.teamLeader && (
                    <div>
                      <span className="text-muted-foreground">Team Leader:</span>
                      <div>{site.teamInfo.teamLeader}</div>
                    </div>
                  )}
                  {site.teamInfo.shockerOperator && (
                    <div>
                      <span className="text-muted-foreground">Shocker Operator:</span>
                      <div>{site.teamInfo.shockerOperator}</div>
                    </div>
                  )}
                  {site.teamInfo.netters && (
                    <div>
                      <span className="text-muted-foreground">Netters:</span>
                      <div>{site.teamInfo.netters}</div>
                    </div>
                  )}
                  {site.teamInfo.dataRecorder && (
                    <div>
                      <span className="text-muted-foreground">Data Recorder:</span>
                      <div>{site.teamInfo.dataRecorder}</div>
                    </div>
                  )}
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* Notes */}
          {site.notes && (
            <>
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Notes
                </h3>
                <div className="p-3 bg-muted rounded text-sm">{site.notes}</div>
              </div>
              <Separator />
            </>
          )}

          {/* Survey History */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Survey Status
            </h3>
            <div className="text-sm">
              {site.status === "awaiting-survey" && (
                <div className="text-muted-foreground">
                  No surveys conducted yet. This site is ready for electrofishing data collection.
                </div>
              )}
              {site.status === "active" && (
                <div className="text-blue-600">Survey in progress. Data collection is currently active.</div>
              )}
              {site.status === "completed" && site.lastSurvey && (
                <div className="text-green-600">
                  Survey completed on {new Date(site.lastSurvey).toLocaleDateString()}
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={() => {
                onStartSurvey(site.id)
                onOpenChange(false)
              }}
              className="flex-1"
            >
              {site.status === "awaiting-survey" ? "Start Survey" : "Continue Survey"}
            </Button>
            <Button
              variant="outline"
              className="flex-1 bg-transparent"
              onClick={handleExportSiteData}
              disabled={isExporting}
            >
              <Download className="h-4 w-4 mr-2" />
              {isExporting ? "Exporting..." : "Export Data"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
