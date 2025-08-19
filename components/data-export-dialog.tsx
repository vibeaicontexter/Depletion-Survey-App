"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Download, FileText, Database, FileSpreadsheet, CheckCircle } from "lucide-react"
import {
  exportToCSV,
  exportToJSON,
  generateSummaryReport,
  downloadFile,
  generateFilename,
  type ExportData,
} from "@/lib/data-export"

interface DataExportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  exportData: ExportData
}

export function DataExportDialog({ open, onOpenChange, exportData }: DataExportDialogProps) {
  const [exportedBy, setExportedBy] = useState("")
  const [notes, setNotes] = useState("")
  const [isExporting, setIsExporting] = useState(false)

  const handleExport = async (format: "csv" | "json" | "report") => {
    setIsExporting(true)

    console.log("Starting export with format:", format)
    console.log("Export data:", exportData)

    // Add export metadata
    const dataWithMetadata: ExportData = {
      ...exportData,
      exportDate: new Date().toISOString(),
      exportedBy: exportedBy || undefined,
    }

    try {
      let content: string
      let mimeType: string
      let extension: string

      switch (format) {
        case "csv":
          content = exportToCSV(dataWithMetadata)
          mimeType = "text/csv"
          extension = "csv"
          break
        case "json":
          content = exportToJSON(dataWithMetadata)
          mimeType = "application/json"
          extension = "json"
          break
        case "report":
          content = generateSummaryReport(dataWithMetadata)
          mimeType = "text/plain"
          extension = "txt"
          break
        default:
          throw new Error("Unknown format")
      }

      console.log("Generated content length:", content.length)

      const filename = generateFilename(exportData.siteInfo, extension)
      console.log("Generated filename:", filename)

      downloadFile(content, filename, mimeType)
      console.log("Download initiated successfully")

      // Brief delay to show success state
      setTimeout(() => {
        setIsExporting(false)
      }, 1000)
    } catch (error) {
      console.error("Export failed:", error)
      alert(`Export failed: ${error instanceof Error ? error.message : "Unknown error"}`)
      setIsExporting(false)
    }
  }

  const totalFish = exportData.passes.reduce((sum, pass) => sum + pass.fishCaught, 0)
  const hasDetailedRecords = exportData.passes.some((pass) => pass.fishRecords && pass.fishRecords.length > 0)
  const hasPopulationEstimates = exportData.populationEstimates && exportData.populationEstimates.length > 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Export Survey Data
          </DialogTitle>
          <DialogDescription>
            Export your electrofishing survey data in various formats for analysis and reporting.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Survey Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Survey Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Site:</span>
                  <div className="font-medium">{exportData.siteInfo.siteName}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Date:</span>
                  <div className="font-medium">{new Date(exportData.siteInfo.sessionDate).toLocaleDateString()}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Passes:</span>
                  <div className="font-medium">{exportData.passes.length}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Total Fish:</span>
                  <div className="font-medium">{totalFish}</div>
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                {hasDetailedRecords && <Badge variant="secondary">Individual Fish Data</Badge>}
                {hasPopulationEstimates && <Badge variant="secondary">Population Estimates</Badge>}
              </div>
            </CardContent>
          </Card>

          {/* Export Options */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Export Formats</h3>

            <div className="grid grid-cols-1 gap-3">
              {/* CSV Export */}
              <Card className="cursor-pointer hover:bg-accent/50 transition-colors">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileSpreadsheet className="h-8 w-8 text-green-600" />
                      <div>
                        <h4 className="font-medium">CSV Spreadsheet</h4>
                        <p className="text-sm text-muted-foreground">
                          Structured data for Excel, R, or statistical analysis
                        </p>
                      </div>
                    </div>
                    <Button onClick={() => handleExport("csv")} disabled={isExporting} size="sm">
                      {isExporting ? <CheckCircle className="h-4 w-4" /> : <Download className="h-4 w-4" />}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* JSON Export */}
              <Card className="cursor-pointer hover:bg-accent/50 transition-colors">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Database className="h-8 w-8 text-blue-600" />
                      <div>
                        <h4 className="font-medium">JSON Data</h4>
                        <p className="text-sm text-muted-foreground">
                          Complete structured data for programming and databases
                        </p>
                      </div>
                    </div>
                    <Button onClick={() => handleExport("json")} disabled={isExporting} size="sm">
                      {isExporting ? <CheckCircle className="h-4 w-4" /> : <Download className="h-4 w-4" />}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Summary Report */}
              <Card className="cursor-pointer hover:bg-accent/50 transition-colors">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileText className="h-8 w-8 text-purple-600" />
                      <div>
                        <h4 className="font-medium">Summary Report</h4>
                        <p className="text-sm text-muted-foreground">Human-readable report with population estimates</p>
                      </div>
                    </div>
                    <Button onClick={() => handleExport("report")} disabled={isExporting} size="sm">
                      {isExporting ? <CheckCircle className="h-4 w-4" /> : <Download className="h-4 w-4" />}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Export Metadata */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Export Information</h3>

            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="exported-by">Exported By (Optional)</Label>
                <Input
                  id="exported-by"
                  placeholder="Your name or organization"
                  value={exportedBy}
                  onChange={(e) => setExportedBy(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="export-notes">Export Notes (Optional)</Label>
                <Textarea
                  id="export-notes"
                  placeholder="Any additional notes about this export..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
