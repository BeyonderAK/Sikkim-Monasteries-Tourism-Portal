import { useEffect, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, ChevronLeft, ChevronRight, Download, Share2 } from "lucide-react";
import { GalleryImage } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface GalleryLightboxProps {
  image: GalleryImage | null;
  images: GalleryImage[];
  isOpen: boolean;
  onClose: () => void;
  onNext: (image: GalleryImage) => void;
  onPrevious: (image: GalleryImage) => void;
}

export default function GalleryLightbox({
  image,
  images,
  isOpen,
  onClose,
  onNext,
  onPrevious
}: GalleryLightboxProps) {
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const currentIndex = image ? images.findIndex(img => img.id === image.id) : -1;
  const hasNext = currentIndex < images.length - 1;
  const hasPrevious = currentIndex > 0;

  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      
      switch (e.key) {
        case "Escape":
          onClose();
          break;
        case "ArrowLeft":
          if (hasPrevious) {
            onPrevious(images[currentIndex - 1]);
          }
          break;
        case "ArrowRight":
          if (hasNext) {
            onNext(images[currentIndex + 1]);
          }
          break;
      }
    };

    document.addEventListener("keydown", handleKeydown);
    return () => document.removeEventListener("keydown", handleKeydown);
  }, [isOpen, currentIndex, hasNext, hasPrevious, onClose, onNext, onPrevious, images]);

  const handleShare = async () => {
    if (!image) return;
    
    try {
      if (navigator.share) {
        await navigator.share({
          title: image.title,
          text: image.description || `Check out this image from ${image.location}`,
          url: image.imageUrl
        });
      } else {
        await navigator.clipboard.writeText(image.imageUrl);
        toast({
          title: "Link copied to clipboard",
          description: "You can now share this image URL",
        });
      }
    } catch (error) {
      toast({
        title: "Sharing failed",
        description: "Unable to share this image",
        variant: "destructive",
      });
    }
  };

  const handleDownload = () => {
    if (!image) return;
    
    const link = document.createElement("a");
    link.href = image.imageUrl;
    link.download = `${image.title.replace(/\s+/g, "_")}.jpg`;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      "Monasteries": "bg-accent/10 text-accent",
      "Nature": "bg-primary/10 text-primary", 
      "Festivals": "bg-secondary/10 text-secondary",
      "Culture": "bg-destructive/10 text-destructive"
    };
    return colors[category as keyof typeof colors] || "bg-muted/10 text-muted-foreground";
  };

  const getCategoryIcon = (category: string) => {
    const icons = {
      "Monasteries": "🏛️",
      "Nature": "🏔️",
      "Festivals": "🎭",
      "Culture": "🎨"
    };
    return icons[category as keyof typeof icons] || "📸";
  };

  if (!image) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="gallery-overlay max-w-none w-screen h-screen p-0 bg-black/95 border-0">
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-50 bg-gradient-to-b from-black/50 to-transparent p-6">
          <div className="flex items-center justify-between text-white">
            <div className="flex items-center gap-4">
              <Badge className={`${getCategoryColor(image.category)} backdrop-blur-sm`}>
                <span className="mr-1">{getCategoryIcon(image.category)}</span>
                {image.category}
              </Badge>
              <span className="text-sm opacity-75">
                {currentIndex + 1} of {images.length}
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleShare}
                className="text-white hover:bg-white/20"
                data-testid="share-image"
              >
                <Share2 className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDownload}
                className="text-white hover:bg-white/20"
                data-testid="download-image"
              >
                <Download className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="text-white hover:bg-white/20"
                data-testid="close-lightbox"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Image Container */}
        <div className="flex items-center justify-center w-full h-full p-20">
          {/* Previous Button */}
          {hasPrevious && (
            <Button
              variant="ghost"
              size="lg"
              onClick={() => onPrevious(images[currentIndex - 1])}
              className="absolute left-4 text-white hover:bg-white/20 z-40"
              data-testid="previous-image"
            >
              <ChevronLeft className="w-8 h-8" />
            </Button>
          )}

          {/* Main Image */}
          <div className="relative max-w-full max-h-full">
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
              </div>
            )}
            <img
              src={image.imageUrl}
              alt={image.title}
              className={`gallery-image rounded-lg shadow-2xl transition-opacity ${
                isLoading ? "opacity-0" : "opacity-100"
              }`}
              onLoad={() => setIsLoading(false)}
              onError={() => setIsLoading(false)}
              data-testid="lightbox-image"
              loading="eager"
              decoding="async"
            />
          </div>

          {/* Next Button */}
          {hasNext && (
            <Button
              variant="ghost"
              size="lg"
              onClick={() => onNext(images[currentIndex + 1])}
              className="absolute right-4 text-white hover:bg-white/20 z-40"
              data-testid="next-image"
            >
              <ChevronRight className="w-8 h-8" />
            </Button>
          )}
        </div>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 z-50 bg-gradient-to-t from-black/50 to-transparent p-6">
          <div className="text-center text-white">
            <h2 className="text-2xl font-bold mb-2" data-testid="lightbox-title">
              {image.title}
            </h2>
            
            {image.description && (
              <p className="text-lg opacity-90 mb-3" data-testid="lightbox-description">
                {image.description}
              </p>
            )}
            
            <div className="flex items-center justify-center gap-6 text-sm opacity-75">
              {image.location && (
                <span className="flex items-center gap-1">
                  📍 {image.location}
                </span>
              )}
              
              {image.photographer && (
                <span className="flex items-center gap-1">
                  📷 {image.photographer}
                </span>
              )}
              
              <span className="flex items-center gap-1">
                📅 {new Date(image.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
