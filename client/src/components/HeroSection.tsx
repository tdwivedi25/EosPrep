import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface HeroSectionProps {
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  title?: string;
  description?: string;
  showSearch?: boolean;
}

export function HeroSection({ searchQuery = "", onSearchChange = () => {}, title = "Summer Program Finder", description = "Find curated summer programs by grade, interest, location, and cost—tailored to your goals and passions.", showSearch = true }: HeroSectionProps) {
  return (
    <section className="pt-24 pb-12 px-4">
      <div className="max-w-3xl mx-auto text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
          {title}
        </h1>
        <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
          {description}
        </p>

        {/* Search Bar */}
        {showSearch && (
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground pointer-events-none" />
            <Input
              type="search"
              placeholder="Search programs by name, field, or location..."
              className="h-14 pl-12 pr-4 text-base rounded-lg shadow-sm border-input focus-visible:ring-2 focus-visible:ring-ring"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              data-testid="input-search"
            />
          </div>
        )}
      </div>
    </section>
  );
}
