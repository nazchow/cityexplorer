"use client"

import type { ViewMode } from "@/app/page"
import { Button } from "@/components/ui/button"
import { Box, Map } from "lucide-react"

interface ViewToggleProps {
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
}

export function ViewToggle({ viewMode, onViewModeChange }: ViewToggleProps) {
  return (
    <div className="flex items-center gap-1 bg-muted p-1 rounded">
      <Button
        variant={viewMode === "3d" ? "default" : "ghost"}
        size="sm"
        onClick={() => onViewModeChange("3d")}
        className="gap-2"
      >
        <Box className="h-4 w-4" />
        <span className="text-xs font-bold">3D</span>
      </Button>
      <Button
        variant={viewMode === "map" ? "default" : "ghost"}
        size="sm"
        onClick={() => onViewModeChange("map")}
        className="gap-2"
      >
        <Map className="h-4 w-4" />
        <span className="text-xs font-bold">MAP</span>
      </Button>
    </div>
  )
}
