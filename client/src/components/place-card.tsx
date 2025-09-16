import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Mountain, Eye } from "lucide-react";
import LazyImage from "@/components/ui/lazy-image";
import { TouristPlace } from "@shared/schema";

interface PlaceCardProps {
  place: TouristPlace;
}

export default function PlaceCard({ place }: PlaceCardProps) {
  const handleViewDetails = () => {
    // TODO: Implement place details modal or navigation
    console.log("View place details:", place.id);
  };

  // Function to consistently select one of the two images based on place ID
  const getRandomImage = () => {
    const images = ["/sikkim-lake.jpg", "/sikkim-town.webp"];
    // Use place ID to determine which image to show (consistent selection)
    const hash = place.id.split('').reduce((a, b) => { a = ((a << 5) - a) + b.charCodeAt(0); return a & a; }, 0);
    return images[Math.abs(hash) % images.length];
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

  const getCategoryIcon = (category: string) => {
    const icons = {
      "Nature": "🏔️",
      "Religious": "🏛️",
      "Adventure": "🎯", 
      "Heritage": "🏛️"
    };
    return icons[category as keyof typeof icons] || "📍";
  };

  const getRegionColor = (region: string) => {
    const colors = {
      "East": "bg-secondary/10 text-secondary",
      "West": "bg-accent/10 text-accent",
      "North": "bg-primary/10 text-primary",
      "South": "bg-destructive/10 text-destructive"
    };
    return colors[region as keyof typeof colors] || "bg-muted/10 text-muted-foreground";
  };

  return (
    <Card className="bg-card rounded-xl shadow-lg overflow-hidden card-hover group relative">
      {/* Image */}
      <div className="aspect-[4/3] overflow-hidden">
        <LazyImage
          src={getRandomImage()}
          alt={place.name}
          className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-300"
          style={{ objectPosition: 'center center' }}
          data-testid={`place-image-${place.id}`}
          fallbackSrc="/sikkim-town.webp"
        />
      </div>

      {/* Content */}
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <Badge 
            className={`text-sm font-medium flex items-center gap-1 ${getCategoryColor(place.category)}`}
            data-testid={`place-category-${place.id}`}
          >
            <span>{getCategoryIcon(place.category)}</span>
            {place.category}
          </Badge>
          {place.elevation && (
            <Badge 
              variant="secondary" 
              className="text-sm"
              data-testid={`place-elevation-${place.id}`}
            >
              <Mountain className="w-3 h-3 mr-1" />
              {place.elevation.toLocaleString()} ft
            </Badge>
          )}
        </div>

        {/* Title */}
        <h3 
          className="font-serif font-bold text-xl text-foreground mb-2 line-clamp-2"
          data-testid={`place-name-${place.id}`}
        >
          {place.name}
        </h3>

        {/* Description */}
        <p 
          className="text-muted-foreground text-sm mb-4 line-clamp-3"
          data-testid={`place-description-${place.id}`}
        >
          {place.description}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center text-sm text-muted-foreground">
            <MapPin className="w-4 h-4 mr-1" />
            <Badge 
              className={`text-xs ${getRegionColor(place.region)}`}
              data-testid={`place-region-${place.id}`}
            >
              {place.region} Sikkim
            </Badge>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleViewDetails}
            className="text-primary hover:text-primary/80 font-semibold p-0 h-auto hover:bg-transparent"
            data-testid={`place-details-${place.id}`}
          >
            <Eye className="w-4 h-4 mr-1" />
            Explore →
          </Button>
        </div>


        {/* Additional Info */}
        <div className="flex items-center justify-between text-xs text-muted-foreground mt-3 pt-3 border-t border-border">
          <span>
            <MapPin className="w-3 h-3 inline mr-1" />
            {place.latitude}, {place.longitude}
          </span>
          {place.elevation && (
            <span className="text-primary font-medium">
              {place.elevation.toLocaleString()}' elevation
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
