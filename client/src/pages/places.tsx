import { useState, useEffect, useRef, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, MapPin, Mountain } from "lucide-react";
import PlaceCard from "@/components/place-card";
import LoadingSpinner from "@/components/ui/loading-spinner";
import InteractiveMap from "@/components/interactive-map";
import LazyImage from "@/components/ui/lazy-image";
import { TouristPlace } from "@shared/schema";
import { REGIONS, PLACE_CATEGORIES } from "@/lib/constants";
import sv2Video from "@assets/sv-2_1757108977704.mp4";
import filterBgImage from "@assets/s1_1757608455490.jpg";

export default function Places() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const placeRowsRef = useRef<(HTMLElement | null)[]>([]);
  const imageContainersRef = useRef<(HTMLElement | null)[]>([]);
  const lastScrollY = useRef(0);
  const preloadedImages = useRef(new Set<string>());
  const [scrollY, setScrollY] = useState(0);
  const parallaxBgRef = useRef<HTMLDivElement>(null);
  const filterSectionRef = useRef<HTMLDivElement>(null);

  const { data: places, isLoading } = useQuery<TouristPlace[]>({
    queryKey: ["/api/places"],
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });

  // Filter places based on search, region, and category (memoized for stable dependencies)
  const filteredPlaces = useMemo(() => {
    return places?.filter(place => {
      const matchesSearch = place.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           place.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRegion = !selectedRegion || place.region === selectedRegion;
      const matchesCategory = !selectedCategory || place.category === selectedCategory;
      return matchesSearch && matchesRegion && matchesCategory;
    }) || [];
  }, [places, searchQuery, selectedRegion, selectedCategory]);

  // Track cursor position and apply hover effects during scroll
  useEffect(() => {
    let rafId: number;
    let scrollRafId: number;

    const handleMouseMove = (e: MouseEvent) => {
      setCursorPosition({ x: e.clientX, y: e.clientY });
      
      // Immediately update hover effects on mouse move
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        updateHoverEffects();
      });
    };

    const updateHoverEffects = () => {
      const images = document.querySelectorAll('.scroll-hover-image') as NodeListOf<HTMLImageElement>;
      
      images.forEach((img) => {
        const rect = img.getBoundingClientRect();
        const isUnderCursor = 
          cursorPosition.x >= rect.left && 
          cursorPosition.x <= rect.right && 
          cursorPosition.y >= rect.top && 
          cursorPosition.y <= rect.bottom;
        
        if (isUnderCursor) {
          img.classList.add('scroll-hover-active');
        } else {
          img.classList.remove('scroll-hover-active');
        }
      });
    };

    const handleScroll = () => {
      // Update scroll position for parallax effect
      setScrollY(window.scrollY);
      
      // Update hover effects immediately during scroll
      if (scrollRafId) cancelAnimationFrame(scrollRafId);
      scrollRafId = requestAnimationFrame(() => {
        updateHoverEffects();
      });
    };

    // Initial hover check
    updateHoverEffects();

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
      if (scrollRafId) cancelAnimationFrame(scrollRafId);
    };
  }, [cursorPosition]);



  // Intersection Observer for place row animations (one-time only)
  useEffect(() => {
    if (!filteredPlaces?.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const element = entry.target as HTMLElement;
          const index = parseInt(element.dataset.index || '0', 10);
          const isEven = index % 2 === 0;
          
          // Check if already animated
          if (element.dataset.animated === 'true') return;
          
          // Check scroll direction
          const currentScrollY = window.scrollY;
          const isScrollingDown = currentScrollY > lastScrollY.current;
          lastScrollY.current = currentScrollY;

          if (entry.isIntersecting) {
            // Animate in when intersecting (either from scroll or immediately visible)
            element.classList.remove('slide-right-initial', 'slide-left-initial');
            element.classList.add('slide-in-view');
            element.dataset.animated = 'true'; // Mark as animated permanently
          }
        });
      },
      {
        threshold: 0.2,
        rootMargin: '0px 0px -100px 0px'
      }
    );

    // Small delay to ensure DOM is ready
    setTimeout(() => {
      (placeRowsRef.current.filter(Boolean) as HTMLElement[]).forEach((row) => {
        observer.observe(row);
      });
    }, 100);

    return () => {
      observer.disconnect();
    };
  }, [filteredPlaces]);

  // Enhanced Intersection Observer for image animations (one-time only)
  useEffect(() => {
    if (!filteredPlaces?.length) return;

    const imageObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const element = entry.target as HTMLElement;
          const index = parseInt(element.dataset.imageIndex || '0', 10);
          const isEven = index % 2 === 0;
          
          // Check if already animated
          if (element.dataset.imageAnimated === 'true') return;
          
          // Check scroll direction
          const currentScrollY = window.scrollY;
          const isScrollingDown = currentScrollY > lastScrollY.current;
          lastScrollY.current = currentScrollY;

          // Apply enhanced image slide animations
          const imageElement = element.querySelector('.scroll-hover-image') as HTMLElement;
          const containerElement = element.querySelector('.image-container') as HTMLElement;
          
          if (entry.isIntersecting) {
            // Animate in when intersecting (either from scroll or immediately visible)
            if (imageElement) {
              imageElement.classList.remove('image-slide-right-initial', 'image-slide-left-initial');
              imageElement.classList.add('image-slide-in-view');
            }
            
            if (containerElement) {
              containerElement.classList.remove('image-container-slide-right-initial', 'image-container-slide-left-initial');
              containerElement.classList.add('image-container-slide-in-view');
            }
            
            element.dataset.imageAnimated = 'true'; // Mark as animated permanently
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      }
    );

    // Small delay to ensure DOM is ready
    setTimeout(() => {
      (imageContainersRef.current.filter(Boolean) as HTMLElement[]).forEach((container) => {
        imageObserver.observe(container);
      });
    }, 100);

    return () => {
      imageObserver.disconnect();
    };
  }, [filteredPlaces]);

  // Group places by region for sectioned view
  const placesByRegion = REGIONS.reduce((acc, region) => {
    acc[region] = filteredPlaces.filter(place => place.region === region);
    return acc;
  }, {} as Record<string, typeof filteredPlaces>);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Nature": return "🏔️";
      case "Religious": return "🏛️";
      case "Adventure": return "🎯";
      case "Heritage": return "🏛️";
      default: return "📍";
    }
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      "Nature": "bg-primary/10 text-primary",
      "Religious": "bg-accent/10 text-accent", 
      "Adventure": "bg-secondary/10 text-secondary",
      "Heritage": "bg-destructive/10 text-destructive"
    };
    return colors[category as keyof typeof colors] || "bg-muted/10 text-muted-foreground";
  };

  // Enhanced preload images for better performance
  const preloadImage = (src: string, priority: 'high' | 'low' = 'low') => {
    if (preloadedImages.current.has(src)) return;
    
    const img = new Image();
    if (priority === 'high') {
      (img as any).fetchpriority = 'high';
    }
    img.loading = 'eager';
    img.decoding = 'async';
    img.src = src;
    preloadedImages.current.add(src);
  };

  // Preload more images when component mounts for better performance
  useEffect(() => {
    if (filteredPlaces.length > 0) {
      // Preload first 8 images with high priority for the first 4
      filteredPlaces.slice(0, 8).forEach((place, index) => {
        if (place.images && place.images.length > 0) {
          const priority = index < 4 ? 'high' : 'low';
          preloadImage(place.images[0], priority);
          
          // Also preload second image for first 3 places
          if (index < 3 && place.images.length > 1) {
            preloadImage(place.images[1], priority);
          }
        }
      });
      
      // Background preload additional images after a short delay
      const backgroundPreload = setTimeout(() => {
        filteredPlaces.slice(8, 16).forEach(place => {
          if (place.images && place.images.length > 0) {
            preloadImage(place.images[0], 'low');
          }
        });
        
        // Second wave of preloading for even better UX
        setTimeout(() => {
          filteredPlaces.slice(16, 24).forEach(place => {
            if (place.images && place.images.length > 0) {
              preloadImage(place.images[0], 'low');
            }
          });
        }, 2000);
      }, 500); // Reduced delay for faster background loading
      
      return () => clearTimeout(backgroundPreload);
    }
  }, [filteredPlaces]);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section with Video Background */}
      <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden bg-black">
        {/* Fallback gradient background - only show if video fails */}
        <div className={`absolute inset-0 bg-gradient-to-br from-blue-900 via-indigo-800 to-orange-800 transition-opacity duration-300 ${videoError && !videoLoaded ? 'opacity-100' : 'opacity-0'}`}></div>
        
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
          <source src={sv2Video} type="video/mp4" />
        </video>

        {/* Overlay for text readability */}
        <div className="absolute inset-0 bg-black/40 z-20"></div>
        
        <div className="relative z-20 text-center max-w-4xl mx-auto px-4">
          <h1 className="font-serif font-black text-5xl md:text-7xl text-white mb-6 leading-tight">
            Breathtaking
            <span className="text-secondary block">Destinations</span>
            <span className="text-white/90 text-3xl md:text-4xl block mt-2">of Sikkim</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-white/90 max-w-2xl mx-auto font-light">
            From pristine alpine lakes to towering peaks, explore the natural wonders and cultural heritage sites that make Sikkim magical
          </p>
        </div>
      </section>

      {/* Professional Filters Section */}
      <section 
        ref={filterSectionRef}
        className="py-6 bg-cover bg-center bg-no-repeat border-b border-gray-200 relative overflow-hidden"
        style={{
          backgroundImage: `url(${filterBgImage})`,
          backgroundPosition: `center ${Math.min(Math.max(30 + (scrollY * 0.2), 0), 70)}%`,
          backgroundSize: 'cover',
          backgroundAttachment: 'scroll'
        }}
      >
        {/* Background overlay for better readability */}
        <div className="absolute inset-0 bg-white/50"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          {/* Compact Professional Filter Panel */}
          <div className="bg-white/35 rounded-lg border border-white/30 shadow-xl p-6">
            {/* Header with Search and View Toggle */}
            <div className="flex flex-col lg:flex-row gap-4 items-center justify-between mb-6">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  type="text"
                  placeholder="Search destinations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-10 border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  data-testid="place-search"
                />
              </div>

              {/* View Toggle */}
              <div className="flex gap-3 items-center">
                <div className="flex border border-gray-300 rounded-md overflow-hidden">
                  <Button
                    variant={viewMode === "grid" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("grid")}
                    className="h-10 px-4 rounded-none border-0"
                    data-testid="grid-view-btn"
                  >
                    Grid
                  </Button>
                  <Button
                    variant={viewMode === "map" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("map")}
                    className="h-10 px-4 rounded-none border-0 border-l border-gray-300"
                    data-testid="map-view-btn"
                  >
                    Map
                  </Button>
                </div>
              </div>
            </div>

            {/* Compact Filters Row */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Category Filters */}
              <div>
                <h3 className="font-semibold text-sm text-gray-700 mb-3 flex items-center gap-2">
                  <Filter className="w-4 h-4" />
                  Category
                </h3>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={selectedCategory === null ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(null)}
                    className="h-8 px-3 text-xs"
                    data-testid="filter-all-categories"
                  >
                    All
                  </Button>
                  {PLACE_CATEGORIES.map(category => (
                    <Button
                      key={category}
                      variant={selectedCategory === category ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedCategory(category)}
                      className="h-8 px-3 text-xs flex items-center gap-1"
                      data-testid={`filter-category-${category.toLowerCase()}`}
                    >
                      <span className="text-xs">{getCategoryIcon(category)}</span>
                      {category}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Region Filters */}
              <div>
                <h3 className="font-semibold text-sm text-gray-700 mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Region
                </h3>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={selectedRegion === null ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedRegion(null)}
                    className="h-8 px-3 text-xs"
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
                      className="h-8 px-3 text-xs"
                      data-testid={`filter-region-${region.toLowerCase()}`}
                    >
                      {region}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            {/* Results Summary */}
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm font-medium text-gray-700">
                  {isLoading ? "Loading destinations..." : `${filteredPlaces.length} destinations found`}
                </p>
                {selectedRegion && (
                  <Badge variant="secondary" className="flex items-center gap-1 px-2 py-1 text-xs">
                    <MapPin className="w-3 h-3" />
                    {selectedRegion} Sikkim
                  </Badge>
                )}
                {selectedCategory && (
                  <Badge variant="outline" className="flex items-center gap-1 px-2 py-1 text-xs">
                    <span className="text-xs">{getCategoryIcon(selectedCategory)}</span>
                    {selectedCategory}
                  </Badge>
                )}
                {searchQuery && (
                  <Badge variant="outline" className="flex items-center gap-1 px-2 py-1 text-xs">
                    <Search className="w-3 h-3" />
                    "{searchQuery}"
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12" ref={contentRef}>
        <div className="container mx-auto px-4">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <LoadingSpinner size="lg" />
            </div>
          ) : viewMode === "map" ? (
            <div className="h-[600px]">
              <InteractiveMap
                monasteries={[]}
                places={filteredPlaces}
                showMonasteries={false}
              />
            </div>
          ) : filteredPlaces.length === 0 ? (
            <div className="text-center py-20">
              <Filter className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-2xl font-semibold text-foreground mb-2">
                No destinations found
              </h3>
              <p className="text-muted-foreground">
                Try adjusting your search or filter criteria.
              </p>
            </div>
          ) : (
            // Alternating layout - image left/right alternating with text
            <div className="space-y-6">
              {filteredPlaces.map((place, index) => {
                const isEven = index % 2 === 0;
                
                return (
                  <section 
                    key={place.id} 
                    ref={(el) => {
                      placeRowsRef.current[index] = el;
                      // Apply initial animation classes only if not already animated
                      if (el && el.dataset.animated !== 'true') {
                        el.classList.add('slide-animate');
                        el.classList.add(isEven ? 'slide-right-initial' : 'slide-left-initial');
                      } else if (el && el.dataset.animated === 'true') {
                        // Ensure animated elements stay visible by removing initial classes and adding in-view class
                        el.classList.remove('slide-right-initial', 'slide-left-initial');
                        el.classList.add('slide-in-view');
                      }
                    }}
                    data-index={index}
                    className={`min-h-[45vh] flex items-center ${
                      isEven ? 'bg-white' : 'bg-black text-white'
                    }`}
                  >
                    <div className="w-full max-w-none px-0">
                      <div className="grid md:grid-cols-5 min-h-[45vh]">
                        {/* Image Section */}
                        <div 
                          className={`relative overflow-hidden p-4 ${isEven ? 'order-1 md:col-span-3' : 'order-2 md:col-span-3'}`}
                          ref={(el) => {
                            imageContainersRef.current[index] = el;
                            // Apply initial image animation classes immediately
                            if (el) {
                              // Use setTimeout to ensure elements are in DOM
                              setTimeout(() => {
                                const imageElement = el.querySelector('.scroll-hover-image') as HTMLElement;
                                const containerElement = el.querySelector('.image-container') as HTMLElement;
                                
                                if (imageElement && el.dataset.imageAnimated !== 'true') {
                                  imageElement.classList.add('image-slide-animate');
                                  imageElement.classList.add(isEven ? 'image-slide-right-initial' : 'image-slide-left-initial');
                                } else if (imageElement && el.dataset.imageAnimated === 'true') {
                                  // Keep animated images visible
                                  imageElement.classList.remove('image-slide-right-initial', 'image-slide-left-initial');
                                  imageElement.classList.add('image-slide-in-view');
                                }
                                
                                if (containerElement && el.dataset.imageAnimated !== 'true') {
                                  containerElement.classList.add('image-container-slide-animate');
                                  containerElement.classList.add(isEven ? 'image-container-slide-right-initial' : 'image-container-slide-left-initial');
                                } else if (containerElement && el.dataset.imageAnimated === 'true') {
                                  // Keep animated containers visible
                                  containerElement.classList.remove('image-container-slide-right-initial', 'image-container-slide-left-initial');
                                  containerElement.classList.add('image-container-slide-in-view');
                                }
                              }, 50);
                            }
                          }}
                          data-image-index={index}
                        >
                          <div className="image-container relative overflow-hidden shadow-lg h-[45vh] group cursor-pointer hover:shadow-xl transition-all duration-300 scroll-hover-container">
                            <LazyImage
                              src={place.images && place.images.length > 0 ? place.images[0] : "/sikkim-lake.jpg"}
                              alt={place.name}
                              className="w-full h-full object-cover object-center scroll-hover-image"
                              style={{ objectPosition: 'center center' }}
                              fallbackSrc="/nathula-pass.jpg"
                            />
                          </div>
                            {/* Region Text */}
                            <div className="absolute top-4 right-4">
                              <span className="text-white text-lg px-4 py-2 flex items-center gap-2 font-medium">
                                <MapPin className="w-5 h-5" />
                                {place.region} Sikkim
                              </span>
                            </div>
                        </div>

                        {/* Text Section */}
                        <div className={`flex items-center justify-start p-2 md:p-4 lg:p-6 ${isEven ? 'order-2 md:col-span-2' : 'order-1 md:col-span-2'}`}>
                          <div className="max-w-sm lg:max-w-lg space-y-1 lg:space-y-2">
                            {/* Category Badge */}
                            <div className="mb-2 lg:mb-3">
                              <Badge 
                                className="text-xs lg:text-sm px-0 py-1 lg:py-1.5 flex items-center gap-1 w-fit text-blue-500 font-bold bg-transparent border-none shadow-none"
                              >
                                {place.category}
                              </Badge>
                            </div>

                            {/* Title */}
                            <h2 className={`font-serif text-base md:text-lg lg:text-xl font-bold leading-tight mb-2 lg:mb-3 ${
                              isEven ? 'text-foreground' : 'text-white'
                            }`}>
                              {place.name}
                            </h2>

                            {/* Elevation */}
                            {place.elevation && (
                              <div className={`flex items-center gap-1.5 text-xs lg:text-sm mb-2 lg:mb-3 ${
                                isEven ? 'text-muted-foreground' : 'text-white/80'
                              }`}>
                                <Mountain className="w-3 h-3 lg:w-4 lg:h-4" />
                                <span className="font-medium">{place.elevation.toLocaleString()} ft elevation</span>
                              </div>
                            )}

                            {/* Description */}
                            <p className={`text-xs lg:text-sm leading-relaxed mb-3 lg:mb-4 ${
                              isEven ? 'text-muted-foreground' : 'text-white/90'
                            }`}>
                              {place.description}
                            </p>

                            {/* Action Button */}
                            <div className="mt-2 lg:mt-3">
                              <Button
                                size="sm"
                                className="text-sm px-0 py-1.5 font-bold text-red-500 hover:text-red-400 bg-transparent hover:bg-transparent border-none shadow-none transition-colors duration-200"
                              >
                                Explore {place.name} →
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
