import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { CounselingFilterSidebar, type CounselingFilters } from "@/components/CounselingFilterSidebar";
import { ProgramCard } from "@/components/ProgramCard";
import { ProgramSkeleton } from "@/components/ProgramSkeleton";
import type { Program } from "@shared/schema";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function Counseling() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<CounselingFilters>({
    specialty: [],
    meetingType: [],
    location: [],
    cost: [],
  });

  // Fetch college counseling services from API
  const { data: programs = [], isLoading, error } = useQuery<Program[]>({
    queryKey: ["/api/counseling"],
  });

  // Handle filter changes
  const handleFilterChange = (filterType: keyof CounselingFilters, value: string) => {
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
      specialty: [],
      meetingType: [],
      location: [],
      cost: [],
    });
    setSearchQuery("");
  };

  // Filter counseling services based on search and filters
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

      // Specialty filter - case-insensitive
      const matchesSpecialty =
        filters.specialty.length === 0 ||
        filters.specialty.some(
          (f) => safeString(program.field).toLowerCase() === f.toLowerCase()
        );

      // Meeting type filter - case-insensitive
      const matchesMeetingType =
        filters.meetingType.length === 0 ||
        filters.meetingType.some((fmt) =>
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
        matchesSpecialty &&
        matchesMeetingType &&
        matchesLocation &&
        matchesCost
      );
    });
  }, [programs, searchQuery, filters]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection
        title="College Counseling"
        description="Connect with expert college counselors to guide you through essays, applications, and your college journey."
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
