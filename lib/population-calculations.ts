// Population estimation utilities for electrofishing depletion surveys

export interface PopulationEstimate {
  species: string
  totalCatch: number
  estimatedPopulation: number
  standardError: number
  confidenceInterval: {
    lower: number
    upper: number
    level: number // e.g., 95 for 95% CI
  }
  catchability: number
  method: "zippin" | "carle-strub" | "insufficient-data"
  passes: number[]
  depletionRate: number
}

export interface DepletionData {
  passNumber: number
  catch: number
  cumulativeCatch: number
  remainingPopulation?: number
}

/**
 * Calculate population estimate using the Zippin method
 * Based on declining catch data from multiple electrofishing passes
 */
export function calculateZippinEstimate(catches: number[]): PopulationEstimate | null {
  if (catches.length < 2) {
    return null
  }

  const totalCatch = catches.reduce((sum, c) => sum + c, 0)

  // If no fish caught, return zero estimate
  if (totalCatch === 0) {
    return {
      species: "All Species",
      totalCatch: 0,
      estimatedPopulation: 0,
      standardError: 0,
      confidenceInterval: { lower: 0, upper: 0, level: 95 },
      catchability: 0,
      method: "zippin",
      passes: catches,
      depletionRate: 0,
    }
  }

  const cumulativeCatches = catches.reduce((acc, catchValue, index) => {
    acc.push((acc[index - 1] || 0) + catchValue)
    return acc
  }, [] as number[])

  // Zippin method calculations
  const n = catches.length
  const T = totalCatch

  // Calculate sum of i * C_i (weighted catches)
  const sumICi = catches.reduce((sum, catchValue, index) => sum + (index + 1) * catchValue, 0)

  const sumCiXi = catches.reduce((sum, catchValue, index) => {
    const cumulativeBefore = index > 0 ? cumulativeCatches[index - 1] : 0
    return sum + catchValue * cumulativeBefore
  }, 0)

  // Population estimate using Zippin formula
  let N = 0
  let q = 0 // catchability coefficient

  if (n > 1 && sumICi > T) {
    // Iterative solution for population estimate
    const ratio = sumCiXi / (T * T)
    q = 1 - Math.exp(-2 * ratio)
    N = T / q

    // Ensure reasonable bounds
    N = Math.max(T, Math.min(N, T * 10))
  } else {
    // Fallback for edge cases
    N = T * 2
    q = 0.5
  }

  // Calculate standard error (simplified approximation)
  const variance = (N * q * (1 - q)) / n
  const standardError = Math.sqrt(variance)

  // 95% confidence interval
  const tValue = 1.96 // approximate for large samples
  const marginOfError = tValue * standardError
  const confidenceInterval = {
    lower: Math.max(T, N - marginOfError),
    upper: N + marginOfError,
    level: 95,
  }

  // Calculate depletion rate
  const depletionRate = catches.length > 1 ? (catches[0] - catches[catches.length - 1]) / catches[0] : 0

  return {
    species: "All Species",
    totalCatch: T,
    estimatedPopulation: Math.round(N),
    standardError: Math.round(standardError * 100) / 100,
    confidenceInterval: {
      lower: Math.round(confidenceInterval.lower),
      upper: Math.round(confidenceInterval.upper),
      level: 95,
    },
    catchability: Math.round(q * 1000) / 1000,
    method: "zippin",
    passes: catches,
    depletionRate: Math.round(depletionRate * 1000) / 1000,
  }
}

/**
 * Calculate species-specific population estimates
 */
export function calculateSpeciesEstimates(
  fishRecordsByPass: Array<Array<{ species: string; [key: string]: any }>>,
): PopulationEstimate[] {
  // Get all unique species
  const allSpecies = new Set<string>()
  fishRecordsByPass.forEach((passRecords) => {
    passRecords.forEach((fish) => allSpecies.add(fish.species))
  })

  const estimates: PopulationEstimate[] = []

  // Calculate estimate for each species
  allSpecies.forEach((species) => {
    const catchesByPass = fishRecordsByPass.map(
      (passRecords) => passRecords.filter((fish) => fish.species === species).length,
    )

    const estimate = calculateZippinEstimate(catchesByPass)
    if (estimate) {
      estimates.push({
        ...estimate,
        species,
      })
    }
  })

  return estimates.sort((a, b) => b.totalCatch - a.totalCatch)
}

/**
 * Generate depletion curve data for visualization
 */
export function generateDepletionCurve(catches: number[]): DepletionData[] {
  const cumulativeCatch = catches.reduce((acc, catchValue, index) => {
    acc.push((acc[index - 1] || 0) + catchValue)
    return acc
  }, [] as number[])

  return catches.map((catchValue, index) => ({
    passNumber: index + 1,
    catch: catchValue,
    cumulativeCatch: cumulativeCatch[index],
  }))
}

/**
 * Validate if depletion survey assumptions are met
 */
export function validateDepletionAssumptions(catches: number[]): {
  isValid: boolean
  warnings: string[]
  recommendations: string[]
} {
  const warnings: string[] = []
  const recommendations: string[] = []

  if (catches.length < 2) {
    warnings.push("Insufficient passes for population estimate")
    recommendations.push("Complete at least 2 passes for basic estimation")
  }

  if (catches.length < 3) {
    warnings.push("Limited passes may reduce estimate reliability")
    recommendations.push("Consider 3+ passes for more reliable estimates")
  }

  // Check for depletion pattern
  const isDecreasing = catches.every((catchValue, index) => index === 0 || catchValue <= catches[index - 1])

  if (!isDecreasing && catches.length > 1) {
    warnings.push("Catch did not consistently decrease between passes")
    recommendations.push("Review electrofishing technique and ensure consistent effort")
  }

  // Check for zero catches in middle passes
  const hasZeroInMiddle = catches.slice(1, -1).some((catchValue) => catchValue === 0)
  if (hasZeroInMiddle) {
    warnings.push("Zero catch in middle pass may indicate incomplete sampling")
    recommendations.push("Ensure consistent sampling effort across all passes")
  }

  // Check for very low catches
  const totalCatch = catches.reduce((sum, c) => sum + c, 0)
  if (totalCatch < 10 && catches.length > 2) {
    warnings.push("Low total catch may reduce estimate precision")
    recommendations.push("Consider combining data with adjacent sites if appropriate")
  }

  return {
    isValid: warnings.length === 0,
    warnings,
    recommendations,
  }
}
