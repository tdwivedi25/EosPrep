import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export interface VolunteeringFilters {
  location: string[];
}

interface VolunteeringFilterSidebarProps {
  filters: VolunteeringFilters;
  onFilterChange: (filterType: keyof VolunteeringFilters, value: string) => void;
  onClearAll: () => void;
  isMobile?: boolean;
}

const filterOptions = {
  location: ["Virtual", "In-Person"],
};

export function VolunteeringFilterSidebar({ filters, onFilterChange, onClearAll, isMobile = false }: VolunteeringFilterSidebarProps) {
  const FilterGroup = ({ title, options, filterKey }: { title: string; options: string[]; filterKey: keyof VolunteeringFilters }) => (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <div className="space-y-2">
        {options.map((option) => {
          const safeId = `${String(filterKey)}-${option.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9-_]/g, "")}`;
          const testId = `checkbox-${String(filterKey)}-${option.toLowerCase().replace(/\s+/g, '-')}`;
          return (
            <div key={option} className="flex items-center gap-2">
              <Checkbox
                id={safeId}
                checked={filters[filterKey].includes(option)}
                onCheckedChange={() => onFilterChange(filterKey, option)}
                data-testid={testId}
              />
              <Label
                htmlFor={safeId}
                className="text-sm font-normal cursor-pointer text-foreground"
              >
                {option}
              </Label>
            </div>
          );
        })}
      </div>
    </div>
  );

    if (isMobile) {
      return (
        <div className="px-4 mb-6">
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="filters">
              <div className="flex items-center justify-between mb-3">
                <AccordionTrigger className="text-base font-semibold underline cursor-pointer" data-testid="accordion-filters">
                  Filters
                </AccordionTrigger>
                <Button
                  variant="ghost"
                  onClick={onClearAll}
                  className="bg-[#FFD65A] text-[#1E2A4A] hover:opacity-95"
                  data-testid="button-clear-filters"
                >
                  Clear All Filters
                </Button>
              </div>
              <AccordionContent>
                <div className="space-y-6 pt-4">
                  <FilterGroup title="Location" options={filterOptions.location} filterKey="location" />
                  <Button
                    variant="ghost"
                    onClick={onClearAll}
                    className="w-full bg-[#FFD65A] text-[#1E2A4A] hover:opacity-95"
                    data-testid="button-clear-filters"
                  >
                    Clear All Filters
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      );
    }

  return (
    <Card className="w-full lg:w-72 p-6 sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
      <h2 className="text-xl font-semibold text-foreground mb-6">Filters</h2>
      <div className="space-y-6">
        <FilterGroup title="Location" options={filterOptions.location} filterKey="location" />
        <Button
          variant="ghost"
          onClick={onClearAll}
          className="w-full bg-[#FFD65A] text-[#1E2A4A] hover:opacity-95"
          data-testid="button-clear-filters"
        >
          Clear All Filters
        </Button>
      </div>
    </Card>
  );
}
