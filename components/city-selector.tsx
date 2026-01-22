"use client"

import type { City } from "@/app/page"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Trash2, Sparkles } from "lucide-react"
import { useState } from "react"

interface CitySelectorProps {
  selectedCity: City | null
  onCitySelect: (city: City | null) => void
}

export function CitySelector({ selectedCity, onCitySelect }: CitySelectorProps) {
  const [customCities, setCustomCities] = useState<City[]>([])
  const [newCityName, setNewCityName] = useState("")
  const [newCityDescription, setNewCityDescription] = useState("")
  const [isCreating, setIsCreating] = useState(false)

  const handleCreateCity = () => {
    if (!newCityName.trim() || !newCityDescription.trim()) return

    const newCity: City = {
      name: newCityName.trim(),
      country: "Custom",
      lat: 0,
      lng: 0,
      description: newCityDescription.trim(),
    }

    setCustomCities([...customCities, newCity])
    onCitySelect(newCity)
    setNewCityName("")
    setNewCityDescription("")
    setIsCreating(false)
  }

  const handleDeleteCity = (cityName: string) => {
    const filteredCities = customCities.filter((city) => city.name !== cityName)
    setCustomCities(filteredCities)
    if (selectedCity?.name === cityName) {
      onCitySelect(filteredCities[0] || null)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          <Sparkles className="h-3 w-3" />
          Create City
        </h2>

        {!isCreating ? (
          <Button
            variant="outline"
            className="w-full justify-start border-dashed hover:border-solid bg-transparent"
            onClick={() => setIsCreating(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            New Custom City
          </Button>
        ) : (
          <div className="space-y-3 border border-border p-4 rounded bg-card">
            <Input
              type="text"
              placeholder="City name..."
              value={newCityName}
              onChange={(e) => setNewCityName(e.target.value)}
              className="bg-background border-border text-foreground placeholder:text-muted-foreground"
            />
            <Textarea
              placeholder="Describe your city... (e.g., 'Futuristic neon city with floating buildings')"
              value={newCityDescription}
              onChange={(e) => setNewCityDescription(e.target.value)}
              className="bg-background border-border text-foreground placeholder:text-muted-foreground min-h-[80px] resize-none"
            />
            <div className="flex gap-2">
              <Button
                onClick={handleCreateCity}
                disabled={!newCityName.trim() || !newCityDescription.trim()}
                className="flex-1"
              >
                Create
              </Button>
              <Button variant="ghost" onClick={() => setIsCreating(false)} className="flex-1">
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>

      {customCities.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Your Cities</h2>
          {customCities.map((city) => (
            <div
              key={`${city.name}-custom`}
              className={`group relative border border-border rounded p-3 cursor-pointer transition-colors ${
                selectedCity?.name === city.name ? "bg-accent border-foreground/20" : "hover:bg-accent/50"
              }`}
              onClick={() => onCitySelect(city)}
            >
              <div className="pr-8">
                <div className="font-bold text-sm">{city.name}</div>
                <div className="text-xs text-muted-foreground mt-1 line-clamp-2">{city.description}</div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleDeleteCity(city.name)
                }}
                className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity hover:text-destructive"
                aria-label="Delete city"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
