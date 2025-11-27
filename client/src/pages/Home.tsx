import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection
        title="Welcome to EosPrep"
        description="Your one stop platform to navigate college prep confidently.
Discover summer programs, test prep, volunteering opportunities, and college counseling."
        showSearch={false}
      />
    </div>
  );
}
