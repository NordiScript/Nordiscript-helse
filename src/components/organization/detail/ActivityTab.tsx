import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Users, Mail, Phone, Activity, Edit, Plus, Loader2 } from "lucide-react";
import { format } from "date-fns";
import i18n from "@/lib/i18n";
import { getDateLocale } from "@/lib/formatUtils";
import { getFieldLabelKey, formatAuditValue } from "@/hooks/useAuditLog";
import type { ActivityItem } from "@/hooks/useOrganizationDetail";

interface ActivityTabProps {
  combinedActivity: ActivityItem[];
  activityLoading: boolean;
  activityFilter: "all" | "audit" | "interaction";
  setActivityFilter: (filter: "all" | "audit" | "interaction") => void;
  hasAdminAccess: boolean;
  newInteraction: { interaction_type: string; description: string };
  setNewInteraction: (value: { interaction_type: string; description: string }) => void;
  onAddInteraction: () => void;
  isCreatingInteraction: boolean;
}

export function ActivityTab({
  combinedActivity,
  activityLoading,
  activityFilter,
  setActivityFilter,
  hasAdminAccess,
  newInteraction,
  setNewInteraction,
  onAddInteraction,
  isCreatingInteraction,
}: ActivityTabProps) {
  const { t } = useTranslation();

  const filteredActivity = useMemo(() => {
    if (activityFilter === "all") return combinedActivity;
    return combinedActivity.filter((item) => item.type === activityFilter);
  }, [combinedActivity, activityFilter]);

  const getInteractionIcon = (type: string | null) => {
    switch (type) {
      case "Møte":
        return <Users className="h-4 w-4" />;
      case "E-post":
        return <Mail className="h-4 w-4" />;
      case "Telefon":
        return <Phone className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* New interaction form */}
      {hasAdminAccess && (
        <div className="rounded-xl bg-card border border-border/50 shadow-soft p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            {t("orgDetail.logNewActivity")}
          </h3>
          <div className="flex flex-col sm:flex-row gap-4">
            <Select
              value={newInteraction.interaction_type}
              onValueChange={(value) =>
                setNewInteraction({ ...newInteraction, interaction_type: value })
              }
            >
              <SelectTrigger className="sm:w-40">
                <SelectValue placeholder={t("orgDetail.type")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Møte">{t("orgDetail.interactionTypes.meeting")}</SelectItem>
                <SelectItem value="E-post">{t("orgDetail.interactionTypes.email")}</SelectItem>
                <SelectItem value="Telefon">{t("orgDetail.interactionTypes.phone")}</SelectItem>
              </SelectContent>
            </Select>
            <Input
              placeholder={t("orgDetail.activityDescription")}
              value={newInteraction.description}
              onChange={(e) =>
                setNewInteraction({ ...newInteraction, description: e.target.value })
              }
              className="flex-1"
            />
            <Button onClick={onAddInteraction} disabled={isCreatingInteraction}>
              {isCreatingInteraction ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              <span className="ml-2 hidden sm:inline">{t("common.add")}</span>
            </Button>
          </div>
        </div>
      )}

      {/* Timeline */}
      <div className="rounded-xl bg-card border border-border/50 shadow-soft p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-foreground">{t("orgDetail.activityHistory")}</h3>
          <div className="flex gap-1 bg-muted/50 rounded-lg p-1">
            <Button
              variant={activityFilter === "all" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setActivityFilter("all")}
              className="text-xs h-7 px-3"
            >
              {t("orgDetail.filters.all")}
            </Button>
            <Button
              variant={activityFilter === "interaction" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setActivityFilter("interaction")}
              className="text-xs h-7 px-3"
            >
              {t("orgDetail.filters.interactions")}
            </Button>
            <Button
              variant={activityFilter === "audit" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setActivityFilter("audit")}
              className="text-xs h-7 px-3"
            >
              {t("orgDetail.filters.changes")}
            </Button>
          </div>
        </div>
        {activityLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : filteredActivity.length > 0 ? (
          <div className="space-y-4">
            {filteredActivity.map((item, index) => (
              <div key={item.id} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      item.type === "audit"
                        ? "bg-muted text-muted-foreground"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    {item.type === "audit" ? (
                      <Edit className="h-4 w-4" />
                    ) : (
                      getInteractionIcon(item.interaction_type)
                    )}
                  </div>
                  {index < filteredActivity.length - 1 && (
                    <div className="w-px h-full bg-border mt-2" />
                  )}
                </div>
                <div className="flex-1 pb-6">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-foreground">
                      {item.type === "audit"
                        ? t("orgDetail.change")
                        : item.interaction_type || t("orgDetail.activity")}
                    </span>
                    <span className="text-muted-foreground text-sm">
                      {format(new Date(item.created_at), "d. MMM yyyy, HH:mm", {
                        locale: getDateLocale(i18n.language),
                      })}
                    </span>
                  </div>
                  {item.type === "audit" ? (
                    <div className="text-muted-foreground">
                      {(() => {
                        try {
                          const changes = item.changes ? JSON.parse(item.changes) : [];
                          if (!Array.isArray(changes) || changes.length === 0) {
                            return <p>{t("orgDetail.dataUpdated")}</p>;
                          }

                          const formatValue = (value: unknown, field: string) => {
                            const isReferenceField =
                              field?.endsWith("_id") ||
                              ["primary_contact_id", "account_manager_id", "created_by"].includes(
                                field
                              );
                            const uuidRegex =
                              /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

                            if (
                              isReferenceField &&
                              typeof value === "string" &&
                              uuidRegex.test(value) &&
                              item.profileLookup
                            ) {
                              const name = item.profileLookup.get(value);
                              if (name) return name;
                            }
                            return formatAuditValue(value, t);
                          };

                          return (
                            <ul className="space-y-1">
                              {changes.map(
                                (
                                  c: { field: string; old_value: unknown; new_value: unknown },
                                  i: number
                                ) => (
                                  <li key={i}>
                                    <span className="font-medium text-foreground">
                                      {item.user_name || t("common.unknown")}
                                    </span>{" "}
                                    {t("orgDetail.changed")}{" "}
                                    <span className="font-medium">
                                      {t(getFieldLabelKey(c.field), { defaultValue: c.field })}
                                    </span>{" "}
                                    {t("orgDetail.from")} «{formatValue(c.old_value, c.field)}»{" "}
                                    {t("orgDetail.to")} «{formatValue(c.new_value, c.field)}»
                                  </li>
                                )
                              )}
                            </ul>
                          );
                        } catch {
                          return <p>{t("orgDetail.dataUpdated")}</p>;
                        }
                      })()}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">{item.description}</p>
                  )}
                  {item.type === "interaction" && item.created_by_name && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {t("orgDetail.by")} {item.created_by_name}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Activity className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
            <p className="text-muted-foreground">
              {activityFilter === "all"
                ? t("orgDetail.noActivitiesYet")
                : activityFilter === "audit"
                ? t("orgDetail.noChangesRegistered")
                : t("orgDetail.noInteractionsRegistered")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
