import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { TestPrepFilterSidebar, type TestPrepFilters } from "@/components/TestPrepFilterSidebar";
import { ProgramCard } from "@/components/ProgramCard";
import { ProgramSkeleton } from "@/components/ProgramSkeleton";
import type { Program } from "@shared/schema";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function TestPrep() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<TestPrepFilters>({
    testType: [],
    cost: [],
  });

  // Fetch test prep resources from API
  const { data: programs = [], isLoading, error } = useQuery<Program[]>({
    queryKey: ["/api/test-prep"],
  });

  // Handle filter changes
  const handleFilterChange = (filterType: keyof TestPrepFilters, value: string) => {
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
      testType: [],
      cost: [],
    });
    setSearchQuery("");
  };

  // Filter test prep resources based on search and filters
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

      // Test type filter - case-insensitive (match against `field`)
      const matchesTestType =
        filters.testType.length === 0 ||
        filters.testType.some((f) =>
          safeString(program.field).toLowerCase().includes(f.toLowerCase())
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

      return matchesSearch && matchesTestType && matchesCost;
    });
  }, [programs, searchQuery, filters]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection
        title="Test Prep Hub"
        description="Find trusted SAT, ACT, and AP prep tools—all in one place. We link you to top free and paid platforms to help you study smarter."
        showSearch={false}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {/* Mobile Filters */}
        <div className="lg:hidden mb-6">
          <TestPrepFilterSidebar
            filters={filters}
            onFilterChange={handleFilterChange}
            onClearAll={handleClearAll}
            isMobile
          />
        </div>

        <div className="flex gap-6">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block flex-shrink-0">
            <TestPrepFilterSidebar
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
                  "Loading resources..."
                ) : (
                  `Showing ${filteredPrograms.length} ${filteredPrograms.length === 1 ? "resource" : "resources"}`
                )}
              </p>
            </div>

            {/* Advisory Note: similar to Programs page */}
            <div className="mb-4">
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold">Note:</span> Test prep details may change. Always visit the official website for the most up-to-date information.
              </p>
            </div>

            {/* Error State */}
            {error && (
              <div className="mb-6">
                <p className="text-sm text-destructive">Failed to load resources.</p>
              </div>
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
                  <h3 className="text-xl font-semibold text-foreground mb-2">No resources found</h3>
                  <p className="text-muted-foreground mb-6">Try adjusting your filters or search query to find more resources.</p>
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

            {/* Resource Grid */}
            {!isLoading && !error && filteredPrograms.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredPrograms.map((program) => (
                  <ProgramCard key={program.id} program={program} hideMeta />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
