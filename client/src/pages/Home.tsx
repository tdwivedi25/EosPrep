import { useState, useMemo } from "react";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        title="Welcome to EosPrep"
        description="Your one stop platform to navigate college prep confidently.
Discover summer programs, test prep, volunteering opportunities, and college counseling."
      />
    </div>
  );
}
