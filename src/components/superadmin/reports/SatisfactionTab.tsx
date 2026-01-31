import { useSuperadminT } from "@/hooks/useSuperadminT";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Star, TrendingUp, Users } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { format, subMonths, Locale } from "date-fns";
import { nb, enGB, sv } from "date-fns/locale";
import { useTranslation } from "react-i18next";
import type { ReportsDateRange } from "./types";

const dateLocales: Record<string, Locale> = { no: nb, en: enGB, sv: sv };

interface SatisfactionTabProps {
  dateRange: ReportsDateRange;
}

const RATING_COLORS = ["#ef4444", "#f97316", "#facc15", "#84cc16", "#22c55e"];

export function SatisfactionTab({ dateRange }: SatisfactionTabProps) {
  const { t } = useSuperadminT();
  const { i18n } = useTranslation();
  const dateLocale = dateLocales[i18n.language] || nb;

  // Fetch rated tickets
  const { data: ratedTickets, isLoading } = useQuery({
    queryKey: ["satisfaction-data", dateRange],
    queryFn: async () => {
      let query = supabase
        .from("support_tickets")
        .select(`
          id,
          rating,
          rating_comment,
          rated_at,
          assigned_to
        `)
        .not("rating", "is", null);

      if (dateRange.from) {
        query = query.gte("rated_at", dateRange.from.toISOString());
      }
      if (dateRange.to) {
        query = query.lte("rated_at", dateRange.to.toISOString());
      }

      const { data, error } = await query.order("rated_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Calculate statistics
  const stats = {
    totalRatings: ratedTickets?.length || 0,
    avgRating: ratedTickets?.length
      ? (ratedTickets.reduce((acc, t) => acc + (t.rating || 0), 0) / ratedTickets.length).toFixed(1)
      : "0",
    distribution: [1, 2, 3, 4, 5].map(star => ({
      star,
      count: ratedTickets?.filter(t => t.rating === star).length || 0,
      label: star === 1 ? t('reports.star') : t('reports.stars'),
    })),
  };

  // Group by staff member (assigned_to ID)
  const staffStats = ratedTickets?.reduce((acc, ticket) => {
    const staffId = ticket.assigned_to || "unassigned";
    if (!acc[staffId]) {
      acc[staffId] = { name: staffId === "unassigned" ? t('reports.notSpecified') : staffId.slice(0, 8), total: 0, sum: 0 };
    }
    acc[staffId].total++;
    acc[staffId].sum += ticket.rating || 0;
    return acc;
  }, {} as Record<string, { name: string; total: number; sum: number }>);

  const staffData = Object.values(staffStats || {})
    .map(s => ({ ...s, avg: (s.sum / s.total).toFixed(1) }))
    .sort((a, b) => parseFloat(b.avg) - parseFloat(a.avg));

  // Monthly trend (last 6 months)
  const trendData = Array.from({ length: 6 }, (_, i) => {
    const month = subMonths(new Date(), 5 - i);
    const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
    const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0);
    
    const monthTickets = ratedTickets?.filter(t => {
      const ratedAt = new Date(t.rated_at!);
      return ratedAt >= monthStart && ratedAt <= monthEnd;
    }) || [];

    const avg = monthTickets.length
      ? monthTickets.reduce((acc, t) => acc + (t.rating || 0), 0) / monthTickets.length
      : null;

    return {
      month: format(month, "MMM", { locale: dateLocale }),
      rating: avg ? parseFloat(avg.toFixed(1)) : null,
      count: monthTickets.length,
    };
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('reports.avgRating')}</CardTitle>
            <Star className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold flex items-center gap-2">
              {stats.avgRating}
              <div className="flex">
                {[1, 2, 3, 4, 5].map(star => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${parseFloat(stats.avgRating) >= star ? "text-yellow-500 fill-yellow-500" : "text-muted-foreground"}`}
                  />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('reports.ratingsReceived')}</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalRatings}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('reports.ratingByStaff')}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{staffData.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Rating Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('reports.ratingDistribution')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stats.distribution} layout="vertical">
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="star" width={50} tickFormatter={(v) => `${v} ⭐`} />
                <Tooltip formatter={(v, n, p) => [`${v} ${p.payload.label}`, '']} />
                <Bar dataKey="count" radius={4}>
                  {stats.distribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={RATING_COLORS[index]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Rating Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('reports.ratingTrend6m')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis domain={[0, 5]} />
                <Tooltip formatter={(v) => v ? `${v} ⭐` : '-'} />
                <Line type="monotone" dataKey="rating" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4 }} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Staff Performance */}
      {staffData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('reports.ratingByStaff')}</CardTitle>
            <CardDescription>{t('reports.avgStars')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {staffData.slice(0, 10).map((staff, i) => (
                <div key={i} className="flex items-center justify-between p-2 rounded bg-muted/50">
                  <span className="font-medium">{staff.name}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{staff.total} {t('reports.ratingsReceived').toLowerCase()}</Badge>
                    <span className="font-semibold text-yellow-600">{staff.avg} ⭐</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
