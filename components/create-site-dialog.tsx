"use client"

import type React from "react"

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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { MapPin, Loader2, AlertCircle, CheckCircle, Users, Shield } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  getCurrentPosition,
  formatAccuracy,
  formatCoordinate,
  type GPSCoordinates,
  type GPSError,
} from "@/lib/gps-utils"

interface SiteFormData {
  name: string
  waterBody: string
  latitude: number
  longitude: number
  environmentalData?: {
    waterTemp?: number
    conductivity?: number
    pH?: number
    dissolvedOxygen?: number
    turbidity?: number
    weather?: string
    habitatType?: string
    habitatDescription?: string
  }
  teamInfo?: {
    teamLeader?: string
    certifications?: string[]
    safetyEquipment?: string[]
  }
  notes?: string
}

interface CreateSiteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreateSite: (site: SiteFormData) => void
}

export function CreateSiteDialog({ open, onOpenChange, onCreateSite }: CreateSiteDialogProps) {
  const [formData, setFormData] = useState<SiteFormData>({
    name: "",
    waterBody: "",
    latitude: 0,
    longitude: 0,
    environmentalData: {},
    teamInfo: {
      certifications: [],
      safetyEquipment: [],
    },
    notes: "",
  })

  const [gpsLoading, setGpsLoading] = useState(false)
  const [gpsError, setGpsError] = useState<string | null>(null)
  const [gpsSuccess, setGpsSuccess] = useState<GPSCoordinates | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onCreateSite(formData)
    // Reset form
    setFormData({
      name: "",
      waterBody: "",
      latitude: 0,
      longitude: 0,
      environmentalData: {},
      teamInfo: {
        certifications: [],
        safetyEquipment: [],
      },
      notes: "",
    })
    setGpsError(null)
    setGpsSuccess(null)
  }

  const updateEnvironmentalData = (key: string, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      environmentalData: {
        ...prev.environmentalData,
        [key]: value,
      },
    }))
  }

  const updateTeamInfo = (key: string, value: string | string[]) => {
    setFormData((prev) => ({
      ...prev,
      teamInfo: {
        ...prev.teamInfo,
        [key]: value,
      },
    }))
  }

  const toggleCertification = (cert: string) => {
    const current = formData.teamInfo?.certifications || []
    const updated = current.includes(cert) ? current.filter((c) => c !== cert) : [...current, cert]
    updateTeamInfo("certifications", updated)
  }

  const toggleSafetyEquipment = (equipment: string) => {
    const current = formData.teamInfo?.safetyEquipment || []
    const updated = current.includes(equipment) ? current.filter((e) => e !== equipment) : [...current, equipment]
    updateTeamInfo("safetyEquipment", updated)
  }

  const handleGetCurrentLocation = async () => {
    setGpsLoading(true)
    setGpsError(null)
    setGpsSuccess(null)

    try {
      const coordinates = await getCurrentPosition()

      // Update form data with GPS coordinates
      setFormData((prev) => ({
        ...prev,
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
      }))

      setGpsSuccess(coordinates)
    } catch (error) {
      const gpsError = error as GPSError
      setGpsError(gpsError.message)
    } finally {
      setGpsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Survey Site</DialogTitle>
          <DialogDescription>
            Set up a new electrofishing survey location with comprehensive site details and safety protocols.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Site Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-foreground">Site Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="site-name">Site Name *</Label>
                <Input
                  id="site-name"
                  placeholder="e.g., Upper Salmon Creek"
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="water-body">Water Body *</Label>
                <Input
                  id="water-body"
                  placeholder="e.g., Salmon Creek"
                  value={formData.waterBody}
                  onChange={(e) => setFormData((prev) => ({ ...prev, waterBody: e.target.value }))}
                  required
                />
              </div>
            </div>
          </div>

          {/* GPS Coordinates */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-foreground">GPS Coordinates</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleGetCurrentLocation}
                disabled={gpsLoading}
                className="flex items-center gap-2 bg-transparent"
              >
                {gpsLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
                {gpsLoading ? "Getting Location..." : "Get Current Location"}
              </Button>
            </div>

            {gpsError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{gpsError}</AlertDescription>
              </Alert>
            )}

            {gpsSuccess && (
              <Alert className="border-green-200 bg-green-50 text-green-800">
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  Location detected! Accuracy: {gpsSuccess.accuracy ? formatAccuracy(gpsSuccess.accuracy) : "Unknown"}
                  {gpsSuccess.accuracy && ` (±${Math.round(gpsSuccess.accuracy)}m)`}
                </AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="latitude">Latitude *</Label>
                <Input
                  id="latitude"
                  type="number"
                  step="any"
                  placeholder="e.g., 45.3311"
                  value={formData.latitude || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, latitude: Number.parseFloat(e.target.value) || 0 }))
                  }
                  required
                />
                {formData.latitude !== 0 && (
                  <p className="text-xs text-muted-foreground">{formatCoordinate(formData.latitude, "lat")}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="longitude">Longitude *</Label>
                <Input
                  id="longitude"
                  type="number"
                  step="any"
                  placeholder="e.g., -121.7113"
                  value={formData.longitude || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, longitude: Number.parseFloat(e.target.value) || 0 }))
                  }
                  required
                />
                {formData.longitude !== 0 && (
                  <p className="text-xs text-muted-foreground">{formatCoordinate(formData.longitude, "lng")}</p>
                )}
              </div>
            </div>
          </div>

          {/* Environmental Conditions */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-foreground">Environmental Conditions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="water-temp">Water Temperature (°C)</Label>
                <Input
                  id="water-temp"
                  type="number"
                  step="0.1"
                  placeholder="e.g., 12.5"
                  value={formData.environmentalData?.waterTemp || ""}
                  onChange={(e) => updateEnvironmentalData("waterTemp", Number.parseFloat(e.target.value) || undefined)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="conductivity">Conductivity (μS/cm)</Label>
                <Input
                  id="conductivity"
                  type="number"
                  placeholder="e.g., 85"
                  value={formData.environmentalData?.conductivity || ""}
                  onChange={(e) =>
                    updateEnvironmentalData("conductivity", Number.parseInt(e.target.value) || undefined)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ph">pH</Label>
                <Input
                  id="ph"
                  type="number"
                  step="0.1"
                  placeholder="e.g., 7.2"
                  value={formData.environmentalData?.pH || ""}
                  onChange={(e) => updateEnvironmentalData("pH", Number.parseFloat(e.target.value) || undefined)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dissolved-oxygen">Dissolved Oxygen (mg/L)</Label>
                <Input
                  id="dissolved-oxygen"
                  type="number"
                  step="0.1"
                  placeholder="e.g., 8.5"
                  value={formData.environmentalData?.dissolvedOxygen || ""}
                  onChange={(e) =>
                    updateEnvironmentalData("dissolvedOxygen", Number.parseFloat(e.target.value) || undefined)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="turbidity">Turbidity (NTU)</Label>
                <Input
                  id="turbidity"
                  type="number"
                  step="0.1"
                  placeholder="e.g., 2.1"
                  value={formData.environmentalData?.turbidity || ""}
                  onChange={(e) => updateEnvironmentalData("turbidity", Number.parseFloat(e.target.value) || undefined)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weather">Weather Conditions</Label>
                <Select onValueChange={(value) => updateEnvironmentalData("weather", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select weather conditions" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="clear">Clear</SelectItem>
                    <SelectItem value="partly-cloudy">Partly Cloudy</SelectItem>
                    <SelectItem value="overcast">Overcast</SelectItem>
                    <SelectItem value="light-rain">Light Rain</SelectItem>
                    <SelectItem value="heavy-rain">Heavy Rain</SelectItem>
                    <SelectItem value="windy">Windy</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="habitat-type">Habitat Type</Label>
                <Select onValueChange={(value) => updateEnvironmentalData("habitatType", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select habitat type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="riffle">Riffle</SelectItem>
                    <SelectItem value="pool">Pool</SelectItem>
                    <SelectItem value="run">Run</SelectItem>
                    <SelectItem value="glide">Glide</SelectItem>
                    <SelectItem value="cascade">Cascade</SelectItem>
                    <SelectItem value="backwater">Backwater</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="habitat-description">Habitat Description</Label>
                <Input
                  id="habitat-description"
                  placeholder="e.g., Boulder substrate, moderate flow"
                  value={formData.environmentalData?.habitatDescription || ""}
                  onChange={(e) => updateEnvironmentalData("habitatDescription", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Team Information & Safety */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
              <Users className="h-4 w-4" />
              Team Information & Safety
            </h3>

            <div className="space-y-2">
              <Label htmlFor="team-leader">Team Leader</Label>
              <Input
                id="team-leader"
                placeholder="Name of certified team leader"
                value={formData.teamInfo?.teamLeader || ""}
                onChange={(e) => updateTeamInfo("teamLeader", e.target.value)}
              />
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-medium">Required Certifications</Label>
              <div className="grid grid-cols-2 gap-2">
                {["CPR Certified", "AED Certified", "Electrofishing Certified", "First Aid Certified"].map((cert) => (
                  <div key={cert} className="flex items-center space-x-2">
                    <Checkbox
                      id={cert}
                      checked={formData.teamInfo?.certifications?.includes(cert) || false}
                      onCheckedChange={() => toggleCertification(cert)}
                    />
                    <Label htmlFor={cert} className="text-sm">
                      {cert}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-medium flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Safety Equipment Checklist
              </Label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  "Rubber Chest Waders",
                  "Elbow-Length Gloves",
                  "Polarized Sunglasses",
                  "Life Jackets",
                  "First Aid Kit",
                  "Emergency Communication",
                ].map((equipment) => (
                  <div key={equipment} className="flex items-center space-x-2">
                    <Checkbox
                      id={equipment}
                      checked={formData.teamInfo?.safetyEquipment?.includes(equipment) || false}
                      onCheckedChange={() => toggleSafetyEquipment(equipment)}
                    />
                    <Label htmlFor={equipment} className="text-sm">
                      {equipment}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea
              id="notes"
              placeholder="Any additional site information, access notes, safety considerations, or observations..."
              value={formData.notes}
              onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Site</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
