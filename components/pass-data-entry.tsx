"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Plus, X, Users, Zap, Thermometer, Clock, AlertTriangle } from "lucide-react"
import { FishRecording, type FishRecord } from "@/components/fish-recording"

interface PassData {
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
    powerOutput?: number // Added power output in watts
  }
  environmentalData: {
    waterTemp?: number
    conductivity?: number
    pH?: number // Added pH
    dissolvedOxygen?: number // Added dissolved oxygen
    turbidity?: number // Added turbidity
    weather?: string
    streamFlow?: string
  }
  actualElectrofishingTime?: number // Added actual electrofishing time in minutes
  fishCaught: number
  fishRecords?: FishRecord[]
  fishInjuries?: string[] // Added fish injury observations
  notes?: string
}

interface PassDataEntryProps {
  pass: PassData
  onComplete: (updatedPass: Partial<PassData>) => void
}

export function PassDataEntry({ pass, onComplete }: PassDataEntryProps) {
  const [formData, setFormData] = useState<Partial<PassData>>({
    crew: pass.crew || [],
    equipmentSettings: pass.equipmentSettings || {},
    environmentalData: pass.environmentalData || {},
    actualElectrofishingTime: pass.actualElectrofishingTime || 0,
    fishCaught: pass.fishCaught || 0,
    fishRecords: pass.fishRecords || [],
    fishInjuries: pass.fishInjuries || [],
    notes: pass.notes || "",
  })

  const [newCrewMember, setNewCrewMember] = useState("")

  const addCrewMember = () => {
    if (newCrewMember.trim()) {
      setFormData((prev) => ({
        ...prev,
        crew: [...(prev.crew || []), newCrewMember.trim()],
      }))
      setNewCrewMember("")
    }
  }

  const removeCrewMember = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      crew: prev.crew?.filter((_, i) => i !== index) || [],
    }))
  }

  const updateEquipmentSetting = (key: string, value: number) => {
    setFormData((prev) => ({
      ...prev,
      equipmentSettings: {
        ...prev.equipmentSettings,
        [key]: value,
      },
    }))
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

  const handleFishRecordsUpdate = (fishRecords: FishRecord[]) => {
    setFormData((prev) => ({
      ...prev,
      fishRecords,
      fishCaught: fishRecords.length,
    }))
  }

  const toggleFishInjury = (injury: string) => {
    const current = formData.fishInjuries || []
    const updated = current.includes(injury) ? current.filter((i) => i !== injury) : [...current, injury]
    setFormData((prev) => ({ ...prev, fishInjuries: updated }))
  }

  const handleComplete = () => {
    onComplete(formData)
  }

  const duration = Math.round((new Date().getTime() - new Date(pass.startTime).getTime()) / 1000 / 60)

  const conductivity = formData.environmentalData?.conductivity || 0
  const voltage = formData.equipmentSettings?.voltage || 0
  const showConductivityWarning = conductivity > 350 && voltage > 0
  const showTemperatureWarning = (formData.environmentalData?.waterTemp || 0) > 18

  return (
    <div className="space-y-6">
      {/* Pass Info */}
      <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
        <div>
          <h3 className="font-semibold">Pass {pass.passNumber} in Progress</h3>
          <p className="text-sm text-muted-foreground">Total Duration: {duration} minutes</p>
        </div>
        <Badge variant="secondary">Recording Data</Badge>
      </div>

      {(showConductivityWarning || showTemperatureWarning) && (
        <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-800 dark:text-orange-200">
              <AlertTriangle className="h-4 w-4" />
              Safety Warnings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {showTemperatureWarning && (
              <p className="text-sm text-orange-700 dark:text-orange-300">
                ⚠️ Water temperature exceeds 18°C - Consider stopping electrofishing for salmonid safety
              </p>
            )}
            {showConductivityWarning && (
              <p className="text-sm text-orange-700 dark:text-orange-300">
                ⚠️ High conductivity ({conductivity} μS/cm) - Reduce voltage settings to prevent fish injury
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Crew Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-4 w-4" />
            Crew Members
          </CardTitle>
          <CardDescription>Record who is participating in this electrofishing pass</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Enter crew member name and role"
              value={newCrewMember}
              onChange={(e) => setNewCrewMember(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && addCrewMember()}
            />
            <Button onClick={addCrewMember} size="sm">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          {formData.crew && formData.crew.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {formData.crew.map((member, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-1">
                  {member}
                  <button
                    onClick={() => removeCrewMember(index)}
                    className="ml-1 hover:bg-destructive hover:text-destructive-foreground rounded-full p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Zap className="h-4 w-4" />
            Equipment Settings
          </CardTitle>
          <CardDescription>
            Record electrofishing equipment parameters. Target ~100W average power output for small streams.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="voltage">Voltage (V)</Label>
              <Input
                id="voltage"
                type="number"
                placeholder="e.g., 300"
                value={formData.equipmentSettings?.voltage || ""}
                onChange={(e) => updateEquipmentSetting("voltage", Number.parseInt(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="frequency">Frequency (Hz)</Label>
              <Input
                id="frequency"
                type="number"
                placeholder="e.g., 60"
                value={formData.equipmentSettings?.frequency || ""}
                onChange={(e) => updateEquipmentSetting("frequency", Number.parseInt(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="duty-cycle">Duty Cycle (%)</Label>
              <Input
                id="duty-cycle"
                type="number"
                placeholder="e.g., 25"
                value={formData.equipmentSettings?.dutyCycle || ""}
                onChange={(e) => updateEquipmentSetting("dutyCycle", Number.parseInt(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="power-output">Power Output (W)</Label>
              <Input
                id="power-output"
                type="number"
                placeholder="e.g., 100"
                value={formData.equipmentSettings?.powerOutput || ""}
                onChange={(e) => updateEquipmentSetting("powerOutput", Number.parseInt(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <Label htmlFor="actual-time" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Actual Electrofishing Time (minutes)
            </Label>
            <Input
              id="actual-time"
              type="number"
              step="0.1"
              placeholder="e.g., 15.5"
              value={formData.actualElectrofishingTime || ""}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, actualElectrofishingTime: Number.parseFloat(e.target.value) || 0 }))
              }
            />
            <p className="text-xs text-muted-foreground">
              Record only the time electricity was actively applied, not total pass duration
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Thermometer className="h-4 w-4" />
            Environmental Conditions
          </CardTitle>
          <CardDescription>Record environmental conditions during this pass</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="water-temp">Water Temperature (°C)</Label>
              <Input
                id="water-temp"
                type="number"
                step="0.1"
                placeholder="e.g., 12.5"
                value={formData.environmentalData?.waterTemp || ""}
                onChange={(e) => updateEnvironmentalData("waterTemp", Number.parseFloat(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="conductivity">Conductivity (μS/cm)</Label>
              <Input
                id="conductivity"
                type="number"
                placeholder="e.g., 85"
                value={formData.environmentalData?.conductivity || ""}
                onChange={(e) => updateEnvironmentalData("conductivity", Number.parseInt(e.target.value) || 0)}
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
                onChange={(e) => updateEnvironmentalData("pH", Number.parseFloat(e.target.value) || 0)}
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
                onChange={(e) => updateEnvironmentalData("dissolvedOxygen", Number.parseFloat(e.target.value) || 0)}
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
                onChange={(e) => updateEnvironmentalData("turbidity", Number.parseFloat(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="weather">Weather</Label>
              <Select onValueChange={(value) => updateEnvironmentalData("weather", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select weather" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="clear">Clear</SelectItem>
                  <SelectItem value="partly-cloudy">Partly Cloudy</SelectItem>
                  <SelectItem value="overcast">Overcast</SelectItem>
                  <SelectItem value="light-rain">Light Rain</SelectItem>
                  <SelectItem value="heavy-rain">Heavy Rain</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="stream-flow">Stream Flow</Label>
              <Select onValueChange={(value) => updateEnvironmentalData("streamFlow", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select flow" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="flood">Flood</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <FishRecording fishRecords={formData.fishRecords || []} onUpdateFishRecords={handleFishRecordsUpdate} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Fish Injury Observations</CardTitle>
          <CardDescription>Record any observed fish injuries during this pass</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2">
            {[
              "Spinal Injuries",
              "Hemorrhaging",
              "Loss of Equilibrium",
              "Delayed Recovery",
              "Mortality",
              "No Injuries Observed",
            ].map((injury) => (
              <div key={injury} className="flex items-center space-x-2">
                <Checkbox
                  id={injury}
                  checked={formData.fishInjuries?.includes(injury) || false}
                  onCheckedChange={() => toggleFishInjury(injury)}
                />
                <Label htmlFor={injury} className="text-sm">
                  {injury}
                </Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Notes */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pass Notes</CardTitle>
          <CardDescription>Any observations or notes about this electrofishing pass</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Record any observations, issues, equipment problems, fish behavior, or notes about this pass..."
            value={formData.notes || ""}
            onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
            rows={3}
          />
        </CardContent>
      </Card>

      {/* Complete Pass */}
      <div className="flex gap-4 pt-4 border-t">
        <Button onClick={handleComplete} className="flex-1">
          Complete Pass {pass.passNumber}
        </Button>
      </div>
    </div>
  )
}
