"use client"

import type { City } from "@/app/page"
import { useEffect, useRef } from "react"

interface CityMapViewProps {
  city: City
}

export function CityMapView({ city }: CityMapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!mapContainerRef.current) return

    // Create iframe for Google Maps embed
    const iframe = document.createElement("iframe")
    iframe.width = "100%"
    iframe.height = "100%"
    iframe.style.border = "0"
    iframe.loading = "lazy"
    iframe.referrerPolicy = "no-referrer-when-downgrade"
    iframe.src = `https://www.google.com/maps/embed/v1/view?key=&center=${city.lat},${city.lng}&zoom=13&maptype=satellite`

    mapContainerRef.current.innerHTML = ""
    mapContainerRef.current.appendChild(iframe)
  }, [city])

  return (
    <div className="h-full w-full relative">
      {/* City Info Overlay */}
      <div className="absolute top-6 left-6 z-10 bg-card/90 backdrop-blur-sm border border-border p-4 rounded">
        <h2 className="text-lg font-bold text-foreground">{city.name}</h2>
        <p className="text-xs text-muted-foreground mt-1">{city.country}</p>
        <p className="text-xs text-muted-foreground mt-2 max-w-xs">{city.description}</p>
        <div className="text-xs text-muted-foreground mt-2">
          <span className="font-bold">Coordinates:</span> {city.lat.toFixed(4)}, {city.lng.toFixed(4)}
        </div>
      </div>

      <div ref={mapContainerRef} className="h-full w-full bg-muted" />
    </div>
  )
}
