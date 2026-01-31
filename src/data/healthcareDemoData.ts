import { Stethoscope, Baby, Activity, Bone, PawPrint } from "lucide-react";

export interface ConsultationConversationItem {
  speakerKey: string;
  textKey: string;
  delay: number;
}

export interface HealthcareDemoScenario {
  id: string;
  nameKey: string;
  icon: typeof Stethoscope;
  consultationTypeKey: string;
  patientInfoKey: string;
  jobTitleKey: string;
  conversation: ConsultationConversationItem[];
  journalNoteKey: string;
  patientSummaryKey: string;
}

export const healthcareDemoScenarios: HealthcareDemoScenario[] = [
  {
    id: "general-adult",
    nameKey: "healthcareDemoPage.scenarios.generalAdult.name",
    icon: Stethoscope,
    consultationTypeKey: "healthcareDemoPage.scenarios.generalAdult.consultationType",
    patientInfoKey: "healthcareDemoPage.scenarios.generalAdult.patientInfo",
    jobTitleKey: "healthcareDemoPage.scenarios.generalAdult.jobTitle",
    conversation: [
      { speakerKey: "healthcareDemoPage.scenarios.generalAdult.speakers.doctor", textKey: "healthcareDemoPage.scenarios.generalAdult.conversation.1", delay: 1000 },
      { speakerKey: "healthcareDemoPage.scenarios.generalAdult.speakers.patient", textKey: "healthcareDemoPage.scenarios.generalAdult.conversation.2", delay: 3500 },
      { speakerKey: "healthcareDemoPage.scenarios.generalAdult.speakers.doctor", textKey: "healthcareDemoPage.scenarios.generalAdult.conversation.3", delay: 6000 },
      { speakerKey: "healthcareDemoPage.scenarios.generalAdult.speakers.patient", textKey: "healthcareDemoPage.scenarios.generalAdult.conversation.4", delay: 9000 },
      { speakerKey: "healthcareDemoPage.scenarios.generalAdult.speakers.doctor", textKey: "healthcareDemoPage.scenarios.generalAdult.conversation.5", delay: 12000 },
      { speakerKey: "healthcareDemoPage.scenarios.generalAdult.speakers.patient", textKey: "healthcareDemoPage.scenarios.generalAdult.conversation.6", delay: 15000 },
      { speakerKey: "healthcareDemoPage.scenarios.generalAdult.speakers.doctor", textKey: "healthcareDemoPage.scenarios.generalAdult.conversation.7", delay: 18000 },
      { speakerKey: "healthcareDemoPage.scenarios.generalAdult.speakers.doctor", textKey: "healthcareDemoPage.scenarios.generalAdult.conversation.8", delay: 21000 },
    ],
    journalNoteKey: "healthcareDemoPage.scenarios.generalAdult.journalNote",
    patientSummaryKey: "healthcareDemoPage.scenarios.generalAdult.patientSummary",
  },
  {
    id: "pediatric",
    nameKey: "healthcareDemoPage.scenarios.pediatric.name",
    icon: Baby,
    consultationTypeKey: "healthcareDemoPage.scenarios.pediatric.consultationType",
    patientInfoKey: "healthcareDemoPage.scenarios.pediatric.patientInfo",
    jobTitleKey: "healthcareDemoPage.scenarios.pediatric.jobTitle",
    conversation: [
      { speakerKey: "healthcareDemoPage.scenarios.pediatric.speakers.doctor", textKey: "healthcareDemoPage.scenarios.pediatric.conversation.1", delay: 1000 },
      { speakerKey: "healthcareDemoPage.scenarios.pediatric.speakers.mother", textKey: "healthcareDemoPage.scenarios.pediatric.conversation.2", delay: 3500 },
      { speakerKey: "healthcareDemoPage.scenarios.pediatric.speakers.doctor", textKey: "healthcareDemoPage.scenarios.pediatric.conversation.3", delay: 6000 },
      { speakerKey: "healthcareDemoPage.scenarios.pediatric.speakers.mother", textKey: "healthcareDemoPage.scenarios.pediatric.conversation.4", delay: 8500 },
      { speakerKey: "healthcareDemoPage.scenarios.pediatric.speakers.doctor", textKey: "healthcareDemoPage.scenarios.pediatric.conversation.5", delay: 11500 },
      { speakerKey: "healthcareDemoPage.scenarios.pediatric.speakers.doctor", textKey: "healthcareDemoPage.scenarios.pediatric.conversation.6", delay: 14000 },
      { speakerKey: "healthcareDemoPage.scenarios.pediatric.speakers.mother", textKey: "healthcareDemoPage.scenarios.pediatric.conversation.7", delay: 16500 },
      { speakerKey: "healthcareDemoPage.scenarios.pediatric.speakers.doctor", textKey: "healthcareDemoPage.scenarios.pediatric.conversation.8", delay: 19000 },
    ],
    journalNoteKey: "healthcareDemoPage.scenarios.pediatric.journalNote",
    patientSummaryKey: "healthcareDemoPage.scenarios.pediatric.patientSummary",
  },
  {
    id: "physiotherapy",
    nameKey: "healthcareDemoPage.scenarios.physiotherapy.name",
    icon: Activity,
    consultationTypeKey: "healthcareDemoPage.scenarios.physiotherapy.consultationType",
    patientInfoKey: "healthcareDemoPage.scenarios.physiotherapy.patientInfo",
    jobTitleKey: "healthcareDemoPage.scenarios.physiotherapy.jobTitle",
    conversation: [
      { speakerKey: "healthcareDemoPage.scenarios.physiotherapy.speakers.physio", textKey: "healthcareDemoPage.scenarios.physiotherapy.conversation.1", delay: 1000 },
      { speakerKey: "healthcareDemoPage.scenarios.physiotherapy.speakers.patient", textKey: "healthcareDemoPage.scenarios.physiotherapy.conversation.2", delay: 3500 },
      { speakerKey: "healthcareDemoPage.scenarios.physiotherapy.speakers.physio", textKey: "healthcareDemoPage.scenarios.physiotherapy.conversation.3", delay: 6000 },
      { speakerKey: "healthcareDemoPage.scenarios.physiotherapy.speakers.patient", textKey: "healthcareDemoPage.scenarios.physiotherapy.conversation.4", delay: 8500 },
      { speakerKey: "healthcareDemoPage.scenarios.physiotherapy.speakers.physio", textKey: "healthcareDemoPage.scenarios.physiotherapy.conversation.5", delay: 11500 },
      { speakerKey: "healthcareDemoPage.scenarios.physiotherapy.speakers.physio", textKey: "healthcareDemoPage.scenarios.physiotherapy.conversation.6", delay: 14500 },
      { speakerKey: "healthcareDemoPage.scenarios.physiotherapy.speakers.patient", textKey: "healthcareDemoPage.scenarios.physiotherapy.conversation.7", delay: 17000 },
      { speakerKey: "healthcareDemoPage.scenarios.physiotherapy.speakers.physio", textKey: "healthcareDemoPage.scenarios.physiotherapy.conversation.8", delay: 20000 },
    ],
    journalNoteKey: "healthcareDemoPage.scenarios.physiotherapy.journalNote",
    patientSummaryKey: "healthcareDemoPage.scenarios.physiotherapy.patientSummary",
  },
  {
    id: "chiropractor",
    nameKey: "healthcareDemoPage.scenarios.chiropractor.name",
    icon: Bone,
    consultationTypeKey: "healthcareDemoPage.scenarios.chiropractor.consultationType",
    patientInfoKey: "healthcareDemoPage.scenarios.chiropractor.patientInfo",
    jobTitleKey: "healthcareDemoPage.scenarios.chiropractor.jobTitle",
    conversation: [
      { speakerKey: "healthcareDemoPage.scenarios.chiropractor.speakers.chiro", textKey: "healthcareDemoPage.scenarios.chiropractor.conversation.1", delay: 1000 },
      { speakerKey: "healthcareDemoPage.scenarios.chiropractor.speakers.patient", textKey: "healthcareDemoPage.scenarios.chiropractor.conversation.2", delay: 3500 },
      { speakerKey: "healthcareDemoPage.scenarios.chiropractor.speakers.chiro", textKey: "healthcareDemoPage.scenarios.chiropractor.conversation.3", delay: 6500 },
      { speakerKey: "healthcareDemoPage.scenarios.chiropractor.speakers.patient", textKey: "healthcareDemoPage.scenarios.chiropractor.conversation.4", delay: 9500 },
      { speakerKey: "healthcareDemoPage.scenarios.chiropractor.speakers.chiro", textKey: "healthcareDemoPage.scenarios.chiropractor.conversation.5", delay: 12000 },
      { speakerKey: "healthcareDemoPage.scenarios.chiropractor.speakers.chiro", textKey: "healthcareDemoPage.scenarios.chiropractor.conversation.6", delay: 15000 },
      { speakerKey: "healthcareDemoPage.scenarios.chiropractor.speakers.patient", textKey: "healthcareDemoPage.scenarios.chiropractor.conversation.7", delay: 17500 },
      { speakerKey: "healthcareDemoPage.scenarios.chiropractor.speakers.chiro", textKey: "healthcareDemoPage.scenarios.chiropractor.conversation.8", delay: 20500 },
    ],
    journalNoteKey: "healthcareDemoPage.scenarios.chiropractor.journalNote",
    patientSummaryKey: "healthcareDemoPage.scenarios.chiropractor.patientSummary",
  },
  {
    id: "veterinary",
    nameKey: "healthcareDemoPage.scenarios.veterinary.name",
    icon: PawPrint,
    consultationTypeKey: "healthcareDemoPage.scenarios.veterinary.consultationType",
    patientInfoKey: "healthcareDemoPage.scenarios.veterinary.patientInfo",
    jobTitleKey: "healthcareDemoPage.scenarios.veterinary.jobTitle",
    conversation: [
      { speakerKey: "healthcareDemoPage.scenarios.veterinary.speakers.vet", textKey: "healthcareDemoPage.scenarios.veterinary.conversation.1", delay: 1000 },
      { speakerKey: "healthcareDemoPage.scenarios.veterinary.speakers.owner", textKey: "healthcareDemoPage.scenarios.veterinary.conversation.2", delay: 3500 },
      { speakerKey: "healthcareDemoPage.scenarios.veterinary.speakers.vet", textKey: "healthcareDemoPage.scenarios.veterinary.conversation.3", delay: 6500 },
      { speakerKey: "healthcareDemoPage.scenarios.veterinary.speakers.owner", textKey: "healthcareDemoPage.scenarios.veterinary.conversation.4", delay: 9500 },
      { speakerKey: "healthcareDemoPage.scenarios.veterinary.speakers.vet", textKey: "healthcareDemoPage.scenarios.veterinary.conversation.5", delay: 12500 },
      { speakerKey: "healthcareDemoPage.scenarios.veterinary.speakers.vet", textKey: "healthcareDemoPage.scenarios.veterinary.conversation.6", delay: 15000 },
      { speakerKey: "healthcareDemoPage.scenarios.veterinary.speakers.owner", textKey: "healthcareDemoPage.scenarios.veterinary.conversation.7", delay: 17500 },
      { speakerKey: "healthcareDemoPage.scenarios.veterinary.speakers.vet", textKey: "healthcareDemoPage.scenarios.veterinary.conversation.8", delay: 20000 },
    ],
    journalNoteKey: "healthcareDemoPage.scenarios.veterinary.journalNote",
    patientSummaryKey: "healthcareDemoPage.scenarios.veterinary.patientSummary",
  },
];

export interface PreviousConsultation {
  id: number;
  titleKey: string;
  patientInfoKey: string;
  dateKey: string;
  statusKey: string;
}

export const previousConsultations: PreviousConsultation[] = [
  { id: 1, titleKey: "healthcareDemoPage.previousConsultations.1.title", patientInfoKey: "healthcareDemoPage.previousConsultations.1.patientInfo", dateKey: "healthcareDemoPage.previousConsultations.1.date", statusKey: "healthcareDemoPage.previousConsultations.1.status" },
  { id: 2, titleKey: "healthcareDemoPage.previousConsultations.2.title", patientInfoKey: "healthcareDemoPage.previousConsultations.2.patientInfo", dateKey: "healthcareDemoPage.previousConsultations.2.date", statusKey: "healthcareDemoPage.previousConsultations.2.status" },
  { id: 3, titleKey: "healthcareDemoPage.previousConsultations.3.title", patientInfoKey: "healthcareDemoPage.previousConsultations.3.patientInfo", dateKey: "healthcareDemoPage.previousConsultations.3.date", statusKey: "healthcareDemoPage.previousConsultations.3.status" },
  { id: 4, titleKey: "healthcareDemoPage.previousConsultations.4.title", patientInfoKey: "healthcareDemoPage.previousConsultations.4.patientInfo", dateKey: "healthcareDemoPage.previousConsultations.4.date", statusKey: "healthcareDemoPage.previousConsultations.4.status" },
];
