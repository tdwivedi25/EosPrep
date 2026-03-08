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
    location: [],
  });

  // Fetch volunteering opportunities from API
  const { data: programs = [], isLoading, error } = useQuery<Program[]>({
    queryKey: ["/api/volunteering"],
  });

  // Handle filter changes (only `location` filter supported)
  const handleFilterChange = (filterType: keyof VolunteeringFilters, value: string) => {
    setFilters((prev) => {
      const currentValues = prev[filterType] as string[];
      const newValues = currentValues.includes(value)
        ? currentValues.filter((v) => v !== value)
        : [...currentValues, value];
      return { ...prev, [filterType]: newValues };
    });
  };

  // Clear all filters
  const handleClearAll = () => {
    setFilters({
      location: [],
    });
    setSearchQuery("");
  };

  // Filter volunteering opportunities based on search and `location` filter only
  const filteredPrograms = useMemo(() => {
    const safeString = (value: any): string => {
      if (value == null) return "";
      if (typeof value === "string") return value;
      if (Array.isArray(value)) return value.join(" ");
      return String(value);
    };

    const searchLower = searchQuery.toLowerCase();

    const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

    return programs.filter((program) => {
      const matchesSearch =
        !searchQuery ||
        safeString(program.name).toLowerCase().includes(searchLower) ||
        safeString(program.description).toLowerCase().includes(searchLower) ||
        safeString(program.mode).toLowerCase().includes(searchLower);

      // The volunteering table stores Virtual / In-Person in the `Mode` column; use `program.mode`.
      const programLocNorm = normalize(safeString(program.mode || program.location));

      const matchesLocation =
        filters.location.length === 0 ||
        filters.location.some((loc) => {
          const locNorm = normalize(loc);
          if (!locNorm) return false;
          // Match Virtual values (also accept online/remote in Airtable)
          if (locNorm === "virtual") {
            return (
              programLocNorm.includes("virtual") ||
              programLocNorm.includes("online") ||
              programLocNorm.includes("remote")
            );
          }
          // Match In-Person values
          if (locNorm === "inperson") {
            return (
              programLocNorm.includes("inperson") ||
              programLocNorm.includes("in-person") ||
              programLocNorm.includes("in person")
            );
          }
          return programLocNorm.includes(locNorm);
        });

      return matchesSearch && matchesLocation;
    });
  }, [programs, searchQuery, filters]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection 
        title="Volunteering Hub"
        description="Find volunteer and leadership opportunities by age, interest, and cause—built to grow your impact, skills, and confidence."
        showSearch={false}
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
                  "Loading volunteering opportunities..."
                ) : (
                  `Showing ${filteredPrograms.length} ${filteredPrograms.length === 1 ? "opportunity" : "opportunities"}`
                )}
              </p>
            </div>

            {/* Advisory Note */}
            <div className="mb-4">
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold">Note:</span> Volunteering details may change. Always visit the official website for the most up-to-date information.
              </p>
            </div>

            {/* Error State */}
            {error && (
              <div className="mb-6">
                <p className="text-sm text-destructive">Failed to load volunteering opportunities.</p>
              </div>
            )}

            {/* Loading State */}
            {isLoading && (
              <div className="grid grid-cols-1 gap-6">
                {[...Array(6)].map((_, i) => (
                  <ProgramSkeleton key={i} />
                ))}
              </div>
            )}

            {/* Empty State */}
            {!isLoading && !error && filteredPrograms.length === 0 && (
              <div className="text-center py-16" data-testid="empty-state">
                <div className="max-w-md mx-auto">
                  <h3 className="text-xl font-semibold text-foreground mb-2">No opportunities found</h3>
                  <p className="text-muted-foreground mb-6">Try adjusting your filters or search query to find more opportunities.</p>
                  <button
                    onClick={handleClearAll}
                    className="bg-[#FFD65A] text-[#1E2A4A] px-3 py-1 rounded-md font-medium hover:opacity-95"
                    data-testid="button-clear-all-empty"
                  >
                    Clear all filters
                  </button>
                </div>
              </div>
            )}

            {/* Opportunities Grid */}
            {!isLoading && !error && filteredPrograms.length > 0 && (
              <div className="grid grid-cols-1 gap-6">
                {filteredPrograms.map((program) => (
                  <ProgramCard key={program.id} program={program} />
                ))}
              </div>
            )}

            <div className="text-center mt-8">
              <p className="text-sm text-muted-foreground">More opportunities coming soon</p>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
