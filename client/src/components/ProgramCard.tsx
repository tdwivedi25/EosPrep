import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";
import type { Program } from "@shared/schema";
// Removed framer-motion to disable card animations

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

  return (
    <div className="overflow-hidden h-full flex" data-testid={`card-program-${program.id}`}>
      <Card className="w-full">
        <div className="flex flex-col md:flex-row h-full">
          {/* Program Image */}
          {program.image && (
            <div className="w-full md:w-48 lg:w-56 h-48 md:h-auto overflow-hidden bg-muted flex-shrink-0">
              <img
                src={program.image}
                alt={safeDisplay(program.name)}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          )}
          <CardContent className="p-5 flex-1 flex flex-col">
        {/* Organization Name */}
        <div className="mb-3">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Organization</h3>
          <p className="text-lg font-semibold text-foreground line-clamp-2 mt-1" data-testid={`text-program-name-${program.id}`}>
            {safeDisplay(program.name)}
          </p>

          {/* Test type / Field badge */}
          {fieldValue && (
            <div className="mt-2">
              <Badge variant="secondary" data-testid={`badge-field-${program.id}`}>{fieldValue}</Badge>
            </div>
          )}

          {/* Grade level badges */}
          {Array.isArray(program.gradeLevel) && program.gradeLevel.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {program.gradeLevel.map((g) => (
                <Badge key={String(g)} variant="secondary">{String(g)}</Badge>
              ))}
            </div>
          )}
        </div>

        {/* Description */}
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Description</h3>
          <p className="text-sm text-foreground mt-1 line-clamp-3" data-testid={`text-description-${program.id}`}>
            {program.description ? safeDisplay(program.description) : "No description available"}
          </p>
        </div>

        {/* Mode */}
        {program.mode && (
          <div className="mb-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Mode</h3>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm text-foreground" data-testid={`text-mode-${program.id}`}>{safeDisplay(program.mode)}</span>
            </div>
          </div>
        )}

        {/* Website Button */}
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
        </div>
      </Card>
    </div>
  );
}
