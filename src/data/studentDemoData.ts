import { Users, BookOpen, GraduationCap, Presentation } from "lucide-react";
import i18n from "@/lib/i18n";

export interface ConversationItem {
  speakerKey: string;
  textKey: string;
  delay: number;
}

export interface ActionItem {
  textKey: string;
  assigneeKey?: string;
  deadlineKey?: string;
}

export interface Decision {
  textKey: string;
}

export interface StudentDemoScenario {
  id: string;
  nameKey: string;
  icon: typeof Users;
  sessionTypeKey: string;
  participantKeys: string[];
  conversation: ConversationItem[];
  summaryKey: string;
  keyPointKeys: string[];
  decisions?: Decision[];
  actionItems: ActionItem[];
  examTipKey?: string;
}

export interface PreviousNote {
  id: number;
  titleKey: string;
  courseKey: string;
  dateKey: string;
  typeKey: string;
}

export const studentDemoScenarios: StudentDemoScenario[] = [
  {
    id: "group-project",
    nameKey: "studentDemoPage.scenarios.groupProject.name",
    icon: Users,
    sessionTypeKey: "studentDemoPage.scenarios.groupProject.sessionType",
    participantKeys: [
      "studentDemoPage.scenarios.groupProject.participants.emma",
      "studentDemoPage.scenarios.groupProject.participants.jonas",
      "studentDemoPage.scenarios.groupProject.participants.sara",
      "studentDemoPage.scenarios.groupProject.participants.mathias",
    ],
    conversation: [
      { speakerKey: "studentDemoPage.scenarios.groupProject.speakers.emma", textKey: "studentDemoPage.scenarios.groupProject.conversation.1", delay: 1000 },
      { speakerKey: "studentDemoPage.scenarios.groupProject.speakers.jonas", textKey: "studentDemoPage.scenarios.groupProject.conversation.2", delay: 3000 },
      { speakerKey: "studentDemoPage.scenarios.groupProject.speakers.sara", textKey: "studentDemoPage.scenarios.groupProject.conversation.3", delay: 5500 },
      { speakerKey: "studentDemoPage.scenarios.groupProject.speakers.mathias", textKey: "studentDemoPage.scenarios.groupProject.conversation.4", delay: 8000 },
      { speakerKey: "studentDemoPage.scenarios.groupProject.speakers.emma", textKey: "studentDemoPage.scenarios.groupProject.conversation.5", delay: 10500 },
      { speakerKey: "studentDemoPage.scenarios.groupProject.speakers.sara", textKey: "studentDemoPage.scenarios.groupProject.conversation.6", delay: 12500 },
      { speakerKey: "studentDemoPage.scenarios.groupProject.speakers.jonas", textKey: "studentDemoPage.scenarios.groupProject.conversation.7", delay: 14500 },
      { speakerKey: "studentDemoPage.scenarios.groupProject.speakers.mathias", textKey: "studentDemoPage.scenarios.groupProject.conversation.8", delay: 16500 },
      { speakerKey: "studentDemoPage.scenarios.groupProject.speakers.emma", textKey: "studentDemoPage.scenarios.groupProject.conversation.9", delay: 18500 },
    ],
    summaryKey: "studentDemoPage.scenarios.groupProject.summary",
    keyPointKeys: [
      "studentDemoPage.scenarios.groupProject.keyPoints.1",
      "studentDemoPage.scenarios.groupProject.keyPoints.2",
      "studentDemoPage.scenarios.groupProject.keyPoints.3",
    ],
    decisions: [
      { textKey: "studentDemoPage.scenarios.groupProject.decisions.1" },
      { textKey: "studentDemoPage.scenarios.groupProject.decisions.2" },
    ],
    actionItems: [
      { textKey: "studentDemoPage.scenarios.groupProject.actions.1.text", assigneeKey: "studentDemoPage.scenarios.groupProject.actions.1.assignee", deadlineKey: "studentDemoPage.scenarios.groupProject.actions.1.deadline" },
      { textKey: "studentDemoPage.scenarios.groupProject.actions.2.text", assigneeKey: "studentDemoPage.scenarios.groupProject.actions.2.assignee", deadlineKey: "studentDemoPage.scenarios.groupProject.actions.2.deadline" },
      { textKey: "studentDemoPage.scenarios.groupProject.actions.3.text", assigneeKey: "studentDemoPage.scenarios.groupProject.actions.3.assignee", deadlineKey: "studentDemoPage.scenarios.groupProject.actions.3.deadline" },
      { textKey: "studentDemoPage.scenarios.groupProject.actions.4.text", assigneeKey: "studentDemoPage.scenarios.groupProject.actions.4.assignee", deadlineKey: "studentDemoPage.scenarios.groupProject.actions.4.deadline" },
    ],
  },
  {
    id: "lecture-biology",
    nameKey: "studentDemoPage.scenarios.lecture.name",
    icon: BookOpen,
    sessionTypeKey: "studentDemoPage.scenarios.lecture.sessionType",
    participantKeys: [
      "studentDemoPage.scenarios.lecture.participants.professor",
    ],
    conversation: [
      { speakerKey: "studentDemoPage.scenarios.lecture.speakers.professor", textKey: "studentDemoPage.scenarios.lecture.conversation.1", delay: 1000 },
      { speakerKey: "studentDemoPage.scenarios.lecture.speakers.professor", textKey: "studentDemoPage.scenarios.lecture.conversation.2", delay: 3500 },
      { speakerKey: "studentDemoPage.scenarios.lecture.speakers.professor", textKey: "studentDemoPage.scenarios.lecture.conversation.3", delay: 6000 },
      { speakerKey: "studentDemoPage.scenarios.lecture.speakers.professor", textKey: "studentDemoPage.scenarios.lecture.conversation.4", delay: 8500 },
      { speakerKey: "studentDemoPage.scenarios.lecture.speakers.professor", textKey: "studentDemoPage.scenarios.lecture.conversation.5", delay: 11000 },
      { speakerKey: "studentDemoPage.scenarios.lecture.speakers.professor", textKey: "studentDemoPage.scenarios.lecture.conversation.6", delay: 13500 },
      { speakerKey: "studentDemoPage.scenarios.lecture.speakers.professor", textKey: "studentDemoPage.scenarios.lecture.conversation.7", delay: 16000 },
      { speakerKey: "studentDemoPage.scenarios.lecture.speakers.professor", textKey: "studentDemoPage.scenarios.lecture.conversation.8", delay: 18500 },
    ],
    summaryKey: "studentDemoPage.scenarios.lecture.summary",
    keyPointKeys: [
      "studentDemoPage.scenarios.lecture.keyPoints.1",
      "studentDemoPage.scenarios.lecture.keyPoints.2",
      "studentDemoPage.scenarios.lecture.keyPoints.3",
      "studentDemoPage.scenarios.lecture.keyPoints.4",
      "studentDemoPage.scenarios.lecture.keyPoints.5",
    ],
    actionItems: [
      { textKey: "studentDemoPage.scenarios.lecture.actions.1.text", deadlineKey: "studentDemoPage.scenarios.lecture.actions.1.deadline" },
      { textKey: "studentDemoPage.scenarios.lecture.actions.2.text", deadlineKey: "studentDemoPage.scenarios.lecture.actions.2.deadline" },
    ],
    examTipKey: "studentDemoPage.scenarios.lecture.examTip",
  },
  {
    id: "study-group",
    nameKey: "studentDemoPage.scenarios.studyGroup.name",
    icon: GraduationCap,
    sessionTypeKey: "studentDemoPage.scenarios.studyGroup.sessionType",
    participantKeys: [
      "studentDemoPage.scenarios.studyGroup.participants.kristine",
      "studentDemoPage.scenarios.studyGroup.participants.anders",
      "studentDemoPage.scenarios.studyGroup.participants.mia",
      "studentDemoPage.scenarios.studyGroup.participants.tobias",
    ],
    conversation: [
      { speakerKey: "studentDemoPage.scenarios.studyGroup.speakers.kristine", textKey: "studentDemoPage.scenarios.studyGroup.conversation.1", delay: 1000 },
      { speakerKey: "studentDemoPage.scenarios.studyGroup.speakers.anders", textKey: "studentDemoPage.scenarios.studyGroup.conversation.2", delay: 3000 },
      { speakerKey: "studentDemoPage.scenarios.studyGroup.speakers.mia", textKey: "studentDemoPage.scenarios.studyGroup.conversation.3", delay: 5500 },
      { speakerKey: "studentDemoPage.scenarios.studyGroup.speakers.mia", textKey: "studentDemoPage.scenarios.studyGroup.conversation.4", delay: 8000 },
      { speakerKey: "studentDemoPage.scenarios.studyGroup.speakers.tobias", textKey: "studentDemoPage.scenarios.studyGroup.conversation.5", delay: 10500 },
      { speakerKey: "studentDemoPage.scenarios.studyGroup.speakers.anders", textKey: "studentDemoPage.scenarios.studyGroup.conversation.6", delay: 12500 },
      { speakerKey: "studentDemoPage.scenarios.studyGroup.speakers.kristine", textKey: "studentDemoPage.scenarios.studyGroup.conversation.7", delay: 14500 },
      { speakerKey: "studentDemoPage.scenarios.studyGroup.speakers.mia", textKey: "studentDemoPage.scenarios.studyGroup.conversation.8", delay: 16500 },
    ],
    summaryKey: "studentDemoPage.scenarios.studyGroup.summary",
    keyPointKeys: [
      "studentDemoPage.scenarios.studyGroup.keyPoints.1",
      "studentDemoPage.scenarios.studyGroup.keyPoints.2",
      "studentDemoPage.scenarios.studyGroup.keyPoints.3",
      "studentDemoPage.scenarios.studyGroup.keyPoints.4",
    ],
    actionItems: [
      { textKey: "studentDemoPage.scenarios.studyGroup.actions.1.text", deadlineKey: "studentDemoPage.scenarios.studyGroup.actions.1.deadline" },
      { textKey: "studentDemoPage.scenarios.studyGroup.actions.2.text", assigneeKey: "studentDemoPage.scenarios.studyGroup.actions.2.assignee" },
      { textKey: "studentDemoPage.scenarios.studyGroup.actions.3.text", assigneeKey: "studentDemoPage.scenarios.studyGroup.actions.3.assignee" },
    ],
    examTipKey: "studentDemoPage.scenarios.studyGroup.examTip",
  },
  {
    id: "presentation-prep",
    nameKey: "studentDemoPage.scenarios.presentation.name",
    icon: Presentation,
    sessionTypeKey: "studentDemoPage.scenarios.presentation.sessionType",
    participantKeys: [
      "studentDemoPage.scenarios.presentation.participants.lisa",
      "studentDemoPage.scenarios.presentation.participants.henrik",
    ],
    conversation: [
      { speakerKey: "studentDemoPage.scenarios.presentation.speakers.lisa", textKey: "studentDemoPage.scenarios.presentation.conversation.1", delay: 1000 },
      { speakerKey: "studentDemoPage.scenarios.presentation.speakers.henrik", textKey: "studentDemoPage.scenarios.presentation.conversation.2", delay: 3000 },
      { speakerKey: "studentDemoPage.scenarios.presentation.speakers.henrik", textKey: "studentDemoPage.scenarios.presentation.conversation.3", delay: 5500 },
      { speakerKey: "studentDemoPage.scenarios.presentation.speakers.lisa", textKey: "studentDemoPage.scenarios.presentation.conversation.4", delay: 8000 },
      { speakerKey: "studentDemoPage.scenarios.presentation.speakers.henrik", textKey: "studentDemoPage.scenarios.presentation.conversation.5", delay: 10500 },
      { speakerKey: "studentDemoPage.scenarios.presentation.speakers.lisa", textKey: "studentDemoPage.scenarios.presentation.conversation.6", delay: 12500 },
      { speakerKey: "studentDemoPage.scenarios.presentation.speakers.henrik", textKey: "studentDemoPage.scenarios.presentation.conversation.7", delay: 14500 },
      { speakerKey: "studentDemoPage.scenarios.presentation.speakers.lisa", textKey: "studentDemoPage.scenarios.presentation.conversation.8", delay: 16500 },
    ],
    summaryKey: "studentDemoPage.scenarios.presentation.summary",
    keyPointKeys: [
      "studentDemoPage.scenarios.presentation.keyPoints.1",
      "studentDemoPage.scenarios.presentation.keyPoints.2",
      "studentDemoPage.scenarios.presentation.keyPoints.3",
      "studentDemoPage.scenarios.presentation.keyPoints.4",
    ],
    decisions: [
      { textKey: "studentDemoPage.scenarios.presentation.decisions.1" },
      { textKey: "studentDemoPage.scenarios.presentation.decisions.2" },
    ],
    actionItems: [
      { textKey: "studentDemoPage.scenarios.presentation.actions.1.text", assigneeKey: "studentDemoPage.scenarios.presentation.actions.1.assignee", deadlineKey: "studentDemoPage.scenarios.presentation.actions.1.deadline" },
      { textKey: "studentDemoPage.scenarios.presentation.actions.2.text", assigneeKey: "studentDemoPage.scenarios.presentation.actions.2.assignee", deadlineKey: "studentDemoPage.scenarios.presentation.actions.2.deadline" },
      { textKey: "studentDemoPage.scenarios.presentation.actions.3.text", deadlineKey: "studentDemoPage.scenarios.presentation.actions.3.deadline" },
    ],
  },
];

// Previous notes for mobile demo
export const previousNotes: PreviousNote[] = [
  { id: 1, titleKey: "studentDemoPage.previousNotes.1.title", courseKey: "studentDemoPage.previousNotes.1.course", dateKey: "studentDemoPage.previousNotes.1.date", typeKey: "studentDemoPage.previousNotes.1.type" },
  { id: 2, titleKey: "studentDemoPage.previousNotes.2.title", courseKey: "studentDemoPage.previousNotes.2.course", dateKey: "studentDemoPage.previousNotes.2.date", typeKey: "studentDemoPage.previousNotes.2.type" },
  { id: 3, titleKey: "studentDemoPage.previousNotes.3.title", courseKey: "studentDemoPage.previousNotes.3.course", dateKey: "studentDemoPage.previousNotes.3.date", typeKey: "studentDemoPage.previousNotes.3.type" },
  { id: 4, titleKey: "studentDemoPage.previousNotes.4.title", courseKey: "studentDemoPage.previousNotes.4.course", dateKey: "studentDemoPage.previousNotes.4.date", typeKey: "studentDemoPage.previousNotes.4.type" },
];

// Helper function to get translated scenario data
export const getTranslatedScenario = (scenario: StudentDemoScenario) => {
  const t = i18n.t.bind(i18n);
  return {
    ...scenario,
    name: t(scenario.nameKey),
    sessionType: t(scenario.sessionTypeKey),
    participants: scenario.participantKeys.map(key => t(key)),
    summary: t(scenario.summaryKey),
    keyPoints: scenario.keyPointKeys.map(key => t(key)),
    decisions: scenario.decisions?.map(d => ({ text: t(d.textKey) })),
    actionItems: scenario.actionItems.map(item => ({
      text: t(item.textKey),
      assignee: item.assigneeKey ? t(item.assigneeKey) : undefined,
      deadline: item.deadlineKey ? t(item.deadlineKey) : undefined,
    })),
    conversation: scenario.conversation.map(c => ({
      speaker: t(c.speakerKey),
      text: t(c.textKey),
      delay: c.delay,
    })),
    examTip: scenario.examTipKey ? t(scenario.examTipKey) : undefined,
  };
};

// Helper function to get translated previous notes
export const getTranslatedPreviousNotes = () => {
  const t = i18n.t.bind(i18n);
  return previousNotes.map(note => ({
    id: note.id,
    title: t(note.titleKey),
    course: t(note.courseKey),
    date: t(note.dateKey),
    type: t(note.typeKey),
  }));
};
