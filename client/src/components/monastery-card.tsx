import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, MapPin, Star, Eye } from "lucide-react";
import LazyImage from "@/components/ui/lazy-image";
import { Monastery } from "@shared/schema";
import MonasteryDetailsModal from "@/components/monastery-details-modal";

interface MonasteryCardProps {
  monastery: Monastery;
}

export default function MonasteryCard({ monastery }: MonasteryCardProps) {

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
    <Card className="card-hover group border border-border bg-card overflow-hidden">
      {/* Image */}
      <div className="aspect-[4/3] overflow-hidden relative">
        <LazyImage
          src={monastery.images?.[0] || "https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"}
          alt={monastery.name}
          className="w-full h-full object-cover"
          data-testid={`monastery-image-${monastery.id}`}
          fallbackSrc="/sikkim-lake.jpg"
        />
        {/* New hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#05152e]/90 via-[#05152e]/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      </div>

      {/* Content */}
      <CardContent className="p-6 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <Badge 
            className={`text-sm font-medium ${getRegionColor(monastery.region)}`}
            data-testid={`monastery-region-${monastery.id}`}
          >
            {monastery.region} Sikkim
          </Badge>
          <div className="flex text-secondary">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-current" />
            ))}
          </div>
        </div>

        {/* Title */}
        <h3 
          className="font-serif font-bold text-xl text-foreground mb-2 line-clamp-2"
          data-testid={`monastery-name-${monastery.id}`}
        >
          {monastery.name}
        </h3>

        {/* Description */}
        <p 
          className="text-muted-foreground text-sm mb-4 line-clamp-3"
          data-testid={`monastery-description-${monastery.id}`}
        >
          {monastery.description}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center text-muted-foreground">
            <Clock className="w-4 h-4 mr-1" />
            <span data-testid={`monastery-hours-${monastery.id}`}>
              {monastery.visitingHours}
            </span>
          </div>
          
          <MonasteryDetailsModal 
            monastery={monastery}
            trigger={
              <Button
                variant="ghost"
                size="sm"
                className="text-primary hover:text-primary/80 font-semibold p-0 h-auto hover:bg-transparent"
                data-testid={`monastery-details-${monastery.id}`}
              >
                <Eye className="w-4 h-4 mr-1" />
                View Details →
              </Button>
            }
          />
        </div>

        {/* Featured Badge */}
        {monastery.featured && (
          <Badge 
            className="absolute top-4 left-4 bg-secondary/90 text-secondary-foreground backdrop-blur-sm"
            data-testid={`monastery-featured-${monastery.id}`}
          >
            Featured
          </Badge>
        )}

        {/* Location Info */}
        <div className="flex items-center text-xs text-muted-foreground mt-3 pt-3 border-t border-border">
          <MapPin className="w-3 h-3 mr-1" />
          <span>Lat: {monastery.latitude}, Lng: {monastery.longitude}</span>
        </div>
      </CardContent>
    </Card>
  );
}
