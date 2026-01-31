import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Stethoscope,
  GraduationCap,
  HardHat,
  Briefcase,
  Loader2,
  Info,
} from "lucide-react";
import { PERSONA_THEMES, type PersonaType } from "@/contexts/PersonaContext";

interface DefaultPersonaSettingsProps {
  organizationId: string;
  currentDefaultPersona: string | null;
  availablePersonas?: string[] | null;
}

const PERSONA_ICONS = {
  helse: Stethoscope,
  student: GraduationCap,
  field: HardHat,
  business: Briefcase,
} as const;

export function DefaultPersonaSettings({
  organizationId,
  currentDefaultPersona,
  availablePersonas,
}: DefaultPersonaSettingsProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [selectedPersona, setSelectedPersona] = useState<string>(
    currentDefaultPersona || ""
  );

  const updateMutation = useMutation({
    mutationFn: async (persona: string | null) => {
      const { error } = await supabase
        .from("organizations")
        .update({ default_persona: persona })
        .eq("id", organizationId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-profile"] });
      toast.success(t("organizationSettings.defaultPersonaUpdated"));
    },
    onError: () => {
      toast.error(t("common.error"));
    },
  });

  const handleSave = () => {
    updateMutation.mutate(selectedPersona || null);
  };

  const hasChanged = selectedPersona !== (currentDefaultPersona || "");

  // Use available personas from org, or all personas
  const personaOptions = availablePersonas?.length
    ? availablePersonas
    : Object.keys(PERSONA_THEMES);

  return (
    <div className="rounded-md bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft overflow-hidden">
      <div className="p-6 border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
        <h2 className="text-lg font-semibold text-foreground">
          {t("organizationSettings.defaultPersonaTitle")}
        </h2>
        <p className="text-sm text-muted-foreground">
          {t("organizationSettings.defaultPersonaSubtitle")}
        </p>
      </div>
      <div className="p-6 space-y-4">
        <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50 border border-border/30 mb-4">
          <Info className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
          <p className="text-sm text-muted-foreground">
            {t("organizationSettings.defaultPersonaInfo")}
          </p>
        </div>

        <div className="space-y-2">
          <Label>{t("organizationSettings.selectDefaultPersona")}</Label>
          <Select value={selectedPersona} onValueChange={setSelectedPersona}>
            <SelectTrigger className="w-full max-w-xs">
              <SelectValue
                placeholder={t("organizationSettings.noDefaultPersona")}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">
                <span className="text-muted-foreground">
                  {t("organizationSettings.noDefaultPersona")}
                </span>
              </SelectItem>
              {personaOptions.map((persona) => {
                const theme =
                  PERSONA_THEMES[persona as Exclude<PersonaType, null>];
                const Icon = PERSONA_ICONS[persona as keyof typeof PERSONA_ICONS];
                if (!theme || !Icon) return null;
                return (
                  <SelectItem key={persona} value={persona}>
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      {t(theme.displayNameKey)}
                    </div>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>

        <Button
          onClick={handleSave}
          disabled={!hasChanged || updateMutation.isPending}
          className="gap-2"
        >
          {updateMutation.isPending && (
            <Loader2 className="h-4 w-4 animate-spin" />
          )}
          {t("common.save")}
        </Button>
      </div>
    </div>
  );
}
