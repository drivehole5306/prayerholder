# Prayer Bot Dashboard

## Overview

This is a full-stack web application that provides a dashboard for managing a Discord prayer bot. The system consists of a React frontend with a modern UI built using shadcn/ui components, an Express backend API, and uses Drizzle ORM for database operations with PostgreSQL. The application allows users to monitor prayer requests, view bot statistics, manage bot activity, and configure various settings.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Library**: shadcn/ui components built on top of Radix UI primitives
- **Styling**: Tailwind CSS with custom Discord-themed color variables
- **Build Tool**: Vite for development and production builds

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Pattern**: RESTful API design
- **Middleware**: Custom logging middleware for API requests
- **Error Handling**: Centralized error handling middleware
- **Development**: Hot reload with Vite integration in development mode

### Database Layer
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with persistent storage
- **Schema Management**: Drizzle migrations with schema versioning
- **Connection**: Neon serverless driver for PostgreSQL connections
- **Storage**: DatabaseStorage implementation replacing in-memory storage

## Key Components

### Frontend Components
- **Dashboard**: Main dashboard with statistics cards, recent prayers, and bot activity
- **Sidebar**: Navigation component with bot status and menu items
- **UI Components**: Comprehensive set of reusable UI components from shadcn/ui
- **Forms**: Form handling with React Hook Form and Zod validation

### Backend Services
- **Storage Layer**: Abstracted storage interface with in-memory implementation for development
- **Route Handlers**: Organized API endpoints for prayers, bot stats, and activities
- **Discord Integration**: Discord.js integration for bot functionality

### Database Schema
- **Users**: User authentication and management
- **Prayers**: Prayer request storage with user attribution and timestamps
- **Bot Activity**: Activity logging for bot actions and interactions
- **Bot Stats**: Aggregated statistics for dashboard display

## Data Flow

1. **Client Requests**: React components use TanStack Query to fetch data from API endpoints
2. **API Processing**: Express routes handle requests and interact with the storage layer
3. **Database Operations**: Drizzle ORM performs type-safe database operations
4. **Response Handling**: API responses are cached and managed by React Query
5. **UI Updates**: Components automatically re-render when data changes

## External Dependencies

### Core Dependencies
- **Discord.js**: Discord bot framework for bot functionality
- **Neon Serverless**: PostgreSQL database driver for serverless environments
- **Drizzle ORM**: Type-safe ORM for database operations
- **TanStack Query**: Server state management and caching
- **Radix UI**: Headless UI components for accessibility

### Development Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Type safety across the entire stack
- **Tailwind CSS**: Utility-first CSS framework
- **ESBuild**: Fast JavaScript bundler for production builds

### Authentication & Session Management
- **Session Storage**: Uses connect-pg-simple for PostgreSQL session storage
- **Authentication**: Prepared for user authentication with password hashing

## Deployment Strategy

### Development Environment
- **Hot Reload**: Vite development server with HMR
- **API Integration**: Express server serves both API and static files in development
- **Database**: Uses DATABASE_URL environment variable for connection

### Production Build
- **Frontend**: Vite builds optimized React application to `dist/public`
- **Backend**: ESBuild bundles Express server to `dist/index.js`
- **Static Serving**: Express serves built frontend files in production
- **Environment**: NODE_ENV determines development vs production behavior

### Database Management
- **Migrations**: Drizzle Kit handles database schema migrations
- **Schema Sync**: `db:push` command synchronizes schema with database
- **Connection**: Uses Neon serverless for scalable PostgreSQL hosting

The application is designed to be deployed on platforms like Replit, with specific configurations for development banner integration and runtime error handling in the Replit environment.