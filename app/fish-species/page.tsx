"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Search, Fish, Waves, Mountain, TreePine } from "lucide-react"
import { useRouter } from "next/navigation"

interface FishSpecies {
  commonName: string
  scientificName: string
  family: string
  habitats: string[]
  description: string
  status?: string
}

const fishSpeciesData: FishSpecies[] = [
  // Salmonidae (Salmon, Trout, Whitefish)
  {
    commonName: "Chinook Salmon",
    scientificName: "Oncorhynchus tshawytscha",
    family: "Salmonidae",
    habitats: ["Rivers", "Estuaries", "Marine"],
    description: "Largest Pacific salmon. Found in major river systems, Puget Sound, and coastal waters. Anadromous.",
    status: "ESA Listed",
  },
  {
    commonName: "Coho Salmon",
    scientificName: "Oncorhynchus kisutch",
    family: "Salmonidae",
    habitats: ["Rivers", "Estuaries", "Marine"],
    description: "Silver salmon. Inhabits major river systems, coastal waters, and Puget Sound drainages.",
  },
  {
    commonName: "Steelhead",
    scientificName: "Oncorhynchus mykiss",
    family: "Salmonidae",
    habitats: ["Rivers", "Lakes", "Estuaries"],
    description: "Anadromous rainbow trout. Widespread in freshwater and marine forms throughout PNW.",
    status: "ESA Listed",
  },
  {
    commonName: "Chum Salmon",
    scientificName: "Oncorhynchus keta",
    family: "Salmonidae",
    habitats: ["Rivers", "Estuaries"],
    description: "Dog salmon. Anadromous in coastal and Puget Sound drainages, major river systems.",
  },
  {
    commonName: "Sockeye Salmon",
    scientificName: "Oncorhynchus nerka",
    family: "Salmonidae",
    habitats: ["Rivers", "Lakes", "Estuaries"],
    description:
      "Red salmon. Anadromous in coastal, Puget Sound, and major river drainages. Landlocked form called kokanee.",
    status: "ESA Listed",
  },
  {
    commonName: "Pink Salmon",
    scientificName: "Oncorhynchus gorbuscha",
    family: "Salmonidae",
    habitats: ["Rivers", "Estuaries", "Marine"],
    description: "Humpback salmon. Anadromous in coastal and Puget Sound drainages.",
  },
  {
    commonName: "Cutthroat Trout",
    scientificName: "Oncorhynchus clarkii",
    family: "Salmonidae",
    habitats: ["Rivers", "Lakes", "Estuaries"],
    description: "Coastal cutthroat. Anadromous west of Cascades, resident populations in northeast Washington.",
  },
  {
    commonName: "Bull Trout",
    scientificName: "Salvelinus confluentus",
    family: "Salmonidae",
    habitats: ["Rivers", "Lakes"],
    description: "Large char. Widespread in cold streams and lakes. Requires pristine habitat.",
    status: "ESA Listed",
  },
  {
    commonName: "Dolly Varden",
    scientificName: "Salvelinus malma",
    family: "Salmonidae",
    habitats: ["Rivers", "Lakes", "Estuaries"],
    description: "Northern char. Mostly anadromous along northwest coast.",
  },
  {
    commonName: "Mountain Whitefish",
    scientificName: "Prosopium williamsoni",
    family: "Salmonidae",
    habitats: ["Rivers", "Lakes"],
    description: "Native whitefish. Widespread in large streams and lakes east of Cascades.",
  },
  {
    commonName: "Brown Trout",
    scientificName: "Salmo trutta",
    family: "Salmonidae",
    habitats: ["Rivers", "Lakes"],
    description: "European trout. Introduced species found in major river systems and lakes east of Cascades.",
  },
  {
    commonName: "Atlantic Salmon",
    scientificName: "Salmo salar",
    family: "Salmonidae",
    habitats: ["Rivers", "Marine"],
    description: "Escaped farm fish. May establish populations in both salt and fresh water.",
  },

  // Other Anadromous Species
  {
    commonName: "Eulachon",
    scientificName: "Thaleichthys pacificus",
    family: "Osmeridae",
    habitats: ["Rivers", "Estuaries"],
    description: "Candlefish. Anadromous smelt along coast and major river systems.",
    status: "ESA Listed",
  },
  {
    commonName: "Green Sturgeon",
    scientificName: "Acipenser medirostris",
    family: "Acipenseridae",
    habitats: ["Rivers", "Estuaries", "Marine"],
    description: "Marine sturgeon entering coastal rivers. Found in Salish Sea.",
    status: "ESA Listed",
  },
  {
    commonName: "White Sturgeon",
    scientificName: "Acipenser transmontanus",
    family: "Acipenseridae",
    habitats: ["Rivers", "Estuaries"],
    description: "Largest freshwater fish in North America. Major river systems throughout PNW.",
  },
  {
    commonName: "American Shad",
    scientificName: "Alosa sapidissima",
    family: "Clupeidae",
    habitats: ["Rivers", "Estuaries"],
    description: "Introduced anadromous fish. Major river drainages throughout the region.",
  },
  {
    commonName: "Longfin Smelt",
    scientificName: "Spirinchus thaleichthys",
    family: "Osmeridae",
    habitats: ["Lakes", "Estuaries"],
    description: "Anadromous smelt in Puget Sound drainage and Lake Washington.",
  },

  // Freshwater Species
  {
    commonName: "Northern Pikeminnow",
    scientificName: "Ptychocheilus oregonensis",
    family: "Cyprinidae",
    habitats: ["Rivers", "Lakes"],
    description: "Large native minnow. Widespread in slow streams, rivers, and lakes.",
  },
  {
    commonName: "Peamouth",
    scientificName: "Mylocheilus caurinus",
    family: "Cyprinidae",
    habitats: ["Rivers", "Lakes"],
    description: "Native minnow. Widespread in lakes and slow-moving waters.",
  },
  {
    commonName: "Redside Shiner",
    scientificName: "Richardsonius balteatus",
    family: "Cyprinidae",
    habitats: ["Rivers", "Lakes"],
    description: "Native minnow. Common in streams and lakes throughout region.",
  },
  {
    commonName: "Longnose Dace",
    scientificName: "Rhinichthys cataractae",
    family: "Cyprinidae",
    habitats: ["Rivers"],
    description: "Native minnow. Found in swift, rocky streams.",
  },
  {
    commonName: "Speckled Dace",
    scientificName: "Rhinichthys osculus",
    family: "Cyprinidae",
    habitats: ["Rivers"],
    description: "Native minnow. Small streams east of Cascades.",
  },
  {
    commonName: "Common Carp",
    scientificName: "Cyprinus carpio",
    family: "Cyprinidae",
    habitats: ["Rivers", "Lakes"],
    description: "Introduced species. Widespread in lakes and slow rivers.",
  },

  // Sculpins
  {
    commonName: "Coastrange Sculpin",
    scientificName: "Cottus aleuticus",
    family: "Cottidae",
    habitats: ["Rivers"],
    description: "Native sculpin. Streams west of the Cascades.",
  },
  {
    commonName: "Prickly Sculpin",
    scientificName: "Cottus asper",
    family: "Cottidae",
    habitats: ["Rivers", "Lakes"],
    description: "Largest sculpin. Coastal drainages and major river systems.",
  },
  {
    commonName: "Torrent Sculpin",
    scientificName: "Cottus rhotheus",
    family: "Cottidae",
    habitats: ["Rivers"],
    description: "Native sculpin. Fast-flowing streams in major river drainages.",
  },
  {
    commonName: "Shorthead Sculpin",
    scientificName: "Cottus confusus",
    family: "Cottidae",
    habitats: ["Rivers"],
    description: "Native sculpin. Tributaries of major river systems.",
  },

  // Suckers
  {
    commonName: "Largescale Sucker",
    scientificName: "Catostomus macrocheilus",
    family: "Catostomidae",
    habitats: ["Rivers", "Lakes"],
    description: "Native sucker. Widespread in major river systems.",
  },
  {
    commonName: "Bridgelip Sucker",
    scientificName: "Catostomus columbianus",
    family: "Catostomidae",
    habitats: ["Rivers"],
    description: "Native sucker. Rocky streams in major river drainages.",
  },
  {
    commonName: "Mountain Sucker",
    scientificName: "Catostomus platyrhynchus",
    family: "Catostomidae",
    habitats: ["Rivers"],
    description: "Native sucker. High-elevation streams east of Cascades.",
  },

  // Other Species
  {
    commonName: "Threespine Stickleback",
    scientificName: "Gasterosteus aculeatus",
    family: "Gasterosteidae",
    habitats: ["Rivers", "Lakes", "Estuaries"],
    description: "Small fish with spines. Freshwater and anadromous forms.",
  },
  {
    commonName: "Olympic Mudminnow",
    scientificName: "Novumbra hubbsi",
    family: "Umbridae",
    habitats: ["Rivers", "Lakes"],
    description: "Endemic to Olympic Peninsula. Slow waters and wetlands.",
  },
  {
    commonName: "Sand Roller",
    scientificName: "Percopsis transmontana",
    family: "Percopsidae",
    habitats: ["Rivers"],
    description: "Native trout-perch. Major river systems east of Cascades.",
  },
]

export default function FishSpeciesPage() {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedFamily, setSelectedFamily] = useState("all")

  const families = Array.from(new Set(fishSpeciesData.map((fish) => fish.family)))

  const filteredFish = fishSpeciesData.filter((fish) => {
    const matchesSearch =
      fish.commonName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fish.scientificName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFamily = selectedFamily === "all" || fish.family === selectedFamily
    return matchesSearch && matchesFamily
  })

  const getHabitatIcon = (habitat: string) => {
    switch (habitat) {
      case "Rivers":
        return <Waves className="h-3 w-3" />
      case "Lakes":
        return <Mountain className="h-3 w-3" />
      case "Estuaries":
        return <Fish className="h-3 w-3" />
      case "Marine":
        return <Fish className="h-3 w-3" />
      default:
        return <TreePine className="h-3 w-3" />
    }
  }

  const getHabitatColor = (habitat: string) => {
    switch (habitat) {
      case "Rivers":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "Lakes":
        return "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-300"
      case "Estuaries":
        return "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300"
      case "Marine":
        return "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Pacific Northwest Fish Species</h1>
            <p className="text-muted-foreground mt-1">Comprehensive reference for lakes, rivers, and estuaries</p>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by common or scientific name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={selectedFamily}
            onChange={(e) => setSelectedFamily(e.target.value)}
            className="px-3 py-2 border border-input bg-background rounded-md text-sm"
          >
            <option value="all">All Families</option>
            {families.map((family) => (
              <option key={family} value={family}>
                {family}
              </option>
            ))}
          </select>
        </div>

        {/* Results Count */}
        <div className="mb-4 text-sm text-muted-foreground">
          Showing {filteredFish.length} of {fishSpeciesData.length} species
        </div>

        {/* Species Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFish.map((fish, index) => (
            <Card key={index} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg leading-tight">{fish.commonName}</CardTitle>
                    <CardDescription className="italic text-sm mt-1">{fish.scientificName}</CardDescription>
                  </div>
                  {fish.status && (
                    <Badge variant="destructive" className="text-xs ml-2">
                      {fish.status}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm">
                  <div className="font-medium text-muted-foreground mb-1">Family:</div>
                  <div>{fish.family}</div>
                </div>

                <div className="text-sm">
                  <div className="font-medium text-muted-foreground mb-2">Habitats:</div>
                  <div className="flex flex-wrap gap-1">
                    {fish.habitats.map((habitat, idx) => (
                      <Badge key={idx} variant="secondary" className={`text-xs ${getHabitatColor(habitat)}`}>
                        <span className="flex items-center gap-1">
                          {getHabitatIcon(habitat)}
                          {habitat}
                        </span>
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="text-sm">
                  <div className="font-medium text-muted-foreground mb-1">Description:</div>
                  <div className="text-sm leading-relaxed">{fish.description}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredFish.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Fish className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No species found</h3>
              <p className="text-muted-foreground">Try adjusting your search terms or filter criteria</p>
            </CardContent>
          </Card>
        )}

        {/* Footer Info */}
        <div className="mt-8 p-4 bg-muted rounded-lg">
          <h3 className="font-semibold mb-2">Reference Notes:</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• ESA Listed = Endangered Species Act protected</li>
            <li>• Anadromous = Migrates between fresh and salt water</li>
            <li>• Data compiled from Washington Department of Fish & Wildlife, NOAA Fisheries, and regional surveys</li>
            <li>• Species distribution may vary by specific location and season</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
