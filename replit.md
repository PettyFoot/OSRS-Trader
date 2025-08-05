# Overview

This is an OSRS (Old School RuneScape) Grand Exchange price tracking application that provides real-time market data, item analysis, and trading insights. The application features a modern web interface for browsing items, tracking favorites, analyzing market trends, and monitoring profit margins. It serves as a comprehensive tool for RuneScape players to make informed trading decisions in the Grand Exchange marketplace.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on top of Radix UI primitives
- **Styling**: Tailwind CSS with a custom dark theme optimized for gaming aesthetics
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with JSON responses
- **Error Handling**: Centralized error middleware with proper HTTP status codes
- **Logging**: Custom request/response logging middleware

## Data Storage Solutions
- **Database**: PostgreSQL with Neon as the hosting provider
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema evolution
- **Development Storage**: In-memory storage implementation for rapid development

## Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL session store
- **User System**: Basic username/password authentication (foundation for future expansion)

## External Dependencies
- **Database Hosting**: Neon Database (PostgreSQL)
- **UI Components**: Radix UI for accessible, unstyled primitives
- **Icons**: Lucide React for consistent iconography
- **Date Handling**: date-fns for date manipulation
- **Build Tools**: esbuild for production builds, tsx for development
- **Development Tools**: Replit-specific plugins for enhanced development experience

## Key Architectural Decisions

### Monolithic Structure with Separation of Concerns
The application uses a monolithic architecture with clear separation between client, server, and shared code. This approach simplifies deployment while maintaining code organization through the `client/`, `server/`, and `shared/` directories.

### Type-Safe Database Layer
Drizzle ORM provides compile-time type safety for database operations, reducing runtime errors and improving developer experience. The schema is centrally defined and shared between client and server.

### Component-Driven UI
The frontend leverages a comprehensive component library (shadcn/ui) built on Radix UI primitives, ensuring accessibility and consistency while allowing for extensive customization through Tailwind CSS.

### Real-Time Data Strategy
The application is designed to handle real-time market data updates, with TanStack Query providing caching and background refetching capabilities for optimal user experience.

### Gaming-Optimized UX
The interface uses a custom dark theme with orange accents that aligns with gaming aesthetics, providing an immersive experience for RuneScape players while maintaining excellent readability and usability.