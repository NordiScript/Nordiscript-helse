import { Button } from "@/components/ui/button";
import { getPersonas } from "@/hooks/superadmin/usePricingPlans";

interface PricingPlansFilterProps {
  personaFilter: string;
  onFilterChange: (filter: string) => void;
  t: (key: string) => string;
}

export function PricingPlansFilter({
  personaFilter,
  onFilterChange,
  t,
}: PricingPlansFilterProps) {
  const PERSONAS = getPersonas(t);

  return (
    <div className="flex items-center gap-4">
      <span className="text-sm text-muted-foreground">{t("pricingPlans.filterByPersona")}:</span>
      <div className="flex gap-2">
        <Button
          variant={personaFilter === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => onFilterChange("all")}
        >
          {t("pricingPlans.personas.all")}
        </Button>
        {PERSONAS.slice(1).map((p) => (
          <Button
            key={p.value}
            variant={personaFilter === p.value ? "default" : "outline"}
            size="sm"
            onClick={() => onFilterChange(p.value)}
          >
            {p.label}
          </Button>
        ))}
        <Button
          variant={personaFilter === "none" ? "default" : "outline"}
          size="sm"
          onClick={() => onFilterChange("none")}
        >
          {t("pricingPlans.personas.noPersona")}
        </Button>
      </div>
    </div>
  );
}
