# Healthcare Dictation Platform

## Overview

HealthScribe is an AI-powered clinical dictation platform designed for healthcare providers to record patient visits and automatically generate structured SOAP notes. The application combines modern web technologies with healthcare-specific workflows to streamline clinical documentation while maintaining HIPAA compliance standards.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and modern component architecture
- **UI Library**: Radix UI components with shadcn/ui styling system for accessible, professional healthcare interfaces
- **Styling**: Tailwind CSS with custom healthcare-themed color palette (clinical whites, medical greens, professional blues)
- **State Management**: TanStack Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for full-stack type safety
- **API Design**: RESTful endpoints for dictation processing and SOAP note generation
- **Session Management**: Connect-pg-simple for PostgreSQL-backed session storage
- **Development**: Hot module replacement and runtime error overlay for enhanced developer experience

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema**: User management system with extensible design for healthcare data
- **Migrations**: Drizzle Kit for database schema versioning and deployment
- **Connection**: Neon Database serverless PostgreSQL for scalable cloud deployment

### Speech Recognition & AI Integration
- **Speech-to-Text**: Browser-based Web Speech API for real-time transcription
- **AI Processing**: OpenAI GPT-5 integration for intelligent SOAP note generation and transcription enhancement
- **Clinical Intelligence**: Context-aware processing using patient information and medical terminology

### Design System
- **Typography**: Inter font family optimized for clinical readability
- **Color Scheme**: Healthcare-specific palette with light/dark mode support
- **Component Library**: Comprehensive set of medical interface components including dictation controls, patient cards, and SOAP note formatters
- **Responsive Design**: Mobile-first approach with specialized layouts for clinical workflows

### Security & Compliance
- **Authentication**: Session-based authentication with secure cookie management
- **Data Protection**: HIPAA-compliant design patterns for patient data handling
- **API Security**: Input validation and sanitization for all clinical data endpoints

## External Dependencies

### Core Development
- **@neondatabase/serverless**: Serverless PostgreSQL database connection
- **drizzle-orm**: Type-safe ORM for database operations
- **drizzle-kit**: Database migration and schema management tools

### UI & Styling
- **@radix-ui/***: Comprehensive accessible component primitives for healthcare interfaces
- **tailwindcss**: Utility-first CSS framework with custom healthcare theme
- **class-variance-authority**: Type-safe component variant management
- **lucide-react**: Medical and general purpose icon library

### AI & Speech Processing
- **openai**: GPT-5 integration for clinical text processing and SOAP note generation
- **Web Speech API**: Browser-native speech recognition for real-time dictation

### Data Management
- **@tanstack/react-query**: Server state management and caching for clinical data
- **react-hook-form**: Form management for patient information and clinical documentation
- **@hookform/resolvers**: Form validation with Zod schema integration
- **zod**: Runtime type validation for clinical data structures

### Development Tools
- **vite**: Fast build tool with HMR and development optimizations
- **typescript**: Static type checking across the full stack
- **@replit/vite-plugin-runtime-error-modal**: Enhanced error handling for development