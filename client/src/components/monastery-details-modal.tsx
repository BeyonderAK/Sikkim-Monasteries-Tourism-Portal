import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, MapPin, Star, Eye, Calendar, Users, Compass, Heart } from "lucide-react";
import { Monastery } from "@shared/schema";
import { useState } from "react";

interface MonasteryDetailsModalProps {
  monastery: Monastery;
  trigger: React.ReactNode;
}

export default function MonasteryDetailsModal({ monastery, trigger }: MonasteryDetailsModalProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const getRegionColor = (region: string) => {
    const colors = {
      "East": "bg-secondary/10 text-secondary border-secondary/20",
      "West": "bg-accent/10 text-accent border-accent/20",
      "North": "bg-primary/10 text-primary border-primary/20",
      "South": "bg-destructive/10 text-destructive border-destructive/20"
    };
    return colors[region as keyof typeof colors] || "bg-muted/10 text-muted-foreground border-border";
  };

  const images = monastery.images && monastery.images.length > 0 
    ? monastery.images 
    : ["https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"];

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-4">
          <div className="flex items-center justify-between">
            <DialogTitle className="font-serif text-2xl md:text-3xl text-foreground">
              {monastery.name}
            </DialogTitle>
            <Badge className={`${getRegionColor(monastery.region)} font-medium`}>
              {monastery.region} Sikkim
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-[16/9] overflow-hidden rounded-lg">
              <img
                src={images[selectedImageIndex]}
                alt={`${monastery.name} - Image ${selectedImageIndex + 1}`}
                className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
              />
            </div>
            
            {images.length > 1 && (
              <div className="flex space-x-2 overflow-x-auto pb-2">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`flex-shrink-0 w-20 h-16 rounded-md overflow-hidden border-2 transition-all duration-200 ${
                      index === selectedImageIndex 
                        ? 'border-primary shadow-lg' 
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Main Information */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Description */}
            <div className="space-y-4">
              <h3 className="font-serif text-xl text-foreground flex items-center">
                <Heart className="w-5 h-5 mr-2 text-primary" />
                About This Sacred Place
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {monastery.description}
              </p>
            </div>

            {/* Details Cards */}
            <div className="space-y-4">
              <Card className="card-hover">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3 mb-2">
                    <Clock className="w-5 h-5 text-primary" />
                    <h4 className="font-semibold text-foreground">Visiting Hours</h4>
                  </div>
                  <p className="text-muted-foreground ml-8">{monastery.visitingHours}</p>
                </CardContent>
              </Card>

              <Card className="card-hover">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3 mb-2">
                    <MapPin className="w-5 h-5 text-primary" />
                    <h4 className="font-semibold text-foreground">Location</h4>
                  </div>
                  <p className="text-muted-foreground ml-8">
                    Latitude: {monastery.latitude}<br />
                    Longitude: {monastery.longitude}
                  </p>
                </CardContent>
              </Card>

              <Card className="card-hover">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3 mb-2">
                    <Compass className="w-5 h-5 text-primary" />
                    <h4 className="font-semibold text-foreground">Region</h4>
                  </div>
                  <p className="text-muted-foreground ml-8">{monastery.region} Sikkim</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Rating Section */}
          <Card className="card-hover bg-gradient-to-r from-primary/5 to-secondary/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Users className="w-6 h-6 text-primary" />
                  <div>
                    <h4 className="font-semibold text-foreground">Traveler Rating</h4>
                    <p className="text-sm text-muted-foreground">Based on visitor experiences</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="flex text-secondary">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-current" />
                    ))}
                  </div>
                  <span className="text-lg font-bold text-foreground">5.0</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button 
              className="btn-travel-hover flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
              onClick={() => window.open(`https://maps.google.com?q=${monastery.latitude},${monastery.longitude}`, '_blank')}
            >
              <MapPin className="w-4 h-4 mr-2" />
              View on Maps
            </Button>
            <Button 
              variant="outline" 
              className="btn-travel-hover flex-1 border-primary text-primary hover:bg-primary/10"
              onClick={() => {
                const text = `Check out ${monastery.name} in ${monastery.region} Sikkim! ${monastery.description}`;
                navigator.share?.({ title: monastery.name, text }) || 
                navigator.clipboard?.writeText(`${monastery.name} - ${text}`);
              }}
            >
              <Heart className="w-4 h-4 mr-2" />
              Share This Place
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}