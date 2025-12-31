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

      // Age filter - handle missing/non-array gradeLevel safely
      const programGradeLevels: string[] = Array.isArray(program.gradeLevel)
        ? program.gradeLevel.map((g) => String(g))
        : program.gradeLevel
        ? [String(program.gradeLevel)]
        : [];

      const matchesAge =
        filters.age.length === 0 ||
        filters.age.some((age) =>
          programGradeLevels.some((pg) => pg.toLowerCase() === age.toLowerCase())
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
        title="Volunteering Hub"
        description="Find volunteer and leadership opportunities by age, interest, and cause—built to grow your impact, skills, and confidence."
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
