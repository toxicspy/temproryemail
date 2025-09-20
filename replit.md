# TempMail Application

## Overview

This is a temporary email application that allows users to generate disposable email addresses and receive emails in real-time. The application provides a clean, modern interface for managing temporary inboxes with features like email viewing, deletion, and real-time notifications. Built as a full-stack TypeScript application with React frontend and Express backend, it serves as a privacy-focused solution for users who need temporary email addresses for testing, sign-ups, or avoiding spam.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **Build Tool**: Vite for fast development and optimized production builds
- **Styling**: Tailwind CSS with CSS variables for theming, supporting both light and dark modes

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **API Design**: RESTful endpoints with WebSocket support for real-time email notifications
- **Session Management**: Express sessions with PostgreSQL session store
- **Error Handling**: Centralized error middleware with proper HTTP status codes
- **Development**: Hot reloading with Vite integration in development mode

### Data Storage Solutions
- **Database**: PostgreSQL with Neon serverless database for scalability
- **ORM**: Drizzle ORM for type-safe database operations and migrations
- **Schema**: Shared TypeScript schema definitions using Drizzle-Zod for validation
- **Fallback Storage**: In-memory storage implementation for development and testing
- **Data Models**: Emails and temporary accounts with automatic cleanup of expired accounts

### Authentication and Authorization
- **Approach**: Session-based authentication without traditional user accounts
- **Temporary Accounts**: Users generate temporary email addresses with automatic expiration
- **Security**: No persistent user data, privacy-focused design
- **Session Storage**: PostgreSQL-backed sessions for production scalability

## External Dependencies

### Core Frameworks and Libraries
- **React Ecosystem**: React 18, React DOM, TanStack Query for data fetching
- **Backend**: Express.js, WebSocket (ws) for real-time communication
- **Database**: Drizzle ORM, Neon serverless PostgreSQL, connect-pg-simple for sessions
- **Validation**: Zod for runtime type checking, Drizzle-Zod for schema validation

### UI and Styling
- **Component Library**: Radix UI primitives for accessible, unstyled components
- **Styling**: Tailwind CSS with PostCSS, CSS variables for theming
- **Icons**: Lucide React for consistent iconography
- **Form Handling**: React Hook Form with Hookform resolvers for validation

### Development and Build Tools
- **Build System**: Vite with React plugin and TypeScript support
- **Development**: TSX for TypeScript execution, ESBuild for production builds
- **Code Quality**: TypeScript for static typing, path mapping for clean imports
- **Replit Integration**: Specialized Vite plugins for Replit development environment

### Utility Libraries
- **Date Handling**: date-fns for date formatting and manipulation
- **Styling Utilities**: clsx and class-variance-authority for conditional classes
- **Development**: Various UI carousel, command palette, and utility components

### Real-time Communication
- **WebSockets**: Native WebSocket implementation for real-time email notifications
- **Broadcasting**: Multi-client support with email-based channel management
- **Connection Management**: Automatic reconnection and error handling