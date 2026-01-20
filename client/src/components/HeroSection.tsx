import { Search } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Input } from "@/components/ui/input";

interface HeroSectionProps {
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  title?: string;
  description?: string;
  showSearch?: boolean;
  large?: boolean;
}
export function HeroSection({ searchQuery = "", onSearchChange = () => {}, title = "Summer Program Finder", description = "Find curated summer programs by grade, interest, location, and cost—tailored to your goals and passions.", showSearch = true, large = false }: HeroSectionProps) {
  const reduceMotion = useReducedMotion();
  const initial = reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 };
  const transition = reduceMotion ? { duration: 0 } : { duration: 0.5, ease: "easeOut" };

  return (
    <motion.section
      className="pt-24 pb-12 px-0"
      initial={initial}
      animate={{ opacity: 1, y: 0 }}
      transition={transition}
    >
      <div className="w-full -mt-20 bg-gradient-to-b from-[#F4F8FF] to-[#E6ECFF]">
        <div className="max-w-7xl mx-auto px-4 pt-28 pb-10">
          <div className="max-w-3xl mx-auto text-center">
            <div>
              <motion.h1
                className={`font-bold text-foreground mb-4 ${large ? 'text-5xl md:text-6xl' : 'text-4xl md:text-5xl'}`}
                initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.45, ease: 'easeOut' }}
              >
                {title}
              </motion.h1>

              <motion.p
                className={`text-muted-foreground mb-0 leading-relaxed ${large ? 'text-xl' : 'text-lg'}`}
                initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.5, ease: 'easeOut', delay: 0.06 }}
              >
                {description}
              </motion.p>
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar (centered below the full-width band) */}
      {showSearch && (
        <div className="relative max-w-3xl mx-auto px-4 mt-6">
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
    </motion.section>
  );
}
