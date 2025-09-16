import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { verifyFirebaseToken } from "./firebase-admin";
import { 
  insertMonasterySchema, 
  insertTouristPlaceSchema, 
  insertGalleryImageSchema, 
  insertFeedbackSchema,
  insertUserSchema,
 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Public API Routes
  
  // Monasteries
  app.get("/api/monasteries", async (req, res) => {
    try {
      const region = req.query.region as string;
      const monasteries = region 
        ? await storage.getMonasteriesByRegion(region)
        : await storage.getMonasteries();
      res.json(monasteries);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch monasteries" });
    }
  });

  app.get("/api/monasteries/:id", async (req, res) => {
    try {
      const monastery = await storage.getMonastery(req.params.id);
      if (!monastery) {
        return res.status(404).json({ message: "Monastery not found" });
      }
      res.json(monastery);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch monastery" });
    }
  });

  // Tourist Places
  app.get("/api/places", async (req, res) => {
    try {
      const { category, region } = req.query;
      let places = await storage.getTouristPlaces();
      
      if (category) {
        places = places.filter(p => p.category === category);
      }
      if (region) {
        places = places.filter(p => p.region === region);
      }
      
      res.json(places);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tourist places" });
    }
  });

  app.get("/api/places/:id", async (req, res) => {
    try {
      const place = await storage.getTouristPlace(req.params.id);
      if (!place) {
        return res.status(404).json({ message: "Tourist place not found" });
      }
      res.json(place);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tourist place" });
    }
  });

  // Admin Routes for Tourist Places
  app.post("/api/places", async (req, res) => {
    try {
      const validatedData = insertTouristPlaceSchema.parse(req.body);
      const place = await storage.createTouristPlace(validatedData);
      res.status(201).json(place);
    } catch (error) {
      console.error('Error creating tourist place:', error);
      res.status(400).json({ message: "Failed to create tourist place" });
    }
  });

  app.delete("/api/places/:id", async (req, res) => {
    try {
      const success = await storage.deleteTouristPlace(req.params.id);
      if (success) {
        res.json({ message: "Tourist place deleted successfully" });
      } else {
        res.status(404).json({ message: "Tourist place not found" });
      }
    } catch (error) {
      console.error('Error deleting tourist place:', error);
      res.status(500).json({ message: "Failed to delete tourist place" });
    }
  });

  // Gallery
  app.get("/api/gallery", async (req, res) => {
    try {
      const category = req.query.category as string;
      const images = category 
        ? await storage.getGalleryImagesByCategory(category)
        : await storage.getGalleryImages();
      res.json(images);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch gallery images" });
    }
  });

  // Feedback - Public
  app.get("/api/feedback", async (req, res) => {
    try {
      const feedback = await storage.getApprovedFeedback();
      res.json(feedback);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch feedback" });
    }
  });

  app.post("/api/feedback", verifyFirebaseToken, async (req, res) => {
    try {
      const validatedData = insertFeedbackSchema.parse(req.body);
      const feedback = await storage.createFeedback(validatedData, req.user?.uid);
      
      res.status(201).json({ 
        message: "Feedback submitted successfully. It will be reviewed before publishing.",
        feedback 
      });
    } catch (error) {
      console.error('Error in feedback submission:', error);
      
      if (error instanceof Error && error.message.includes('validation')) {
        res.status(400).json({ message: "Invalid feedback data: " + error.message });
      } else {
        res.status(500).json({ message: "Failed to submit feedback. Please try again." });
      }
    }
  });

  // Email notification endpoint for reviews
  app.post("/api/notify-review", async (req, res) => {
    try {
      const { name, email, locationVisited, rating, review, reviewId } = req.body;
      
      if (!name || !email || !locationVisited || !rating || !review) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const formData = new FormData();
      formData.append('access_key', 'b8a48b0e-4a7f-4896-a511-b85c945b7c73');
      formData.append('to', 'akinchanmaji601@gmail.com');
      formData.append('name', name);
      formData.append('email', email);
      formData.append('subject', `New Review: ${locationVisited} (${rating}/5 stars)`);
      formData.append('message', `
New Review Submission:

Name: ${name}
Email: ${email}
Location Visited: ${locationVisited}
Rating: ${rating}/5 stars

Review:
${review}

Review ID: ${reviewId || 'N/A'}
Submitted: ${new Date().toLocaleString()}
      `);
      formData.append('botcheck', '');

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        console.error('Web3forms error:', result);
        return res.status(500).json({ message: "Failed to send email notification" });
      }

      res.json({ success: true, message: "Email notification sent successfully" });
    } catch (error) {
      console.error('Error sending email notification:', error);
      res.status(500).json({ message: "Failed to send email notification" });
    }
  });

  // Weather API proxy (free service)
  app.get("/api/weather", async (req, res) => {
    try {
      const API_KEY = process.env.OPENWEATHER_API_KEY || "demo_key";
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=Gangtok,IN&appid=${API_KEY}&units=metric`
      );
      
      if (!response.ok) {
        // Fallback weather data
        return res.json({
          main: { temp: 18, humidity: 72 },
          weather: [{ main: "Partly Cloudy", description: "partly cloudy" }],
          wind: { speed: 3.33 }, // m/s to km/h conversion
          name: "Gangtok"
        });
      }
      
      const data = await response.json();
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch weather data" });
    }
  });

  // User Authentication
  app.post("/api/auth/user", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const { firebaseUid, ...userInfo } = req.body;
      
      if (!firebaseUid) {
        return res.status(400).json({ message: "Firebase UID is required" });
      }

      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        // Update last login
        await storage.updateUserLastLogin(existingUser.id);
        return res.json({ 
          message: "User already exists",
          user: existingUser 
        });
      }

      // Create new user
      const user = await storage.createUser({
        id: firebaseUid,
        ...userData,
      });
      
      res.status(201).json({ 
        message: "User created successfully",
        user 
      });
    } catch (error) {
      console.error('User creation error:', error);
      res.status(400).json({ message: "Invalid user data" });
    }
  });

  app.get("/api/auth/status", verifyFirebaseToken, async (req, res) => {
    try {
      const user = await storage.getUser(req.user?.uid || '');
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({ 
        authenticated: true,
        user: {
          id: user.id,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
        }
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user status" });
    }
  });


  const httpServer = createServer(app);
  return httpServer;
}
