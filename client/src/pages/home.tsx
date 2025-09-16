import { useQuery } from "@tanstack/react-query";
import { ArrowDown, Star, MapPin, Eye, Users, MessageCircle, Award, Quote, Calendar, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import InteractiveMap from "@/components/interactive-map";
import MonasteryCard from "@/components/monastery-card";
import PlaceCard from "@/components/place-card";
import FeedbackForm from "@/components/feedback-form";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { Monastery, TouristPlace, Feedback } from "@shared/schema";
import sikkimImage from "@assets/sikkim-1_1757060805667.jpg";
import eastSikkimImage from "../assets/east-sikkim.webp";
import westSikkimImage from "../assets/west-sikkim.jpg";
import northSikkimImage from "../assets/north-sikkim.jpg";
import southSikkimImage from "../assets/south-sikkim.jpg";
import eastPlaceImage from "@assets/east_1757186821573.jpg";
import westPlaceImage from "@assets/west_1757187479486.jpg";
import northPlaceImage from "@assets/north_1757187634941.jpg";
import southPlaceImage from "@assets/south_1757186835801.jpg";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { useCounterAnimation } from "@/hooks/useCounterAnimation";
import { useImagePreloader } from "@/hooks/useImagePreloader";

export default function Home() {
  // Preload critical above-the-fold images
  useImagePreloader([
    sikkimImage,
    eastSikkimImage,
    westSikkimImage,
    northSikkimImage,
    southSikkimImage
  ]);

  const { data: monasteries, isLoading: monasteriesLoading } = useQuery<Monastery[]>({
    queryKey: ["/api/monasteries"],
  });

  const { data: places, isLoading: placesLoading } = useQuery<TouristPlace[]>({
    queryKey: ["/api/places"],
  });

  const { data: feedback } = useQuery<Feedback[]>({
    queryKey: ["/api/feedback"],
  });

  const featuredMonasteries = monasteries?.filter(m => m.featured).slice(0, 3) || [];
  const featuredPlaces = places?.filter(p => p.featured).slice(0, 3) || [];
  const recentFeedback = feedback?.slice(-3) || [];

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const { ref: mapSectionRef, isIntersecting } = useIntersectionObserver({
    threshold: 0.3,
    triggerOnce: false
  });

  const { ref: monasterySectionRef, isIntersecting: monasteryIsIntersecting } = useIntersectionObserver({
    threshold: 0.3,
    triggerOnce: false
  });

  const { ref: placesSectionRef, isIntersecting: placesIsIntersecting } = useIntersectionObserver({
    threshold: 0.3,
    triggerOnce: false
  });

  const { ref: experiencesSectionRef, isIntersecting: experiencesIsIntersecting } = useIntersectionObserver({
    threshold: 0.3,
    triggerOnce: false
  });

  // Counter animations for statistics
  const sacredSitesCount = useCounterAnimation({
    start: 1,
    end: 25,
    duration: 2000,
    isInView: monasteryIsIntersecting
  });

  const yearsHistoryCount = useCounterAnimation({
    start: 1,
    end: 500,
    duration: 2500,
    isInView: monasteryIsIntersecting
  });

  const regionsCount = useCounterAnimation({
    start: 1,
    end: 4,
    duration: 1500,
    isInView: monasteryIsIntersecting
  });

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section 
        className="relative min-h-screen flex items-center justify-center parallax-hero"
        style={{
          backgroundImage: `linear-gradient(rgba(14, 165, 233, 0.3), rgba(245, 158, 11, 0.2)), url(${sikkimImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        data-testid="hero-section"
      >
        <div className="absolute inset-0 overlay-gradient"></div>
        
        <div className="relative z-10 text-center max-w-5xl mx-auto container-padding">
          <div className="animate-fadeInUp content-spacing" style={{ animationDelay: '0.2s' }}>
            <h1 className="text-white mb-8 leading-tight">
              Discover
              <span className="text-secondary block">Sacred Sikkim</span>
            </h1>
            <p className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto font-light leading-relaxed typewriter-hero">
              Explore the Spiritual Heritage and Natural Beauty of Sikkim
            </p>
          </div>
          
          <div className="animate-fadeInUp flex flex-col sm:flex-row gap-4 justify-center mt-8" style={{ animationDelay: '1s' }}>
            <Link href="/monasteries">
              <Button 
                className="btn-travel-hover bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 text-lg font-semibold shadow-xl transition-all"
                data-testid="explore-monasteries-btn"
              >
                Explore Monasteries
              </Button>
            </Link>
            <Link href="/travel-guide">
              <Button 
                variant="outline" 
                className="btn-travel-hover bg-white/20 hover:bg-white/30 text-white border-2 border-white/30 px-8 py-4 text-lg font-semibold transition-all"
                data-testid="plan-journey-btn"
              >
                Plan Your Journey
              </Button>
            </Link>
          </div>
        </div>
        
        <div 
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce cursor-pointer"
          onClick={() => scrollToSection('map')}
          data-testid="scroll-down-btn"
        >
          <ArrowDown className="w-8 h-8 text-white" />
        </div>
      </section>

      {/* Interactive Map Section */}
      <section id="map" className="py-20 bg-muted monastery-pattern" ref={mapSectionRef}>
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className={`font-serif font-bold text-4xl md:text-5xl text-foreground mb-8 spread-text-paragraph ${isIntersecting ? 'animate' : ''}`}>
              Explore Sacred Locations
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mt-6 mb-8">
              Discover monasteries and tourist places across all four regions of Sikkim through our interactive map
            </p>
          </div>
          
          <InteractiveMap
            monasteries={monasteries || []}
            places={places || []}
          />
        </div>
      </section>

      {/* Featured Monasteries */}
      <section className="section-padding bg-background relative overflow-hidden" ref={monasterySectionRef}>
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-20">
          <div className="monastery-pattern w-full h-full"></div>
        </div>
        
        <div className="container mx-auto container-padding relative z-10">
          <div className="text-center-section content-spacing">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/10 rounded-full mb-8 border border-primary/20">
              <svg className="w-10 h-10 text-primary" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7v10c0 5.55 3.84 9.98 9 11 5.16-1.02 9-5.45 9-11V7l-10-5z"/>
              </svg>
            </div>
            <div className="max-w-4xl mx-auto space-y-6">
              <h2 className={`text-foreground spread-text-paragraph ${monasteryIsIntersecting ? 'animate' : ''}`}>
                Sacred Monasteries
              </h2>
              <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
                Journey through ancient monasteries that preserve centuries of Buddhist wisdom and culture. 
                Each monastery tells a unique story of spiritual devotion and architectural magnificence.
              </p>
            </div>
            
            {/* Professional Stats */}
            <div className="flex justify-center mt-12">
              <div className="grid grid-cols-3 gap-8 md:gap-12 text-center">
                <div className="space-y-2">
                  <div className="text-3xl md:text-4xl font-bold text-primary">{sacredSitesCount}+</div>
                  <div className="text-sm md:text-base text-muted-foreground font-medium">Sacred Sites</div>
                </div>
                <div className="space-y-2">
                  <div className="text-3xl md:text-4xl font-bold text-secondary">{yearsHistoryCount}+</div>
                  <div className="text-sm md:text-base text-muted-foreground font-medium">Years History</div>
                </div>
                <div className="space-y-2">
                  <div className="text-3xl md:text-4xl font-bold text-accent">{regionsCount}</div>
                  <div className="text-sm md:text-base text-muted-foreground font-medium">Regions</div>
                </div>
              </div>
            </div>
          </div>
          
          {monasteriesLoading ? (
            <div className="flex justify-center">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <div className="mt-16">
              {/* Region Monastery Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                {/* East Sikkim */}
                <Link href="/monasteries" className="block">
                  <div className="relative group overflow-hidden shadow-xl cursor-pointer">
                    <div className="aspect-[4/3] relative">
                      <img
                        src={eastSikkimImage}
                        alt="East Sikkim Monasteries"
                        className="w-full h-full object-cover"
                      />
                      {/* Dark overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                      {/* New hover overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#05152e]/90 via-[#05152e]/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      {/* Content overlay */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center text-white p-6">
                          <h3 className="text-2xl md:text-3xl font-bold mb-3">East Sikkim</h3>
                          {/* Expanding red line */}
                          <div className="relative mb-3">
                            <div className="w-8 h-0.5 bg-red-500 mx-auto transition-all duration-500 group-hover:w-24 transform origin-center"></div>
                          </div>
                          <p className="text-base font-bold text-white hover:text-red-400 transition-colors cursor-pointer">
                            View More
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>

                {/* West Sikkim */}
                <Link href="/monasteries" className="block">
                  <div className="relative group overflow-hidden shadow-xl cursor-pointer">
                    <div className="aspect-[4/3] relative">
                      <img
                        src={westSikkimImage}
                        alt="West Sikkim Monasteries"
                        className="w-full h-full object-cover"
                      />
                      {/* Dark overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                      {/* New hover overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#05152e]/90 via-[#05152e]/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      {/* Content overlay */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center text-white p-6">
                          <h3 className="text-2xl md:text-3xl font-bold mb-3">West Sikkim</h3>
                          {/* Expanding red line */}
                          <div className="relative mb-3">
                            <div className="w-8 h-0.5 bg-red-500 mx-auto transition-all duration-500 group-hover:w-24 transform origin-center"></div>
                          </div>
                          <p className="text-base font-bold text-white hover:text-red-400 transition-colors cursor-pointer">
                            View More
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>

                {/* North Sikkim */}
                <Link href="/monasteries" className="block">
                  <div className="relative group overflow-hidden shadow-xl cursor-pointer">
                    <div className="aspect-[4/3] relative">
                      <img
                        src={northSikkimImage}
                        alt="North Sikkim Monasteries"
                        className="w-full h-full object-cover"
                      />
                      {/* Dark overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                      {/* New hover overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#05152e]/90 via-[#05152e]/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      {/* Content overlay */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center text-white p-6">
                          <h3 className="text-2xl md:text-3xl font-bold mb-3">North Sikkim</h3>
                          {/* Expanding red line */}
                          <div className="relative mb-3">
                            <div className="w-8 h-0.5 bg-red-500 mx-auto transition-all duration-500 group-hover:w-24 transform origin-center"></div>
                          </div>
                          <p className="text-base font-bold text-white hover:text-red-400 transition-colors cursor-pointer">
                            View More
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>

                {/* South Sikkim */}
                <Link href="/monasteries" className="block">
                  <div className="relative group overflow-hidden shadow-xl cursor-pointer">
                    <div className="aspect-[4/3] relative">
                      <img
                        src={southSikkimImage}
                        alt="South Sikkim Monasteries"
                        className="w-full h-full object-cover"
                      />
                      {/* Dark overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                      {/* New hover overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#05152e]/90 via-[#05152e]/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      {/* Content overlay */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center text-white p-6">
                          <h3 className="text-2xl md:text-3xl font-bold mb-3">South Sikkim</h3>
                          {/* Expanding red line */}
                          <div className="relative mb-3">
                            <div className="w-8 h-0.5 bg-red-500 mx-auto transition-all duration-500 group-hover:w-24 transform origin-center"></div>
                          </div>
                          <p className="text-base font-bold text-white hover:text-red-400 transition-colors cursor-pointer">
                            View More
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>

              <div className="text-center mt-12">
                <Link href="/monasteries" className="text-lg font-semibold text-primary hover:text-[#013368] transition-colors cursor-pointer" data-testid="explore-all-monasteries-btn">
                  Explore All Monasteries
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Breathtaking Destinations */}
      <section className="section-padding bg-muted relative overflow-hidden" ref={placesSectionRef}>
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-20">
          <div className="monastery-pattern w-full h-full"></div>
        </div>
        
        <div className="container mx-auto container-padding relative z-10">
          <div className="text-center-section content-spacing">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-secondary/10 rounded-full mb-8 border border-secondary/20">
              <svg className="w-10 h-10 text-secondary" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            </div>
            <div className="max-w-4xl mx-auto space-y-6">
              <h2 className={`text-foreground spread-text-paragraph ${placesIsIntersecting ? 'animate' : ''}`}>
                Breathtaking Destinations
              </h2>
              <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
                From pristine lakes to towering peaks, discover Sikkim's natural wonders that showcase 
                the incredible diversity and beauty of this Himalayan paradise.
              </p>
            </div>
          </div>
          
          {placesLoading ? (
            <div className="flex justify-center">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <div className="mt-16">
              {/* Region Places Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                {/* East Sikkim */}
                <Link href="/places" className="block">
                  <div className="relative group overflow-hidden shadow-xl cursor-pointer">
                    <div className="aspect-[4/3] relative">
                      <img
                        src={eastPlaceImage}
                        alt="East Sikkim Destinations"
                        className="w-full h-full object-cover"
                      />
                      {/* Dark overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                      {/* New hover overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#05152e]/90 via-[#05152e]/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      {/* Content overlay */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center text-white p-6">
                          <h3 className="text-2xl md:text-3xl font-bold mb-3">East Sikkim</h3>
                          {/* Expanding red line */}
                          <div className="relative mb-3">
                            <div className="w-8 h-0.5 bg-red-500 mx-auto transition-all duration-500 group-hover:w-24 transform origin-center"></div>
                          </div>
                          <p className="text-base font-bold text-white hover:text-red-400 transition-colors cursor-pointer">
                            View More
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>

                {/* West Sikkim */}
                <Link href="/places" className="block">
                  <div className="relative group overflow-hidden shadow-xl cursor-pointer">
                    <div className="aspect-[4/3] relative">
                      <img
                        src={westPlaceImage}
                        alt="West Sikkim Destinations"
                        className="w-full h-full object-cover"
                      />
                      {/* Dark overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                      {/* New hover overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#05152e]/90 via-[#05152e]/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      {/* Content overlay */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center text-white p-6">
                          <h3 className="text-2xl md:text-3xl font-bold mb-3">West Sikkim</h3>
                          {/* Expanding red line */}
                          <div className="relative mb-3">
                            <div className="w-8 h-0.5 bg-red-500 mx-auto transition-all duration-500 group-hover:w-24 transform origin-center"></div>
                          </div>
                          <p className="text-base font-bold text-white hover:text-red-400 transition-colors cursor-pointer">
                            View More
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>

                {/* North Sikkim */}
                <Link href="/places" className="block">
                  <div className="relative group overflow-hidden shadow-xl cursor-pointer">
                    <div className="aspect-[4/3] relative">
                      <img
                        src={northPlaceImage}
                        alt="North Sikkim Destinations"
                        className="w-full h-full object-cover"
                      />
                      {/* Dark overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                      {/* New hover overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#05152e]/90 via-[#05152e]/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      {/* Content overlay */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center text-white p-6">
                          <h3 className="text-2xl md:text-3xl font-bold mb-3">North Sikkim</h3>
                          {/* Expanding red line */}
                          <div className="relative mb-3">
                            <div className="w-8 h-0.5 bg-red-500 mx-auto transition-all duration-500 group-hover:w-24 transform origin-center"></div>
                          </div>
                          <p className="text-base font-bold text-white hover:text-red-400 transition-colors cursor-pointer">
                            View More
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>

                {/* South Sikkim */}
                <Link href="/places" className="block">
                  <div className="relative group overflow-hidden shadow-xl cursor-pointer">
                    <div className="aspect-[4/3] relative">
                      <img
                        src={southPlaceImage}
                        alt="South Sikkim Destinations"
                        className="w-full h-full object-cover"
                      />
                      {/* Dark overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                      {/* New hover overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#05152e]/90 via-[#05152e]/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      {/* Content overlay */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center text-white p-6">
                          <h3 className="text-2xl md:text-3xl font-bold mb-3">South Sikkim</h3>
                          {/* Expanding red line */}
                          <div className="relative mb-3">
                            <div className="w-8 h-0.5 bg-red-500 mx-auto transition-all duration-500 group-hover:w-24 transform origin-center"></div>
                          </div>
                          <p className="text-base font-bold text-white hover:text-red-400 transition-colors cursor-pointer">
                            View More
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>

              <div className="text-center mt-12">
                <Link href="/places" className="text-lg font-semibold text-primary hover:text-[#013368] transition-colors cursor-pointer" data-testid="explore-all-places-btn">
                  Explore All Places
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Traveler Experiences */}
      <section className="py-20 bg-gradient-to-b from-background to-muted/20" ref={experiencesSectionRef}>
        <div className="container mx-auto px-4">
          {/* Enhanced Header */}
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-3 bg-primary/10 px-4 py-2 rounded-full mb-6">
              <Users className="w-5 h-5 text-primary" />
              <span className="text-primary font-medium">Authentic Reviews</span>
            </div>
            <h2 className={`font-serif font-bold text-4xl md:text-6xl text-foreground mb-6 spread-text-paragraph ${experiencesIsIntersecting ? 'animate' : ''}`}>
              Traveler Experiences
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed mb-8">
              Discover Sikkim through the eyes of fellow travelers. Real stories, genuine experiences, 
              and spiritual insights from those who've walked these sacred paths.
            </p>
            
            {/* Review Statistics */}
            {recentFeedback.length > 0 && (
              <div className="grid grid-cols-3 md:flex md:flex-wrap justify-center gap-6 md:gap-16 text-center">
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageCircle className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                    <span className="text-2xl md:text-3xl font-bold text-foreground">{feedback?.length || 0}</span>
                  </div>
                  <span className="text-xs md:text-sm text-muted-foreground font-medium">Total Reviews</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="w-4 h-4 md:w-5 md:h-5 text-secondary fill-current" />
                    <span className="text-2xl md:text-3xl font-bold text-foreground">
                      {feedback?.length ? (feedback.reduce((acc, curr) => acc + curr.rating, 0) / feedback.length).toFixed(1) : '0'}
                    </span>
                  </div>
                  <span className="text-xs md:text-sm text-muted-foreground font-medium">Average Rating</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-2 mb-2">
                    <Award className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                    <span className="text-2xl md:text-3xl font-bold text-foreground">
                      {feedback?.filter(f => f.rating === 5).length || 0}
                    </span>
                  </div>
                  <span className="text-xs md:text-sm text-muted-foreground font-medium">5-Star Reviews</span>
                </div>
              </div>
            )}
          </div>
          
          {/* Reviews Grid */}
          {recentFeedback.length > 0 ? (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8 mb-16">
              {recentFeedback.map((review) => (
                <Card key={review.id} className="group relative overflow-hidden bg-card border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2">
                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  <CardContent className="relative p-8">
                    {/* Quote icon */}
                    <div className="absolute top-4 right-4 opacity-10 group-hover:opacity-20 transition-opacity duration-500">
                      <Quote className="w-12 h-12 text-primary" />
                    </div>
                    
                    {/* Header */}
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                          <span className="text-lg font-bold text-primary">
                            {review.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-bold text-foreground text-lg group-hover:text-primary transition-colors duration-300">
                            {review.name}
                          </h4>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="w-4 h-4" />
                            <span>Visited {review.locationVisited}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Rating */}
                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex text-secondary">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-5 h-5 transition-all duration-300 ${
                              i < review.rating 
                                ? 'fill-current text-secondary transform group-hover:scale-110' 
                                : 'text-muted-foreground/30'
                            }`} 
                          />
                        ))}
                      </div>
                      <span className="text-sm font-medium text-muted-foreground ml-2">
                        {review.rating}/5 stars
                      </span>
                    </div>
                    
                    {/* Review text */}
                    <div className="mb-6">
                      <p className="text-muted-foreground leading-relaxed text-base italic">
                        "{review.review}"
                      </p>
                    </div>
                    
                    {/* Footer */}
                    <div className="flex items-center justify-between pt-4 border-t border-border/50">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        <span>{review.createdAt ? new Date(review.createdAt).toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric' 
                        }) : ''}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground opacity-70 group-hover:opacity-100 transition-opacity duration-300">
                        <ThumbsUp className="w-3 h-3" />
                        <span>Verified Review</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            /* Enhanced Empty State */
            <div className="text-center py-16 md:py-20 mb-16">
              <div className="max-w-lg mx-auto px-4">
                <div className="w-20 h-20 md:w-24 md:h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                  <MessageCircle className="w-10 h-10 md:w-12 md:h-12 text-primary" />
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-foreground mb-4">Be the First to Share</h3>
                <p className="text-muted-foreground text-base md:text-lg mb-8 leading-relaxed">
                  Your spiritual journey matters. Share your experience and inspire fellow travelers 
                  to discover the magic of Sikkim's sacred places.
                </p>
                <div className="inline-flex items-center gap-2 bg-primary/10 px-3 py-2 md:px-4 rounded-full">
                  <Star className="w-4 h-4 text-primary" />
                  <span className="text-primary font-medium text-xs md:text-sm">Start Your Review Below</span>
                  <ArrowDown className="w-3 h-3 md:w-4 md:h-4 text-primary animate-bounce" />
                </div>
              </div>
            </div>
          )}
          
          <FeedbackForm />
        </div>
      </section>
    </div>
  );
}
