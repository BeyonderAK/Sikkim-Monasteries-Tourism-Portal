import { 
  type Monastery, 
  type InsertMonastery,
  type TouristPlace,
  type InsertTouristPlace,
  type GalleryImage,
  type InsertGalleryImage,
  type Feedback,
  type InsertFeedback,
  type User,
  type InsertUser,
} from "@shared/schema";
import { db } from "@shared/firebase-config";
import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  Timestamp 
} from "firebase/firestore";

export interface IStorage {
  // Monasteries
  getMonasteries(): Promise<Monastery[]>;
  getMonastery(id: string): Promise<Monastery | undefined>;
  getMonasteriesByRegion(region: string): Promise<Monastery[]>;
  createMonastery(monastery: InsertMonastery): Promise<Monastery>;
  updateMonastery(id: string, monastery: Partial<InsertMonastery>): Promise<Monastery | undefined>;
  deleteMonastery(id: string): Promise<boolean>;
  
  // Tourist Places
  getTouristPlaces(): Promise<TouristPlace[]>;
  getTouristPlace(id: string): Promise<TouristPlace | undefined>;
  getTouristPlacesByCategory(category: string): Promise<TouristPlace[]>;
  getTouristPlacesByRegion(region: string): Promise<TouristPlace[]>;
  createTouristPlace(place: InsertTouristPlace): Promise<TouristPlace>;
  updateTouristPlace(id: string, place: Partial<InsertTouristPlace>): Promise<TouristPlace | undefined>;
  deleteTouristPlace(id: string): Promise<boolean>;
  
  // Gallery
  getGalleryImages(): Promise<GalleryImage[]>;
  getGalleryImagesByCategory(category: string): Promise<GalleryImage[]>;
  createGalleryImage(image: InsertGalleryImage): Promise<GalleryImage>;
  deleteGalleryImage(id: string): Promise<boolean>;
  
  // Feedback
  getFeedback(): Promise<Feedback[]>;
  getApprovedFeedback(): Promise<Feedback[]>;
  createFeedback(feedback: InsertFeedback, userId?: string): Promise<Feedback>;
  approveFeedback(id: string): Promise<boolean>;
  deleteFeedback(id: string): Promise<boolean>;
  
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser & { id: string }): Promise<User>;
  updateUserLastLogin(id: string): Promise<void>;
  
}

// Helper function to convert Firestore timestamp to Date
function convertTimestamp(timestamp: any): Date {
  if (timestamp && timestamp.toDate) {
    return timestamp.toDate();
  }
  return new Date(timestamp);
}

export class FirebaseStorage implements IStorage {
  private monasteries = collection(db, 'monasteries');
  private touristPlaces = collection(db, 'touristPlaces');
  private galleryImages = collection(db, 'galleryImages');
  private feedback = collection(db, 'feedback');
  private users = collection(db, 'users');

  constructor() {
    this.initializeData();
  }

  private async initializeData() {
    // Check if data already exists
    const monasterySnapshot = await getDocs(this.monasteries);
    if (monasterySnapshot.empty) {
      await this.seedData();
    }
  }

  private async seedData() {
    // Seed Monasteries
    const sampleMonasteries: InsertMonastery[] = [
      {
        name: "Rumtek Monastery",
        description: "The largest monastery in Sikkim, known for its golden stupa and rich Tibetan Buddhist heritage. Built in the 1960s, it serves as the seat of the 16th Karmapa.",
        region: "East",
        visitingHours: "6:00 AM - 6:00 PM",
        latitude: "27.3389",
        longitude: "88.5583",
        images: ["https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"],
        featured: true,
      },
      {
        name: "Pemayangtse Monastery",
        description: "One of the oldest monasteries in Sikkim, offering breathtaking views of Kanchenjunga. Founded in 1705, it represents the perfect monastery.",
        region: "West",
        visitingHours: "5:30 AM - 7:00 PM",
        latitude: "27.2167",
        longitude: "88.2167",
        images: ["https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"],
        featured: true,
      },
      {
        name: "Tashiding Monastery",
        description: "Sacred monastery situated on a conical hilltop, believed to wash away sins. The heart of Sikkim, blessed by Guru Rinpoche himself.",
        region: "West",
        visitingHours: "6:00 AM - 5:00 PM",
        latitude: "27.3667",
        longitude: "88.2833",
        images: ["https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"],
        featured: true,
      },
      {
        name: "Enchey Monastery",
        description: "Historic monastery famous for its annual Cham dance and spiritual significance. Built on a site blessed by Lama Drupthob Karpo.",
        region: "East",
        visitingHours: "6:30 AM - 6:30 PM",
        latitude: "27.3433",
        longitude: "88.6167",
        images: ["https://images.unsplash.com/photo-1518837695005-2083093ee35b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"],
        featured: false,
      },
      {
        name: "Dubdi Monastery",
        description: "The first monastery built in Sikkim, showcasing ancient Buddhist traditions. Founded in 1701 by Chogyal Namgyal and Lhatsun Chenpo.",
        region: "West",
        visitingHours: "5:00 AM - 6:00 PM",
        latitude: "27.3333",
        longitude: "88.2167",
        images: ["https://images.unsplash.com/photo-1609137144813-7d9921338f24?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"],
        featured: false,
      }
    ];

    // Seed Tourist Places
    const samplePlaces: InsertTouristPlace[] = [
      {
        name: "Tsomgo Lake",
        description: "Sacred glacial lake surrounded by snow-capped mountains, changing colors with seasons. A high-altitude lake that remains frozen during winter months.",
        category: "Nature",
        region: "East",
        elevation: 12400,
        latitude: "27.3667",
        longitude: "88.7667",
        images: ["https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"],
        featured: true,
      },
      {
        name: "Kanchenjunga Peak",
        description: "World's third highest mountain peak, offering spectacular sunrise and sunset views. Sacred to the people of Sikkim and Nepal.",
        category: "Adventure",
        region: "North",
        elevation: 28169,
        latitude: "27.7025",
        longitude: "88.1475",
        images: ["https://images.unsplash.com/photo-1582719471384-894fbb16e074?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"],
        featured: true,
      },
      {
        name: "Yumthang Valley",
        description: "Valley of Flowers with hundreds of rhododendron species and hot springs. A paradise for nature lovers and botanists.",
        category: "Nature",
        region: "North",
        elevation: 11800,
        latitude: "27.7667",
        longitude: "88.7000",
        images: ["https://images.unsplash.com/photo-1628155930542-3c7a64e2c833?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"],
        featured: true,
      },
      {
        name: "Rabdentse Ruins",
        description: "Archaeological remains of Sikkim's former capital with panoramic mountain views. Historical significance dating back to the 17th century.",
        category: "Heritage",
        region: "West",
        elevation: 7000,
        latitude: "27.2667",
        longitude: "88.2333",
        images: ["https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"],
        featured: false,
      },
      {
        name: "Nathu La Pass",
        description: "Historic mountain pass on the Indo-China border with breathtaking alpine scenery. An important trade route and tourist destination.",
        category: "Adventure",
        region: "East",
        elevation: 14140,
        latitude: "27.3833",
        longitude: "88.8500",
        images: ["https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"],
        featured: false,
      },
      {
        name: "Khecheopalri Lake",
        description: "Sacred wish-fulfilling lake surrounded by dense forests. Known for its crystal clear waters and spiritual significance in Buddhist and Hindu traditions.",
        category: "Religious",
        region: "West",
        elevation: 5650,
        latitude: "27.3000",
        longitude: "88.2167",
        images: ["https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"],
        featured: true,
      },
      {
        name: "Temi Tea Garden",
        description: "Sikkim's only tea estate producing premium organic tea with panoramic valley views. Established in 1969, offering scenic beauty and tea tasting experiences.",
        category: "Nature",
        region: "South",
        elevation: 4500,
        latitude: "27.1667",
        longitude: "88.3333",
        images: ["https://images.unsplash.com/photo-1628155930542-3c7a64e2c833?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"],
        featured: true,
      },
      {
        name: "Char Dham",
        description: "Sacred pilgrimage site featuring replicas of India's four holy shrines. A spiritual complex offering devotees a comprehensive pilgrimage experience.",
        category: "Religious",
        region: "South",
        elevation: 6500,
        latitude: "27.2000",
        longitude: "88.3500",
        images: ["https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"],
        featured: false,
      }
    ];

    // Seed Gallery Images
    const sampleGallery: InsertGalleryImage[] = [
      {
        title: "Prayer Flags in the Himalayas",
        description: "Colorful prayer flags fluttering against the majestic mountain backdrop",
        category: "Culture",
        imageUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800",
        location: "Various monasteries",
      },
      {
        title: "Monastery Architecture",
        description: "Traditional Buddhist monastery showcasing intricate Tibetan architecture",
        category: "Monasteries",
        imageUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800",
        location: "Pemayangtse Monastery",
      },
      {
        title: "Himalayan Sunrise",
        description: "Breathtaking sunrise over the snow-capped peaks of Kanchenjunga",
        category: "Nature",
        imageUrl: "https://images.unsplash.com/photo-1582719471384-894fbb16e074?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800",
        location: "Kanchenjunga Range",
      },
      {
        title: "Monk in Meditation",
        description: "Buddhist monk in peaceful meditation within monastery walls",
        category: "Culture",
        imageUrl: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800",
        location: "Rumtek Monastery",
      }
    ];

    // Create entries in Firebase
    for (const monastery of sampleMonasteries) {
      await this.createMonastery(monastery);
    }

    for (const place of samplePlaces) {
      await this.createTouristPlace(place);
    }

    for (const image of sampleGallery) {
      await this.createGalleryImage(image);
    }

  }

  // Monastery methods
  async getMonasteries(): Promise<Monastery[]> {
    const snapshot = await getDocs(this.monasteries);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: convertTimestamp(doc.data().createdAt),
      updatedAt: convertTimestamp(doc.data().updatedAt),
    } as Monastery));
  }

  async getMonastery(id: string): Promise<Monastery | undefined> {
    const docRef = doc(this.monasteries, id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return undefined;
    
    return {
      id: docSnap.id,
      ...docSnap.data(),
      createdAt: convertTimestamp(docSnap.data().createdAt),
      updatedAt: convertTimestamp(docSnap.data().updatedAt),
    } as Monastery;
  }

  async getMonasteriesByRegion(region: string): Promise<Monastery[]> {
    const q = query(this.monasteries, where("region", "==", region));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: convertTimestamp(doc.data().createdAt),
      updatedAt: convertTimestamp(doc.data().updatedAt),
    } as Monastery));
  }

  async createMonastery(monastery: InsertMonastery): Promise<Monastery> {
    const now = Timestamp.now();
    const docRef = await addDoc(this.monasteries, {
      ...monastery,
      createdAt: now,
      updatedAt: now,
    });
    
    return {
      id: docRef.id,
      ...monastery,
      createdAt: now.toDate(),
      updatedAt: now.toDate(),
    };
  }

  async updateMonastery(id: string, monastery: Partial<InsertMonastery>): Promise<Monastery | undefined> {
    const docRef = doc(this.monasteries, id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return undefined;
    
    await updateDoc(docRef, {
      ...monastery,
      updatedAt: Timestamp.now(),
    });
    
    const updated = await getDoc(docRef);
    return {
      id: updated.id,
      ...updated.data(),
      createdAt: convertTimestamp(updated.data()?.createdAt),
      updatedAt: convertTimestamp(updated.data()?.updatedAt),
    } as Monastery;
  }

  async deleteMonastery(id: string): Promise<boolean> {
    try {
      await deleteDoc(doc(this.monasteries, id));
      return true;
    } catch {
      return false;
    }
  }

  // Tourist Places methods
  async getTouristPlaces(): Promise<TouristPlace[]> {
    const snapshot = await getDocs(this.touristPlaces);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: convertTimestamp(doc.data().createdAt),
      updatedAt: convertTimestamp(doc.data().updatedAt),
    } as TouristPlace));
  }

  async getTouristPlace(id: string): Promise<TouristPlace | undefined> {
    const docRef = doc(this.touristPlaces, id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return undefined;
    
    return {
      id: docSnap.id,
      ...docSnap.data(),
      createdAt: convertTimestamp(docSnap.data().createdAt),
      updatedAt: convertTimestamp(docSnap.data().updatedAt),
    } as TouristPlace;
  }

  async getTouristPlacesByCategory(category: string): Promise<TouristPlace[]> {
    const q = query(this.touristPlaces, where("category", "==", category));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: convertTimestamp(doc.data().createdAt),
      updatedAt: convertTimestamp(doc.data().updatedAt),
    } as TouristPlace));
  }

  async getTouristPlacesByRegion(region: string): Promise<TouristPlace[]> {
    const q = query(this.touristPlaces, where("region", "==", region));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: convertTimestamp(doc.data().createdAt),
      updatedAt: convertTimestamp(doc.data().updatedAt),
    } as TouristPlace));
  }

  async createTouristPlace(place: InsertTouristPlace): Promise<TouristPlace> {
    const now = Timestamp.now();
    const docRef = await addDoc(this.touristPlaces, {
      ...place,
      createdAt: now,
      updatedAt: now,
    });
    
    return {
      id: docRef.id,
      ...place,
      createdAt: now.toDate(),
      updatedAt: now.toDate(),
    };
  }

  async updateTouristPlace(id: string, place: Partial<InsertTouristPlace>): Promise<TouristPlace | undefined> {
    const docRef = doc(this.touristPlaces, id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return undefined;
    
    await updateDoc(docRef, {
      ...place,
      updatedAt: Timestamp.now(),
    });
    
    const updated = await getDoc(docRef);
    return {
      id: updated.id,
      ...updated.data(),
      createdAt: convertTimestamp(updated.data()?.createdAt),
      updatedAt: convertTimestamp(updated.data()?.updatedAt),
    } as TouristPlace;
  }

  async deleteTouristPlace(id: string): Promise<boolean> {
    try {
      await deleteDoc(doc(this.touristPlaces, id));
      return true;
    } catch {
      return false;
    }
  }

  // Gallery methods
  async getGalleryImages(): Promise<GalleryImage[]> {
    const snapshot = await getDocs(this.galleryImages);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: convertTimestamp(doc.data().createdAt),
    } as GalleryImage));
  }

  async getGalleryImagesByCategory(category: string): Promise<GalleryImage[]> {
    const q = query(this.galleryImages, where("category", "==", category));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: convertTimestamp(doc.data().createdAt),
    } as GalleryImage));
  }

  async createGalleryImage(image: InsertGalleryImage): Promise<GalleryImage> {
    const now = Timestamp.now();
    const docRef = await addDoc(this.galleryImages, {
      ...image,
      createdAt: now,
    });
    
    return {
      id: docRef.id,
      ...image,
      createdAt: now.toDate(),
    };
  }

  async deleteGalleryImage(id: string): Promise<boolean> {
    try {
      await deleteDoc(doc(this.galleryImages, id));
      return true;
    } catch {
      return false;
    }
  }

  // Feedback methods
  async getFeedback(): Promise<Feedback[]> {
    const snapshot = await getDocs(this.feedback);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: convertTimestamp(doc.data().createdAt),
    } as Feedback));
  }

  async getApprovedFeedback(): Promise<Feedback[]> {
    const q = query(this.feedback, where("approved", "==", true));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: convertTimestamp(doc.data().createdAt),
    } as Feedback));
  }

  async createFeedback(feedback: InsertFeedback, userId?: string): Promise<Feedback> {
    const now = Timestamp.now();
    const docRef = await addDoc(this.feedback, {
      ...feedback,
      userId,
      approved: false,
      createdAt: now,
    });
    
    return {
      id: docRef.id,
      ...feedback,
      approved: false,
      createdAt: now.toDate(),
    };
  }

  async approveFeedback(id: string): Promise<boolean> {
    try {
      await updateDoc(doc(this.feedback, id), { approved: true });
      return true;
    } catch {
      return false;
    }
  }

  async deleteFeedback(id: string): Promise<boolean> {
    try {
      await deleteDoc(doc(this.feedback, id));
      return true;
    } catch {
      return false;
    }
  }


  // User methods
  async getUser(id: string): Promise<User | undefined> {
    try {
      const docSnap = await getDoc(doc(this.users, id));
      if (docSnap.exists()) {
        return {
          id: docSnap.id,
          ...docSnap.data(),
          createdAt: convertTimestamp(docSnap.data().createdAt),
          lastLogin: docSnap.data().lastLogin ? convertTimestamp(docSnap.data().lastLogin) : null,
        } as User;
      }
      return undefined;
    } catch {
      return undefined;
    }
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    try {
      const q = query(this.users, where("email", "==", email));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        const doc = snapshot.docs[0];
        return {
          id: doc.id,
          ...doc.data(),
          createdAt: convertTimestamp(doc.data().createdAt),
          lastLogin: doc.data().lastLogin ? convertTimestamp(doc.data().lastLogin) : null,
        } as User;
      }
      return undefined;
    } catch {
      return undefined;
    }
  }

  async createUser(user: InsertUser & { id: string }): Promise<User> {
    const now = Timestamp.now();
    const { id, ...userData } = user;
    
    await addDoc(this.users, {
      id,
      ...userData,
      createdAt: now,
      lastLogin: null,
    });
    
    return {
      id,
      ...userData,
      createdAt: now.toDate(),
      lastLogin: null,
    };
  }

  async updateUserLastLogin(id: string): Promise<void> {
    const q = query(this.users, where("id", "==", id));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      await updateDoc(snapshot.docs[0].ref, { 
        lastLogin: Timestamp.now() 
      });
    }
  }
}

export const storage = new FirebaseStorage();