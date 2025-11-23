import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export interface Filters {
  gradeLevel: string[];
  field: string[];
  location: string[];
  cost: string[];
  duration: string[];
}

interface FilterSidebarProps {
  filters: Filters;
  onFilterChange: (filterType: keyof Filters, value: string) => void;
  onClearAll: () => void;
  isMobile?: boolean;
}

const filterOptions = {
  gradeLevel: ["9", "10", "11", "12"],
  field: ["STEM", "Arts", "Leadership", "Research", "Coding"],
  location: ["Online", "California", "New York", "Massachusetts", "Texas", "International"],
  cost: ["Free", "Paid", "Scholarship Available"],
  duration: ["1 Week", "2 Weeks", "Summer"],
};

export function FilterSidebar({ filters, onFilterChange, onClearAll, isMobile = false }: FilterSidebarProps) {
  const FilterGroup = ({ title, options, filterKey }: { title: string; options: string[]; filterKey: keyof Filters }) => (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <div className="space-y-2">
        {options.map((option) => (
          <div key={option} className="flex items-center gap-2">
            <Checkbox
              id={`${filterKey}-${option}`}
              checked={filters[filterKey].includes(option)}
              onCheckedChange={() => onFilterChange(filterKey, option)}
              data-testid={`checkbox-${filterKey}-${option.toLowerCase().replace(/\s+/g, '-')}`}
            />
            <Label
              htmlFor={`${filterKey}-${option}`}
              className="text-sm font-normal cursor-pointer text-foreground"
            >
              {option}
            </Label>
          </div>
        ))}
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <div className="px-4 mb-6">
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="filters">
            <AccordionTrigger className="text-base font-semibold" data-testid="accordion-filters">
              Filters
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-6 pt-4">
                <FilterGroup title="Grade Level" options={filterOptions.gradeLevel} filterKey="gradeLevel" />
                <FilterGroup title="Field / Interest" options={filterOptions.field} filterKey="field" />
                <FilterGroup title="Location" options={filterOptions.location} filterKey="location" />
                <FilterGroup title="Cost" options={filterOptions.cost} filterKey="cost" />
                <FilterGroup title="Duration" options={filterOptions.duration} filterKey="duration" />
                <Button
                  variant="ghost"
                  onClick={onClearAll}
                  className="w-full text-muted-foreground hover:text-foreground"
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
        <FilterGroup title="Grade Level" options={filterOptions.gradeLevel} filterKey="gradeLevel" />
        <FilterGroup title="Field / Interest" options={filterOptions.field} filterKey="field" />
        <FilterGroup title="Location" options={filterOptions.location} filterKey="location" />
        <FilterGroup title="Cost" options={filterOptions.cost} filterKey="cost" />
        <FilterGroup title="Duration" options={filterOptions.duration} filterKey="duration" />
        <Button
          variant="ghost"
          onClick={onClearAll}
          className="w-full text-muted-foreground hover:text-foreground"
          data-testid="button-clear-filters"
        >
          Clear All Filters
        </Button>
      </div>
    </Card>
  );
}
