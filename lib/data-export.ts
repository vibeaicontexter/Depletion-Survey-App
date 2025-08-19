// Data export utilities for electrofishing survey data

import type { PopulationEstimate } from "./population-calculations"

export interface ExportData {
  siteInfo: {
    siteId: string
    siteName: string
    waterBody: string
    latitude?: number
    longitude?: number
    sessionDate: string
    habitatType?: string
    habitatDescription?: string
  }
  teamInfo?: {
    teamLeader?: string
    certifications?: string[]
    safetyEquipment?: string[]
  }
  passes: Array<{
    passNumber: number
    startTime: string
    endTime?: string
    duration: number
    actualElectrofishingTime?: number
    crew: string[]
    equipmentSettings: {
      voltage?: number
      frequency?: number
      dutyCycle?: number
      powerOutput?: number
    }
    environmentalData: {
      waterTemp?: number
      conductivity?: number
      pH?: number
      dissolvedOxygen?: number
      turbidity?: number
      weather?: string
      streamFlow?: string
    }
    fishCaught: number
    fishRecords?: Array<{
      species: string
      forkLength?: number
      totalLength?: number
      weight?: number
      lifeStage: string
      condition: string
      tags?: string
      notes?: string
    }>
    fishInjuries?: string[]
    notes?: string
  }>
  populationEstimates?: PopulationEstimate[]
  exportDate: string
  exportedBy?: string
}

/**
 * Convert survey data to MicroFish-compatible CSV format
 */
export function exportToMicroFishCSV(data: ExportData): string {
  const lines: string[] = []

  // MicroFish header format
  lines.push("# MicroFish 3.0 Compatible Data File")
  lines.push(`# Site: ${data.siteInfo.siteName}`)
  lines.push(`# Water Body: ${data.siteInfo.waterBody}`)
  lines.push(`# Date: ${data.siteInfo.sessionDate}`)
  lines.push(`# Coordinates: ${data.siteInfo.latitude || "N/A"}, ${data.siteInfo.longitude || "N/A"}`)
  lines.push("")

  // Individual fish data in MicroFish format
  lines.push("# Individual Fish Data (MicroFish Format)")
  lines.push("SiteNumber,Pass,SpeciesNumber,Length,Weight,TotalNumber,TotalWeight")

  const siteNumber = 1
  const speciesMap: Record<string, number> = {}
  let speciesCounter = 1

  data.passes.forEach((pass) => {
    if (pass.fishRecords && pass.fishRecords.length > 0) {
      pass.fishRecords.forEach((fish) => {
        // Assign species numbers
        if (!speciesMap[fish.species]) {
          speciesMap[fish.species] = speciesCounter++
        }

        const row = [
          siteNumber,
          pass.passNumber,
          speciesMap[fish.species],
          fish.forkLength || fish.totalLength || "",
          fish.weight || "",
          1, // Individual fish count
          fish.weight || "",
        ]
        lines.push(row.join(","))
      })
    } else if (pass.fishCaught > 0) {
      // If no individual records but fish were caught, create summary entry
      const row = [
        siteNumber,
        pass.passNumber,
        999, // Unknown species code
        "",
        "",
        pass.fishCaught,
        "",
      ]
      lines.push(row.join(","))
    }
  })

  lines.push("")
  lines.push("# Species Code Reference")
  Object.entries(speciesMap).forEach(([species, code]) => {
    lines.push(`# ${code}: ${species}`)
  })

  return lines.join("\n")
}

/**
 * Convert survey data to comprehensive CSV format for analysis
 */
export function exportToCSV(data: ExportData): string {
  const lines: string[] = []

  // Enhanced header with professional field data
  lines.push("# Electrofishing Depletion Survey Data Export")
  lines.push(`# Site: ${data.siteInfo.siteName}`)
  lines.push(`# Water Body: ${data.siteInfo.waterBody}`)
  lines.push(`# Survey Date: ${data.siteInfo.sessionDate}`)
  lines.push(`# Habitat: ${data.siteInfo.habitatType || "N/A"} - ${data.siteInfo.habitatDescription || "N/A"}`)
  lines.push(`# Team Leader: ${data.teamInfo?.teamLeader || "N/A"}`)
  lines.push(`# Export Date: ${data.exportDate}`)
  lines.push("")

  // Enhanced pass summary with professional field requirements
  lines.push("# Pass Summary")
  lines.push(
    [
      "Pass",
      "Start Time",
      "End Time",
      "Total Duration (min)",
      "Electrofishing Time (min)",
      "Fish Caught",
      "Voltage (V)",
      "Frequency (Hz)",
      "Duty Cycle (%)",
      "Power Output (W)",
      "Water Temp (C)",
      "Conductivity (μS/cm)",
      "pH",
      "Dissolved O2 (mg/L)",
      "Turbidity (NTU)",
      "Weather",
      "Stream Flow",
      "Crew",
      "Fish Injuries",
      "Notes",
    ].join(","),
  )

  data.passes.forEach((pass) => {
    const row = [
      pass.passNumber,
      pass.startTime,
      pass.endTime || "",
      pass.duration,
      pass.actualElectrofishingTime || "",
      pass.fishCaught,
      pass.equipmentSettings.voltage || "",
      pass.equipmentSettings.frequency || "",
      pass.equipmentSettings.dutyCycle || "",
      pass.equipmentSettings.powerOutput || "",
      pass.environmentalData.waterTemp || "",
      pass.environmentalData.conductivity || "",
      pass.environmentalData.pH || "",
      pass.environmentalData.dissolvedOxygen || "",
      pass.environmentalData.turbidity || "",
      pass.environmentalData.weather || "",
      pass.environmentalData.streamFlow || "",
      pass.crew.join("; "),
      (pass.fishInjuries || []).join("; "),
      (pass.notes || "").replace(/,/g, ";"),
    ]
    lines.push(row.join(","))
  })

  lines.push("")

  // Individual fish data with enhanced fields
  if (data.passes.some((pass) => pass.fishRecords && pass.fishRecords.length > 0)) {
    lines.push("# Individual Fish Data")
    lines.push("Pass,Fish ID,Species,Fork Length (mm),Total Length (mm),Weight (g),Life Stage,Condition,Tags,Notes")

    data.passes.forEach((pass) => {
      if (pass.fishRecords) {
        pass.fishRecords.forEach((fish, index) => {
          const row = [
            pass.passNumber,
            `${pass.passNumber}-${index + 1}`,
            fish.species,
            fish.forkLength || "",
            fish.totalLength || "",
            fish.weight || "",
            fish.lifeStage,
            fish.condition,
            fish.tags || "",
            (fish.notes || "").replace(/,/g, ";"),
          ]
          lines.push(row.join(","))
        })
      }
    })
    lines.push("")
  }

  // Population estimates
  if (data.populationEstimates && data.populationEstimates.length > 0) {
    lines.push("# Population Estimates (Zippin Method)")
    lines.push(
      "Species,Total Catch,Estimated Population,Standard Error,CI Lower,CI Upper,Catchability,Method,Assumptions Met",
    )

    data.populationEstimates.forEach((estimate) => {
      const row = [
        estimate.species,
        estimate.totalCatch,
        estimate.estimatedPopulation,
        estimate.standardError,
        estimate.confidenceInterval.lower,
        estimate.confidenceInterval.upper,
        estimate.catchability,
        estimate.method,
        estimate.warnings?.length === 0 ? "Yes" : "No",
      ]
      lines.push(row.join(","))
    })
  }

  return lines.join("\n")
}

/**
 * Convert survey data to JSON format
 */
export function exportToJSON(data: ExportData): string {
  return JSON.stringify(data, null, 2)
}

/**
 * Generate a summary report in text format
 */
export function generateSummaryReport(data: ExportData): string {
  const lines: string[] = []

  lines.push("ELECTROFISHING SURVEY REPORT")
  lines.push("=".repeat(50))
  lines.push("")

  // Site information
  lines.push("SITE INFORMATION")
  lines.push("-".repeat(20))
  lines.push(`Site Name: ${data.siteInfo.siteName}`)
  lines.push(`Water Body: ${data.siteInfo.waterBody}`)
  lines.push(`Site ID: ${data.siteInfo.siteId}`)
  if (data.siteInfo.latitude && data.siteInfo.longitude) {
    lines.push(`Coordinates: ${data.siteInfo.latitude.toFixed(4)}, ${data.siteInfo.longitude.toFixed(4)}`)
  }
  lines.push(`Survey Date: ${new Date(data.siteInfo.sessionDate).toLocaleDateString()}`)
  lines.push(`Habitat Type: ${data.siteInfo.habitatType || "N/A"}`)
  lines.push(`Habitat Description: ${data.siteInfo.habitatDescription || "N/A"}`)
  lines.push("")

  // Team information
  if (data.teamInfo) {
    lines.push("TEAM INFORMATION")
    lines.push("-".repeat(20))
    lines.push(`Team Leader: ${data.teamInfo.teamLeader || "N/A"}`)
    lines.push(`Certifications: ${data.teamInfo.certifications?.join(", ") || "N/A"}`)
    lines.push(`Safety Equipment: ${data.teamInfo.safetyEquipment?.join(", ") || "N/A"}`)
    lines.push("")
  }

  // Survey summary
  lines.push("SURVEY SUMMARY")
  lines.push("-".repeat(20))
  lines.push(`Total Passes: ${data.passes.length}`)
  lines.push(`Total Fish Caught: ${data.passes.reduce((sum, pass) => sum + pass.fishCaught, 0)}`)

  const totalDuration = data.passes.reduce((sum, pass) => sum + pass.duration, 0)
  lines.push(`Total Survey Duration: ${totalDuration} minutes`)
  lines.push("")

  // Pass details
  lines.push("PASS DETAILS")
  lines.push("-".repeat(20))
  data.passes.forEach((pass) => {
    lines.push(`Pass ${pass.passNumber}:`)
    lines.push(`  Fish Caught: ${pass.fishCaught}`)
    lines.push(`  Duration: ${pass.duration} minutes`)
    if (pass.equipmentSettings.voltage) {
      lines.push(`  Voltage: ${pass.equipmentSettings.voltage}V`)
    }
    if (pass.environmentalData.waterTemp) {
      lines.push(`  Water Temperature: ${pass.environmentalData.waterTemp}°C`)
    }
    if (pass.crew.length > 0) {
      lines.push(`  Crew: ${pass.crew.join(", ")}`)
    }
    if (pass.fishInjuries && pass.fishInjuries.length > 0) {
      lines.push(`  Fish Injuries: ${pass.fishInjuries.join(", ")}`)
    }
    lines.push("")
  })

  // Species summary
  const speciesSummary: Record<string, number> = {}
  data.passes.forEach((pass) => {
    if (pass.fishRecords) {
      pass.fishRecords.forEach((fish) => {
        speciesSummary[fish.species] = (speciesSummary[fish.species] || 0) + 1
      })
    }
  })

  if (Object.keys(speciesSummary).length > 0) {
    lines.push("SPECIES COMPOSITION")
    lines.push("-".repeat(20))
    Object.entries(speciesSummary)
      .sort(([, a], [, b]) => b - a)
      .forEach(([species, count]) => {
        const percentage = ((count / Object.values(speciesSummary).reduce((a, b) => a + b, 0)) * 100).toFixed(1)
        lines.push(`${species}: ${count} fish (${percentage}%)`)
      })
    lines.push("")
  }

  // Population estimates
  if (data.populationEstimates && data.populationEstimates.length > 0) {
    lines.push("POPULATION ESTIMATES")
    lines.push("-".repeat(20))
    data.populationEstimates.forEach((estimate) => {
      lines.push(`${estimate.species}:`)
      lines.push(`  Estimated Population: ${estimate.estimatedPopulation}`)
      lines.push(
        `  95% Confidence Interval: ${estimate.confidenceInterval.lower} - ${estimate.confidenceInterval.upper}`,
      )
      lines.push(`  Catchability: ${(estimate.catchability * 100).toFixed(1)}%`)
      lines.push(`  Method: ${estimate.method}`)
      if (estimate.warnings && estimate.warnings.length > 0) {
        lines.push(`  Warnings: ${estimate.warnings.join(", ")}`)
      }
      lines.push("")
    })
  }

  lines.push("Report generated on " + new Date(data.exportDate).toLocaleString())

  return lines.join("\n")
}

/**
 * Generate Excel-compatible format with multiple sheets
 */
export function exportToExcelFormat(data: ExportData): string {
  // This creates a tab-separated format that Excel can import as multiple sheets
  const sheets: string[] = []

  // Site Information Sheet
  const siteSheet = [
    "Site Information",
    "Field\tValue",
    `Site Name\t${data.siteInfo.siteName}`,
    `Water Body\t${data.siteInfo.waterBody}`,
    `Site ID\t${data.siteInfo.siteId}`,
    `Survey Date\t${data.siteInfo.sessionDate}`,
    `Latitude\t${data.siteInfo.latitude || "N/A"}`,
    `Longitude\t${data.siteInfo.longitude || "N/A"}`,
    `Habitat Type\t${data.siteInfo.habitatType || "N/A"}`,
    `Habitat Description\t${data.siteInfo.habitatDescription || "N/A"}`,
    `Team Leader\t${data.teamInfo?.teamLeader || "N/A"}`,
    `Certifications\t${data.teamInfo?.certifications?.join(", ") || "N/A"}`,
    `Safety Equipment\t${data.teamInfo?.safetyEquipment?.join(", ") || "N/A"}`,
  ].join("\n")

  sheets.push(siteSheet)

  // Pass Data Sheet
  const passHeaders = [
    "Pass Data",
    [
      "Pass",
      "Start Time",
      "End Time",
      "Total Duration (min)",
      "Electrofishing Time (min)",
      "Fish Caught",
      "Voltage (V)",
      "Frequency (Hz)",
      "Duty Cycle (%)",
      "Power Output (W)",
      "Water Temp (C)",
      "Conductivity",
      "pH",
      "Dissolved O2",
      "Turbidity",
      "Weather",
      "Stream Flow",
      "Crew",
      "Fish Injuries",
      "Notes",
    ].join("\t"),
  ]

  const passRows = data.passes.map((pass) =>
    [
      pass.passNumber,
      pass.startTime,
      pass.endTime || "",
      pass.duration,
      pass.actualElectrofishingTime || "",
      pass.fishCaught,
      pass.equipmentSettings.voltage || "",
      pass.equipmentSettings.frequency || "",
      pass.equipmentSettings.dutyCycle || "",
      pass.equipmentSettings.powerOutput || "",
      pass.environmentalData.waterTemp || "",
      pass.environmentalData.conductivity || "",
      pass.environmentalData.pH || "",
      pass.environmentalData.dissolvedOxygen || "",
      pass.environmentalData.turbidity || "",
      pass.environmentalData.weather || "",
      pass.environmentalData.streamFlow || "",
      pass.crew.join("; "),
      (pass.fishInjuries || []).join("; "),
      (pass.notes || "").replace(/\t/g, " "),
    ].join("\t"),
  )

  sheets.push([...passHeaders, ...passRows].join("\n"))

  return sheets.join("\n\n")
}

/**
 * Download a file with the given content
 */
export function downloadFile(content: string, filename: string, mimeType = "text/plain") {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Generate filename for export
 */
export function generateFilename(siteInfo: ExportData["siteInfo"], format: string): string {
  const siteName = siteInfo.siteName.replace(/[^a-zA-Z0-9]/g, "_")
  const date = siteInfo.sessionDate.replace(/[^0-9]/g, "")
  return `electrofishing_${siteName}_${date}.${format}`
}
