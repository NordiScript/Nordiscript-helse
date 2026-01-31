import { useSuperadminT } from "@/hooks/useSuperadminT";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Stethoscope, GraduationCap, HardHat, Briefcase } from "lucide-react";

interface PersonaOption {
  value: string;
  label: string;
  icon: typeof Stethoscope;
  color: string;
}

interface PersonaSelectionSectionProps {
  personas: string[];
  defaultPersona: string;
  onTogglePersona: (persona: string) => void;
  onDefaultPersonaChange: (persona: string) => void;
}

export function PersonaSelectionSection({
  personas,
  defaultPersona,
  onTogglePersona,
  onDefaultPersonaChange,
}: PersonaSelectionSectionProps) {
  const { t } = useSuperadminT();

  const PERSONA_OPTIONS: PersonaOption[] = [
    { value: "helse", label: t("organization.persona_healthcare"), icon: Stethoscope, color: "text-emerald-600" },
    { value: "student", label: t("organization.persona_student"), icon: GraduationCap, color: "text-blue-600" },
    { value: "field", label: t("organization.persona_field"), icon: HardHat, color: "text-amber-600" },
    { value: "business", label: t("organization.persona_business"), icon: Briefcase, color: "text-purple-600" },
  ];

  return (
    <>
      {/* Personas multi-select */}
      <div className="space-y-3">
        <Label>{t("organization.personas")}</Label>
        <p className="text-sm text-muted-foreground">
          {t("organization.personas_description")}
        </p>
        <div className="grid grid-cols-2 gap-3">
          {PERSONA_OPTIONS.map((persona) => {
            const Icon = persona.icon;
            const isSelected = personas.includes(persona.value);
            return (
              <div
                key={persona.value}
                onClick={() => onTogglePersona(persona.value)}
                className={`
                  flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all
                  ${isSelected 
                    ? "border-primary bg-primary/5 ring-1 ring-primary" 
                    : "border-border hover:border-primary/50 hover:bg-muted/50"
                  }
                `}
              >
                <Checkbox 
                  checked={isSelected}
                  onCheckedChange={() => onTogglePersona(persona.value)}
                  className="pointer-events-none"
                />
                <Icon className={`h-5 w-5 ${persona.color}`} />
                <span className="font-medium">{persona.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Default persona selector - only show if personas are selected */}
      {personas.length > 0 && (
        <div className="space-y-2">
          <Label>{t("organization.default_persona")}</Label>
          <p className="text-sm text-muted-foreground">
            {t("organization.default_persona_description")}
          </p>
          <Select
            value={defaultPersona}
            onValueChange={(value) => onDefaultPersonaChange(value === "none" ? "" : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder={t("organization.select_default_persona")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">
                <span className="text-muted-foreground">{t("organization.no_default_persona")}</span>
              </SelectItem>
              {personas.map((personaValue) => {
                const personaOption = PERSONA_OPTIONS.find(p => p.value === personaValue);
                if (!personaOption) return null;
                const Icon = personaOption.icon;
                return (
                  <SelectItem key={personaValue} value={personaValue}>
                    <div className="flex items-center gap-2">
                      <Icon className={`h-4 w-4 ${personaOption.color}`} />
                      {personaOption.label}
                    </div>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>
      )}
    </>
  );
}
