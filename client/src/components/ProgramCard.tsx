import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, MapPin, Calendar, DollarSign } from "lucide-react";
import type { Program } from "@shared/schema";

interface ProgramCardProps {
  program: Program;
}

const fieldColors: Record<string, string> = {
  STEM: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  Arts: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  Leadership: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  Research: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  Coding: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200",
};

export function ProgramCard({ program }: ProgramCardProps) {
  return (
    <Card className="overflow-hidden hover-elevate transition-all h-full flex flex-col" data-testid={`card-program-${program.id}`}>
      {/* Program Image */}
      {program.image && (
        <div className="aspect-video w-full overflow-hidden bg-muted">
          <img
            src={program.image}
            alt={program.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
      )}

      <CardContent className="p-5 flex-1 flex flex-col">
        {/* Field Badge */}
        <div className="mb-3">
          <Badge
            className={`${fieldColors[program.field] || "bg-gray-100 text-gray-800"} no-default-hover-elevate no-default-active-elevate`}
            data-testid={`badge-field-${program.id}`}
          >
            {program.field}
          </Badge>
        </div>

        {/* Program Name */}
        <h3 className="text-lg font-semibold text-foreground mb-3 line-clamp-2" data-testid={`text-program-name-${program.id}`}>
          {program.name}
        </h3>

        {/* Meta Information */}
        <div className="space-y-2 mb-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 flex-shrink-0" />
            <span className="line-clamp-1" data-testid={`text-location-${program.id}`}>{program.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 flex-shrink-0" />
            <span className="line-clamp-1" data-testid={`text-dates-${program.id}`}>{program.dates}</span>
          </div>
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 flex-shrink-0" />
            <span className="line-clamp-1" data-testid={`text-cost-${program.id}`}>{program.cost}</span>
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-card-foreground line-clamp-2 mb-4 flex-1" data-testid={`text-description-${program.id}`}>
          {program.description}
        </p>
      </CardContent>

      <CardFooter className="p-5 pt-0">
        {/* CTA Button */}
        <Button
          asChild
          className="w-full gap-2"
          data-testid={`button-learn-more-${program.id}`}
        >
          <a href={program.link} target="_blank" rel="noopener noreferrer">
            Learn More
            <ExternalLink className="h-4 w-4" />
          </a>
        </Button>
      </CardFooter>
    </Card>
  );
}
