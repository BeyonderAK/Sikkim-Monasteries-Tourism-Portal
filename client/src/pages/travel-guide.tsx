import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, 
  Clock, 
  Plane, 
  Train, 
  Car, 
  Cloud, 
  Thermometer, 
  Wind,
  FileText,
  Backpack,
  Camera,
  Heart
} from "lucide-react";
import LoadingSpinner from "@/components/ui/loading-spinner";
import WeatherWidget from "@/components/weather-widget";
import { WeatherData } from "@/types";

interface Itinerary {
  title: string;
  duration: string;
  color: string;
  days: Array<{
    day: string;
    title: string;
    description: string;
  }>;
}

export default function TravelGuide() {
  const { data: weather, isLoading: weatherLoading } = useQuery<WeatherData>({
    queryKey: ["/api/weather"],
  });

  const itineraries: Itinerary[] = [
    {
      title: "Spiritual Retreat",
      duration: "3 Days",
      color: "primary",
      days: [
        {
          day: "Day 1",
          title: "Gangtok - Rumtek Monastery",
          description: "Visit the largest monastery, explore traditional architecture and attend morning prayers"
        },
        {
          day: "Day 2", 
          title: "Tsomgo Lake - Nathu La Pass",
          description: "Sacred lake visit and border pass experience with breathtaking mountain views"
        },
        {
          day: "Day 3",
          title: "Enchey Monastery - Local Culture",
          description: "Morning prayers, cultural immersion, and exploring local markets"
        }
      ]
    },
    {
      title: "Complete Experience",
      duration: "5 Days",
      color: "secondary",
      days: [
        {
          day: "Day 1-2",
          title: "East Sikkim Exploration", 
          description: "Gangtok, Rumtek Monastery, Tsomgo Lake, Nathu La Pass"
        },
        {
          day: "Day 3-4",
          title: "West Sikkim Journey",
          description: "Pelling, Pemayangtse Monastery, Tashiding, Rabdentse Ruins"
        },
        {
          day: "Day 5",
          title: "Cultural Immersion",
          description: "Local festivals, handicrafts, traditional cuisine, and shopping"
        }
      ]
    },
    {
      title: "Adventure & Spirituality",
      duration: "7 Days",
      color: "accent",
      days: [
        {
          day: "Day 1-3",
          title: "East & South Circuit",
          description: "Complete monastery tour and cultural sites exploration"
        },
        {
          day: "Day 4-5",
          title: "West Sikkim Adventures",
          description: "Monastery visits, nature treks, waterfalls, and scenic viewpoints"
        },
        {
          day: "Day 6-7", 
          title: "North Sikkim Expedition",
          description: "Yumthang Valley, hot springs, alpine lakes, and mountain expeditions"
        }
      ]
    }
  ];

  const bestTimes = [
    {
      season: "Spring (March - May)",
      color: "primary",
      description: "Clear mountain views, rhododendron blooms, pleasant weather"
    },
    {
      season: "Post-monsoon (October - December)", 
      color: "secondary",
      description: "Crystal clear views, dry weather, perfect for photography"
    }
  ];

  const transportOptions = [
    {
      icon: Plane,
      title: "By Air",
      description: "Bagdogra Airport (124 km from Gangtok)",
      details: "Daily flights from major cities. Shared taxis available to Gangtok (3-4 hours)"
    },
    {
      icon: Train,
      title: "By Train", 
      description: "New Jalpaiguri (148 km from Gangtok)",
      details: "Well-connected railway station. Pre-paid taxis and buses available"
    },
    {
      icon: Car,
      title: "By Road",
      description: "Well-connected by NH10 from major cities",
      details: "Regular bus services from Kolkata, Darjeeling, and Siliguri"
    }
  ];

  const essentialTips = [
    {
      icon: FileText,
      title: "Required Permits",
      items: [
        "Inner Line Permit for North & East Sikkim",
        "Protected Area Permit for restricted areas", 
        "Valid ID proof (Aadhaar/Passport)",
        "Permits available online or at entry points"
      ]
    },
    {
      icon: Backpack,
      title: "What to Pack",
      items: [
        "Warm clothes (layered clothing recommended)",
        "Comfortable trekking shoes with good grip",
        "Sunscreen and sunglasses (high altitude)",
        "First aid kit and personal medications"
      ]
    },
    {
      icon: Camera,
      title: "Photography Tips",
      items: [
        "Respect photography rules in monasteries",
        "Golden hour shots at sunrise and sunset",
        "Carry extra batteries (cold weather drains quickly)",
        "Ask permission before photographing locals"
      ]
    },
    {
      icon: Heart,
      title: "Cultural Etiquette",
      items: [
        "Remove shoes before entering monasteries",
        "Dress modestly and respectfully",
        "Maintain silence during prayers",
        "Don't point feet towards Buddha statues"
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-secondary/20 to-primary/20 py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-serif font-bold text-4xl md:text-6xl text-foreground mb-6">
            Plan Your Sacred Journey
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Everything you need to know for an unforgettable spiritual and cultural experience 
            in the mystical land of Sikkim.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Itineraries - Main Content */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Suggested Itineraries */}
              <Card>
                <CardHeader>
                  <CardTitle className="font-serif text-2xl">Suggested Itineraries</CardTitle>
                </CardHeader>
                <CardContent className="space-y-8">
                  {itineraries.map((itinerary, index) => (
                    <div key={index} className={`border-l-4 border-${itinerary.color} pl-6`}>
                      <div className="flex items-center gap-3 mb-4">
                        <h3 className="font-semibold text-lg text-foreground">
                          {itinerary.title}
                        </h3>
                        <Badge className={`bg-${itinerary.color}/10 text-${itinerary.color}`}>
                          {itinerary.duration}
                        </Badge>
                      </div>
                      <div className="space-y-4">
                        {itinerary.days.map((day, dayIndex) => (
                          <div key={dayIndex} className="flex items-start space-x-3">
                            <div className={`bg-${itinerary.color} text-${itinerary.color}-foreground w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0`}>
                              {dayIndex + 1}
                            </div>
                            <div>
                              <h4 className="font-medium text-foreground mb-1">{day.title}</h4>
                              <p className="text-muted-foreground text-sm">{day.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Essential Tips */}
              <Card>
                <CardHeader>
                  <CardTitle className="font-serif text-2xl">Essential Travel Tips</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    {essentialTips.map((tip, index) => (
                      <div key={index} className="space-y-3">
                        <h4 className="font-semibold text-foreground flex items-center gap-2">
                          <tip.icon className="w-5 h-5 text-primary" />
                          {tip.title}
                        </h4>
                        <ul className="space-y-2">
                          {tip.items.map((item, itemIndex) => (
                            <li key={itemIndex} className="text-sm text-muted-foreground flex items-start gap-2">
                              <span className="text-primary font-bold mt-1">•</span>
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar Content */}
            <div className="space-y-6">
              
              {/* Weather Widget */}
              <Card>
                <CardHeader>
                  <CardTitle className="font-serif text-xl flex items-center gap-2">
                    <Cloud className="w-5 h-5" />
                    Current Weather
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {weatherLoading ? (
                    <div className="flex justify-center py-8">
                      <LoadingSpinner />
                    </div>
                  ) : (
                    <WeatherWidget weather={weather} />
                  )}
                </CardContent>
              </Card>

              {/* Best Time to Visit */}
              <Card>
                <CardHeader>
                  <CardTitle className="font-serif text-xl flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Best Time to Visit
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {bestTimes.map((time, index) => (
                    <div key={index} className={`border-l-4 border-${time.color} pl-4`}>
                      <h4 className="font-semibold text-foreground mb-2">{time.season}</h4>
                      <p className="text-sm text-muted-foreground">{time.description}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* How to Reach */}
              <Card>
                <CardHeader>
                  <CardTitle className="font-serif text-xl flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    How to Reach
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {transportOptions.map((option, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="bg-primary/10 p-2 rounded-lg flex-shrink-0">
                        <option.icon className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">{option.title}</h4>
                        <p className="text-sm text-muted-foreground mb-2">{option.description}</p>
                        <p className="text-xs text-muted-foreground">{option.details}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Emergency Contacts */}
              <Card>
                <CardHeader>
                  <CardTitle className="font-serif text-xl">Emergency Contacts</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="font-medium">Police</span>
                    <span className="text-muted-foreground">100</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Medical Emergency</span>
                    <span className="text-muted-foreground">108</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Tourist Helpline</span>
                    <span className="text-muted-foreground">1363</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Sikkim Tourism</span>
                    <span className="text-muted-foreground">03592-202721</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
