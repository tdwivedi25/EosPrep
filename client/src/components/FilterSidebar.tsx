import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export interface Filters {
  gradeLevel: string[];
  field: string[];
  location: string[];
  state: string[];
  cost: string[];
}

interface FilterSidebarProps {
  filters: Filters;
  onFilterChange: (filterType: keyof Filters, value: string) => void;
  onStateChange: (state: string) => void;
  onClearAll: () => void;
  isMobile?: boolean;
}

const states = ["AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY"];

const filterOptions = {
  gradeLevel: ["9th", "10th", "11th", "12th"],
  field: ["STEM", "Health & Medicine", "Entrepreneurship", "Arts & Humanities", "Social Impact"],
  location: ["Virtual", "In-Person", "Hybrid"],
  cost: ["Free", "Paid"],
};

export function FilterSidebar({ filters, onFilterChange, onStateChange, onClearAll, isMobile = false }: FilterSidebarProps) {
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
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold">Filters</h3>
          <Button
            variant="ghost"
            onClick={onClearAll}
            className="bg-[#FFD65A] text-[#1E2A4A] hover:opacity-95"
            data-testid="button-clear-filters"
          >
            Clear all
          </Button>
        </div>
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="filters">
            <AccordionTrigger className="sr-only" data-testid="accordion-filters">
              Toggle filters
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-6 pt-4">
                <FilterGroup title="Grade Level" options={filterOptions.gradeLevel} filterKey="gradeLevel" />
                <FilterGroup title="Interest" options={filterOptions.field} filterKey="field" />
                <FilterGroup title="Mode" options={filterOptions.location} filterKey="location" />
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-foreground">Location</h3>
                  <Select value={filters.state[0] || ""} onValueChange={onStateChange}>
                    <SelectTrigger className="w-full" data-testid="select-state">
                      <SelectValue placeholder="Select a state" />
                    </SelectTrigger>
                    <SelectContent>
                      {states.map((state) => (
                        <SelectItem key={state} value={state} data-testid={`select-option-${state}`}>
                          {state}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <FilterGroup title="Cost" options={filterOptions.cost} filterKey="cost" />
                {/* moved Clear all button to top for mobile */}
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
        <FilterGroup title="Grade Level" options={filterOptions.gradeLevel} filterKey="gradeLevel" />
        <FilterGroup title="Interest" options={filterOptions.field} filterKey="field" />
        <FilterGroup title="Mode" options={filterOptions.location} filterKey="location" />
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Location</h3>
          <Select value={filters.state[0] || ""} onValueChange={onStateChange}>
            <SelectTrigger className="w-full" data-testid="select-state">
              <SelectValue placeholder="Select a state" />
            </SelectTrigger>
            <SelectContent>
              {states.map((state) => (
                <SelectItem key={state} value={state} data-testid={`select-option-${state}`}>
                  {state}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <FilterGroup title="Cost" options={filterOptions.cost} filterKey="cost" />
        {/* Clear all moved to the top of the sidebar */}
      </div>
    </Card>
  );
}
