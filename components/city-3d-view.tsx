"use client"

import type { City } from "@/app/page"
import { Canvas, useThree, useFrame } from "@react-three/fiber"
import { OrbitControls, Environment, PerspectiveCamera, Stars } from "@react-three/drei"
import { Suspense, useMemo, useState, useEffect, useRef } from "react"
import * as THREE from "three"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Settings, Shuffle, X } from "lucide-react"

interface City3DViewProps {
  city: City
}

interface CitySettings {
  density: number
  heightVariation: number
  colorScheme: "monochrome" | "warm" | "cool" | "neon" | "pastel"
  lighting: "day" | "night" | "sunset" | "cyberpunk"
  buildingStyle: "modern" | "varied" | "cylindrical"
  groundType: "flat" | "grid" | "water"
  rotation: number
  showStars: boolean
}

interface BuildingCustomization {
  color?: THREE.Color
  windowStyle: "none" | "grid" | "strips" | "scattered"
  doorStyle: "none" | "simple" | "double" | "fancy"
  roofStyle: "flat" | "pyramid" | "antenna" | "dome"
  hasPeople: boolean
  emissive: boolean
  glowIntensity: number
  windowCount: number
}

interface Building {
  id: number
  position: [number, number, number]
  height: number
  width: number
  color: THREE.Color
  isCylinder: boolean
  customization: BuildingCustomization
}

function BuildingMesh({
  building,
  isSelected,
  onSelect,
}: {
  building: Building
  isSelected: boolean
  onSelect: () => void
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    document.body.style.cursor = hovered ? "pointer" : "auto"
    return () => {
      document.body.style.cursor = "auto"
    }
  }, [hovered])

  // Calculate window positions
  const windows = useMemo(() => {
    const windowPositions: Array<{ pos: [number, number, number]; rotation: [number, number, number] }> = []
    const custom = building.customization

    if (custom.windowStyle === "none") return []

    const floors = Math.floor(building.height / 1.5)
    const sides = building.isCylinder ? 8 : 4

    for (let floor = 1; floor < floors; floor++) {
      const y = (floor / floors) * building.height - building.height / 2

      if (custom.windowStyle === "grid") {
        for (let side = 0; side < sides; side++) {
          const windowsPerSide = building.isCylinder ? 1 : Math.min(3, Math.floor(building.width / 0.3))
          for (let w = 0; w < windowsPerSide; w++) {
            const angle = building.isCylinder ? (side / sides) * Math.PI * 2 : (side * Math.PI) / 2
            const offset = building.isCylinder ? 0 : ((w - windowsPerSide / 2) * building.width) / (windowsPerSide + 1)
            const radius = building.width / 2 + 0.01
            const x = Math.sin(angle) * radius + (building.isCylinder ? 0 : offset * Math.cos(angle))
            const z = Math.cos(angle) * radius + (building.isCylinder ? 0 : offset * Math.sin(angle))
            windowPositions.push({
              pos: [x, y, z],
              rotation: [0, -angle, 0],
            })
          }
        }
      } else if (custom.windowStyle === "strips" && floor % 2 === 0) {
        for (let side = 0; side < sides; side++) {
          const angle = building.isCylinder ? (side / sides) * Math.PI * 2 : (side * Math.PI) / 2
          const radius = building.width / 2 + 0.01
          windowPositions.push({
            pos: [Math.sin(angle) * radius, y, Math.cos(angle) * radius],
            rotation: [0, -angle, 0],
          })
        }
      } else if (custom.windowStyle === "scattered" && Math.random() > 0.6) {
        const side = Math.floor(Math.random() * sides)
        const angle = building.isCylinder ? (side / sides) * Math.PI * 2 : (side * Math.PI) / 2
        const radius = building.width / 2 + 0.01
        windowPositions.push({
          pos: [Math.sin(angle) * radius, y, Math.cos(angle) * radius],
          rotation: [0, -angle, 0],
        })
      }
    }

    return windowPositions
  }, [building, building.customization])

  const displayColor = building.customization.color || building.color

  return (
    <group position={building.position}>
      {/* Main Building */}
      <mesh
        ref={meshRef}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation()
          onSelect()
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
      >
        {building.isCylinder ? (
          <cylinderGeometry args={[building.width / 2, building.width / 2, building.height, 8]} />
        ) : (
          <boxGeometry args={[building.width, building.height, building.width]} />
        )}
        <meshStandardMaterial
          color={displayColor}
          metalness={0.3}
          roughness={0.7}
          emissive={building.customization.emissive ? displayColor : undefined}
          emissiveIntensity={building.customization.emissive ? building.customization.glowIntensity : 0}
        />
      </mesh>

      {/* Selection Indicator */}
      {(isSelected || hovered) && (
        <mesh position={[0, 0, 0]}>
          {building.isCylinder ? (
            <cylinderGeometry args={[building.width / 2 + 0.1, building.width / 2 + 0.1, building.height + 0.2, 8]} />
          ) : (
            <boxGeometry args={[building.width + 0.2, building.height + 0.2, building.width + 0.2]} />
          )}
          <meshBasicMaterial color={isSelected ? "#00ff00" : "#ffffff"} wireframe transparent opacity={0.3} />
        </mesh>
      )}

      {/* Windows */}
      {windows.map((window, idx) => (
        <mesh key={`window-${idx}`} position={window.pos} rotation={window.rotation}>
          <planeGeometry args={[building.isCylinder ? building.width * 0.3 : 0.2, 0.3]} />
          <meshStandardMaterial color="#8dd9ff" emissive="#8dd9ff" emissiveIntensity={1.5} transparent opacity={0.9} />
        </mesh>
      ))}

      {/* Door */}
      {building.customization.doorStyle !== "none" && (
        <mesh position={[building.width / 2 + 0.01, -building.height / 2 + 0.4, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry
            args={[
              building.customization.doorStyle === "double" ? 0.5 : 0.3,
              building.customization.doorStyle === "fancy" ? 0.9 : 0.7,
            ]}
          />
          <meshStandardMaterial
            color={building.customization.doorStyle === "fancy" ? "#8B4513" : "#2a2a2a"}
            metalness={building.customization.doorStyle === "fancy" ? 0.7 : 0.1}
          />
        </mesh>
      )}

      {/* Roof Decoration */}
      {building.customization.roofStyle === "pyramid" && (
        <mesh position={[0, building.height / 2 + building.width / 4, 0]}>
          <coneGeometry args={[building.width / 2, building.width / 2, 4]} />
          <meshStandardMaterial color={displayColor} />
        </mesh>
      )}
      {building.customization.roofStyle === "antenna" && (
        <mesh position={[0, building.height / 2 + 0.5, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 1, 8]} />
          <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={2} />
        </mesh>
      )}
      {building.customization.roofStyle === "dome" && (
        <mesh position={[0, building.height / 2 + building.width / 4, 0]}>
          <sphereGeometry args={[building.width / 2, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={displayColor} metalness={0.8} />
        </mesh>
      )}

      {/* People */}
      {building.customization.hasPeople && (
        <>
          {[...Array(Math.min(4, Math.floor(building.width * 2)))].map((_, idx) => {
            const angle = (idx / 4) * Math.PI * 2
            const radius = building.width / 2 + 0.3
            return (
              <mesh
                key={`person-${idx}`}
                position={[Math.sin(angle) * radius, -building.height / 2 + 0.15, Math.cos(angle) * radius]}
              >
                <capsuleGeometry args={[0.05, 0.2, 4, 8]} />
                <meshStandardMaterial color="#ff6b6b" />
              </mesh>
            )
          })}
        </>
      )}
    </group>
  )
}

function CityBuildings({
  city,
  settings,
  onBuildingSelect,
  selectedBuildingId,
}: {
  city: City
  settings: CitySettings
  onBuildingSelect: (id: number) => void
  selectedBuildingId: number | null
}) {
  const [buildings, setBuildings] = useState<Building[]>([])

  useEffect(() => {
    const buildingData: Building[] = []
    const gridSize = Math.floor(15 + settings.density * 15)
    const spacing = 2

    const seed =
      city.name.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0) +
      city.description.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)

    let id = 0
    for (let x = -gridSize / 2; x < gridSize / 2; x++) {
      for (let z = -gridSize / 2; z < gridSize / 2; z++) {
        const random = Math.sin(seed + x * 12.9898 + z * 78.233) * 43758.5453
        const baseHeight = 2 + settings.heightVariation * 12
        const height =
          (Math.abs(random % 1) * baseHeight + 2) * (1 - Math.abs(x) / gridSize) * (1 - Math.abs(z) / gridSize)
        const width = 0.8 + (Math.abs(random * 1.5) % 0.5)

        let color: THREE.Color
        if (settings.colorScheme === "warm") {
          color = new THREE.Color(
            0.3 + Math.abs(random % 0.2),
            0.15 + Math.abs(random % 0.1),
            0.1 + Math.abs(random % 0.05),
          )
        } else if (settings.colorScheme === "cool") {
          color = new THREE.Color(
            0.1 + Math.abs(random % 0.05),
            0.15 + Math.abs(random % 0.1),
            0.25 + Math.abs(random % 0.15),
          )
        } else if (settings.colorScheme === "neon") {
          color = new THREE.Color(
            0.2 + Math.abs(random % 0.8),
            0.1 + Math.abs((random * 2) % 0.9),
            0.4 + Math.abs((random * 3) % 0.6),
          )
        } else if (settings.colorScheme === "pastel") {
          color = new THREE.Color(
            0.6 + Math.abs(random % 0.2),
            0.5 + Math.abs((random * 2) % 0.3),
            0.7 + Math.abs((random * 3) % 0.2),
          )
        } else {
          color = new THREE.Color(
            0.15 + Math.abs(random % 0.1),
            0.15 + Math.abs(random % 0.1),
            0.15 + Math.abs(random % 0.1),
          )
        }

        const isCylinder =
          settings.buildingStyle === "cylindrical" || (settings.buildingStyle === "varied" && Math.abs(random % 1) > 0.5)

        buildingData.push({
          id: id++,
          position: [x * spacing, height / 2, z * spacing],
          height,
          width,
          color,
          isCylinder,
          customization: {
            windowStyle: "none",
            doorStyle: "none",
            roofStyle: "flat",
            hasPeople: false,
            emissive: false,
            glowIntensity: 0.3,
            windowCount: 10,
          },
        })
      }
    }

    setBuildings(buildingData)
  }, [city.name, city.description, settings])

  const updateBuildingCustomization = (id: number, customization: Partial<BuildingCustomization>) => {
    setBuildings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, customization: { ...b.customization, ...customization } } : b)),
    )
  }

  // Expose update function via window for BuildingCustomizer
  useEffect(() => {
    ;(window as any).updateBuildingCustomization = updateBuildingCustomization
  }, [])

  useEffect(() => {
    const selectedBuilding = buildings.find((b) => b.id === selectedBuildingId)
    ;(window as any).selectedBuildingData = selectedBuilding || null
  }, [selectedBuildingId, buildings])

  return (
    <group>
      {buildings.map((building) => (
        <BuildingMesh
          key={building.id}
          building={building}
          isSelected={selectedBuildingId === building.id}
          onSelect={() => onBuildingSelect(building.id)}
        />
      ))}
    </group>
  )
}

function Ground({ type }: { type: "flat" | "grid" | "water" }) {
  if (type === "water") {
    return (
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#001a33" metalness={0.9} roughness={0.1} />
      </mesh>
    )
  }

  if (type === "grid") {
    return (
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[100, 100, 50, 50]} />
        <meshStandardMaterial color="#0a0a0a" wireframe metalness={0.1} roughness={0.9} />
      </mesh>
    )
  }

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[100, 100]} />
      <meshStandardMaterial color="#0a0a0a" metalness={0.1} roughness={0.9} />
    </mesh>
  )
}

function CameraController({ selectedBuildingId }: { selectedBuildingId: number | null }) {
  const { camera } = useThree()
  const controlsRef = useRef<any>()
  const targetPosition = useRef(new THREE.Vector3())
  const targetLookAt = useRef(new THREE.Vector3())
  const isAnimating = useRef(false)
  const animationProgress = useRef(0)
  const startPosition = useRef(new THREE.Vector3())
  const startLookAt = useRef(new THREE.Vector3())

  useEffect(() => {
    if (selectedBuildingId !== null) {
      const buildingData = (window as any).selectedBuildingData
      if (buildingData) {
        // Store start position
        startPosition.current.copy(camera.position)

        // Calculate target position - zoom in closer to the building
        const [x, y, z] = buildingData.position
        const distance = Math.max(buildingData.height * 1.2, buildingData.width * 3)
        const angle = Math.PI / 4

        targetPosition.current.set(
          x + Math.cos(angle) * distance,
          y + buildingData.height * 0.6,
          z + Math.sin(angle) * distance,
        )

        targetLookAt.current.set(x, y, z)

        // Store orbit controls target if available
        if (controlsRef.current) {
          startLookAt.current.copy(controlsRef.current.target)
        }

        isAnimating.current = true
        animationProgress.current = 0
      }
    } else {
      // Reset to default view
      startPosition.current.copy(camera.position)
      targetPosition.current.set(25, 15, 25)
      targetLookAt.current.set(0, 0, 0)

      if (controlsRef.current) {
        startLookAt.current.copy(controlsRef.current.target)
      }

      isAnimating.current = true
      animationProgress.current = 0
    }
  }, [selectedBuildingId, camera])

  useFrame((state, delta) => {
    if (isAnimating.current) {
      animationProgress.current += delta * 1.2 // Animation speed

      if (animationProgress.current >= 1) {
        animationProgress.current = 1
        isAnimating.current = false
      }

      // Easing function for smooth animation
      const t = easeInOutCubic(animationProgress.current)

      // Interpolate camera position
      camera.position.lerpVectors(startPosition.current, targetPosition.current, t)

      // Interpolate orbit controls target
      if (controlsRef.current) {
        controlsRef.current.target.lerpVectors(startLookAt.current, targetLookAt.current, t)
        controlsRef.current.update()
      }
    }
  })

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={true}
      enableZoom={true}
      enableRotate={true}
      minDistance={5}
      maxDistance={80}
      maxPolarAngle={Math.PI / 2.2}
    />
  )
}

// Easing function for smooth animation
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function Scene({
  city,
  settings,
  onBuildingSelect,
  selectedBuildingId,
}: {
  city: City
  settings: CitySettings
  onBuildingSelect: (id: number) => void
  selectedBuildingId: number | null
}) {
  const lightIntensity =
    settings.lighting === "day"
      ? 1.5
      : settings.lighting === "sunset"
        ? 1
        : settings.lighting === "cyberpunk"
          ? 0.3
          : 0.8
  const ambientIntensity =
    settings.lighting === "day"
      ? 0.5
      : settings.lighting === "sunset"
        ? 0.4
        : settings.lighting === "cyberpunk"
          ? 0.2
          : 0.3

  return (
    <>
      <PerspectiveCamera makeDefault position={[25, 15, 25]} />
      <CameraController selectedBuildingId={selectedBuildingId} />

      {settings.showStars && (settings.lighting === "night" || settings.lighting === "cyberpunk") && (
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      )}

      <ambientLight intensity={ambientIntensity} />
      <directionalLight position={[10, 20, 5]} intensity={lightIntensity} castShadow shadow-mapSize={[2048, 2048]} />

      {settings.lighting === "cyberpunk" && (
        <>
          <pointLight position={[-20, 10, 0]} intensity={2} color="#ff00ff" />
          <pointLight position={[20, 10, 0]} intensity={2} color="#00ffff" />
        </>
      )}

      <Environment
        preset={
          settings.lighting === "day"
            ? "city"
            : settings.lighting === "sunset"
              ? "sunset"
              : settings.lighting === "cyberpunk"
                ? "night"
                : "night"
        }
      />

      <Suspense fallback={null}>
        <CityBuildings
          city={city}
          settings={settings}
          onBuildingSelect={onBuildingSelect}
          selectedBuildingId={selectedBuildingId}
        />
        <Ground type={settings.groundType} />
      </Suspense>
    </>
  )
}

function BuildingCustomizer({
  buildingId,
  onClose,
}: {
  buildingId: number
  onClose: () => void
}) {
  const updateCustomization = (customization: Partial<BuildingCustomization>) => {
    if ((window as any).updateBuildingCustomization) {
      ;(window as any).updateBuildingCustomization(buildingId, customization)
    }
  }

  return (
    <div className="absolute bottom-6 left-6 z-10 bg-card/95 backdrop-blur-sm border border-border p-5 rounded w-80 space-y-4 max-h-[calc(100vh-120px)] overflow-y-auto">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-mono font-bold text-foreground">BUILDING #{buildingId}</h3>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div>
        <Label className="text-xs font-mono text-foreground mb-2 block">CUSTOM COLOR</Label>
        <input
          type="color"
          onChange={(e) => updateCustomization({ color: new THREE.Color(e.target.value) })}
          className="w-full h-10 cursor-pointer bg-background border border-border rounded"
        />
      </div>

      <div>
        <Label className="text-xs font-mono text-foreground mb-2 block">WINDOWS</Label>
        <div className="grid grid-cols-2 gap-2">
          {(["none", "grid", "strips", "scattered"] as const).map((style) => (
            <button
              key={style}
              onClick={() => updateCustomization({ windowStyle: style })}
              className="px-3 py-2 text-[10px] font-mono uppercase border border-border rounded hover:bg-accent transition-colors"
            >
              {style}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-xs font-mono text-foreground mb-2 block">DOOR</Label>
        <div className="grid grid-cols-2 gap-2">
          {(["none", "simple", "double", "fancy"] as const).map((style) => (
            <button
              key={style}
              onClick={() => updateCustomization({ doorStyle: style })}
              className="px-3 py-2 text-[10px] font-mono uppercase border border-border rounded hover:bg-accent transition-colors"
            >
              {style}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-xs font-mono text-foreground mb-2 block">ROOF</Label>
        <div className="grid grid-cols-2 gap-2">
          {(["flat", "pyramid", "antenna", "dome"] as const).map((style) => (
            <button
              key={style}
              onClick={() => updateCustomization({ roofStyle: style })}
              className="px-3 py-2 text-[10px] font-mono uppercase border border-border rounded hover:bg-accent transition-colors"
            >
              {style}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-xs font-mono text-foreground mb-2 block">PEOPLE</Label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => updateCustomization({ hasPeople: false })}
            className="px-3 py-2 text-[10px] font-mono uppercase border border-border rounded hover:bg-accent transition-colors"
          >
            HIDE
          </button>
          <button
            onClick={() => updateCustomization({ hasPeople: true })}
            className="px-3 py-2 text-[10px] font-mono uppercase border border-border rounded hover:bg-accent transition-colors"
          >
            SHOW
          </button>
        </div>
      </div>

      <div>
        <Label className="text-xs font-mono text-foreground mb-2 block">GLOW EFFECT</Label>
        <div className="grid grid-cols-2 gap-2 mb-2">
          <button
            onClick={() => updateCustomization({ emissive: false })}
            className="px-3 py-2 text-[10px] font-mono uppercase border border-border rounded hover:bg-accent transition-colors"
          >
            OFF
          </button>
          <button
            onClick={() => updateCustomization({ emissive: true })}
            className="px-3 py-2 text-[10px] font-mono uppercase border border-border rounded hover:bg-accent transition-colors"
          >
            ON
          </button>
        </div>
        <Slider
          min={0}
          max={2}
          step={0.1}
          defaultValue={[0.3]}
          onValueChange={([value]) => updateCustomization({ glowIntensity: value })}
          className="cursor-pointer"
        />
      </div>
    </div>
  )
}

export function City3DView({ city }: City3DViewProps) {
  const [settings, setSettings] = useState<CitySettings>({
    density: 0.5,
    heightVariation: 0.5,
    colorScheme: "monochrome",
    lighting: "night",
    buildingStyle: "modern",
    groundType: "flat",
    rotation: 0,
    showStars: true,
  })
  const [showSettings, setShowSettings] = useState(false)
  const [selectedBuildingId, setSelectedBuildingId] = useState<number | null>(null)

  useEffect(() => {
    setSettings({
      density: 0.5,
      heightVariation: 0.5,
      colorScheme: "monochrome",
      lighting: "night",
      buildingStyle: "modern",
      groundType: "flat",
      rotation: 0,
      showStars: true,
    })
    setSelectedBuildingId(null)
  }, [city.name, city.description])

  const randomizeSettings = () => {
    const colorSchemes: CitySettings["colorScheme"][] = ["monochrome", "warm", "cool", "neon", "pastel"]
    const lightings: CitySettings["lighting"][] = ["day", "night", "sunset", "cyberpunk"]
    const buildingStyles: CitySettings["buildingStyle"][] = ["modern", "varied", "cylindrical"]
    const groundTypes: CitySettings["groundType"][] = ["flat", "grid", "water"]

    setSettings({
      density: Math.random(),
      heightVariation: Math.random(),
      colorScheme: colorSchemes[Math.floor(Math.random() * colorSchemes.length)],
      lighting: lightings[Math.floor(Math.random() * lightings.length)],
      buildingStyle: buildingStyles[Math.floor(Math.random() * buildingStyles.length)],
      groundType: groundTypes[Math.floor(Math.random() * groundTypes.length)],
      rotation: Math.random() > 0.5 ? Math.random() * 2 : 0,
      showStars: Math.random() > 0.5,
    })
  }

  return (
    <div className="w-full h-full relative bg-background">
      <Canvas shadows gl={{ antialias: true }} className="w-full h-full">
        <Scene
          city={city}
          settings={settings}
          onBuildingSelect={setSelectedBuildingId}
          selectedBuildingId={selectedBuildingId}
        />
      </Canvas>

      {/* Settings Panel */}
      <button
        onClick={() => setShowSettings(!showSettings)}
        className="absolute top-6 right-6 z-10 p-3 bg-card/95 backdrop-blur-sm border border-border rounded hover:bg-accent transition-colors"
      >
        <Settings className="h-5 w-5 text-foreground" />
      </button>

      <button
        onClick={randomizeSettings}
        className="absolute top-6 right-20 z-10 p-3 bg-card/95 backdrop-blur-sm border border-border rounded hover:bg-accent transition-colors"
        title="Randomize settings"
      >
        <Shuffle className="h-5 w-5 text-foreground" />
      </button>

      {showSettings && (
        <div className="absolute top-20 right-6 z-10 bg-card/95 backdrop-blur-sm border border-border p-5 rounded w-72 space-y-4 max-h-[calc(100vh-120px)] overflow-y-auto">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-mono font-bold text-foreground">CITY SETTINGS</h3>
            <button
              onClick={() => setShowSettings(false)}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div>
            <Label className="text-xs font-mono text-foreground mb-2 block">
              DENSITY: {Math.round(settings.density * 100)}%
            </Label>
            <Slider
              min={0}
              max={1}
              step={0.1}
              value={[settings.density]}
              onValueChange={([value]) => setSettings({ ...settings, density: value })}
              className="cursor-pointer"
            />
          </div>

          <div>
            <Label className="text-xs font-mono text-foreground mb-2 block">
              HEIGHT: {Math.round(settings.heightVariation * 100)}%
            </Label>
            <Slider
              min={0}
              max={1}
              step={0.1}
              value={[settings.heightVariation]}
              onValueChange={([value]) => setSettings({ ...settings, heightVariation: value })}
              className="cursor-pointer"
            />
          </div>

          <div>
            <Label className="text-xs font-mono text-foreground mb-2 block">
              ROTATION: {Math.round(settings.rotation * 10) / 10}
            </Label>
            <Slider
              min={0}
              max={5}
              step={0.5}
              value={[settings.rotation]}
              onValueChange={([value]) => setSettings({ ...settings, rotation: value })}
              className="cursor-pointer"
            />
          </div>

          <div>
            <Label className="text-xs font-mono text-foreground mb-2 block">COLOR SCHEME</Label>
            <div className="grid grid-cols-2 gap-2">
              {(["monochrome", "warm", "cool", "neon", "pastel"] as const).map((scheme) => (
                <button
                  key={scheme}
                  onClick={() => setSettings({ ...settings, colorScheme: scheme })}
                  className={`px-3 py-2 text-[10px] font-mono uppercase border rounded transition-colors ${
                    settings.colorScheme === scheme ? "bg-accent border-foreground" : "border-border hover:bg-accent"
                  }`}
                >
                  {scheme}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-xs font-mono text-foreground mb-2 block">LIGHTING</Label>
            <div className="grid grid-cols-2 gap-2">
              {(["day", "night", "sunset", "cyberpunk"] as const).map((light) => (
                <button
                  key={light}
                  onClick={() => setSettings({ ...settings, lighting: light })}
                  className={`px-3 py-2 text-[10px] font-mono uppercase border rounded transition-colors ${
                    settings.lighting === light ? "bg-accent border-foreground" : "border-border hover:bg-accent"
                  }`}
                >
                  {light}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-xs font-mono text-foreground mb-2 block">BUILDING STYLE</Label>
            <div className="grid grid-cols-2 gap-2">
              {(["modern", "varied", "cylindrical"] as const).map((style) => (
                <button
                  key={style}
                  onClick={() => setSettings({ ...settings, buildingStyle: style })}
                  className={`px-3 py-2 text-[10px] font-mono uppercase border rounded transition-colors ${
                    settings.buildingStyle === style ? "bg-accent border-foreground" : "border-border hover:bg-accent"
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-xs font-mono text-foreground mb-2 block">GROUND TYPE</Label>
            <div className="grid grid-cols-2 gap-2">
              {(["flat", "grid", "water"] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setSettings({ ...settings, groundType: type })}
                  className={`px-3 py-2 text-[10px] font-mono uppercase border rounded transition-colors ${
                    settings.groundType === type ? "bg-accent border-foreground" : "border-border hover:bg-accent"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-xs font-mono text-foreground mb-2 block">STARFIELD</Label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setSettings({ ...settings, showStars: false })}
                className={`px-3 py-2 text-[10px] font-mono uppercase border rounded transition-colors ${
                  !settings.showStars ? "bg-accent border-foreground" : "border-border hover:bg-accent"
                }`}
              >
                OFF
              </button>
              <button
                onClick={() => setSettings({ ...settings, showStars: true })}
                className={`px-3 py-2 text-[10px] font-mono uppercase border rounded transition-colors ${
                  settings.showStars ? "bg-accent border-foreground" : "border-border hover:bg-accent"
                }`}
              >
                ON
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Building Customizer */}
      {selectedBuildingId !== null && (
        <BuildingCustomizer buildingId={selectedBuildingId} onClose={() => setSelectedBuildingId(null)} />
      )}
    </div>
  )
}
