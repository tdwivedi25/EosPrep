import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export interface TestPrepFilters {
  testType: string[];
  format: string[];
  location: string[];
  cost: string[];
}

interface TestPrepFilterSidebarProps {
  filters: TestPrepFilters;
  onFilterChange: (filterType: keyof TestPrepFilters, value: string) => void;
  onClearAll: () => void;
  isMobile?: boolean;
}

const filterOptions = {
  testType: ["SAT", "ACT", "AP", "Subject Tests"],
  format: ["Self-Paced", "Group Classes", "Private Tutoring", "Hybrid"],
  location: ["Virtual", "In-Person", "Hybrid"],
  cost: ["Free", "Paid"],
};

export function TestPrepFilterSidebar({ filters, onFilterChange, onClearAll, isMobile = false }: TestPrepFilterSidebarProps) {
  const FilterGroup = ({ title, options, filterKey }: { title: string; options: string[]; filterKey: keyof TestPrepFilters }) => (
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
                <FilterGroup title="Test Type" options={filterOptions.testType} filterKey="testType" />
                <FilterGroup title="Format" options={filterOptions.format} filterKey="format" />
                <FilterGroup title="Location" options={filterOptions.location} filterKey="location" />
                <FilterGroup title="Cost" options={filterOptions.cost} filterKey="cost" />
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
        <FilterGroup title="Test Type" options={filterOptions.testType} filterKey="testType" />
        <FilterGroup title="Format" options={filterOptions.format} filterKey="format" />
        <FilterGroup title="Location" options={filterOptions.location} filterKey="location" />
        <FilterGroup title="Cost" options={filterOptions.cost} filterKey="cost" />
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
