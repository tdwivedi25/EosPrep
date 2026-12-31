# EosPrep

**Live Web App**: https://eosprep.org/

**Role**: Solo Designer & Full-Stack Developer

EosPrep is a free, solo-built college-prep web application that unifies scattered academic resources for high school students into four searchable hubs: a Summer Program Finder, Volunteering Hub, SAT/ACT/AP Test Prep Directory, and College Counseling Portal. Built from scratch and iterated through real student feedback, the platform has reached 6,900+ unique visitors and 23,000+ page views.

## System Architecture

EosPrep is built around a three-layer architecture designed to minimize manual data entry while keeping resource filtering fast on the client side:

![EosPrep Three-Layer System Architecture](architecture.png)


## Repository Structure

• **`client/`**: React + TypeScript frontend featuring a sticky multi-attribute filter sidebar (`FilterSidebar.tsx`, `CounselingFilterSidebar.tsx`, `TestPrepFilterSidebar.tsx`, `VolunteeringFilterSidebar.tsx`), full-width structured resource cards (`ProgramCard.tsx`), and shadcn/ui components.

• **`server/`**: Node.js and Express server (`routes.ts`, `storage.ts`) handling API endpoints, data fetching, user program suggestions, and subscriber workflows.

• **`shared/`**: Shared TypeScript types and Drizzle/Zod validation schemas (`schema.ts`) ensuring end-to-end type safety between client and server.


## Key Engineering & Design Iterations
1. **Removing the V1 Login Wall & Redesigning Navigation**

In V1, requiring user authentication created friction that caused prospective students to bounce before exploring resources. After mapping a 5-screen interactive prototype in Figma, I removed the login gate and rebuilt the homepage to route users directly into four standardized hubs with instant, multi-attribute filtering (grade level, subject interest, cost, and format).

2. **Automated Curation Pipeline (BeautifulSoup + Groq + Airtable)**

Manually cataloging over 100 summer programs and onboarding 4 college counselors was a major bottleneck. I built an automated ingestion pipeline using BeautifulSoup to scrape program pages and Groq LLM inference to parse unstructured descriptions into standardized schema fields (deadlines, eligibility, cost, and tags). The pipeline checks for duplicates against Airtable before flagging entries for final manual verification.

3. **User-Driven Growth & "Suggest a Program"**

During live usability demos with peers at my high school's MESA (Math, Engineering, Science Achievement) Club, students noted that niche local opportunities were missing from the directory. In response, I engineered a community submission workflow allowing students to suggest new programs directly through the web app for review and inclusion.

## Tech Stack

• **Frontend:** React, TypeScript, Tailwind CSS, Vite, TanStack Query, shadcn/ui

• **Backend & Schemas:** Node.js, Express, Drizzle ORM, Zod

• **Data Pipeline & CMS**: Python, BeautifulSoup, Groq AI API, Airtable

• **Deployment:** Namecheap (cPanel)

## Local Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/tdwivedi25/EosPrep.git
   cd EosPrep
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env` file in the root directory and provide your API/database credentials (such as Airtable API keys or database connection strings).

4. **Start the development server:**
   ```bash
   npm run dev
   ```
