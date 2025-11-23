import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { FilterSidebar, type Filters } from "@/components/FilterSidebar";
import { ProgramCard } from "@/components/ProgramCard";
import { ProgramSkeleton } from "@/components/ProgramSkeleton";
import type { Program } from "@shared/schema";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function Programs() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<Filters>({
    gradeLevel: [],
    field: [],
    location: [],
    cost: [],
    duration: [],
  });

  // Fetch programs from API
  const { data: programs = [], isLoading, error } = useQuery<Program[]>({
    queryKey: ["/api/programs"],
  });

  // Handle filter changes
  const handleFilterChange = (filterType: keyof Filters, value: string) => {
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
      gradeLevel: [],
      field: [],
      location: [],
      cost: [],
      duration: [],
    });
    setSearchQuery("");
  };

  // Filter programs based on search and filters
  const filteredPrograms = useMemo(() => {
    return programs.filter((program) => {
      // Search filter
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        program.name.toLowerCase().includes(searchLower) ||
        program.field.toLowerCase().includes(searchLower) ||
        program.location.toLowerCase().includes(searchLower) ||
        program.description.toLowerCase().includes(searchLower);

      // Grade level filter
      const matchesGrade =
        filters.gradeLevel.length === 0 ||
        filters.gradeLevel.some((grade) => program.gradeLevel.includes(grade));

      // Field filter
      const matchesField =
        filters.field.length === 0 ||
        filters.field.includes(program.field);

      // Location filter
      const matchesLocation =
        filters.location.length === 0 ||
        filters.location.some((loc) =>
          program.location.toLowerCase().includes(loc.toLowerCase())
        );

      // Cost filter
      const matchesCost =
        filters.cost.length === 0 ||
        filters.cost.some((cost) => {
          const costLower = cost.toLowerCase();
          const programCostLower = program.cost.toLowerCase();
          if (costLower === "free") {
            return programCostLower.includes("free") || programCostLower === "$0";
          }
          if (costLower === "paid") {
            return !programCostLower.includes("free") && programCostLower !== "$0";
          }
          if (costLower === "scholarship available") {
            return programCostLower.includes("scholarship");
          }
          return false;
        });

      // Duration filter
      const matchesDuration =
        filters.duration.length === 0 ||
        !program.duration ||
        filters.duration.some((dur) =>
          program.duration?.toLowerCase().includes(dur.toLowerCase())
        );

      return (
        matchesSearch &&
        matchesGrade &&
        matchesField &&
        matchesLocation &&
        matchesCost &&
        matchesDuration
      );
    });
  }, [programs, searchQuery, filters]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {/* Mobile Filters */}
        <div className="lg:hidden mb-6">
          <FilterSidebar
            filters={filters}
            onFilterChange={handleFilterChange}
            onClearAll={handleClearAll}
            isMobile
          />
        </div>

        <div className="flex gap-6">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block flex-shrink-0">
            <FilterSidebar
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
                  "Loading programs..."
                ) : (
                  `Showing ${filteredPrograms.length} ${filteredPrograms.length === 1 ? "program" : "programs"}`
                )}
              </p>
            </div>

            {/* Error State */}
            {error && (
              <Alert variant="destructive" className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>
                  Failed to load programs. Please try again later.
                </AlertDescription>
              </Alert>
            )}

            {/* Loading State */}
            {isLoading && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {[...Array(6)].map((_, i) => (
                  <ProgramSkeleton key={i} />
                ))}
              </div>
            )}

            {/* Empty State */}
            {!isLoading && !error && filteredPrograms.length === 0 && (
              <div className="text-center py-16" data-testid="empty-state">
                <div className="max-w-md mx-auto">
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    No programs found
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    Try adjusting your filters or search query to find more programs.
                  </p>
                  <button
                    onClick={handleClearAll}
                    className="text-primary hover:underline font-medium"
                    data-testid="button-clear-all-empty"
                  >
                    Clear all filters
                  </button>
                </div>
              </div>
            )}

            {/* Program Grid */}
            {!isLoading && !error && filteredPrograms.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
