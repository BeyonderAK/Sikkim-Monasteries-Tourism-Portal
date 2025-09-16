import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Cloud, Sun, CloudRain, Snowflake, Wind, Droplets, Thermometer, Eye } from "lucide-react";
import { WeatherData } from "@/types";

interface WeatherWidgetProps {
  weather?: WeatherData | null;
}

export default function WeatherWidget({ weather }: WeatherWidgetProps) {
  if (!weather) {
    return (
      <div className="text-center py-8">
        <Cloud className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">Weather data unavailable</p>
      </div>
    );
  }

  const getWeatherIcon = (condition: string) => {
    const lowerCondition = condition.toLowerCase();
    
    if (lowerCondition.includes("clear") || lowerCondition.includes("sunny")) {
      return <Sun className="w-8 h-8 text-yellow-500" />;
    }
    if (lowerCondition.includes("rain") || lowerCondition.includes("drizzle")) {
      return <CloudRain className="w-8 h-8 text-blue-500" />;
    }
    if (lowerCondition.includes("snow")) {
      return <Snowflake className="w-8 h-8 text-blue-200" />;
    }
    if (lowerCondition.includes("cloud") || lowerCondition.includes("overcast")) {
      return <Cloud className="w-8 h-8 text-gray-500" />;
    }
    
    return <Cloud className="w-8 h-8 text-gray-500" />;
  };

  const getTemperatureColor = (temp: number) => {
    if (temp <= 0) return "text-blue-600";
    if (temp <= 10) return "text-blue-500";
    if (temp <= 20) return "text-green-500";
    if (temp <= 30) return "text-yellow-500";
    return "text-red-500";
  };

  const getWeatherCondition = () => {
    return weather.weather?.[0]?.main || "Unknown";
  };

  const getWeatherDescription = () => {
    return weather.weather?.[0]?.description || "No description available";
  };

  // Convert wind speed from m/s to km/h
  const windSpeedKmh = Math.round(weather.wind.speed * 3.6);

  return (
    <Card className="bg-gradient-to-br from-primary/10 to-secondary/10 border-0 shadow-lg">
      <CardContent className="p-6">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-4" data-testid="weather-icon">
            {getWeatherIcon(getWeatherCondition())}
          </div>
          
          <div className={`text-4xl font-bold mb-2 ${getTemperatureColor(weather.main.temp)}`} data-testid="weather-temperature">
            {Math.round(weather.main.temp)}°C
          </div>
          
          <div className="space-y-1">
            <Badge 
              variant="outline" 
              className="bg-white/80 backdrop-blur-sm text-sm"
              data-testid="weather-condition"
            >
              {getWeatherCondition()}
            </Badge>
            <p className="text-muted-foreground text-sm capitalize" data-testid="weather-description">
              {getWeatherDescription()}
            </p>
          </div>
          
          <div className="mt-3 text-xs text-muted-foreground flex items-center justify-center gap-1">
            <Eye className="w-3 h-3" />
            <span data-testid="weather-location">{weather.name}</span>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Droplets className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium">Humidity</span>
            </div>
            <div className="text-lg font-semibold" data-testid="weather-humidity">
              {weather.main.humidity}%
            </div>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Wind className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium">Wind</span>
            </div>
            <div className="text-lg font-semibold" data-testid="weather-wind">
              {windSpeedKmh} km/h
            </div>
          </div>
        </div>
        
        <div className="mt-6 pt-4 border-t border-border/50">
          <div className="grid grid-cols-3 gap-4 text-center text-sm">
            <div>
              <div className="text-muted-foreground">Feels like</div>
              <div className="font-medium">
                {weather.main.feels_like ? Math.round(weather.main.feels_like) : Math.round(weather.main.temp)}°C
              </div>
            </div>
            
            <div>
              <div className="text-muted-foreground">Pressure</div>
              <div className="font-medium">
                {weather.main.pressure || 'N/A'} hPa
              </div>
            </div>
            
            <div>
              <div className="text-muted-foreground">Visibility</div>
              <div className="font-medium">
                {weather.visibility ? Math.round(weather.visibility / 1000) : 'N/A'} km
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-4 text-center">
          <Badge 
            variant="secondary" 
            className="bg-white/60 backdrop-blur-sm text-xs"
          >
            <Thermometer className="w-3 h-3 mr-1" />
            Live Weather Data
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
