import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, MapPin } from "lucide-react";
import MonasteryCard from "@/components/monastery-card";
import LoadingSpinner from "@/components/ui/loading-spinner";
import InteractiveMap from "@/components/interactive-map";
import { Monastery } from "@shared/schema";
import { REGIONS } from "@/lib/constants";
import sv1Video from "@assets/sv-1_1757108634334.mp4";

export default function Monasteries() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const { data: monasteries, isLoading } = useQuery<Monastery[]>({
    queryKey: ["/api/monasteries"],
  });

  // Filter monasteries based on search and region
  const filteredMonasteries = monasteries?.filter(monastery => {
    const matchesSearch = monastery.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         monastery.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRegion = !selectedRegion || monastery.region === selectedRegion;
    return matchesSearch && matchesRegion;
  }) || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section with Video Background */}
      <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden bg-black">
        {/* Fallback gradient background - only show if video fails */}
        <div className={`absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-600 to-slate-900 transition-opacity duration-300 ${videoError && !videoLoaded ? 'opacity-100' : 'opacity-0'}`}></div>
        
        {/* Background Video */}
        <video 
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${videoLoaded ? 'opacity-100 z-10' : 'opacity-0'}`}
          autoPlay 
          muted 
          loop 
          playsInline
          preload="auto"
          onError={(e) => {
            console.log('Video failed to load:', e);
            setVideoError(true);
          }}
          onLoadedData={(e) => {
            console.log('Video loaded successfully');
            setVideoLoaded(true);
            e.currentTarget.play().catch(() => {
              console.log('Video autoplay blocked, user interaction required');
            });
          }}
        >
          <source src={sv1Video} type="video/mp4" />
        </video>

        {/* Overlay for text readability */}
        <div className="absolute inset-0 bg-black/40 z-20"></div>
        
        <div className="relative z-20 text-center max-w-4xl mx-auto px-4">
          <h1 className="font-serif font-black text-5xl md:text-7xl text-white mb-6 leading-tight">
            Sacred
            <span className="text-secondary block">Monasteries</span>
            <span className="text-white/90 text-3xl md:text-4xl block mt-2">of Sikkim</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-white/90 max-w-2xl mx-auto font-light">
            Discover ancient monasteries that have preserved Buddhist wisdom and culture for centuries
          </p>
        </div>
      </section>

      {/* Filters and Search */}
      <section className="py-8 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-6">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                type="text"
                placeholder="Search monasteries..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="monastery-search"
              />
            </div>

            {/* View Toggle */}
            <div className="flex gap-2">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                onClick={() => setViewMode("grid")}
                data-testid="grid-view-btn"
              >
                Grid View
              </Button>
              <Button
                variant={viewMode === "map" ? "default" : "outline"}
                onClick={() => setViewMode("map")}
                data-testid="map-view-btn"
              >
                Map View
              </Button>
            </div>
          </div>

          {/* Region Filters */}
          <div className="flex flex-wrap gap-2 mb-6">
            <Button
              variant={selectedRegion === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedRegion(null)}
              data-testid="filter-all-regions"
            >
              All Regions
            </Button>
            {REGIONS.map(region => (
              <Button
                key={region}
                variant={selectedRegion === region ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedRegion(region)}
                data-testid={`filter-region-${region.toLowerCase()}`}
              >
                {region} Sikkim
              </Button>
            ))}
          </div>

          {/* Results Count */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-muted-foreground">
              {isLoading ? "Loading..." : `${filteredMonasteries.length} monasteries found`}
            </p>
            {selectedRegion && (
              <Badge variant="secondary" className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                {selectedRegion} Sikkim
              </Badge>
            )}
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <LoadingSpinner size="lg" />
            </div>
          ) : viewMode === "map" ? (
            <div className="h-[600px]">
              <InteractiveMap
                monasteries={filteredMonasteries}
                places={[]}
                showPlaces={false}
              />
            </div>
          ) : filteredMonasteries.length === 0 ? (
            <div className="text-center py-20">
              <Filter className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-2xl font-semibold text-foreground mb-2">
                No monasteries found
              </h3>
              <p className="text-muted-foreground">
                Try adjusting your search or filter criteria.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredMonasteries.map((monastery) => (
                <MonasteryCard key={monastery.id} monastery={monastery} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
