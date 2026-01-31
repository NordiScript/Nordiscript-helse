import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { supabase } from "@/integrations/supabase/client";
import { formatCurrency } from "@/lib/formatUtils";
import { Input } from "@/components/ui/input";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  Building2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Loader2,
  ExternalLink,
  Users,
  Globe,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";

interface Organization {
  id: string;
  name: string;
  customer_number: string | null;
  status: string | null;
  mrr_value: number | null;
  website: string | null;
  invoice_email: string | null;
  contract_start_date: string | null;
  created_at: string;
  primary_contact_id: string | null;
  primary_contact?: {
    full_name: string | null;
    email: string | null;
  } | null;
  member_count?: number;
  personas?: string[];
}

type SortColumn = "name" | "customer_number" | "status" | "mrr_value" | "created_at";
type SortDirection = "asc" | "desc";

const CustomerSearchList = () => {
  const { t, i18n } = useSuperadminT();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [personaFilter, setPersonaFilter] = useState<string>("all");
  const [sortColumn, setSortColumn] = useState<SortColumn>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  // Fetch all organizations with primary contact and personas
  const { data: organizations, isLoading } = useQuery({
    queryKey: ["super-admin-organizations"],
    queryFn: async () => {
      const { data: orgs, error } = await supabase
        .from("organizations")
        .select(`
          id,
          name,
          customer_number,
          status,
          mrr_value,
          website,
          invoice_email,
          contract_start_date,
          created_at,
          primary_contact_id
        `)
        .is("parent_id", null)
        .order("name");

      if (error) throw error;

      // Get member counts and personas per organization
      const { data: profiles } = await supabase
        .from("profiles")
        .select("organization_id, persona");

      const memberCounts = new Map<string, number>();
      const orgPersonas = new Map<string, Set<string>>();
      
      profiles?.forEach((p) => {
        if (p.organization_id) {
          memberCounts.set(p.organization_id, (memberCounts.get(p.organization_id) || 0) + 1);
          if (p.persona) {
            if (!orgPersonas.has(p.organization_id)) {
              orgPersonas.set(p.organization_id, new Set());
            }
            orgPersonas.get(p.organization_id)!.add(p.persona);
          }
        }
      });

      // Get primary contacts
      const contactIds = orgs?.filter(o => o.primary_contact_id).map(o => o.primary_contact_id) || [];
      const { data: contacts } = contactIds.length > 0 
        ? await supabase
            .from("profiles")
            .select("id, full_name, email")
            .in("id", contactIds)
        : { data: [] };

      const contactMap = new Map<string, { full_name: string | null; email: string | null }>();
      contacts?.forEach((c) => {
        contactMap.set(c.id, { full_name: c.full_name, email: c.email });
      });

      return orgs?.map((org) => ({
        ...org,
        member_count: memberCounts.get(org.id) || 0,
        primary_contact: org.primary_contact_id ? contactMap.get(org.primary_contact_id) : null,
        personas: orgPersonas.has(org.id) ? Array.from(orgPersonas.get(org.id)!) : [],
      })) as Organization[];
    },
  });

  // Filter and sort organizations
  const filteredOrganizations = useMemo(() => {
    if (!organizations) return [];

    let filtered = organizations.filter((org) => {
      const matchesSearch =
        searchTerm === "" ||
        org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        org.customer_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        org.invoice_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        org.primary_contact?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        org.primary_contact?.email?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === "all" || org.status === statusFilter;
      const matchesPersona = personaFilter === "all" || (org.personas?.includes(personaFilter) ?? false);

      return matchesSearch && matchesStatus && matchesPersona;
    });

    // Sort
    filtered.sort((a, b) => {
      let aVal: string | number | null = null;
      let bVal: string | number | null = null;

      switch (sortColumn) {
        case "name":
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
          break;
        case "customer_number":
          aVal = a.customer_number || "";
          bVal = b.customer_number || "";
          break;
        case "status":
          aVal = a.status || "";
          bVal = b.status || "";
          break;
        case "mrr_value":
          aVal = a.mrr_value || 0;
          bVal = b.mrr_value || 0;
          break;
        case "created_at":
          aVal = a.created_at;
          bVal = b.created_at;
          break;
      }

      if (aVal === null || bVal === null) return 0;
      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [organizations, searchTerm, statusFilter, personaFilter, sortColumn, sortDirection]);

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const getSortIcon = (column: SortColumn) => {
    if (sortColumn !== column) {
      return <ArrowUpDown className="h-4 w-4 text-muted-foreground/50" />;
    }
    return sortDirection === "asc" ? (
      <ArrowUp className="h-4 w-4 text-primary" />
    ) : (
      <ArrowDown className="h-4 w-4 text-primary" />
    );
  };

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case "Aktiv":
        return <Badge className="bg-success/10 text-success border-success/20">{t('customerSearch.status.active')}</Badge>;
      case "Pauset":
        return <Badge className="bg-warning/10 text-warning border-warning/20">{t('customerSearch.status.paused')}</Badge>;
      case "Oppsagt":
        return <Badge className="bg-muted text-muted-foreground">{t('customerSearch.status.cancelled')}</Badge>;
      case "Churned":
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20">{t('customerSearch.status.churned')}</Badge>;
      default:
        return <Badge variant="outline">{t('common.unknown')}</Badge>;
    }
  };

  const getPersonaBadge = (persona: string) => {
    switch (persona) {
      case "helse":
        return <Badge key={persona} className="bg-purple-500/10 text-purple-600 border-purple-500/20">{t('customerSearch.persona.healthcare')}</Badge>;
      case "business":
        return <Badge key={persona} className="bg-blue-500/10 text-blue-600 border-blue-500/20">{t('customerSearch.persona.business')}</Badge>;
      case "student":
        return <Badge key={persona} className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">{t('customerSearch.persona.student')}</Badge>;
      case "field":
        return <Badge key={persona} className="bg-amber-500/10 text-amber-600 border-amber-500/20">{t('customerSearch.persona.field')}</Badge>;
      default:
        return <Badge key={persona} variant="outline">{persona}</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t('common.search')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[150px]">
            <SelectValue placeholder={t('common.status')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('customerSearch.filter.allStatuses')}</SelectItem>
            <SelectItem value="Aktiv">{t('customerSearch.status.active')}</SelectItem>
            <SelectItem value="Pauset">{t('customerSearch.status.paused')}</SelectItem>
            <SelectItem value="Oppsagt">{t('customerSearch.status.cancelled')}</SelectItem>
            <SelectItem value="Churned">{t('customerSearch.status.churned')}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={personaFilter} onValueChange={setPersonaFilter}>
          <SelectTrigger className="w-full sm:w-[150px]">
            <SelectValue placeholder={t('customerSearch.filter.persona')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('customerSearch.filter.allPersonas')}</SelectItem>
            <SelectItem value="helse">{t('customerSearch.persona.healthcare')}</SelectItem>
            <SelectItem value="business">{t('customerSearch.persona.business')}</SelectItem>
            <SelectItem value="student">{t('customerSearch.persona.student')}</SelectItem>
            <SelectItem value="field">{t('customerSearch.persona.field')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Results count */}
      <div className="text-sm text-muted-foreground">
        {t('customerSearch.showingResults', { shown: filteredOrganizations.length, total: organizations?.length || 0 })}
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30 hover:bg-muted/30">
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 -ml-3 font-semibold"
                    onClick={() => handleSort("name")}
                  >
                    {t('customerSearch.table.customer')}
                    {getSortIcon("name")}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 -ml-3 font-semibold"
                    onClick={() => handleSort("customer_number")}
                  >
                    {t('customerSearch.table.customerNo')}
                    {getSortIcon("customer_number")}
                  </Button>
                </TableHead>
                <TableHead>{t('customerSearch.table.contact')}</TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 -ml-3 font-semibold"
                    onClick={() => handleSort("status")}
                  >
                    {t('common.status')}
                    {getSortIcon("status")}
                  </Button>
                </TableHead>
                <TableHead className="font-semibold">{t('customerSearch.table.personas')}</TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 -ml-3 font-semibold"
                    onClick={() => handleSort("mrr_value")}
                  >
                    {t('customerSearch.table.mrr')}
                    {getSortIcon("mrr_value")}
                  </Button>
                </TableHead>
                <TableHead className="text-center">{t('customerSearch.table.users')}</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrganizations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                    <Building2 className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p>{t('customerSearch.noCustomersFound')}</p>
                  </TableCell>
                </TableRow>
              ) : (
                filteredOrganizations.map((org) => (
                  <TableRow 
                    key={org.id} 
                    className="hover:bg-muted/30 cursor-pointer"
                    onClick={() => navigate(`/superadmin/organizations/${org.id}`)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Building2 className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{org.name}</p>
                          {org.website && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Globe className="h-3 w-3" />
                              <span className="truncate max-w-[150px]">{org.website}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-sm text-muted-foreground">
                        {org.customer_number || "-"}
                      </span>
                    </TableCell>
                    <TableCell>
                      {org.primary_contact ? (
                        <div>
                          <p className="text-sm font-medium">{org.primary_contact.full_name || "-"}</p>
                          <p className="text-xs text-muted-foreground">{org.primary_contact.email}</p>
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-sm">{t('customerSearch.notSet')}</span>
                      )}
                    </TableCell>
                    <TableCell>{getStatusBadge(org.status)}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {org.personas && org.personas.length > 0 ? (
                          org.personas.map((persona) => getPersonaBadge(persona))
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">
                        {org.mrr_value ? formatCurrency(org.mrr_value, i18n.language) : "-"}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span>{org.member_count}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default CustomerSearchList;
