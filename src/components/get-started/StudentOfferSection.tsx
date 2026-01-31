import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Check, GraduationCap, Clock, Zap } from 'lucide-react';

interface StudentOfferSectionProps {
  onPaymentClick: () => void;
}

export function StudentOfferSection({ onPaymentClick }: StudentOfferSectionProps) {
  const { t } = useTranslation();

  const features = [
    t('getStarted.unlimitedTranscription'),
    t('getStarted.aiSummary'),
    t('getStarted.exportNotes'),
    t('getStarted.oneTimePurchase'),
  ];

  return (
    <section className="py-16 relative">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-accent/20 rounded-full text-sm font-semibold text-primary mb-4">
              <GraduationCap className="h-4 w-4" />
              {t('getStarted.studentOffer')}
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              {t('getStarted.studentTitle')}
            </h2>
            <p className="text-lg text-muted-foreground">
              {t('getStarted.studentDescription')}
            </p>
          </div>

          <Card className="soft-card border-0 overflow-hidden">
            <div className="bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 p-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                      <Clock className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-foreground">{t('getStarted.student24h')}</h3>
                      <p className="text-muted-foreground">{t('getStarted.unlimitedUse')}</p>
                    </div>
                  </div>
                  <ul className="space-y-2">
                    {features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-foreground">
                        <Check className="h-4 w-4 text-primary" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="text-center md:text-right">
                  <div className="text-4xl font-bold text-foreground mb-1">{t('getStarted.studentPrice')}</div>
                  <p className="text-sm text-muted-foreground mb-4">{t('getStarted.oneTimePayment')}</p>
                  <Button 
                    size="lg" 
                    className="gap-2"
                    onClick={onPaymentClick}
                  >
                    <Zap className="h-4 w-4" />
                    {t('getStarted.buy24hAccess')}
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
