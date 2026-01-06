"use client"

import type { City, ViewMode } from "@/app/page"
import { City3DView } from "@/components/city-3d-view"
import { CityMapView } from "@/components/city-map-view"

interface CityViewerProps {
  city: City | null
  viewMode: ViewMode
}

export function CityViewer({ city, viewMode }: CityViewerProps) {
  if (!city) {
    return (
      <div className="h-full flex items-center justify-center bg-background">
        <div className="text-center space-y-2">
          <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground">No City Created</p>
          <p className="text-xs text-muted-foreground">Create a custom city to start exploring</p>
        </div>
      </div>
    )
  }

  return <>{viewMode === "3d" ? <City3DView city={city} /> : <CityMapView city={city} />}</>
}
