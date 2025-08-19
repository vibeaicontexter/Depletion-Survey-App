export interface GPSCoordinates {
  latitude: number
  longitude: number
  accuracy?: number
  altitude?: number
  heading?: number
  speed?: number
}

export interface GPSError {
  code: number
  message: string
}

export const GPS_ERROR_CODES = {
  PERMISSION_DENIED: 1,
  POSITION_UNAVAILABLE: 2,
  TIMEOUT: 3,
} as const

export function getCurrentPosition(): Promise<GPSCoordinates> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject({
        code: GPS_ERROR_CODES.POSITION_UNAVAILABLE,
        message: "Geolocation is not supported by this device/browser",
      })
      return
    }

    const options: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 15000, // 15 seconds
      maximumAge: 60000, // 1 minute
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords: GPSCoordinates = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          altitude: position.coords.altitude || undefined,
          heading: position.coords.heading || undefined,
          speed: position.coords.speed || undefined,
        }
        resolve(coords)
      },
      (error) => {
        let message = "Unknown GPS error"
        switch (error.code) {
          case GPS_ERROR_CODES.PERMISSION_DENIED:
            message = "Location access denied. Please enable location permissions."
            break
          case GPS_ERROR_CODES.POSITION_UNAVAILABLE:
            message = "Location information unavailable. Check GPS signal."
            break
          case GPS_ERROR_CODES.TIMEOUT:
            message = "Location request timed out. Try again."
            break
        }
        reject({ code: error.code, message })
      },
      options,
    )
  })
}

export function formatAccuracy(accuracy: number): string {
  if (accuracy < 10) return "High accuracy"
  if (accuracy < 50) return "Good accuracy"
  if (accuracy < 100) return "Fair accuracy"
  return "Low accuracy"
}

export function formatCoordinate(coord: number, type: "lat" | "lng"): string {
  const abs = Math.abs(coord)
  const degrees = Math.floor(abs)
  const minutes = (abs - degrees) * 60
  const direction = type === "lat" ? (coord >= 0 ? "N" : "S") : coord >= 0 ? "E" : "W"

  return `${degrees}°${minutes.toFixed(4)}' ${direction}`
}
