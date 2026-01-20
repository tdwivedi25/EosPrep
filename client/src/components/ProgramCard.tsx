import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, MapPin } from "lucide-react";
import type { Program } from "@shared/schema";
import { motion, useReducedMotion } from "framer-motion";

interface ProgramCardProps {
  program: Program;
  hideMeta?: boolean;
}

const fieldColors: Record<string, string> = {
  STEM: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  "Health & Medicine": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  Entrepreneurship: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  "Arts & Humanities": "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  "Social Impact": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
};

export function ProgramCard({ program, hideMeta = false }: ProgramCardProps) {
  // Helper to safely display values
  const safeDisplay = (value: any): string => {
    if (value == null) return "";
    if (typeof value === "string") return value;
    if (Array.isArray(value)) return value.join(", ");
    return String(value);
  };

  const fieldValue = safeDisplay(program.field);

  const reduceMotion = useReducedMotion();
  const initial = reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 };
  const whileInView = reduceMotion ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 };
  const whileHover = reduceMotion ? undefined : { scale: 1.02 };
  const transition = reduceMotion ? { duration: 0 } : { duration: 0.35, ease: "easeOut" };

  return (
    <motion.div
      className="overflow-hidden hover-elevate transition-all h-full flex flex-col"
      data-testid={`card-program-${program.id}`}
      initial={initial}
      whileInView={whileInView}
      viewport={{ once: true, amount: 0.15 }}
      whileHover={whileHover}
      transition={transition}
    >
      <Card>
      {/* Program Image */}
      {program.image && (
        <div className="aspect-video w-full overflow-hidden bg-muted">
          <img
            src={program.image}
            alt={safeDisplay(program.name)}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
      )}

      <CardContent className="p-5 flex-1 flex flex-col">
        {/* Program Name */}
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Program Name</h3>
          <p className="text-lg font-semibold text-foreground line-clamp-2 mt-1" data-testid={`text-program-name-${program.id}`}>
            {safeDisplay(program.name)}
          </p>
        </div>

        {/* Description */}
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Description</h3>
          <p className="text-sm text-foreground mt-1 line-clamp-3" data-testid={`text-description-${program.id}`}>
            {program.description ? safeDisplay(program.description) : "No description available"}
          </p>
        </div>

        {/* Deadline removed per UI update */}

        {/* Grade Level */}
        {!hideMeta && (
          <div className="mb-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Grade Level</h3>
            <p className="text-sm text-foreground mt-1" data-testid={`text-grade-${program.id}`}>
                  {Array.isArray(program.gradeLevel)
                    ? program.gradeLevel.join(", ") || "Not specified"
                    : safeDisplay(program.gradeLevel) || "Not specified"}
                </p>
          </div>
        )}

        {/* Cost */}
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Cost</h3>
          <p className="text-sm text-foreground mt-1" data-testid={`text-cost-${program.id}`}>
            {safeDisplay(program.cost)}
          </p>
        </div>

        {/* Location */}
        {!hideMeta && (
          <div className="mb-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Location</h3>
            <div className="flex items-center gap-2 mt-1">
              <MapPin className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
              <span className="text-sm text-foreground" data-testid={`text-location-${program.id}`}>{safeDisplay(program.location)}</span>
            </div>
          </div>
        )}

        {/* Mode */}
        {program.mode && (
          <div className="mb-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Mode</h3>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm text-foreground" data-testid={`text-mode-${program.id}`}>{safeDisplay(program.mode)}</span>
            </div>
          </div>
        )}

        {/* Interest (Field) */}
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Interest</h3>
          <p className="text-sm text-foreground mt-1" data-testid={`text-interest-${program.id}`}>
            {fieldValue}
          </p>
        </div>

        {/* Website */}
        <div className="flex-1 flex items-end">
          <Button
            asChild
            className="w-full gap-2 bg-[#2F6DEB] text-white hover:opacity-95"
            data-testid={`button-website-${program.id}`}
          >
            <a href={safeDisplay(program.link)} target="_blank" rel="noopener noreferrer">
              Visit Website
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        </div>
      </CardContent>
      </Card>
    </motion.div>
  );
}
