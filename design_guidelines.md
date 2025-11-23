# EosPrep Summer Program Finder - Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from Airbnb (discovery/search interface), Linear (clean typography), and modern educational platforms. This is a utility-focused discovery tool requiring clarity and efficient filtering.

## Core Color Palette (User-Specified)
- **Primary**: Indigo `#1E40AF` - CTA buttons, active filters, key links
- **Accent**: Yellow `#FACC15` - Highlights, badges (e.g., "Free", "Scholarship"), hover states
- **Background**: Light Gray `#F9FAFB` - Page background
- **Card Background**: White `#FFFFFF`
- **Text**: Gray-900 for headings, Gray-700 for body, Gray-500 for meta info

## Typography System
- **Primary Font**: Inter or DM Sans (Google Fonts)
- **Headings**: 
  - Hero Title: 3xl-4xl, font-bold
  - Program Card Titles: lg-xl, font-semibold
  - Section Headers: xl-2xl, font-semibold
- **Body**: base (16px), font-normal, leading-relaxed
- **Meta Info**: sm (14px), font-medium

## Layout & Spacing System
**Spacing Primitives**: Tailwind units of 2, 4, 6, 8, 12, 16
- Component padding: p-4 to p-6
- Section spacing: py-12 to py-16
- Card gaps: gap-6 on desktop, gap-4 on mobile
- Container: max-w-7xl mx-auto px-4

## Component Library

### Navbar
- Fixed top, white background with subtle shadow
- Logo (text-based "EosPrep") - left-aligned, indigo color, text-2xl font-bold
- Navigation links - horizontal on desktop, hamburger menu on mobile
- User profile icon - right-aligned (simple rounded circle with initial or user icon)
- Height: h-16, items centered vertically

### Hero Section
- **No large hero image** - focus on functionality
- Contained section with pt-24 pb-12 (accounts for fixed navbar)
- Centered content with max-w-3xl
- Title stack: Main heading + subtitle with mb-8
- Prominent search bar: Large input field (h-14) with search icon, rounded-lg, shadow-sm
- Clean, focused design without distracting backgrounds

### Filter Sidebar (Desktop) / Top Filters (Mobile)
- Desktop: Sticky sidebar (w-64 to w-72), left side, bg-white, rounded-lg, p-6
- Mobile: Collapsible accordion sections stacked vertically
- Filter groups: Each with label (text-sm font-semibold mb-3) and options
- Checkbox/button style filters with clear active states (indigo background when selected)
- "Clear All" link at bottom in gray-600

### Program Card Grid
- Desktop: 2-column grid (lg:grid-cols-2) with gap-6
- Mobile: Single column with gap-4
- Each card:
  - White background, rounded-xl, shadow-sm, hover:shadow-md transition
  - Program image: aspect-video at top, rounded-t-xl (use placeholder if no image)
  - Content padding: p-5
  - Top: Badge for field (small pill with colored background)
  - Program name: font-semibold, text-lg, text-gray-900
  - Meta row: Location, dates, cost - text-sm, gray-600, separated by dots
  - Description: 2 lines, text-ellipsis, text-sm, gray-700, line-clamp-2
  - CTA button: Full-width or right-aligned, indigo background, yellow hover, rounded-lg, py-2.5

### Buttons
- Primary: bg-indigo-600, hover:bg-indigo-700, text-white, rounded-lg, px-6 py-2.5, font-medium
- Secondary: border-2 border-indigo-600, text-indigo-600, hover:bg-indigo-50
- Filter chips: Small pills with rounded-full, active state with yellow background

### Search & Filter Interactions
- Search bar: Debounced input with loading state
- Active filters: Show count badge on filter groups
- Results count: Display "Showing X programs" below filters
- Empty state: Centered message with suggestion to adjust filters

## Images
**Hero Section**: No large hero image - keep focused on search/filter functionality
**Program Cards**: Each card should have a featured image (aspect-video, 16:9 ratio). Images show program activities, campus shots, or student experiences. Use object-cover for consistent sizing.

## Mobile Responsiveness
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Mobile: Stack filters above cards, collapsible sections
- Desktop: Side-by-side layout (filters left, cards right)
- Touch-friendly: Minimum tap target 44x44px
- Hamburger menu for navigation on mobile

## Animations
- Minimal, purposeful animations only
- Card hover: Subtle shadow elevation (shadow-sm to shadow-md)
- Filter selection: Quick background color transition
- Search: Subtle pulse on search icon when typing

## Accessibility
- High contrast ratios for text (WCAG AA minimum)
- Focus states: Visible outline on all interactive elements
- Aria labels for icons and filter controls
- Keyboard navigation support for all filters