import { useTranslation } from "react-i18next";
import { Mic, CheckSquare, Coffee } from "lucide-react";
import { BentoProcessSection } from "../BentoProcessSection";

export const FieldProcessSection = () => {
  const { t } = useTranslation();

  const steps = [
    {
      icon: Mic,
      step: "01",
      title: t('fieldLanding.howItWorks.steps.script.title'),
      description: t('fieldLanding.howItWorks.steps.script.description'),
    },
    {
      icon: CheckSquare,
      step: "02",
      title: t('fieldLanding.howItWorks.steps.check.title'),
      description: t('fieldLanding.howItWorks.steps.check.description'),
    },
    {
      icon: Coffee,
      step: "03",
      title: t('fieldLanding.howItWorks.steps.enjoy.title'),
      description: t('fieldLanding.howItWorks.steps.enjoy.description'),
    },
  ];

  return (
    <BentoProcessSection
      badge={t('fieldLanding.howItWorks.badge')}
      title={t('fieldLanding.howItWorks.title')}
      steps={steps}
    />
  );
};
