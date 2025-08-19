"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Plus, Fish, Edit, Trash2, Ruler } from "lucide-react"

export interface FishRecord {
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
}

interface FishRecordingProps {
  fishRecords: FishRecord[]
  onUpdateFishRecords: (records: FishRecord[]) => void
}

const FISH_SPECIES = [
  "Rainbow Trout",
  "Brown Trout",
  "Brook Trout",
  "Cutthroat Trout",
  "Chinook Salmon",
  "Coho Salmon",
  "Steelhead",
  "Mountain Whitefish",
  "Sculpin",
  "Dace",
  "Sucker",
  "Other",
]

export function FishRecording({ fishRecords, onUpdateFishRecords }: FishRecordingProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingFish, setEditingFish] = useState<FishRecord | null>(null)
  const [formData, setFormData] = useState<Partial<FishRecord>>({
    species: "",
    lifeStage: "unknown",
    condition: "good",
  })

  const resetForm = () => {
    setFormData({
      species: "",
      lifeStage: "unknown",
      condition: "good",
    })
  }

  const handleAddFish = () => {
    if (!formData.species) return

    const newFish: FishRecord = {
      id: `fish-${Date.now()}`,
      species: formData.species,
      forkLength: formData.forkLength,
      totalLength: formData.totalLength,
      weight: formData.weight,
      lifeStage: formData.lifeStage || "unknown",
      condition: formData.condition || "good",
      tags: formData.tags,
      notes: formData.notes,
      timestamp: new Date().toISOString(),
    }

    onUpdateFishRecords([...fishRecords, newFish])
    resetForm()
    setIsAddDialogOpen(false)
  }

  const handleEditFish = (fish: FishRecord) => {
    setEditingFish(fish)
    setFormData(fish)
    setIsAddDialogOpen(true)
  }

  const handleUpdateFish = () => {
    if (!editingFish || !formData.species) return

    const updatedFish: FishRecord = {
      ...editingFish,
      ...formData,
      species: formData.species,
      lifeStage: formData.lifeStage || "unknown",
      condition: formData.condition || "good",
    }

    onUpdateFishRecords(fishRecords.map((fish) => (fish.id === editingFish.id ? updatedFish : fish)))
    resetForm()
    setEditingFish(null)
    setIsAddDialogOpen(false)
  }

  const handleDeleteFish = (fishId: string) => {
    onUpdateFishRecords(fishRecords.filter((fish) => fish.id !== fishId))
  }

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case "excellent":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "good":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "fair":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      case "poor":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  const getLifeStageColor = (lifeStage: string) => {
    switch (lifeStage) {
      case "adult":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300"
      case "juvenile":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Fish className="h-4 w-4" />
              Fish Caught This Pass
            </CardTitle>
            <CardDescription>Record detailed measurements and species data for each fish</CardDescription>
          </div>
          <Badge variant="secondary">{fishRecords.length} fish recorded</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add Fish Button */}
        <Button
          onClick={() => {
            resetForm()
            setEditingFish(null)
            setIsAddDialogOpen(true)
          }}
          className="w-full"
          variant="outline"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Fish Record
        </Button>

        {/* Fish Records List */}
        {fishRecords.length > 0 ? (
          <div className="space-y-3">
            {fishRecords.map((fish, index) => (
              <Card key={fish.id} className="border-l-4 border-l-blue-500">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-semibold text-sm">Fish #{index + 1}</h4>
                      <p className="text-lg font-medium">{fish.species}</p>
                    </div>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => handleEditFish(fish)}>
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDeleteFish(fish.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                    {fish.forkLength && (
                      <div className="flex items-center gap-1">
                        <Ruler className="h-3 w-3 text-muted-foreground" />
                        <span>FL: {fish.forkLength}mm</span>
                      </div>
                    )}
                    {fish.totalLength && (
                      <div className="flex items-center gap-1">
                        <Ruler className="h-3 w-3 text-muted-foreground" />
                        <span>TL: {fish.totalLength}mm</span>
                      </div>
                    )}
                    {fish.weight && <div>Weight: {fish.weight}g</div>}
                    {fish.tags && <div>Tags: {fish.tags}</div>}
                  </div>

                  <div className="flex gap-2 mb-2">
                    <Badge className={getLifeStageColor(fish.lifeStage)}>{fish.lifeStage}</Badge>
                    <Badge className={getConditionColor(fish.condition)}>{fish.condition}</Badge>
                  </div>

                  {fish.notes && <p className="text-xs text-muted-foreground mt-2">{fish.notes}</p>}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Fish className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No fish recorded yet</p>
            <p className="text-xs">Add fish records as you catch them during the pass</p>
          </div>
        )}

        {/* Species Summary */}
        {fishRecords.length > 0 && (
          <div className="pt-4 border-t">
            <h4 className="text-sm font-medium mb-2">Species Summary</h4>
            <div className="flex flex-wrap gap-2">
              {Object.entries(
                fishRecords.reduce(
                  (acc, fish) => {
                    acc[fish.species] = (acc[fish.species] || 0) + 1
                    return acc
                  },
                  {} as Record<string, number>,
                ),
              ).map(([species, count]) => (
                <Badge key={species} variant="outline">
                  {species}: {count}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>

      {/* Add/Edit Fish Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingFish ? "Edit Fish Record" : "Add Fish Record"}</DialogTitle>
            <DialogDescription>Record detailed measurements and observations for this fish specimen.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Species Selection */}
            <div className="space-y-2">
              <Label htmlFor="species">Species *</Label>
              <Select
                value={formData.species}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, species: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select fish species" />
                </SelectTrigger>
                <SelectContent>
                  {FISH_SPECIES.map((species) => (
                    <SelectItem key={species} value={species}>
                      {species}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Measurements */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fork-length">Fork Length (mm)</Label>
                <Input
                  id="fork-length"
                  type="number"
                  placeholder="e.g., 150"
                  value={formData.forkLength || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, forkLength: Number.parseInt(e.target.value) || undefined }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="total-length">Total Length (mm)</Label>
                <Input
                  id="total-length"
                  type="number"
                  placeholder="e.g., 165"
                  value={formData.totalLength || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, totalLength: Number.parseInt(e.target.value) || undefined }))
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="weight">Weight (g)</Label>
              <Input
                id="weight"
                type="number"
                placeholder="e.g., 45"
                value={formData.weight || ""}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, weight: Number.parseInt(e.target.value) || undefined }))
                }
              />
            </div>

            {/* Life Stage and Condition */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="life-stage">Life Stage</Label>
                <Select
                  value={formData.lifeStage}
                  onValueChange={(value: "juvenile" | "adult" | "unknown") =>
                    setFormData((prev) => ({ ...prev, lifeStage: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="juvenile">Juvenile</SelectItem>
                    <SelectItem value="adult">Adult</SelectItem>
                    <SelectItem value="unknown">Unknown</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="condition">Condition</Label>
                <Select
                  value={formData.condition}
                  onValueChange={(value: "excellent" | "good" | "fair" | "poor") =>
                    setFormData((prev) => ({ ...prev, condition: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="excellent">Excellent</SelectItem>
                    <SelectItem value="good">Good</SelectItem>
                    <SelectItem value="fair">Fair</SelectItem>
                    <SelectItem value="poor">Poor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <Label htmlFor="tags">Tags/Marks</Label>
              <Input
                id="tags"
                placeholder="e.g., PIT tag, fin clip, etc."
                value={formData.tags || ""}
                onChange={(e) => setFormData((prev) => ({ ...prev, tags: e.target.value }))}
              />
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                placeholder="Any additional observations about this fish..."
                value={formData.notes || ""}
                onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={editingFish ? handleUpdateFish : handleAddFish} disabled={!formData.species}>
              {editingFish ? "Update Fish" : "Add Fish"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
