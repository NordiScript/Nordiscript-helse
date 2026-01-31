import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FileText } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { nb, enUS } from "date-fns/locale";

interface RecentDocument {
  id: string;
  type: 'journal' | 'referral';
  date: string;
  consultationId: string;
}

interface DashboardRecentActivityProps {
  documents: RecentDocument[] | undefined;
}

export const DashboardRecentActivity = ({ documents }: DashboardRecentActivityProps) => {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.language === 'no' ? nb : enUS;

  if (!documents || documents.length === 0) return null;

  return (
    <div className="rounded-md bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft overflow-hidden">
      <div className="p-6 border-b border-border/50 bg-gradient-to-r from-emerald-500/10 to-transparent flex items-center gap-2">
        <FileText className="h-5 w-5 text-emerald-500" />
        <h2 className="text-lg font-semibold text-foreground">{t('dashboard.recentActivity')}</h2>
      </div>
      
      <div className="divide-y divide-border">
        {documents.map((doc) => (
          <Link
            key={doc.id}
            to={`/dashboard/archive/${doc.consultationId}`}
            className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-md flex items-center justify-center ${
                doc.type === 'journal' 
                  ? 'bg-emerald-100 dark:bg-emerald-900/30' 
                  : 'bg-purple-100 dark:bg-purple-900/30'
              }`}>
                <FileText className={`h-5 w-5 ${
                  doc.type === 'journal' ? 'text-emerald-500' : 'text-purple-500'
                }`} />
              </div>
              <div>
                <p className="font-medium text-foreground">
                  {doc.type === 'journal' ? t('dashboard.journalGenerated') : t('dashboard.referralGenerated')}
                </p>
                <p className="text-sm text-muted-foreground">
                  {formatDistanceToNow(new Date(doc.date), { addSuffix: true, locale: dateLocale })}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
