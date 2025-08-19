"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Calculator, TrendingDown, AlertTriangle, CheckCircle, Fish } from "lucide-react"
import {
  calculateZippinEstimate,
  calculateSpeciesEstimates,
  generateDepletionCurve,
  validateDepletionAssumptions,
} from "@/lib/population-calculations"

interface FishRecord {
  species: string
  [key: string]: any
}

interface PassData {
  passNumber: number
  fishCaught: number
  fishRecords?: FishRecord[]
}

interface PopulationResultsProps {
  passes: PassData[]
}

export function PopulationResults({ passes }: PopulationResultsProps) {
  const completedPasses = passes.filter((pass) => pass.fishCaught !== undefined)

  if (completedPasses.length < 2) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Calculator className="h-4 w-4" />
            Population Estimates
          </CardTitle>
          <CardDescription>Population calculations will appear after completing 2+ passes</CardDescription>
        </CardHeader>
        <CardContent className="text-center py-8">
          <Calculator className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <p className="text-muted-foreground">
            Complete at least 2 electrofishing passes to generate population estimates
          </p>
        </CardContent>
      </Card>
    )
  }

  // Calculate overall population estimate
  const catches = completedPasses.map((pass) => pass.fishCaught)
  const overallEstimate = calculateZippinEstimate(catches)

  // Calculate species-specific estimates if detailed fish records are available
  const fishRecordsByPass = completedPasses.map((pass) => pass.fishRecords || [])
  const hasDetailedRecords = fishRecordsByPass.some((records) => records.length > 0)
  const speciesEstimates = hasDetailedRecords ? calculateSpeciesEstimates(fishRecordsByPass) : []

  // Generate depletion curve data
  const depletionData = generateDepletionCurve(catches)

  // Validate assumptions
  const validation = validateDepletionAssumptions(catches)

  if (!overallEstimate) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Calculator className="h-4 w-4" />
            Population Estimates
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Unable to calculate population estimate with current data. Ensure you have catch data from multiple
              passes.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Calculator className="h-4 w-4" />
            Population Estimates
          </CardTitle>
          <CardDescription>Depletion survey results using the Zippin method</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Validation Status */}
          <div className="flex items-center gap-2">
            {validation.isValid ? (
              <CheckCircle className="h-4 w-4 text-green-600" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
            )}
            <span className="text-sm font-medium">{validation.isValid ? "Assumptions Met" : "Review Assumptions"}</span>
          </div>

          {/* Overall Population Estimate */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Estimated Population</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{overallEstimate.estimatedPopulation}</div>
                <p className="text-xs text-muted-foreground">±{overallEstimate.standardError} (SE)</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">95% Confidence Interval</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold">
                  {overallEstimate.confidenceInterval.lower} - {overallEstimate.confidenceInterval.upper}
                </div>
                <p className="text-xs text-muted-foreground">fish</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Catchability</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold">{(overallEstimate.catchability * 100).toFixed(1)}%</div>
                <p className="text-xs text-muted-foreground">per pass</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Depletion Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold">{(overallEstimate.depletionRate * 100).toFixed(1)}%</div>
                <p className="text-xs text-muted-foreground">decline</p>
              </CardContent>
            </Card>
          </div>

          {/* Depletion Curve */}
          <div>
            <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
              <TrendingDown className="h-4 w-4" />
              Depletion Curve
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={depletionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="passNumber" label={{ value: "Pass Number", position: "insideBottom", offset: -5 }} />
                  <YAxis label={{ value: "Fish Caught", angle: -90, position: "insideLeft" }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="catch"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    dot={{ fill: "#3b82f6", strokeWidth: 2, r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Species-Specific Estimates */}
          {speciesEstimates.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Fish className="h-4 w-4" />
                Species-Specific Estimates
              </h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {speciesEstimates.map((estimate) => (
                  <Card key={estimate.species}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">{estimate.species}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Estimated Population:</span>
                        <span className="font-medium">{estimate.estimatedPopulation}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Total Caught:</span>
                        <span>{estimate.totalCatch}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">95% CI:</span>
                        <span>
                          {estimate.confidenceInterval.lower} - {estimate.confidenceInterval.upper}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Catchability:</span>
                        <span>{(estimate.catchability * 100).toFixed(1)}%</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Warnings and Recommendations */}
          {(validation.warnings.length > 0 || validation.recommendations.length > 0) && (
            <div className="space-y-3">
              {validation.warnings.length > 0 && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="font-medium mb-1">Warnings:</div>
                    <ul className="text-sm space-y-1">
                      {validation.warnings.map((warning, i) => (
                        <li key={i}>• {warning}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}

              {validation.recommendations.length > 0 && (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="font-medium mb-1">Recommendations:</div>
                    <ul className="text-sm space-y-1">
                      {validation.recommendations.map((rec, i) => (
                        <li key={i}>• {rec}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
