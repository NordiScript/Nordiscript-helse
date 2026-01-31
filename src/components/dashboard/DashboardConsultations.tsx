import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { PlusCircle, Users, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { nb, enUS } from "date-fns/locale";

interface Consultation {
  id: string;
  session_date: string;
  patient_summary: string | null;
  journal_note: string | null;
  is_completed: boolean;
  referral_note: string | null;
}

interface DashboardConsultationsProps {
  consultations: Consultation[] | undefined;
  isLoading: boolean;
}

export const DashboardConsultations = ({ consultations, isLoading }: DashboardConsultationsProps) => {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.language === 'no' ? nb : enUS;

  return (
    <div className="rounded-md bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft overflow-hidden">
      <div className="p-6 border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
        <h2 className="text-lg font-semibold text-foreground">{t('dashboard.activeConsultations')}</h2>
      </div>
      
      {isLoading ? (
        <div className="p-8 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : consultations && consultations.length > 0 ? (
        <div className="divide-y divide-border">
          {consultations.map((consultation) => (
            <Link
              key={consultation.id}
              to={`/dashboard/archive/${consultation.id}`}
              className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">
                    {t('dashboard.consultation')}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {consultation.journal_note ? t('dashboard.withJournalNote') : t('dashboard.ongoing')}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">
                  {formatDistanceToNow(new Date(consultation.session_date), { 
                    addSuffix: true, 
                    locale: dateLocale 
                  })}
                </p>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  {t('dashboard.active')}
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="p-8 text-center">
          <p className="text-muted-foreground">{t('dashboard.noActiveConsultations')}</p>
          <Link to="/dashboard/new" className="mt-4 inline-block">
            <Button variant="outline" size="sm">
              <PlusCircle className="h-4 w-4 mr-2" />
              {t('dashboard.startNewConsultation')}
            </Button>
          </Link>
        </div>
      )}
      
      <div className="p-4 bg-muted/30">
        <Link to="/dashboard/archive">
          <Button variant="ghost" className="w-full">
            {t('dashboard.seeAllConsultations')}
          </Button>
        </Link>
      </div>
    </div>
  );
};
