"use client"

import { useState } from "react"
import { CitySelector } from "@/components/city-selector"
import { CityViewer } from "@/components/city-viewer"
import { ViewToggle } from "@/components/view-toggle"
import { Search } from "lucide-react"

export type ViewMode = "3d" | "map"

export interface City {
  name: string
  country: string
  lat: number
  lng: number
  description: string
}

export default function Page() {
  const [selectedCity, setSelectedCity] = useState<City | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>("3d")

  return (
    <main className="h-screen w-full flex flex-col bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Search className="h-5 w-5 text-foreground" />
            <h1 className="text-lg font-bold tracking-tight text-foreground">CITY EXPLORER</h1>
          </div>
          <ViewToggle viewMode={viewMode} onViewModeChange={setViewMode} />
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-80 border-r border-border bg-card overflow-y-auto">
          <CitySelector selectedCity={selectedCity} onCitySelect={setSelectedCity} />
        </aside>

        {/* Viewer */}
        <div className="flex-1 relative">
          <CityViewer city={selectedCity} viewMode={viewMode} />
        </div>
      </div>
    </main>
  )
}
