import { useTranslation } from "react-i18next";
import { Users, Zap, GraduationCap } from "lucide-react";
import { BentoProcessSection } from "../BentoProcessSection";

export const StudentProcessSection = () => {
  const { t } = useTranslation();

  const steps = [
    {
      icon: Users,
      step: "01",
      title: t('studentLanding.howItWorks.steps.record.title'),
      description: t('studentLanding.howItWorks.steps.record.description'),
    },
    {
      icon: Zap,
      step: "02",
      title: t('studentLanding.howItWorks.steps.summarize.title'),
      description: t('studentLanding.howItWorks.steps.summarize.description'),
    },
    {
      icon: GraduationCap,
      step: "03",
      title: t('studentLanding.howItWorks.steps.share.title'),
      description: t('studentLanding.howItWorks.steps.share.description'),
    },
  ];

  return (
    <BentoProcessSection
      badge={t('studentLanding.howItWorks.badge')}
      title={t('studentLanding.howItWorks.title')}
      steps={steps}
    />
  );
};
