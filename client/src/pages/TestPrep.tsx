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
    format: [],
    location: [],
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
      format: [],
      location: [],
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

      // Test type filter - case-insensitive
      const matchesTestType =
        filters.testType.length === 0 ||
        filters.testType.some(
          (f) => safeString(program.field).toLowerCase() === f.toLowerCase()
        );

      // Format filter - case-insensitive
      const matchesFormat =
        filters.format.length === 0 ||
        filters.format.some((fmt) =>
          safeString(program.field).toLowerCase().includes(fmt.toLowerCase())
        );

      // Location filter
      const matchesLocation =
        filters.location.length === 0 ||
        filters.location.some((loc) =>
          safeString(program.location).toLowerCase().includes(loc.toLowerCase())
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
        matchesTestType &&
        matchesFormat &&
        matchesLocation &&
        matchesCost
      );
    });
  }, [programs, searchQuery, filters]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection
        title="Test Prep Hub"
        description="Find test prep resources by exam type, format, and location—build your confidence and boost your scores."
        showSearch={false}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="text-center py-12">
          <p className="text-lg text-muted-foreground" data-testid="text-coming-soon">
            More info coming soon
          </p>
        </div>
      </div>
    </div>
  );
}
