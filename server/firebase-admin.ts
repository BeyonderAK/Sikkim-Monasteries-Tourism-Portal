import admin from 'firebase-admin';
import type { Request, Response, NextFunction } from 'express';

// Extend Express Request interface
declare global {
  namespace Express {
    interface Request {
      user?: {
        uid: string;
        email?: string;
        displayName?: string;
        photoURL?: string;
      };
    }
  }
}

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  // For development, use Application Default Credentials
  // In production, you would use proper service account credentials
  admin.initializeApp({
    projectId: "sikkimmonastery",
  });
}

export const adminAuth = admin.auth();
export const adminDb = admin.firestore();

// Middleware to verify Firebase Auth token
export const verifyFirebaseToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No valid authorization header' });
    }

    const token = authHeader.split('Bearer ')[1];
    const decodedToken = await adminAuth.verifyIdToken(token);
    
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      displayName: decodedToken.name,
      photoURL: decodedToken.picture,
    };
    
    next();
  } catch (error) {
    console.error('Error verifying Firebase token:', error);
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};