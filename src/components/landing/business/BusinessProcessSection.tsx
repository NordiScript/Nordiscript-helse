import { useTranslation } from "react-i18next";
import { Users, Zap, CheckCircle2 } from "lucide-react";
import { BentoProcessSection } from "../BentoProcessSection";

export const BusinessProcessSection = () => {
  const { t } = useTranslation();

  const steps = [
    {
      icon: Users,
      step: "01",
      title: t('businessLanding.howItWorks.steps.focus.title'),
      description: t('businessLanding.howItWorks.steps.focus.description'),
    },
    {
      icon: Zap,
      step: "02",
      title: t('businessLanding.howItWorks.steps.precision.title'),
      description: t('businessLanding.howItWorks.steps.precision.description'),
    },
    {
      icon: CheckCircle2,
      step: "03",
      title: t('businessLanding.howItWorks.steps.quality.title'),
      description: t('businessLanding.howItWorks.steps.quality.description'),
    },
  ];

  return (
    <BentoProcessSection
      badge={t('businessLanding.howItWorks.badge')}
      title={t('businessLanding.howItWorks.title')}
      steps={steps}
    />
  );
};
