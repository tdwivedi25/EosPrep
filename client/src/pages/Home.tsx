import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import logoUrl from "@assets/Screenshot 2025-11-26 225700_1764226640802.png";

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
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex justify-center">
          <img src={logoUrl} alt="EosPrep Logo" className="h-64 w-auto" />
        </div>
      </div>
    </div>
  );
}
