# Sikkim Monasteries & Tourism Portal

## Overview

This is a fullstack web application for showcasing the monasteries and tourist destinations of Sikkim, India. The project serves as a comprehensive tourism portal with both public user features and administrative capabilities. Built with React on the frontend and Express.js on the backend, the application provides an immersive experience for exploring Sikkim's spiritual and natural beauty through interactive maps, detailed monastery information, tourist place guides, photo galleries, and travel planning resources.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Styling**: TailwindCSS with shadcn/ui component library for consistent design
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **Form Handling**: React Hook Form with Zod validation for type-safe forms
- **UI Components**: Radix UI primitives with custom styling for accessibility

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with organized route handlers
- **Authentication**: JWT-based authentication for admin access
- **Password Security**: bcrypt for password hashing
- **Middleware**: Custom logging, error handling, and authentication middleware

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon serverless PostgreSQL
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Session Storage**: PostgreSQL-based session storage using connect-pg-simple

### Authentication and Authorization
- **Admin Authentication**: JWT tokens with role-based access control
- **Session Management**: Server-side session storage for admin portal
- **Protected Routes**: Middleware-based route protection for admin endpoints
- **Client-side Auth**: Token storage and automatic header injection for API calls

### Database Schema Design
- **Monasteries**: Complete monastery information with coordinates, visiting hours, and images
- **Tourist Places**: Categorized destinations with elevation data and regional organization
- **Gallery**: Organized photo collection with categories and metadata
- **Feedback**: User reviews and ratings with approval workflow
- **Admin Users**: Administrative account management with role permissions

### Key Features Architecture
- **Interactive Mapping**: Leaflet.js integration for location visualization and exploration
- **Image Management**: Multi-image support for monasteries and places with JSON storage
- **Regional Organization**: Sikkim divided into North, South, East, and West regions
- **Category System**: Tourist places categorized as Nature, Religious, Adventure, and Heritage
- **Search and Filtering**: Real-time filtering by region, category, and text search
- **Responsive Design**: Mobile-first approach with adaptive layouts

## External Dependencies

### Core Framework Dependencies
- **@vitejs/plugin-react**: React support for Vite build system
- **express**: Web application framework for Node.js
- **wouter**: Lightweight routing library for React applications

### Database and ORM
- **drizzle-orm**: TypeScript ORM for database operations
- **drizzle-kit**: Database migration and schema management tools
- **@neondatabase/serverless**: Serverless PostgreSQL database driver
- **connect-pg-simple**: PostgreSQL session store for Express

### Authentication and Security
- **jsonwebtoken**: JWT token generation and verification
- **bcrypt**: Password hashing and comparison utilities

### UI and Styling
- **tailwindcss**: Utility-first CSS framework
- **@radix-ui/react-***: Accessible UI component primitives
- **class-variance-authority**: Utility for creating variant-based component APIs
- **clsx**: Conditional className utility

### Form Management and Validation
- **react-hook-form**: Performant forms library with minimal re-renders
- **@hookform/resolvers**: Validation resolver integrations
- **zod**: TypeScript-first schema validation library
- **drizzle-zod**: Integration between Drizzle ORM and Zod validation

### Data Fetching and State Management
- **@tanstack/react-query**: Server state management and caching
- **date-fns**: Modern JavaScript date utility library

### Development Tools
- **typescript**: Static type checking for JavaScript
- **tsx**: TypeScript execution environment for Node.js
- **esbuild**: Fast JavaScript bundler for production builds

### Map Integration
- **leaflet**: Open-source JavaScript mapping library (loaded dynamically)

### Replit Integration
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Development tooling for Replit environment