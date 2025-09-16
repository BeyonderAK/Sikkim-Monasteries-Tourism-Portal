import { z } from "zod";

// Base types for Firebase documents
export interface Monastery {
  id: string;
  name: string;
  description: string;
  region: string; // North, South, East, West
  visitingHours: string;
  latitude: string;
  longitude: string;
  images: string[];
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TouristPlace {
  id: string;
  name: string;
  description: string;
  category: string; // Nature, Religious, Adventure, Heritage
  region: string;
  elevation?: number; // in feet
  latitude: string;
  longitude: string;
  images: string[];
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface GalleryImage {
  id: string;
  title: string;
  description?: string;
  category: string; // Monasteries, Nature, Festivals, Culture
  imageUrl: string;
  thumbnailUrl?: string;
  photographer?: string;
  location?: string;
  createdAt: Date;
}

export interface Feedback {
  id: string;
  name: string;
  email: string;
  locationVisited: string;
  rating: number; // 1-5 stars
  review: string;
  approved: boolean;
  createdAt: Date;
}

export interface User {
  id: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  provider: 'email' | 'google';
  createdAt: Date;
  lastLogin?: Date | null;
}


// Insert schemas for validation
export const insertMonasterySchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  region: z.string().min(1),
  visitingHours: z.string().min(1),
  latitude: z.string().min(1),
  longitude: z.string().min(1),
  images: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
});

export const insertTouristPlaceSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  category: z.string().min(1),
  region: z.string().min(1),
  elevation: z.number().optional(),
  latitude: z.string().min(1),
  longitude: z.string().min(1),
  images: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
});

export const insertGalleryImageSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  category: z.string().min(1),
  imageUrl: z.string().url(),
  thumbnailUrl: z.string().url().optional(),
  photographer: z.string().optional(),
  location: z.string().optional(),
});

export const insertFeedbackSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  locationVisited: z.string().min(1),
  rating: z.number().min(1).max(5),
  review: z.string().min(1),
});

export const insertUserSchema = z.object({
  email: z.string().email(),
  displayName: z.string().optional(),
  photoURL: z.string().url().optional(),
  provider: z.enum(['email', 'google']).default('email'),
});


// Insert types
export type InsertMonastery = z.infer<typeof insertMonasterySchema>;
export type InsertTouristPlace = z.infer<typeof insertTouristPlaceSchema>;
export type InsertGalleryImage = z.infer<typeof insertGalleryImageSchema>;
export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;
