import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { MapPin, Mountain, Camera, Clock, Star } from "lucide-react";
import { Monastery, TouristPlace } from "@shared/schema";
import { REGIONS, PLACE_CATEGORIES } from "@/lib/constants";
import { SIKKIM_CENTER, MAP_ZOOM_LEVELS } from "@/lib/constants";

interface InteractiveMapProps {
  monasteries: Monastery[];
  places: TouristPlace[];
  showMonasteries?: boolean;
  showPlaces?: boolean;
}

export default function InteractiveMap({ 
  monasteries, 
  places, 
  showMonasteries = true, 
  showPlaces = true 
}: InteractiveMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const logoControlRef = useRef<any>(null);
  const [selectedRegions, setSelectedRegions] = useState<string[]>(REGIONS);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(PLACE_CATEGORIES);
  const [selectedItem, setSelectedItem] = useState<Monastery | TouristPlace | null>(null);

  // Initialize Leaflet map
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    const initMap = async () => {
      if (typeof window === "undefined" || !mapRef.current) return;

      try {
        // Dynamically import Leaflet
        const L = (await import("leaflet")).default;

        // Fix for default markers
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
          iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
          shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        });

        // Create map with a small delay to ensure DOM is ready
        timeoutId = setTimeout(() => {
          if (!mapRef.current) return;
          
          const map = L.map(mapRef.current).setView([SIKKIM_CENTER.lat, SIKKIM_CENTER.lng], MAP_ZOOM_LEVELS.overview);
          mapInstanceRef.current = map;

          // Add tile layer
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 18
          }).addTo(map);

          // Add custom Sikkim logo control with unique mountain design
          const SikkimControl = L.Control.extend({
            onAdd: function(map: any) {
              const container = L.DomUtil.create('div', 'sikkim-logo-control');
              container.innerHTML = `
                <div class="sikkim-logo-btn" title="Center on Sikkim">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                    <!-- Location pin shape -->
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="currentColor"/>
                    <!-- Inner Sikkim elements -->
                    <circle cx="12" cy="9" r="4" fill="white"/>
                    <!-- Mountain peaks inside -->
                    <path d="M8.5 11 L10 8.5 L11.5 10 L12.5 7.5 L14 9.5 L15.5 11 Z" fill="currentColor" stroke="none"/>
                    <!-- Small stupa -->
                    <circle cx="12" cy="10" r="1" fill="currentColor"/>
                  </svg>
                  <span class="logo-text">Sikkim</span>
                </div>
              `;
              
              container.onclick = function() {
                map.setView([SIKKIM_CENTER.lat, SIKKIM_CENTER.lng], MAP_ZOOM_LEVELS.overview);
              };
              
              L.DomEvent.disableClickPropagation(container);
              return container;
            },
            
            onRemove: function(map: any) {
              // Nothing to do here
            }
          });
          
          logoControlRef.current = new SikkimControl({ position: 'bottomright' });
          logoControlRef.current.addTo(map);

          // Force map to invalidate size after initialization
          setTimeout(() => {
            if (mapInstanceRef.current) {
              mapInstanceRef.current.invalidateSize();
            }
          }, 200);
        }, 300);
      } catch (error) {
        console.error('Error initializing map:', error);
      }
    };

    initMap();

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update markers when data or filters change
  useEffect(() => {
    const updateMarkers = async () => {
      if (!mapInstanceRef.current || typeof window === "undefined") return;

      try {
        const L = (await import("leaflet")).default;

        // Clear existing markers safely
        markersRef.current.forEach(marker => {
          try {
            if (mapInstanceRef.current && mapInstanceRef.current.hasLayer(marker)) {
              mapInstanceRef.current.removeLayer(marker);
            }
          } catch (error) {
            console.warn('Error removing marker:', error);
          }
        });
        markersRef.current = [];

        // Custom icons with robust SVG fallbacks
        const createMonasteryIcon = () => L.divIcon({
          className: 'custom-div-icon monastery-marker map-marker-icon',
          html: `
            <div class="marker-icon monastery-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 3l8 5v13H4V8l8-5zm0 2.236L6 9v11h12V9l-6-3.764zM8 12h8v6H8v-6zm2 2v2h4v-2h-4z"/>
              </svg>
              <span class="marker-emoji">🏛️</span>
            </div>
          `,
          iconSize: [34, 34],
          iconAnchor: [17, 17],
          popupAnchor: [0, -17]
        });

        const createPlaceIcon = (category: string) => {
          const categoryIcons = {
            "Nature": "🏔️",
            "Religious": "🏛️", 
            "Adventure": "🎯",
            "Heritage": "🏛️"
          };
          const categorySvgs = {
            "Nature": '<path d="M14,6L10.25,11L13.1,14.8L11.5,16C9.81,13.75 7,10 7,10L1,18H23L14,6Z"/>',
            "Religious": '<path d="M12 3l8 5v13H4V8l8-5zm0 2.236L6 9v11h12V9l-6-3.764z"/>',
            "Adventure": '<path d="M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4M12,6A6,6 0 0,1 18,12A6,6 0 0,1 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6M12,8A4,4 0 0,0 8,12A4,4 0 0,0 12,16A4,4 0 0,0 16,12A4,4 0 0,0 12,8M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10Z"/>',
            "Heritage": '<path d="M12 3l8 5v13H4V8l8-5zm0 2.236L6 9v11h12V9l-6-3.764z"/>'
          };

          return L.divIcon({
            className: `custom-div-icon place-marker place-${category.toLowerCase()} map-marker-icon`,
            html: `
              <div class="marker-icon place-icon place-${category.toLowerCase()}" data-category="${category}">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  ${categorySvgs[category as keyof typeof categorySvgs] || categorySvgs.Nature}
                </svg>
                <span class="marker-emoji">${categoryIcons[category as keyof typeof categoryIcons] || '📍'}</span>
              </div>
            `,
            iconSize: [34, 34],
            iconAnchor: [17, 17],
            popupAnchor: [0, -17]
          });
        };

        // Add monastery markers with improved stability
        if (showMonasteries) {
          monasteries
            .filter(monastery => selectedRegions.includes(monastery.region))
            .forEach((monastery, index) => {
              try {
                const lat = parseFloat(monastery.latitude);
                const lng = parseFloat(monastery.longitude);
                
                // Validate coordinates
                if (isNaN(lat) || isNaN(lng)) {
                  console.warn(`Invalid coordinates for monastery ${monastery.name}:`, { lat: monastery.latitude, lng: monastery.longitude });
                  return;
                }
                
                const marker = L.marker(
                  [lat, lng],
                  { 
                    icon: createMonasteryIcon(),
                    riseOnHover: true,
                    zIndexOffset: 1000
                  }
                ).addTo(mapInstanceRef.current);

                marker.on('click', () => setSelectedItem(monastery));
                markersRef.current.push(marker);
              } catch (error) {
                console.error('Error adding monastery marker:', error);
              }
            });
        }

        // Add place markers with improved stability
        if (showPlaces) {
          places
            .filter(place => 
              selectedRegions.includes(place.region) && 
              selectedCategories.includes(place.category)
            )
            .forEach((place, index) => {
              try {
                const lat = parseFloat(place.latitude);
                const lng = parseFloat(place.longitude);
                
                // Validate coordinates
                if (isNaN(lat) || isNaN(lng)) {
                  console.warn(`Invalid coordinates for place ${place.name}:`, { lat: place.latitude, lng: place.longitude });
                  return;
                }
                
                const marker = L.marker(
                  [lat, lng],
                  { 
                    icon: createPlaceIcon(place.category),
                    riseOnHover: true,
                    zIndexOffset: 1000
                  }
                ).addTo(mapInstanceRef.current);

                marker.on('click', () => setSelectedItem(place));
                markersRef.current.push(marker);
              } catch (error) {
                console.error('Error adding place marker:', error);
              }
            });
        }
      } catch (error) {
        console.error('Error updating markers:', error);
      }
    };

    // Add a small delay before updating markers to ensure map is fully initialized
    const timeoutId = setTimeout(() => {
      updateMarkers();
    }, 200);

    return () => clearTimeout(timeoutId);
  }, [monasteries, places, selectedRegions, selectedCategories, showMonasteries, showPlaces]);

  const handleRegionToggle = (region: string, checked: boolean) => {
    if (checked) {
      setSelectedRegions([...selectedRegions, region]);
    } else {
      setSelectedRegions(selectedRegions.filter(r => r !== region));
    }
  };

  const handleCategoryToggle = (category: string, checked: boolean) => {
    if (checked) {
      setSelectedCategories([...selectedCategories, category]);
    } else {
      setSelectedCategories(selectedCategories.filter(c => c !== category));
    }
  };

  const isMonastery = (item: Monastery | TouristPlace): item is Monastery => {
    return 'visitingHours' in item;
  };

  return (
    <div className="grid lg:grid-cols-4 gap-8">
      {/* Filters */}
      <div className="lg:col-span-1">
        <Card className="sticky top-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Map Filters
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Region Filters */}
            <div>
              <h3 className="font-semibold text-foreground mb-3">Filter by Region</h3>
              <div className="space-y-3">
                {REGIONS.map(region => (
                  <label key={region} className="flex items-center space-x-3 cursor-pointer">
                    <Checkbox
                      checked={selectedRegions.includes(region)}
                      onCheckedChange={(checked) => handleRegionToggle(region, checked as boolean)}
                      data-testid={`region-filter-${region.toLowerCase()}`}
                    />
                    <span className="text-foreground">{region} Sikkim</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Category Filters */}
            {showPlaces && (
              <div>
                <h3 className="font-semibold text-foreground mb-3">Filter by Type</h3>
                <div className="space-y-3">
                  {showMonasteries && (
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <Checkbox checked={true} disabled />
                      <span className="text-foreground">🏛️ Monasteries</span>
                    </label>
                  )}
                  {PLACE_CATEGORIES.map(category => {
                    const categoryIcons = {
                      "Nature": "🏔️",
                      "Religious": "🏛️",
                      "Adventure": "🎯", 
                      "Heritage": "🏛️"
                    };
                    return (
                      <label key={category} className="flex items-center space-x-3 cursor-pointer">
                        <Checkbox
                          checked={selectedCategories.includes(category)}
                          onCheckedChange={(checked) => handleCategoryToggle(category, checked as boolean)}
                          data-testid={`category-filter-${category.toLowerCase()}`}
                        />
                        <span className="text-foreground">
                          {categoryIcons[category as keyof typeof categoryIcons]} {category}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Legend */}
            <div className="pt-4 border-t border-border">
              <h3 className="font-semibold text-foreground mb-3">Legend</h3>
              <div className="space-y-2 text-sm">
                {showMonasteries && (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center text-xs">🏛️</div>
                    <span>Monasteries</span>
                  </div>
                )}
                {showPlaces && PLACE_CATEGORIES.map(category => {
                  const categoryIcons = {
                    "Nature": "🏔️",
                    "Religious": "🏛️",
                    "Adventure": "🎯",
                    "Heritage": "🏛️"
                  };
                  const categoryColors = {
                    "Nature": "bg-primary",
                    "Religious": "bg-accent",
                    "Adventure": "bg-secondary",
                    "Heritage": "bg-accent"
                  };
                  return (
                    <div key={category} className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded-full ${categoryColors[category as keyof typeof categoryColors]} flex items-center justify-center text-xs`}>
                        {categoryIcons[category as keyof typeof categoryIcons]}
                      </div>
                      <span>{category}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Map */}
      <div className="lg:col-span-3">
        <Card>
          <CardContent className="p-0">
            <div 
              ref={mapRef} 
              id="interactive-map"
              className="map-container"
              data-testid="interactive-map"
            />
          </CardContent>
        </Card>

        {/* Selected Item Details */}
        {selectedItem && (
          <Card className="mt-4">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {isMonastery(selectedItem) ? <Mountain className="w-5 h-5" /> : <MapPin className="w-5 h-5" />}
                    {selectedItem.name}
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge>{selectedItem.region} Sikkim</Badge>
                    {!isMonastery(selectedItem) && (
                      <>
                        <Badge variant="outline">{selectedItem.category}</Badge>
                        {selectedItem.elevation && (
                          <Badge variant="secondary">{selectedItem.elevation.toLocaleString()} ft</Badge>
                        )}
                      </>
                    )}
                    {selectedItem.featured && (
                      <Badge className="bg-secondary/10 text-secondary">Featured</Badge>
                    )}
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedItem(null)}
                  data-testid="close-details"
                >
                  ✕
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">{selectedItem.description}</p>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4" />
                    <span>{selectedItem.latitude}, {selectedItem.longitude}</span>
                  </div>
                  {isMonastery(selectedItem) && (
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-4 h-4" />
                      <span>{selectedItem.visitingHours}</span>
                    </div>
                  )}
                </div>
                
                {selectedItem.images && selectedItem.images.length > 0 && (
                  <div className="flex gap-2">
                    {selectedItem.images.slice(0, 3).map((image, index) => (
                      <img
                        key={index}
                        src={image}
                        alt={selectedItem.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                    ))}
                    {selectedItem.images.length > 3 && (
                      <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center text-sm font-medium">
                        +{selectedItem.images.length - 3}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
