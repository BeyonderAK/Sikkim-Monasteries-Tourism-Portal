import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Camera } from "lucide-react";
import GalleryLightbox from "@/components/gallery-lightbox";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { GalleryImage } from "@shared/schema";
import { GALLERY_CATEGORIES } from "@/lib/constants";

export default function Gallery() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);

  const { data: images, isLoading } = useQuery<GalleryImage[]>({
    queryKey: ["/api/gallery"],
  });

  // Filter images based on search and category
  const filteredImages = images?.filter(image => {
    const matchesSearch = image.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         image.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         image.location?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || image.category === selectedCategory;
    return matchesSearch && matchesCategory;
  }) || [];

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Monasteries": return "🏛️";
      case "Nature": return "🏔️";
      case "Festivals": return "🎭";
      case "Culture": return "🎨";
      default: return "📸";
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Monasteries": return "bg-accent/10 text-accent";
      case "Nature": return "bg-primary/10 text-primary";
      case "Festivals": return "bg-secondary/10 text-secondary";
      case "Culture": return "bg-destructive/10 text-destructive";
      default: return "bg-muted/10 text-muted-foreground";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary/20 to-accent/20 py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-serif font-bold text-4xl md:text-6xl text-foreground mb-6">
            Visual Journey Through Sikkim
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Immerse yourself in the captivating beauty of Sikkim's monasteries, landscapes, 
            festivals, and cultural heritage through our curated photo gallery.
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
                placeholder="Search images..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="gallery-search"
              />
            </div>

            <div className="flex items-center gap-2">
              <Camera className="w-5 h-5 text-muted-foreground" />
              <span className="text-muted-foreground">
                {isLoading ? "Loading..." : `${filteredImages.length} images`}
              </span>
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2 mb-4">
            <Button
              variant={selectedCategory === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(null)}
              data-testid="filter-all-categories"
            >
              All Categories
            </Button>
            {GALLERY_CATEGORIES.map(category => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className="flex items-center gap-2"
                data-testid={`filter-category-${category.toLowerCase()}`}
              >
                <span>{getCategoryIcon(category)}</span>
                {category}
              </Button>
            ))}
          </div>

          {/* Active Filter */}
          {selectedCategory && (
            <Badge className="mb-4" variant="secondary">
              <span className="mr-2">{getCategoryIcon(selectedCategory)}</span>
              {selectedCategory}
            </Badge>
          )}
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <LoadingSpinner size="lg" />
            </div>
          ) : filteredImages.length === 0 ? (
            <div className="text-center py-20">
              <Filter className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-2xl font-semibold text-foreground mb-2">
                No images found
              </h3>
              <p className="text-muted-foreground">
                Try adjusting your search or filter criteria.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredImages.map((image, index) => (
                <div
                  key={image.id}
                  className="group cursor-pointer overflow-hidden rounded-xl bg-card shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105"
                  onClick={() => setSelectedImage(image)}
                  data-testid={`gallery-image-${index}`}
                >
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={image.imageUrl}
                      alt={image.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Badge 
                        className={`text-xs ${getCategoryColor(image.category)}`}
                        variant="secondary"
                      >
                        <span className="mr-1">{getCategoryIcon(image.category)}</span>
                        {image.category}
                      </Badge>
                      {image.location && (
                        <Badge variant="outline" className="text-xs">
                          📍 {image.location}
                        </Badge>
                      )}
                    </div>
                    <h3 className="font-semibold text-foreground text-sm mb-1 line-clamp-2">
                      {image.title}
                    </h3>
                    {image.description && (
                      <p className="text-muted-foreground text-xs line-clamp-2">
                        {image.description}
                      </p>
                    )}
                    {image.photographer && (
                      <p className="text-muted-foreground text-xs mt-2">
                        📷 {image.photographer}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      <GalleryLightbox
        image={selectedImage}
        images={filteredImages}
        isOpen={!!selectedImage}
        onClose={() => setSelectedImage(null)}
        onNext={(nextImage) => setSelectedImage(nextImage)}
        onPrevious={(prevImage) => setSelectedImage(prevImage)}
      />
    </div>
  );
}
