import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { motion, useReducedMotion } from "framer-motion";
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
    state: [],
    cost: [],
  });

  // Fetch programs from API
  const { data: programs = [], isLoading, error } = useQuery<Program[]>({
    queryKey: ["/api/programs"],
  });

  // DEBUG: log programs and any errors to help diagnose missing cards in production
  useEffect(() => {
    console.debug("[Programs] fetched programs:", programs);
  }, [programs]);

  useEffect(() => {
    if (error) console.error("[Programs] fetch error:", error);
  }, [error]);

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

  // Handle state filter change
  const handleStateChange = (state: string) => {
    setFilters((prev) => ({
      ...prev,
      state: prev.state.includes(state) ? [] : [state],
    }));
  };

  // Clear all filters
  const handleClearAll = () => {
    setFilters({
      gradeLevel: [],
      field: [],
      location: [],
      state: [],
      cost: [],
    });
    setSearchQuery("");
  };

  // Filter programs based on search and filters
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

      // Grade level filter - handle missing/non-array gradeLevel safely
      const programGradeLevels: string[] = Array.isArray(program.gradeLevel)
        ? program.gradeLevel.map((g) => String(g))
        : program.gradeLevel
        ? [String(program.gradeLevel)]
        : [];

      const matchesGrade =
        filters.gradeLevel.length === 0 ||
        filters.gradeLevel.some((grade) =>
          programGradeLevels.some((pg) => pg.toLowerCase() === grade.toLowerCase())
        );

      // Field filter - case-insensitive
      const matchesField =
        filters.field.length === 0 ||
        filters.field.some(
          (f) => safeString(program.field).toLowerCase() === f.toLowerCase()
        );

      // Location (Mode) filter: prefer explicit `mode`, fallback to `location`
      const programModeOrLocation = (program as any).mode || program.location;
      const matchesLocation =
        filters.location.length === 0 ||
        filters.location.some((loc) =>
          safeString(programModeOrLocation).toLowerCase().includes(loc.toLowerCase())
        );

      // State filter
      const matchesState =
        filters.state.length === 0 ||
        filters.state.some((s) =>
          safeString(program.location).toUpperCase().includes(s.toUpperCase())
        );

      // Cost filter - simple free/paid matching
      const matchesCost =
        filters.cost.length === 0 ||
        filters.cost.some((cost) => {
          const costLower = cost.toLowerCase();
          const programCostLower = safeString(program.cost).toLowerCase();
          if (costLower === "free") {
            return (
              programCostLower.includes("free") ||
              programCostLower === "$0" ||
              programCostLower === "0" ||
              programCostLower.trim() === ""
            );
          }
          if (costLower === "paid") {
            return (
              programCostLower.trim() !== "" &&
              !programCostLower.includes("free") &&
              programCostLower !== "$0" &&
              programCostLower !== "0"
            );
          }
          return false;
        });

      return (
        matchesSearch &&
        matchesGrade &&
        matchesField &&
        matchesLocation &&
        matchesState &&
        matchesCost
      );
    });
  }, [programs, searchQuery, filters]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection searchQuery={searchQuery} onSearchChange={setSearchQuery} showSearch={false} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {/* Mobile Filters */}
        <div className="lg:hidden mb-6">
          <FilterSidebar
            filters={filters}
            onFilterChange={handleFilterChange}
            onStateChange={handleStateChange}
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
              onStateChange={handleStateChange}
              onClearAll={handleClearAll}
            />
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {/* Results Count */}
            <div className="mb-6">
              <motion.p
                className="text-sm text-muted-foreground"
                data-testid="text-results-count"
                initial={useReducedMotion() ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: useReducedMotion() ? 0 : 0.32, ease: 'easeOut' }}
              >
                {isLoading ? (
                  "Loading programs..."
                ) : (
                  `Showing ${filteredPrograms.length} ${filteredPrograms.length === 1 ? "program" : "programs"}`
                )}
              </motion.p>
            </div>

            {/* Advisory Note: appears after the search bar and before program cards */}
            <motion.div
              className="mb-4"
              initial={useReducedMotion() ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: useReducedMotion() ? 0 : 0.32, ease: 'easeOut', delay: 0.02 }}
            >
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold">Note:</span> Program details may change over time. Always check the official website for the latest information.
              </p>
            </motion.div>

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
                  {/* Clear button intentionally removed from empty state */}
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
