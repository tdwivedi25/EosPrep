import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export interface TestPrepFilters {
  testType: string[];
  cost: string[];
}

interface TestPrepFilterSidebarProps {
  filters: TestPrepFilters;
  onFilterChange: (filterType: keyof TestPrepFilters, value: string) => void;
  onClearAll: () => void;
  isMobile?: boolean;
}

const filterOptions = {
  testType: ["SAT", "AP", "PSAT", "ACT"],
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
                Clear all
              </Button>
            </div>
            <AccordionContent>
              <div className="space-y-6 pt-4">
                <FilterGroup title="Test Type" options={filterOptions.testType} filterKey="testType" />
                <FilterGroup title="Cost" options={filterOptions.cost} filterKey="cost" />
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    );
  }

  return (
    <Card className="w-full lg:w-72 p-6 sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-foreground">Filters</h2>
        <Button
          variant="ghost"
          onClick={onClearAll}
          className="bg-[#FFD65A] text-[#1E2A4A] hover:opacity-95"
          data-testid="button-clear-filters"
        >
          Clear all
        </Button>
      </div>
      <div className="space-y-6">
        <FilterGroup title="Test Type" options={filterOptions.testType} filterKey="testType" />
        <FilterGroup title="Cost" options={filterOptions.cost} filterKey="cost" />
      </div>
    </Card>
  );
}
