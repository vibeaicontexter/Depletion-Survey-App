"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Camera, Download, RotateCcw, ArrowLeft, Trash2, AlertCircle } from "lucide-react"
import { useRouter } from "next/navigation"

interface CapturedPhoto {
  id: string
  dataUrl: string
  timestamp: Date
  species?: string
  notes?: string
  measurements?: {
    length?: number
    weight?: number
  }
}

export default function CameraPage() {
  const router = useRouter()
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isStreaming, setIsStreaming] = useState(false)
  const [capturedPhotos, setCapturedPhotos] = useState<CapturedPhoto[]>([])
  const [currentPhoto, setCurrentPhoto] = useState<CapturedPhoto | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment")

  // Load saved photos from localStorage
  useEffect(() => {
    const savedPhotos = localStorage.getItem("fishDocumentationPhotos")
    if (savedPhotos) {
      try {
        const photos = JSON.parse(savedPhotos).map((photo: any) => ({
          ...photo,
          timestamp: new Date(photo.timestamp),
        }))
        setCapturedPhotos(photos)
      } catch (e) {
        console.error("Error loading saved photos:", e)
      }
    }
  }, [])

  // Save photos to localStorage
  const savePhotos = useCallback((photos: CapturedPhoto[]) => {
    localStorage.setItem("fishDocumentationPhotos", JSON.stringify(photos))
  }, [])

  const startCamera = useCallback(async () => {
    try {
      setError(null)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      })

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setIsStreaming(true)
      }
    } catch (err) {
      console.error("Error accessing camera:", err)
      setError("Unable to access camera. Please ensure camera permissions are granted.")
    }
  }, [facingMode])

  const stopCamera = useCallback(() => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach((track) => track.stop())
      videoRef.current.srcObject = null
      setIsStreaming(false)
    }
  }, [])

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const context = canvas.getContext("2d")

    if (!context) return

    // Set canvas dimensions to match video
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    // Draw the video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height)

    // Convert to data URL
    const dataUrl = canvas.toDataURL("image/jpeg", 0.8)

    const newPhoto: CapturedPhoto = {
      id: Date.now().toString(),
      dataUrl,
      timestamp: new Date(),
    }

    const updatedPhotos = [newPhoto, ...capturedPhotos]
    setCapturedPhotos(updatedPhotos)
    savePhotos(updatedPhotos)
    setCurrentPhoto(newPhoto)
  }, [capturedPhotos, savePhotos])

  const switchCamera = useCallback(() => {
    stopCamera()
    setFacingMode((prev) => (prev === "user" ? "environment" : "user"))
  }, [stopCamera])

  const updatePhotoData = useCallback(
    (photoId: string, updates: Partial<CapturedPhoto>) => {
      const updatedPhotos = capturedPhotos.map((photo) => (photo.id === photoId ? { ...photo, ...updates } : photo))
      setCapturedPhotos(updatedPhotos)
      savePhotos(updatedPhotos)

      if (currentPhoto?.id === photoId) {
        setCurrentPhoto({ ...currentPhoto, ...updates })
      }
    },
    [capturedPhotos, currentPhoto, savePhotos],
  )

  const deletePhoto = useCallback(
    (photoId: string) => {
      const updatedPhotos = capturedPhotos.filter((photo) => photo.id !== photoId)
      setCapturedPhotos(updatedPhotos)
      savePhotos(updatedPhotos)

      if (currentPhoto?.id === photoId) {
        setCurrentPhoto(null)
      }
    },
    [capturedPhotos, currentPhoto, savePhotos],
  )

  const downloadPhoto = useCallback((photo: CapturedPhoto) => {
    const link = document.createElement("a")
    link.download = `fish-${photo.species || "unknown"}-${photo.timestamp.toISOString().split("T")[0]}.jpg`
    link.href = photo.dataUrl
    link.click()
  }, [])

  // Start camera when component mounts
  useEffect(() => {
    startCamera()
    return () => stopCamera()
  }, [startCamera, stopCamera])

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="bg-background border-border hover:bg-muted hover:border-primary/50"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-heading font-bold text-foreground">Fish Documentation Camera</h1>
            <p className="text-muted-foreground font-sans">Capture and document fish species for survey records</p>
          </div>
        </div>

        {error && (
          <Alert className="mb-6 border-destructive/30 bg-destructive/10">
            <AlertCircle className="h-4 w-4 text-destructive" />
            <AlertDescription className="text-destructive-foreground">{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Camera Section */}
          <Card className="professional-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Camera className="h-5 w-5" />
                Live Camera
              </CardTitle>
              <CardDescription>Position fish in frame and capture high-quality documentation photos</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                {!isStreaming && (
                  <div className="absolute inset-0 flex items-center justify-center text-white">
                    <div className="text-center">
                      <Camera className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>Camera not active</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={capturePhoto}
                  disabled={!isStreaming}
                  className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  <Camera className="h-4 w-4 mr-2" />
                  Capture Photo
                </Button>
                <Button
                  variant="outline"
                  onClick={switchCamera}
                  disabled={!isStreaming}
                  className="bg-background border-border hover:bg-muted"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  onClick={isStreaming ? stopCamera : startCamera}
                  className="bg-background border-border hover:bg-muted"
                >
                  {isStreaming ? "Stop" : "Start"}
                </Button>
              </div>

              <div className="text-sm text-muted-foreground space-y-1">
                <p>• Position fish clearly in frame before capturing</p>
                <p>• Use good lighting for best documentation quality</p>
                <p>• Switch camera to use front/back camera</p>
              </div>
            </CardContent>
          </Card>

          {/* Photo Details Section */}
          {currentPhoto && (
            <Card className="professional-card">
              <CardHeader>
                <CardTitle>Photo Details</CardTitle>
                <CardDescription>Add species information and measurements</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="aspect-video bg-black rounded-lg overflow-hidden">
                  <img
                    src={currentPhoto.dataUrl || "/placeholder.svg"}
                    alt="Captured fish"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-3">
                  <div>
                    <Label htmlFor="species">Species</Label>
                    <Input
                      id="species"
                      placeholder="e.g., Chinook Salmon, Rainbow Trout"
                      value={currentPhoto.species || ""}
                      onChange={(e) => updatePhotoData(currentPhoto.id, { species: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="length">Length (mm)</Label>
                      <Input
                        id="length"
                        type="number"
                        placeholder="Fork length"
                        value={currentPhoto.measurements?.length || ""}
                        onChange={(e) =>
                          updatePhotoData(currentPhoto.id, {
                            measurements: {
                              ...currentPhoto.measurements,
                              length: e.target.value ? Number(e.target.value) : undefined,
                            },
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="weight">Weight (g)</Label>
                      <Input
                        id="weight"
                        type="number"
                        placeholder="Weight in grams"
                        value={currentPhoto.measurements?.weight || ""}
                        onChange={(e) =>
                          updatePhotoData(currentPhoto.id, {
                            measurements: {
                              ...currentPhoto.measurements,
                              weight: e.target.value ? Number(e.target.value) : undefined,
                            },
                          })
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      placeholder="Condition, markings, behavior, etc."
                      value={currentPhoto.notes || ""}
                      onChange={(e) => updatePhotoData(currentPhoto.id, { notes: e.target.value })}
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => downloadPhoto(currentPhoto)}
                    className="flex-1 bg-background border-border hover:bg-muted"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => deletePhoto(currentPhoto.id)}
                    className="bg-background border-border hover:bg-destructive hover:text-destructive-foreground"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Photo Gallery */}
        {capturedPhotos.length > 0 && (
          <Card className="mt-6 professional-card">
            <CardHeader>
              <CardTitle>Captured Photos ({capturedPhotos.length})</CardTitle>
              <CardDescription>Click on a photo to view and edit details</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {capturedPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className={`relative cursor-pointer rounded-lg overflow-hidden border-2 transition-all ${
                      currentPhoto?.id === photo.id
                        ? "border-primary shadow-lg"
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => setCurrentPhoto(photo)}
                  >
                    <div className="aspect-square">
                      <img
                        src={photo.dataUrl || "/placeholder.svg"}
                        alt={photo.species || "Fish photo"}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white p-2">
                      <div className="text-xs truncate">{photo.species || "Unknown species"}</div>
                      <div className="text-xs opacity-75">{photo.timestamp.toLocaleDateString()}</div>
                    </div>
                    {photo.species && <Badge className="absolute top-2 left-2 text-xs bg-primary/90">ID'd</Badge>}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Hidden canvas for photo capture */}
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  )
}
