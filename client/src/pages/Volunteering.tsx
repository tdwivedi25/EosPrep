import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { VolunteeringFilterSidebar, type VolunteeringFilters } from "@/components/VolunteeringFilterSidebar";
import { ProgramCard } from "@/components/ProgramCard";
import { ProgramSkeleton } from "@/components/ProgramSkeleton";
import type { Program } from "@shared/schema";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function Volunteering() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<VolunteeringFilters>({
    age: [],
    cause: [],
    location: [],
    commitment: [],
  });

  // Fetch volunteering opportunities from API
  const { data: programs = [], isLoading, error } = useQuery<Program[]>({
    queryKey: ["/api/volunteering"],
  });

  // Handle filter changes
  const handleFilterChange = (filterType: keyof VolunteeringFilters, value: string) => {
    setFilters((prev) => {
      const currentValues = prev[filterType];
      const newValues = currentValues.includes(value)
        ? currentValues.filter((v) => v !== value)
        : [...currentValues, value];
      return { ...prev, [filterType]: newValues };
    });
  };

  // Clear all filters
  const handleClearAll = () => {
    setFilters({
      age: [],
      cause: [],
      location: [],
      commitment: [],
    });
    setSearchQuery("");
  };

  // Filter volunteering opportunities based on search and filters
  const filteredPrograms = useMemo(() => {
    return programs.filter((program) => {
      // Helper to safely convert to string
      const safeString = (value: any): string => {
        if (value == null) return "";
        if (typeof value === "string") return value;
        if (Array.isArray(value)) return value.join(" ");
        return String(value);
      };

      // Search filter
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        safeString(program.name).toLowerCase().includes(searchLower) ||
        safeString(program.field).toLowerCase().includes(searchLower) ||
        safeString(program.location).toLowerCase().includes(searchLower) ||
        safeString(program.description).toLowerCase().includes(searchLower);

      // Age filter - direct string comparison
      const matchesAge =
        filters.age.length === 0 ||
        filters.age.some((age) =>
          program.gradeLevel.some(
            (pg) => String(pg).toLowerCase() === age.toLowerCase()
          )
        );

      // Cause filter - case-insensitive
      const matchesCause =
        filters.cause.length === 0 ||
        filters.cause.some(
          (f) => safeString(program.field).toLowerCase() === f.toLowerCase()
        );

      // Location filter
      const matchesLocation =
        filters.location.length === 0 ||
        filters.location.some((loc) =>
          safeString(program.location).toLowerCase().includes(loc.toLowerCase())
        );

      // Commitment filter - for now using cost field as placeholder
      const matchesCommitment =
        filters.commitment.length === 0 ||
        filters.commitment.some((commitment) => {
          const commitmentLower = commitment.toLowerCase();
          const programCommitmentLower = safeString(program.cost).toLowerCase();
          return programCommitmentLower.includes(commitmentLower) || true; // Placeholder logic
        });

      return (
        matchesSearch &&
        matchesAge &&
        matchesCause &&
        matchesLocation &&
        matchesCommitment
      );
    });
  }, [programs, searchQuery, filters]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection 
        searchQuery={searchQuery} 
        onSearchChange={setSearchQuery}
        title="Volunteering Hub"
        description="Find volunteer and leadership opportunities by age, interest, and cause—built to grow your impact, skills, and confidence."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {/* Mobile Filters */}
        <div className="lg:hidden mb-6">
          <VolunteeringFilterSidebar
            filters={filters}
            onFilterChange={handleFilterChange}
            onClearAll={handleClearAll}
            isMobile
          />
        </div>

        <div className="flex gap-6">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block flex-shrink-0">
            <VolunteeringFilterSidebar
              filters={filters}
              onFilterChange={handleFilterChange}
              onClearAll={handleClearAll}
            />
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {/* Results Count */}
            <div className="mb-6">
              <p className="text-sm text-muted-foreground" data-testid="text-results-count">
                {isLoading ? (
                  "Loading opportunities..."
                ) : (
                  `Showing ${filteredPrograms.length} ${filteredPrograms.length === 1 ? "opportunity" : "opportunities"}`
                )}
              </p>
            </div>

            {/* Error State */}
            {error && (
              <Alert variant="destructive" className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>
                  Failed to load volunteering opportunities. Please try again later.
                </AlertDescription>
              </Alert>
            )}

            {/* Programs Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(6)].map((_, i) => (
                  <ProgramSkeleton key={i} />
                ))}
              </div>
            ) : filteredPrograms.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground text-lg" data-testid="text-no-results">
                  No opportunities found matching your filters. Try adjusting your search or filters.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredPrograms.map((program) => (
                  <ProgramCard key={program.id} program={program} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
