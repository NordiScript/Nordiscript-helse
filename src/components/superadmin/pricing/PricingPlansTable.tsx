import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/formatUtils";
import {
  GripVertical,
  Star,
  Eye,
  EyeOff,
  Globe,
  Link2,
  Power,
  Pencil,
  Trash2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import type { PricingPlan } from "@/hooks/superadmin/usePricingPlans";
import { getPersonas } from "@/hooks/superadmin/usePricingPlans";

interface PricingPlansTableProps {
  plans: PricingPlan[];
  personaFilter: string;
  onEdit: (plan: PricingPlan) => void;
  onDeactivate: (plan: PricingPlan) => void;
  onReactivate: (plan: PricingPlan) => void;
  onShowConnections: (plan: PricingPlan) => void;
  deactivatePending: boolean;
  reactivatePending: boolean;
  t: (key: string, options?: Record<string, unknown>) => string;
  language: string;
}

type SortColumn = "name" | "persona" | "price" | "mva" | "status" | null;

export function PricingPlansTable({
  plans,
  personaFilter,
  onEdit,
  onDeactivate,
  onReactivate,
  onShowConnections,
  deactivatePending,
  reactivatePending,
  t,
  language,
}: PricingPlansTableProps) {
  const [sortColumn, setSortColumn] = useState<SortColumn>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const PERSONAS = getPersonas(t);

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      if (sortDirection === "asc") {
        setSortDirection("desc");
      } else {
        setSortColumn(null);
        setSortDirection("asc");
      }
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const getSortIcon = (column: SortColumn) => {
    if (sortColumn !== column) {
      return <ArrowUpDown className="h-3.5 w-3.5 ml-1 text-muted-foreground/50" />;
    }
    return sortDirection === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 ml-1 text-primary" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 ml-1 text-primary" />
    );
  };

  const formatInterval = (interval: string) => {
    switch (interval) {
      case "month":
        return t("pricingPlans.table.perMonth");
      case "year":
        return t("pricingPlans.table.perYear");
      case "one_time":
        return t("pricingPlans.table.oneTime");
      default:
        return interval;
    }
  };

  const sortPlans = (plansToSort: PricingPlan[]) => {
    if (!sortColumn) return plansToSort;

    return [...plansToSort].sort((a, b) => {
      let aVal: string | number;
      let bVal: string | number;

      switch (sortColumn) {
        case "name":
          aVal = (a.display_name || a.name).toLowerCase();
          bVal = (b.display_name || b.name).toLowerCase();
          break;
        case "persona":
          aVal = a.persona || "";
          bVal = b.persona || "";
          break;
        case "price":
          aVal = a.price;
          bVal = b.price;
          break;
        case "mva":
          aVal = a.price_includes_vat ? 1 : 0;
          bVal = b.price_includes_vat ? 1 : 0;
          break;
        case "status":
          aVal = a.is_active ? 1 : 0;
          bVal = b.is_active ? 1 : 0;
          break;
        default:
          return 0;
      }

      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortDirection === "asc"
          ? aVal.localeCompare(bVal, "nb")
          : bVal.localeCompare(aVal, "nb");
      }

      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  };

  const filteredPlans = plans.filter((plan) => {
    if (personaFilter === "all") return true;
    if (personaFilter === "none") return !plan.persona || plan.persona === "none";
    return plan.persona === personaFilter;
  });

  const sortedPlans = sortPlans(filteredPlans);

  const getPersonaBadgeClass = (persona: string | null) => {
    switch (persona) {
      case "helse":
        return "bg-fuchsia-500/10 text-fuchsia-700 border-fuchsia-500/20";
      case "student":
        return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
      case "field":
        return "bg-orange-500/10 text-orange-600 border-orange-500/20";
      case "business":
        return "bg-blue-500/10 text-blue-600 border-blue-500/20";
      default:
        return "";
    }
  };

  return (
    <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12"></TableHead>
            <TableHead
              className="cursor-pointer hover:bg-muted/50 transition-colors select-none"
              onClick={() => handleSort("name")}
            >
              <div className="flex items-center">
                {t("pricingPlans.table.name")}
                {getSortIcon("name")}
              </div>
            </TableHead>
            <TableHead
              className="cursor-pointer hover:bg-muted/50 transition-colors select-none"
              onClick={() => handleSort("persona")}
            >
              <div className="flex items-center">
                {t("pricingPlans.table.persona")}
                {getSortIcon("persona")}
              </div>
            </TableHead>
            <TableHead
              className="cursor-pointer hover:bg-muted/50 transition-colors select-none"
              onClick={() => handleSort("price")}
            >
              <div className="flex items-center">
                {t("pricingPlans.table.price")}
                {getSortIcon("price")}
              </div>
            </TableHead>
            <TableHead
              className="cursor-pointer hover:bg-muted/50 transition-colors select-none"
              onClick={() => handleSort("mva")}
            >
              <div className="flex items-center">
                {t("pricingPlans.table.vat")}
                {getSortIcon("mva")}
              </div>
            </TableHead>
            <TableHead>{t("pricingPlans.table.features")}</TableHead>
            <TableHead
              className="cursor-pointer hover:bg-muted/50 transition-colors select-none"
              onClick={() => handleSort("status")}
            >
              <div className="flex items-center">
                {t("pricingPlans.table.status")}
                {getSortIcon("status")}
              </div>
            </TableHead>
            <TableHead className="text-right">{t("pricingPlans.table.actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedPlans.length > 0 ? (
            sortedPlans.map((plan) => (
              <TableRow key={plan.id} className={!plan.is_active ? "opacity-50" : ""}>
                <TableCell>
                  <GripVertical className="h-4 w-4 text-muted-foreground" />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{plan.display_name || plan.name}</span>
                    {plan.is_popular && (
                      <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {t("pricingPlans.table.internal")}: {plan.name}
                  </p>
                </TableCell>
                <TableCell>
                  {plan.persona && plan.persona !== "none" ? (
                    <Badge variant="outline" className={getPersonaBadgeClass(plan.persona)}>
                      {t(`pricingPlans.personas.${plan.persona}`)}
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="text-xs bg-purple-500/10 text-purple-600 border-purple-500/20 gap-1"
                    >
                      <Globe className="h-3 w-3" />
                      {t("pricingPlans.personas.universal")}
                    </Badge>
                  )}
                </TableCell>
                <TableCell>
                  <span className="font-semibold">
                    {plan.price === 0
                      ? t("pricingPlans.table.free")
                      : formatCurrency(plan.price, language)}
                  </span>
                  <span className="text-muted-foreground text-sm">
                    {plan.price > 0 && formatInterval(plan.interval)}
                  </span>
                </TableCell>
                <TableCell>
                  {plan.price > 0 ? (
                    <Badge
                      variant="outline"
                      className={
                        plan.price_includes_vat
                          ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                          : "bg-blue-500/10 text-blue-600 border-blue-500/20"
                      }
                    >
                      {plan.price_includes_vat
                        ? t("pricingPlans.table.vatIncluded")
                        : t("pricingPlans.table.vatExcluded")}
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground text-xs">—</span>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1 max-w-xs">
                    {Array.isArray(plan.features) &&
                      plan.features.slice(0, 3).map((feature, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {feature}
                        </Badge>
                      ))}
                    {Array.isArray(plan.features) && plan.features.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{plan.features.length - 3}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {plan.is_active ? (
                    <Badge className="bg-green-500/10 text-green-600 border-green-500/20">
                      <Eye className="h-3 w-3 mr-1" />
                      {t("common.active")}
                    </Badge>
                  ) : (
                    <Badge variant="secondary">
                      <EyeOff className="h-3 w-3 mr-1" />
                      {t("common.hidden")}
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onShowConnections(plan)}
                      title={t("pricingPlans.table.seeConnections")}
                    >
                      <Link2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(plan)}
                      title={t("common.edit")}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    {plan.is_active ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDeactivate(plan)}
                        disabled={deactivatePending}
                        className="text-amber-600 hover:text-amber-700"
                        title={t("pricingPlans.table.deactivate")}
                      >
                        <Power className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onReactivate(plan)}
                        disabled={reactivatePending}
                        className="text-green-600 hover:text-green-700"
                        title={t("pricingPlans.table.reactivate")}
                      >
                        <Power className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onShowConnections(plan)}
                      className="text-destructive hover:text-destructive"
                      title={t("common.delete")}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                {personaFilter !== "all"
                  ? t("pricingPlans.noPlansForFilter")
                  : t("pricingPlans.noPlansYet")}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
