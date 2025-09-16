import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Star, MessageSquare, Send, Shield, Clock, CheckCircle2, Lock, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { LoginDialog } from "@/components/auth/LoginDialog";
import { insertFeedbackSchema } from "@shared/schema";
import { z } from "zod";
import { db } from "@shared/firebase-config";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

type FeedbackForm = z.infer<typeof insertFeedbackSchema>;

const locationOptions = [
  "Rumtek Monastery",
  "Pemayangtse Monastery", 
  "Tashiding Monastery",
  "Enchey Monastery",
  "Dubdi Monastery",
  "Tsomgo Lake",
  "Kanchenjunga Peak",
  "Yumthang Valley",
  "Rabdentse Ruins",
  "Nathu La Pass",
  "Multiple Locations",
  "Other"
];

export default function FeedbackForm() {
  const [selectedRating, setSelectedRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const { toast } = useToast();
  const { currentUser } = useAuth();

  const form = useForm<FeedbackForm>({
    resolver: zodResolver(insertFeedbackSchema),
    defaultValues: {
      name: "",
      email: "",
      locationVisited: "",
      rating: 0,
      review: "",
    },
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Submit feedback using Firebase Firestore AND send email notification
  const submitFeedback = async (data: FeedbackForm & { rating: number }) => {
    try {
      // Create the review document for Firestore
      const reviewData = {
        name: data.name,
        email: data.email,
        locationVisited: data.locationVisited,
        rating: data.rating,
        review: data.review,
        submittedAt: serverTimestamp(),
        status: 'pending', // For moderation
      };

      // Save to Firebase first
      const docRef = await addDoc(collection(db, 'reviews'), reviewData);
      
      // Send email notification using our server endpoint (bypasses domain restrictions)
      try {
        await fetch('/api/notify-review', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: data.name,
            email: data.email,
            locationVisited: data.locationVisited,
            rating: data.rating,
            review: data.review,
            reviewId: docRef.id,
          }),
        });
      } catch (emailError) {
        console.warn('Email notification failed, but review was saved:', emailError);
      }
      
      return { success: true, id: docRef.id };
    } catch (error: any) {
      console.error('Error submitting review:', error);
      throw new Error(error.message || 'Failed to submit review. Please try again.');
    }
  };

  const onSubmit = async (data: FeedbackForm) => {
    if (selectedRating === 0) {
      toast({
        title: "Rating Required",
        description: "Please select a rating before submitting.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const submissionData = {
        ...data,
        rating: selectedRating,
      };
      
      await submitFeedback(submissionData);
      
      toast({
        title: "Review Submitted Successfully!",
        description: "Thank you for sharing your experience. Your review has been saved and an email notification has been sent to our team.",
      });
      
      // Reset form and rating
      form.reset({
        name: "",
        email: "",
        locationVisited: "",
        rating: 0,
        review: "",
      });
      setSelectedRating(0);
    } catch (error: any) {
      toast({
        title: "Submission Failed",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = () => {
    return Array.from({ length: 5 }).map((_, index) => {
      const starNumber = index + 1;
      const isActive = starNumber <= (hoveredRating || selectedRating);
      
      return (
        <button
          key={index}
          type="button"
          onClick={() => {
            setSelectedRating(starNumber);
            form.setValue('rating', starNumber);
          }}
          onMouseEnter={() => setHoveredRating(starNumber)}
          onMouseLeave={() => setHoveredRating(0)}
          className={`text-3xl transition-colors ${
            isActive ? "text-secondary" : "text-gray-300"
          } hover:scale-110 transform transition-transform`}
          data-testid={`rating-star-${starNumber}`}
        >
          <Star className={`w-8 h-8 ${isActive ? "fill-current" : ""}`} />
        </button>
      );
    });
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Professional Header Section */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-3 bg-primary/5 px-6 py-3 rounded-full border border-primary/20 mb-6">
          <MessageSquare className="w-5 h-5 text-primary" />
          <span className="text-primary font-semibold text-sm tracking-wide uppercase">Review Submission</span>
        </div>
        <h2 className="font-serif font-bold text-3xl md:text-4xl text-foreground mb-4">
          Share Your Travel Experience
        </h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Your insights help create a trusted community for fellow travelers exploring Sikkim's spiritual destinations.
        </p>
      </div>

      {/* Professional Form Card */}
      <Card className="border border-border/50 shadow-2xl bg-card/98 backdrop-blur-sm overflow-hidden">
        {/* Form Header with Gradient */}
        <div className="bg-gradient-to-r from-primary/5 via-primary/3 to-secondary/5 border-b border-border/30 px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold text-foreground flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Star className="w-5 h-5 text-primary" />
                </div>
                Write Your Review
              </CardTitle>
              <p className="text-muted-foreground mt-2">All fields marked with * are required</p>
            </div>
            <div className="hidden md:flex items-center gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-green-600" />
                <span>Secure</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                <span>2-3 mins</span>
              </div>
            </div>
          </div>
        </div>

        <CardContent className="p-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              {/* Personal Information Section */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 pb-2 border-b border-border/30">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">1</div>
                  <h3 className="font-semibold text-foreground text-lg">Personal Information</h3>
                </div>
                <div className="grid md:grid-cols-2 gap-6 pl-9">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-foreground font-medium">Full Name *</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            placeholder="Enter your full name"
                            className="h-12 border-border/50 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200"
                            data-testid="feedback-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-foreground font-medium">Email Address *</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            type="email" 
                            placeholder="your@email.com"
                            className="h-12 border-border/50 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200"
                            data-testid="feedback-email"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              
              {/* Visit Information Section */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 pb-2 border-b border-border/30">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">2</div>
                  <h3 className="font-semibold text-foreground text-lg">Visit Details</h3>
                </div>
                <div className="pl-9">
                  <FormField
                    control={form.control}
                    name="locationVisited"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-foreground font-medium">Location Visited *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-12 border-border/50 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200" data-testid="feedback-location">
                              <SelectValue placeholder="Choose the location you visited" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="max-h-[200px]">
                            {locationOptions.map(location => (
                              <SelectItem key={location} value={location} className="py-3">
                                {location}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Rating Section */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 pb-2 border-b border-border/30">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">3</div>
                  <h3 className="font-semibold text-foreground text-lg">Your Rating</h3>
                </div>
                <div className="pl-9">
                  <div className="bg-muted/30 rounded-lg p-6 border border-border/30">
                    <label className="block text-foreground font-medium mb-4">
                      Overall Experience *
                      {selectedRating > 0 && (
                        <span className="ml-2 text-secondary font-semibold">({selectedRating}/5 stars)</span>
                      )}
                    </label>
                    <div className="flex justify-center space-x-3 mb-4" data-testid="rating-container">
                      {renderStars()}
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">
                        {selectedRating === 0 && 'Click a star to rate your experience'}
                        {selectedRating === 1 && 'Poor - Did not meet expectations'}
                        {selectedRating === 2 && 'Fair - Some issues encountered'}
                        {selectedRating === 3 && 'Good - Met basic expectations'}
                        {selectedRating === 4 && 'Very Good - Exceeded expectations'}
                        {selectedRating === 5 && 'Excellent - Outstanding experience'}
                      </p>
                    </div>
                    {selectedRating === 0 && form.formState.isSubmitted && (
                      <p className="text-destructive text-sm mt-3 text-center">Please select a rating to continue</p>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Review Section */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 pb-2 border-b border-border/30">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">4</div>
                  <h3 className="font-semibold text-foreground text-lg">Your Experience</h3>
                </div>
                <div className="pl-9">
                  <FormField
                    control={form.control}
                    name="review"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-foreground font-medium">Detailed Review *</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            rows={6}
                            placeholder="Share your experience in detail... What made your visit special? Any tips for future travelers? What did you enjoy most?"
                            className="resize-none border-border/50 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200 text-base leading-relaxed"
                            data-testid="feedback-review"
                          />
                        </FormControl>
                        <div className="flex justify-between items-center mt-2">
                          <FormMessage />
                          <span className="text-xs text-muted-foreground">
                            {field.value?.length || 0} characters
                          </span>
                        </div>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              

              {/* Submit Section */}
              <div className="pt-6 border-t border-border/30">
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span>Your review will be saved securely for approval</span>
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-primary-foreground px-8 py-3 h-auto font-semibold text-base shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    disabled={isSubmitting}
                    data-testid="submit-feedback"
                  >
                    <Send className="w-5 h-5 mr-2" />
                    {isSubmitting ? "Submitting Review..." : "Submit Review"}
                  </Button>
                </div>
              </div>
            </form>
          </Form>
          
          {/* Privacy Notice */}
          <div className="mt-8 p-6 bg-gradient-to-r from-muted/50 to-muted/30 rounded-lg border border-border/30">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-foreground mb-2">Privacy & Review Process</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Your travel experience will be securely stored in our database for review. 
                  We respect your privacy and will only contact you using the email address provided 
                  if we have any questions about your review. Thank you for helping fellow travelers!
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <LoginDialog 
        open={showLoginDialog} 
        onOpenChange={setShowLoginDialog} 
      />
    </div>
  );
}
