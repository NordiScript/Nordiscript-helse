import { useSuperadminT } from "@/hooks/useSuperadminT";
import { useNavigate } from "react-router-dom";
import { nb, enUS, sv } from "date-fns/locale";

import { BadRatingsAlert } from "./home/BadRatingsAlert";
import { FailedEmailsAlert } from "./home/FailedEmailsAlert";
import { TicketStatsCards } from "./home/TicketStatsCards";
import { KeyMetricsCards } from "./home/KeyMetricsCards";
import { useHomeData } from "./home/useHomeData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, CheckCircle, Users, Mail, ArrowUpRight, ArrowDownLeft, AlertCircle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from "recharts";

const SuperAdminHome = () => {
  const { t, i18n } = useSuperadminT();
  const navigate = useNavigate();

  const getLocale = () => {
    switch (i18n.language) {
      case "no": return nb;
      case "sv": return sv;
      default: return enUS;
    }
  };

  const {
    kpis,
    kpisLoading,
    ticketStats,
    ticketsLoading,
    recentTickets,
    recentTicketsLoading,
    badRatings,
    failedEmails,
    followupStats,
    topCustomers,
    topLoading,
    emailStats,
    emailStatsLoading,
  } = useHomeData(getLocale());

  const formatCurrency = (value: number) => 
    new Intl.NumberFormat(i18n.language === "en" ? "en-US" : "nb-NO", { 
      style: "currency", 
      currency: "NOK", 
      maximumFractionDigits: 0 
    }).format(value);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("home.title")}</h1>
        <p className="text-slate-500">{t("home.subtitle")}</p>
      </div>

      <BadRatingsAlert badRatings={badRatings} />
      <FailedEmailsAlert failedEmails={failedEmails} />
      <TicketStatsCards ticketStats={ticketStats} isLoading={ticketsLoading} />

      {/* E-post Section */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-3">{t("home.email")}</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-white cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/superadmin/email-logs")}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-violet-100"><Mail className="h-4 w-4 text-violet-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">{t("home.emails30d")}</p>
                  {emailStatsLoading ? <Skeleton className="h-6 w-12" /> : <p className="text-xl font-bold">{emailStats?.total || 0}</p>}
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/superadmin/email-logs")}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-100"><ArrowUpRight className="h-4 w-4 text-blue-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">{t("home.outgoing")}</p>
                  {emailStatsLoading ? <Skeleton className="h-6 w-12" /> : <p className="text-xl font-bold">{emailStats?.outgoing || 0}</p>}
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/superadmin/email-logs")}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-green-100"><ArrowDownLeft className="h-4 w-4 text-green-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">{t("home.incoming")}</p>
                  {emailStatsLoading ? <Skeleton className="h-6 w-12" /> : <p className="text-xl font-bold">{emailStats?.incoming || 0}</p>}
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/superadmin/email-logs")}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-red-100"><AlertCircle className="h-4 w-4 text-red-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">{t("home.failed")}</p>
                  {emailStatsLoading ? <Skeleton className="h-6 w-12" /> : <p className="text-xl font-bold">{emailStats?.failed || 0}</p>}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <KeyMetricsCards kpis={kpis} isLoading={kpisLoading} formatCurrency={formatCurrency} />

      {/* Followup Stats */}
      {(followupStats?.pending || followupStats?.inProgress || followupStats?.resolvedThisWeek) && (
        <div className="grid grid-cols-3 gap-4">
          <Card className="bg-white cursor-pointer hover:shadow-md transition-shadow border-l-4 border-l-yellow-500" onClick={() => navigate("/superadmin/reports")}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-yellow-100"><Clock className="h-4 w-4 text-yellow-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">{t("home.pendingFollowups")}</p>
                  <p className="text-xl font-bold">{followupStats?.pending || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white cursor-pointer hover:shadow-md transition-shadow border-l-4 border-l-blue-500" onClick={() => navigate("/superadmin/reports")}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-100"><Users className="h-4 w-4 text-blue-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">{t("home.inProgressFollowups")}</p>
                  <p className="text-xl font-bold">{followupStats?.inProgress || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white cursor-pointer hover:shadow-md transition-shadow border-l-4 border-l-green-500" onClick={() => navigate("/superadmin/reports")}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-green-100"><CheckCircle className="h-4 w-4 text-green-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">{t("home.resolvedThisWeek")}</p>
                  <p className="text-xl font-bold">{followupStats?.resolvedThisWeek || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="bg-white">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">{t("home.emailActivity14d")}</CardTitle>
            <Badge variant="outline" className="cursor-pointer hover:bg-muted" onClick={() => navigate("/superadmin/email-logs")}>
              {t("common.seeAll")}
            </Badge>
          </CardHeader>
          <CardContent>
            {emailStatsLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={emailStats?.chartData || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="outgoing" stroke="#3b82f6" strokeWidth={2} dot={{ fill: "#3b82f6", r: 3 }} activeDot={{ r: 5 }} />
                  <Line type="monotone" dataKey="incoming" stroke="#22c55e" strokeWidth={2} dot={{ fill: "#22c55e", r: 3 }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-base">{t("home.top10CustomersMrr")}</CardTitle>
          </CardHeader>
          <CardContent>
            {topLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={topCustomers} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                  <XAxis type="number" tickFormatter={(v) => `${v / 1000}k`} />
                  <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Bar dataKey="mrr" fill="#6366f1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SuperAdminHome;
