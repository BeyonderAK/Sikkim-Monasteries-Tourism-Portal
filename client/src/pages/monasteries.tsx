import { useState, useEffect, useRef, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, MapPin, Mountain } from "lucide-react";
import LoadingSpinner from "@/components/ui/loading-spinner";
import InteractiveMap from "@/components/interactive-map";
import LazyImage from "@/components/ui/lazy-image";
import { Monastery } from "@shared/schema";
import { REGIONS } from "@/lib/constants";

// Monastery-specific categories - only meaningful categories for religious sites
const MONASTERY_CATEGORIES = ['Religious', 'Heritage'];
import sv1Video from "@assets/sv-1_1757108634334.mp4";
import filterBgImage from "@assets/s1_1757608455490.jpg";

export default function Monasteries() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const monasteryRowsRef = useRef<(HTMLElement | null)[]>([]);
  const imageContainersRef = useRef<(HTMLElement | null)[]>([]);
  const lastScrollY = useRef(0);
  const preloadedImages = useRef(new Set<string>());
  const cursorPositionRef = useRef({ x: 0, y: 0 });
  const scrollYRef = useRef(0);
  const filterSectionRef = useRef<HTMLDivElement>(null);

  const { data: monasteries, isLoading } = useQuery<Monastery[]>({
    queryKey: ["/api/monasteries"],
  });

  // Filter monasteries based on search, region, and category (memoized for stable dependencies)
  const filteredMonasteries = useMemo(() => {
    return monasteries?.filter(monastery => {
      const matchesSearch = monastery.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           monastery.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRegion = !selectedRegion || monastery.region === selectedRegion;
      // Monasteries can be both Religious and Heritage - they are spiritual sites with historical significance
      const monasteryCategories = ["Religious", "Heritage"];
      const matchesCategory = !selectedCategory || monasteryCategories.includes(selectedCategory);
      return matchesSearch && matchesRegion && matchesCategory;
    }) || [];
  }, [monasteries, searchQuery, selectedRegion, selectedCategory]);

  // Track cursor position and apply hover effects during scroll - using refs for performance
  useEffect(() => {
    let rafId: number;
    let scrollRafId: number;
    let scrollThrottle: number;

    const updateHoverEffects = () => {
      const images = document.querySelectorAll('.scroll-hover-image') as NodeListOf<HTMLImageElement>;
      
      images.forEach((img) => {
        const rect = img.getBoundingClientRect();
        const isUnderCursor = 
          cursorPositionRef.current.x >= rect.left && 
          cursorPositionRef.current.x <= rect.right && 
          cursorPositionRef.current.y >= rect.top && 
          cursorPositionRef.current.y <= rect.bottom;
        
        if (isUnderCursor) {
          img.classList.add('scroll-hover-active');
        } else {
          img.classList.remove('scroll-hover-active');
        }
      });
    };

    const handleMouseMove = (e: MouseEvent) => {
      cursorPositionRef.current = { x: e.clientX, y: e.clientY };
      
      // Throttle hover effect updates on mouse move
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        updateHoverEffects();
      });
    };

    const handleScroll = () => {
      // Throttle scroll updates for better performance
      if (scrollThrottle) return;
      
      scrollThrottle = requestAnimationFrame(() => {
        scrollYRef.current = window.scrollY;
        
        // Update parallax background position via DOM ref for performance
        if (filterSectionRef.current) {
          const parallaxY = Math.min(Math.max(30 + (scrollYRef.current * 0.2), 0), 70);
          filterSectionRef.current.style.backgroundPosition = `center ${parallaxY}%`;
        }
        
        // Update hover effects during scroll
        if (scrollRafId) cancelAnimationFrame(scrollRafId);
        scrollRafId = requestAnimationFrame(() => {
          updateHoverEffects();
        });
        
        scrollThrottle = 0;
      });
    };

    // Initial hover check
    updateHoverEffects();
    
    // Set initial parallax position
    if (filterSectionRef.current) {
      filterSectionRef.current.style.backgroundPosition = 'center 30%';
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
      if (scrollRafId) cancelAnimationFrame(scrollRafId);
      if (scrollThrottle) cancelAnimationFrame(scrollThrottle);
    };
  }, []); // Empty dependency array - register listeners only once

  // Intersection Observer for monastery row animations (one-time only)
  useEffect(() => {
    if (!filteredMonasteries?.length) return;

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
      (monasteryRowsRef.current.filter(Boolean) as HTMLElement[]).forEach((row) => {
        observer.observe(row);
      });
    }, 100);

    return () => {
      observer.disconnect();
    };
  }, [filteredMonasteries]);

  // Enhanced Intersection Observer for image animations (one-time only)
  useEffect(() => {
    if (!filteredMonasteries?.length) return;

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
  }, [filteredMonasteries]);

  // Helper functions for categories (treating all monasteries as Religious)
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
    if (filteredMonasteries.length > 0) {
      // Preload first 8 images with high priority for the first 4
      filteredMonasteries.slice(0, 8).forEach((monastery, index) => {
        if (monastery.images && monastery.images.length > 0) {
          const priority = index < 4 ? 'high' : 'low';
          preloadImage(monastery.images[0], priority);
          
          // Also preload second image for first 3 monasteries
          if (index < 3 && monastery.images.length > 1) {
            preloadImage(monastery.images[1], priority);
          }
        }
      });
      
      // Background preload additional images after a short delay
      const backgroundPreload = setTimeout(() => {
        filteredMonasteries.slice(8, 16).forEach(monastery => {
          if (monastery.images && monastery.images.length > 0) {
            preloadImage(monastery.images[0], 'low');
          }
        });
        
        // Second wave of preloading for even better UX
        setTimeout(() => {
          filteredMonasteries.slice(16, 24).forEach(monastery => {
            if (monastery.images && monastery.images.length > 0) {
              preloadImage(monastery.images[0], 'low');
            }
          });
        }, 2000);
      }, 500); // Reduced delay for faster background loading
      
      return () => clearTimeout(backgroundPreload);
    }
  }, [filteredMonasteries]);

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

      {/* Professional Filters Section */}
      <section 
        ref={filterSectionRef}
        className="py-6 bg-cover bg-center bg-no-repeat border-b border-gray-200 relative overflow-hidden"
        style={{
          backgroundImage: `url(${filterBgImage})`,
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
                  placeholder="Search monasteries..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-10 border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  data-testid="monastery-search"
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
                  {MONASTERY_CATEGORIES.map(category => (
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
                  {isLoading ? "Loading monasteries..." : `${filteredMonasteries.length} monasteries found`}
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
            // Alternating layout - image left/right alternating with text
            <div className="space-y-6">
              {filteredMonasteries.map((monastery, index) => {
                const isEven = index % 2 === 0;
                const monasteryCategory = "Religious"; // Default category for monasteries
                
                return (
                  <section 
                    key={monastery.id} 
                    ref={(el) => {
                      monasteryRowsRef.current[index] = el;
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
                          <div className="image-container h-full min-h-[30vh] rounded-xl overflow-hidden shadow-2xl group relative">
                            <LazyImage
                              src={monastery.images?.[0] || "https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"}
                              alt={monastery.name}
                              className="scroll-hover-image w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-105"
                              data-testid={`monastery-image-${monastery.id}`}
                              fallbackSrc="/sikkim-lake.jpg"
                            />
                            {/* Gradient overlay */}
                            <div className={`absolute inset-0 bg-gradient-to-br opacity-20 transition-opacity duration-500 group-hover:opacity-40 ${
                              isEven ? 'from-blue-500/20 to-purple-600/20' : 'from-orange-500/20 to-red-600/20'
                            }`}></div>
                          </div>
                        </div>

                        {/* Content Section */}
                        <div className={`p-8 flex flex-col justify-center ${isEven ? 'order-2 md:col-span-2' : 'order-1 md:col-span-2'}`}>
                          <div className="space-y-6">
                            {/* Category and Region */}
                            <div className="flex flex-wrap items-center gap-3">
                              <Badge 
                                className={`text-sm font-medium flex items-center gap-1 ${getCategoryColor(monasteryCategory)}`}
                                data-testid={`monastery-category-${monastery.id}`}
                              >
                                <span className="text-sm">{getCategoryIcon(monasteryCategory)}</span>
                                {monasteryCategory}
                              </Badge>
                              <Badge 
                                variant="outline" 
                                className={`text-sm font-medium ${
                                  isEven ? 'border-gray-300 text-gray-600' : 'border-gray-500 text-gray-300'
                                }`}
                                data-testid={`monastery-region-${monastery.id}`}
                              >
                                <MapPin className="w-3 h-3 mr-1" />
                                {monastery.region} Sikkim
                              </Badge>
                            </div>

                            {/* Title */}
                            <h2 
                              className={`font-serif font-bold text-4xl leading-tight ${
                                isEven ? 'text-gray-900' : 'text-white'
                              }`}
                              data-testid={`monastery-name-${monastery.id}`}
                            >
                              {monastery.name}
                            </h2>

                            {/* Description */}
                            <p 
                              className={`text-lg leading-relaxed ${
                                isEven ? 'text-gray-600' : 'text-gray-300'
                              }`}
                              data-testid={`monastery-description-${monastery.id}`}
                            >
                              {monastery.description}
                            </p>

                            {/* Visiting Hours */}
                            <div className={`text-sm ${
                              isEven ? 'text-gray-500' : 'text-gray-400'
                            }`}>
                              <strong>Visiting Hours:</strong> {monastery.visitingHours}
                            </div>

                            {/* Action Button */}
                            <div className="pt-2">
                              <Button 
                                variant={isEven ? "default" : "secondary"}
                                size="lg"
                                className="px-8 py-3 text-base font-medium transition-all duration-300 hover:scale-105"
                                onClick={() => {
                                  // TODO: Implement monastery details modal or navigation
                                  console.log("View monastery details:", monastery.id);
                                }}
                              >
                                Explore Monastery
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
