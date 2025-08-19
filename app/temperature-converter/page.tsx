"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Thermometer } from "lucide-react"
import { useRouter } from "next/navigation"

export default function TemperatureConverter() {
  const router = useRouter()
  const [celsius, setCelsius] = useState<number | "">("")
  const [fahrenheit, setFahrenheit] = useState<number | "">("")

  const convertCtoF = (c: number) => (c * 9) / 5 + 32
  const convertFtoC = (f: number) => ((f - 32) * 5) / 9

  const handleCelsiusChange = (value: string) => {
    const c = Number.parseFloat(value)
    setCelsius(value === "" ? "" : c)
    if (!isNaN(c)) {
      setFahrenheit(Math.round(convertCtoF(c) * 10) / 10)
    } else {
      setFahrenheit("")
    }
  }

  const handleFahrenheitChange = (value: string) => {
    const f = Number.parseFloat(value)
    setFahrenheit(value === "" ? "" : f)
    if (!isNaN(f)) {
      setCelsius(Math.round(convertFtoC(f) * 10) / 10)
    } else {
      setCelsius("")
    }
  }

  // Common temperature reference points for fisheries work
  const referenceTemps = [
    { c: 0, f: 32, desc: "Freezing point" },
    { c: 4, f: 39.2, desc: "Maximum density of water" },
    { c: 10, f: 50, desc: "Cold water fisheries" },
    { c: 15, f: 59, desc: "Cool water fisheries" },
    { c: 18, f: 64.4, desc: "Maximum for electrofishing salmonids" },
    { c: 20, f: 68, desc: "Warm water fisheries" },
    { c: 25, f: 77, desc: "Tropical fisheries" },
    { c: 30, f: 86, desc: "Very warm water" },
  ]

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Temperature Converter</h1>
            <p className="text-muted-foreground mt-1">Convert between Celsius and Fahrenheit for field work</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Converter */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Thermometer className="h-5 w-5" />
                Temperature Converter
              </CardTitle>
              <CardDescription>Enter a temperature in either scale to see the conversion</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="celsius">Celsius (°C)</Label>
                <Input
                  id="celsius"
                  type="number"
                  step="0.1"
                  placeholder="Enter temperature in Celsius"
                  value={celsius}
                  onChange={(e) => handleCelsiusChange(e.target.value)}
                />
              </div>

              <div className="text-center text-muted-foreground">⇅</div>

              <div className="space-y-2">
                <Label htmlFor="fahrenheit">Fahrenheit (°F)</Label>
                <Input
                  id="fahrenheit"
                  type="number"
                  step="0.1"
                  placeholder="Enter temperature in Fahrenheit"
                  value={fahrenheit}
                  onChange={(e) => handleFahrenheitChange(e.target.value)}
                />
              </div>

              {celsius !== "" && fahrenheit !== "" && (
                <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                  <p className="text-sm font-medium">
                    {celsius}°C = {fahrenheit}°F
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Reference Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Fisheries Temperature Reference</CardTitle>
              <CardDescription>Important temperature thresholds for fisheries work</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {referenceTemps.map((temp, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div>
                      <div className="font-medium">{temp.desc}</div>
                      <div className="text-sm text-muted-foreground">
                        {temp.c}°C = {temp.f}°F
                      </div>
                    </div>
                    <div className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setCelsius(temp.c)
                          setFahrenheit(temp.f)
                        }}
                      >
                        Use
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Reference Table */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Quick Reference Chart</CardTitle>
            <CardDescription>Common temperature conversions for field work</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Array.from({ length: 21 }, (_, i) => i * 2).map((c) => (
                <div key={c} className="text-center p-2 bg-muted/30 rounded">
                  <div className="font-medium">{c}°C</div>
                  <div className="text-sm text-muted-foreground">{convertCtoF(c)}°F</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
