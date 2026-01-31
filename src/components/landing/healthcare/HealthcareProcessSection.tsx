import { useTranslation } from "react-i18next";
import { Mic, Brain, FileOutput } from "lucide-react";
import { BentoProcessSection } from "../BentoProcessSection";

export const HealthcareProcessSection = () => {
  const { t } = useTranslation();

  const steps = [
    {
      icon: Mic,
      step: "01",
      title: t('healthcareLanding.howItWorks.steps.present.title'),
      description: t('healthcareLanding.howItWorks.steps.present.description'),
    },
    {
      icon: Brain,
      step: "02",
      title: t('healthcareLanding.howItWorks.steps.structure.title'),
      description: t('healthcareLanding.howItWorks.steps.structure.description'),
    },
    {
      icon: FileOutput,
      step: "03",
      title: t('healthcareLanding.howItWorks.steps.ready.title'),
      description: t('healthcareLanding.howItWorks.steps.ready.description'),
    },
  ];

  return (
    <BentoProcessSection
      badge={t('healthcareLanding.howItWorks.badge')}
      title={t('healthcareLanding.howItWorks.title')}
      description={t('healthcareLanding.howItWorks.description')}
      steps={steps}
    />
  );
};
