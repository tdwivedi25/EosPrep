# EosPrep Summer Program Finder

## Overview

EosPrep is a summer program discovery platform designed to help high school students find opportunities in STEM, Arts, Leadership, Research, and Coding. The application provides a curated, searchable database of summer programs with filtering capabilities by grade level, field of interest, location, cost, and duration. The platform emphasizes clean, utility-focused design inspired by modern educational platforms and discovery interfaces.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Tooling**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast HMR (Hot Module Replacement)
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and data fetching

**UI Component System**
- shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Design system follows "new-york" style variant with custom color palette:
  - Primary: Indigo (#1E40AF) for CTAs and active states
  - Accent: Yellow (#FACC15) for highlights and badges
  - Background: Light Gray (#F9FAFB)
  - Typography: Inter/DM Sans font stack

**State Management**
- React Query for async state (API data fetching, caching)
- Local React state (useState) for UI interactions like filters and search
- No global state management library needed due to simple data flow

**Key UI Patterns**
- Responsive sidebar filtering (desktop) / accordion filtering (mobile)
- Card-based program display with lazy-loaded images
- Search-as-you-type with debounced filtering
- Skeleton loaders for loading states

### Backend Architecture

**Server Framework**
- Express.js for HTTP server and API routing
- Node.js runtime with ESM modules
- Development and production build configurations separated (index-dev.ts vs index-prod.ts)

**API Design**
- RESTful endpoints with `/api` prefix
- Single primary endpoint: `GET /api/programs` for fetching all programs
- JSON response format following Program schema defined in shared types

**Development vs Production**
- Development: Vite middleware integration for HMR and SPA fallback
- Production: Static file serving from compiled dist/public directory
- Separate entry points optimize for each environment's needs

### Data Storage Solutions

**Primary Data Source: Airtable**
- Programs stored in Airtable base (configured via environment variables)
- Server acts as a proxy/adapter layer between Airtable API and frontend
- Data fetched on-demand from Airtable, transformed to internal Program schema
- No local database persistence—single source of truth is Airtable

**Rationale**: Airtable chosen for non-technical content management, allowing program administrators to update data without code changes. Server-side transformation ensures type safety and consistent API contracts.

**Future Database Consideration**
- Drizzle ORM configured for PostgreSQL (via Neon serverless driver)
- Schema defined for users table (authentication placeholder)
- Currently unused but prepared for future features like user accounts, saved programs, or application tracking

**In-Memory Storage**
- MemStorage class provides simple user management without database
- Currently used for potential authentication flows
- Suitable for development; production would migrate to PostgreSQL

### Authentication & Authorization

**Current State**
- Basic user schema defined (username/password)
- No active authentication flow implemented
- MemStorage provides foundation for session-based auth

**Prepared Infrastructure**
- User types defined in shared schema (User, InsertUser)
- Zod schemas for validation (insertUserSchema)
- Routes prepared but not exposed

**Future Considerations**
- Session management would use connect-pg-simple for PostgreSQL-backed sessions
- Authentication likely to be username/password with hashed storage
- Authorization not yet scoped (all users would have equal access initially)

### External Dependencies

**Third-Party Services**
1. **Airtable API**
   - Purpose: Content management system for program data
   - Integration: Server-side fetch with Bearer token authentication
   - Configuration: `AIRTABLE_BASE_ID`, `AIRTABLE_TABLE_NAME`, `AIRTABLE_ACCESS_TOKEN`
   - Data transformation: Airtable records mapped to typed Program objects

2. **Neon Database** (Configured but unused)
   - Purpose: Serverless PostgreSQL for future user data
   - Integration: Drizzle ORM with @neondatabase/serverless driver
   - Configuration: `DATABASE_URL` environment variable

**Frontend Libraries**
1. **Radix UI Components**: Accessible, unstyled primitives for complex components (dialogs, dropdowns, accordions)
2. **shadcn/ui**: Pre-styled Radix components following design system
3. **Tailwind CSS**: Utility-first CSS framework
4. **Lucide React**: Icon library for consistent iconography
5. **React Hook Form + Zod**: Form validation (prepared for future forms)
6. **date-fns**: Date formatting utilities

**Development Tools**
1. **TypeScript**: Static typing across frontend, backend, and shared code
2. **Vite**: Build tool with plugin ecosystem (React, error overlay, Replit integrations)
3. **Drizzle Kit**: Database migrations and schema management
4. **esbuild**: Production server bundling

**Deployment Considerations**
- Replit-specific plugins for development banner and cartographer
- Environment-based plugin loading (development vs production)
- Static asset serving from dist/public in production
- Path aliases configured for clean imports (@/, @shared, @assets)