import { Users, Briefcase, Building2, Presentation } from "lucide-react";
import i18n from "@/lib/i18n";

export interface MeetingConversationItem {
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

export interface BusinessDemoScenario {
  id: string;
  nameKey: string;
  icon: typeof Users;
  meetingTypeKey: string;
  participantKeys: string[];
  conversation: MeetingConversationItem[];
  summaryKey: string;
  decisions: Decision[];
  actionItems: ActionItem[];
}

export interface PreviousMeeting {
  id: number;
  titleKey: string;
  participantsKey: string;
  dateKey: string;
  statusKey: string;
}

export const businessDemoScenarios: BusinessDemoScenario[] = [
  {
    id: "team-standup",
    nameKey: "businessDemoPage.scenarios.teamStandup.name",
    icon: Users,
    meetingTypeKey: "businessDemoPage.scenarios.teamStandup.meetingType",
    participantKeys: [
      "businessDemoPage.scenarios.teamStandup.participants.lars",
      "businessDemoPage.scenarios.teamStandup.participants.kari",
      "businessDemoPage.scenarios.teamStandup.participants.erik",
    ],
    conversation: [
      { speakerKey: "businessDemoPage.scenarios.teamStandup.speakers.lars", textKey: "businessDemoPage.scenarios.teamStandup.conversation.1", delay: 1000 },
      { speakerKey: "businessDemoPage.scenarios.teamStandup.speakers.lars", textKey: "businessDemoPage.scenarios.teamStandup.conversation.2", delay: 2500 },
      { speakerKey: "businessDemoPage.scenarios.teamStandup.speakers.kari", textKey: "businessDemoPage.scenarios.teamStandup.conversation.3", delay: 4500 },
      { speakerKey: "businessDemoPage.scenarios.teamStandup.speakers.kari", textKey: "businessDemoPage.scenarios.teamStandup.conversation.4", delay: 6500 },
      { speakerKey: "businessDemoPage.scenarios.teamStandup.speakers.erik", textKey: "businessDemoPage.scenarios.teamStandup.conversation.5", delay: 9000 },
      { speakerKey: "businessDemoPage.scenarios.teamStandup.speakers.erik", textKey: "businessDemoPage.scenarios.teamStandup.conversation.6", delay: 11000 },
      { speakerKey: "businessDemoPage.scenarios.teamStandup.speakers.lars", textKey: "businessDemoPage.scenarios.teamStandup.conversation.7", delay: 13500 },
      { speakerKey: "businessDemoPage.scenarios.teamStandup.speakers.lars", textKey: "businessDemoPage.scenarios.teamStandup.conversation.8", delay: 15500 },
    ],
    summaryKey: "businessDemoPage.scenarios.teamStandup.summary",
    decisions: [
      { textKey: "businessDemoPage.scenarios.teamStandup.decisions.1" },
      { textKey: "businessDemoPage.scenarios.teamStandup.decisions.2" },
    ],
    actionItems: [
      { textKey: "businessDemoPage.scenarios.teamStandup.actions.1.text", assigneeKey: "businessDemoPage.scenarios.teamStandup.actions.1.assignee", deadlineKey: "businessDemoPage.scenarios.teamStandup.actions.1.deadline" },
      { textKey: "businessDemoPage.scenarios.teamStandup.actions.2.text", assigneeKey: "businessDemoPage.scenarios.teamStandup.actions.2.assignee", deadlineKey: "businessDemoPage.scenarios.teamStandup.actions.2.deadline" },
      { textKey: "businessDemoPage.scenarios.teamStandup.actions.3.text", assigneeKey: "businessDemoPage.scenarios.teamStandup.actions.3.assignee", deadlineKey: "businessDemoPage.scenarios.teamStandup.actions.3.deadline" },
    ],
  },
  {
    id: "strategy",
    nameKey: "businessDemoPage.scenarios.strategy.name",
    icon: Briefcase,
    meetingTypeKey: "businessDemoPage.scenarios.strategy.meetingType",
    participantKeys: [
      "businessDemoPage.scenarios.strategy.participants.anne",
      "businessDemoPage.scenarios.strategy.participants.morten",
      "businessDemoPage.scenarios.strategy.participants.ingrid",
    ],
    conversation: [
      { speakerKey: "businessDemoPage.scenarios.strategy.speakers.anne", textKey: "businessDemoPage.scenarios.strategy.conversation.1", delay: 1000 },
      { speakerKey: "businessDemoPage.scenarios.strategy.speakers.morten", textKey: "businessDemoPage.scenarios.strategy.conversation.2", delay: 3500 },
      { speakerKey: "businessDemoPage.scenarios.strategy.speakers.morten", textKey: "businessDemoPage.scenarios.strategy.conversation.3", delay: 5500 },
      { speakerKey: "businessDemoPage.scenarios.strategy.speakers.ingrid", textKey: "businessDemoPage.scenarios.strategy.conversation.4", delay: 8000 },
      { speakerKey: "businessDemoPage.scenarios.strategy.speakers.ingrid", textKey: "businessDemoPage.scenarios.strategy.conversation.5", delay: 10000 },
      { speakerKey: "businessDemoPage.scenarios.strategy.speakers.anne", textKey: "businessDemoPage.scenarios.strategy.conversation.6", delay: 12500 },
      { speakerKey: "businessDemoPage.scenarios.strategy.speakers.morten", textKey: "businessDemoPage.scenarios.strategy.conversation.7", delay: 14500 },
      { speakerKey: "businessDemoPage.scenarios.strategy.speakers.anne", textKey: "businessDemoPage.scenarios.strategy.conversation.8", delay: 17000 },
    ],
    summaryKey: "businessDemoPage.scenarios.strategy.summary",
    decisions: [
      { textKey: "businessDemoPage.scenarios.strategy.decisions.1" },
      { textKey: "businessDemoPage.scenarios.strategy.decisions.2" },
      { textKey: "businessDemoPage.scenarios.strategy.decisions.3" },
    ],
    actionItems: [
      { textKey: "businessDemoPage.scenarios.strategy.actions.1.text", assigneeKey: "businessDemoPage.scenarios.strategy.actions.1.assignee", deadlineKey: "businessDemoPage.scenarios.strategy.actions.1.deadline" },
      { textKey: "businessDemoPage.scenarios.strategy.actions.2.text", assigneeKey: "businessDemoPage.scenarios.strategy.actions.2.assignee", deadlineKey: "businessDemoPage.scenarios.strategy.actions.2.deadline" },
      { textKey: "businessDemoPage.scenarios.strategy.actions.3.text", assigneeKey: "businessDemoPage.scenarios.strategy.actions.3.assignee", deadlineKey: "businessDemoPage.scenarios.strategy.actions.3.deadline" },
    ],
  },
  {
    id: "client",
    nameKey: "businessDemoPage.scenarios.client.name",
    icon: Building2,
    meetingTypeKey: "businessDemoPage.scenarios.client.meetingType",
    participantKeys: [
      "businessDemoPage.scenarios.client.participants.salesManager",
      "businessDemoPage.scenarios.client.participants.customer",
      "businessDemoPage.scenarios.client.participants.techAdvisor",
    ],
    conversation: [
      { speakerKey: "businessDemoPage.scenarios.client.speakers.salesManager", textKey: "businessDemoPage.scenarios.client.conversation.1", delay: 1000 },
      { speakerKey: "businessDemoPage.scenarios.client.speakers.customer", textKey: "businessDemoPage.scenarios.client.conversation.2", delay: 3000 },
      { speakerKey: "businessDemoPage.scenarios.client.speakers.customer", textKey: "businessDemoPage.scenarios.client.conversation.3", delay: 5500 },
      { speakerKey: "businessDemoPage.scenarios.client.speakers.tech", textKey: "businessDemoPage.scenarios.client.conversation.4", delay: 8000 },
      { speakerKey: "businessDemoPage.scenarios.client.speakers.tech", textKey: "businessDemoPage.scenarios.client.conversation.5", delay: 10000 },
      { speakerKey: "businessDemoPage.scenarios.client.speakers.customer", textKey: "businessDemoPage.scenarios.client.conversation.6", delay: 12500 },
      { speakerKey: "businessDemoPage.scenarios.client.speakers.salesManager", textKey: "businessDemoPage.scenarios.client.conversation.7", delay: 14500 },
      { speakerKey: "businessDemoPage.scenarios.client.speakers.customer", textKey: "businessDemoPage.scenarios.client.conversation.8", delay: 17000 },
    ],
    summaryKey: "businessDemoPage.scenarios.client.summary",
    decisions: [
      { textKey: "businessDemoPage.scenarios.client.decisions.1" },
      { textKey: "businessDemoPage.scenarios.client.decisions.2" },
    ],
    actionItems: [
      { textKey: "businessDemoPage.scenarios.client.actions.1.text", assigneeKey: "businessDemoPage.scenarios.client.actions.1.assignee", deadlineKey: "businessDemoPage.scenarios.client.actions.1.deadline" },
      { textKey: "businessDemoPage.scenarios.client.actions.2.text", assigneeKey: "businessDemoPage.scenarios.client.actions.2.assignee", deadlineKey: "businessDemoPage.scenarios.client.actions.2.deadline" },
      { textKey: "businessDemoPage.scenarios.client.actions.3.text", assigneeKey: "businessDemoPage.scenarios.client.actions.3.assignee", deadlineKey: "businessDemoPage.scenarios.client.actions.3.deadline" },
    ],
  },
  {
    id: "workshop",
    nameKey: "businessDemoPage.scenarios.workshop.name",
    icon: Presentation,
    meetingTypeKey: "businessDemoPage.scenarios.workshop.meetingType",
    participantKeys: [
      "businessDemoPage.scenarios.workshop.participants.productManager",
      "businessDemoPage.scenarios.workshop.participants.designers",
      "businessDemoPage.scenarios.workshop.participants.developers",
    ],
    conversation: [
      { speakerKey: "businessDemoPage.scenarios.workshop.speakers.productManager", textKey: "businessDemoPage.scenarios.workshop.conversation.1", delay: 1000 },
      { speakerKey: "businessDemoPage.scenarios.workshop.speakers.designer1", textKey: "businessDemoPage.scenarios.workshop.conversation.2", delay: 3500 },
      { speakerKey: "businessDemoPage.scenarios.workshop.speakers.developer1", textKey: "businessDemoPage.scenarios.workshop.conversation.3", delay: 5500 },
      { speakerKey: "businessDemoPage.scenarios.workshop.speakers.designer2", textKey: "businessDemoPage.scenarios.workshop.conversation.4", delay: 8000 },
      { speakerKey: "businessDemoPage.scenarios.workshop.speakers.developer2", textKey: "businessDemoPage.scenarios.workshop.conversation.5", delay: 10000 },
      { speakerKey: "businessDemoPage.scenarios.workshop.speakers.productManager", textKey: "businessDemoPage.scenarios.workshop.conversation.6", delay: 12500 },
      { speakerKey: "businessDemoPage.scenarios.workshop.speakers.designer1", textKey: "businessDemoPage.scenarios.workshop.conversation.7", delay: 15000 },
      { speakerKey: "businessDemoPage.scenarios.workshop.speakers.productManager", textKey: "businessDemoPage.scenarios.workshop.conversation.8", delay: 17000 },
    ],
    summaryKey: "businessDemoPage.scenarios.workshop.summary",
    decisions: [
      { textKey: "businessDemoPage.scenarios.workshop.decisions.1" },
      { textKey: "businessDemoPage.scenarios.workshop.decisions.2" },
      { textKey: "businessDemoPage.scenarios.workshop.decisions.3" },
    ],
    actionItems: [
      { textKey: "businessDemoPage.scenarios.workshop.actions.1.text", assigneeKey: "businessDemoPage.scenarios.workshop.actions.1.assignee", deadlineKey: "businessDemoPage.scenarios.workshop.actions.1.deadline" },
      { textKey: "businessDemoPage.scenarios.workshop.actions.2.text", assigneeKey: "businessDemoPage.scenarios.workshop.actions.2.assignee", deadlineKey: "businessDemoPage.scenarios.workshop.actions.2.deadline" },
      { textKey: "businessDemoPage.scenarios.workshop.actions.3.text", assigneeKey: "businessDemoPage.scenarios.workshop.actions.3.assignee", deadlineKey: "businessDemoPage.scenarios.workshop.actions.3.deadline" },
    ],
  },
  {
    id: "realtor",
    nameKey: "businessDemoPage.scenarios.realtor.name",
    icon: Building2,
    meetingTypeKey: "businessDemoPage.scenarios.realtor.meetingType",
    participantKeys: [
      "businessDemoPage.scenarios.realtor.participants.agent",
      "businessDemoPage.scenarios.realtor.participants.buyer1",
      "businessDemoPage.scenarios.realtor.participants.buyer2",
    ],
    conversation: [
      { speakerKey: "businessDemoPage.scenarios.realtor.speakers.anne", textKey: "businessDemoPage.scenarios.realtor.conversation.1", delay: 1000 },
      { speakerKey: "businessDemoPage.scenarios.realtor.speakers.anne", textKey: "businessDemoPage.scenarios.realtor.conversation.2", delay: 3500 },
      { speakerKey: "businessDemoPage.scenarios.realtor.speakers.buyer1", textKey: "businessDemoPage.scenarios.realtor.conversation.3", delay: 6000 },
      { speakerKey: "businessDemoPage.scenarios.realtor.speakers.anne", textKey: "businessDemoPage.scenarios.realtor.conversation.4", delay: 8500 },
      { speakerKey: "businessDemoPage.scenarios.realtor.speakers.buyer2", textKey: "businessDemoPage.scenarios.realtor.conversation.5", delay: 11000 },
      { speakerKey: "businessDemoPage.scenarios.realtor.speakers.anne", textKey: "businessDemoPage.scenarios.realtor.conversation.6", delay: 13000 },
      { speakerKey: "businessDemoPage.scenarios.realtor.speakers.buyer1", textKey: "businessDemoPage.scenarios.realtor.conversation.7", delay: 15500 },
      { speakerKey: "businessDemoPage.scenarios.realtor.speakers.anne", textKey: "businessDemoPage.scenarios.realtor.conversation.8", delay: 18000 },
    ],
    summaryKey: "businessDemoPage.scenarios.realtor.summary",
    decisions: [
      { textKey: "businessDemoPage.scenarios.realtor.decisions.1" },
      { textKey: "businessDemoPage.scenarios.realtor.decisions.2" },
    ],
    actionItems: [
      { textKey: "businessDemoPage.scenarios.realtor.actions.1.text", assigneeKey: "businessDemoPage.scenarios.realtor.actions.1.assignee", deadlineKey: "businessDemoPage.scenarios.realtor.actions.1.deadline" },
      { textKey: "businessDemoPage.scenarios.realtor.actions.2.text", assigneeKey: "businessDemoPage.scenarios.realtor.actions.2.assignee", deadlineKey: "businessDemoPage.scenarios.realtor.actions.2.deadline" },
      { textKey: "businessDemoPage.scenarios.realtor.actions.3.text", assigneeKey: "businessDemoPage.scenarios.realtor.actions.3.assignee", deadlineKey: "businessDemoPage.scenarios.realtor.actions.3.deadline" },
    ],
  },
];

// Previous meetings for the mobile demo
export const previousMeetings: PreviousMeeting[] = [
  { id: 1, titleKey: "businessDemoPage.previousMeetings.1.title", participantsKey: "businessDemoPage.previousMeetings.1.participants", dateKey: "businessDemoPage.previousMeetings.1.date", statusKey: "businessDemoPage.previousMeetings.1.status" },
  { id: 2, titleKey: "businessDemoPage.previousMeetings.2.title", participantsKey: "businessDemoPage.previousMeetings.2.participants", dateKey: "businessDemoPage.previousMeetings.2.date", statusKey: "businessDemoPage.previousMeetings.2.status" },
  { id: 3, titleKey: "businessDemoPage.previousMeetings.3.title", participantsKey: "businessDemoPage.previousMeetings.3.participants", dateKey: "businessDemoPage.previousMeetings.3.date", statusKey: "businessDemoPage.previousMeetings.3.status" },
  { id: 4, titleKey: "businessDemoPage.previousMeetings.4.title", participantsKey: "businessDemoPage.previousMeetings.4.participants", dateKey: "businessDemoPage.previousMeetings.4.date", statusKey: "businessDemoPage.previousMeetings.4.status" },
];

// Helper function to get translated scenario data
export const getTranslatedScenario = (scenario: BusinessDemoScenario) => {
  const t = i18n.t.bind(i18n);
  return {
    ...scenario,
    name: t(scenario.nameKey),
    meetingType: t(scenario.meetingTypeKey),
    participants: scenario.participantKeys.map(key => t(key)),
    summary: t(scenario.summaryKey),
    decisions: scenario.decisions.map(d => ({ text: t(d.textKey) })),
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
  };
};

// Helper function to get translated previous meetings
export const getTranslatedPreviousMeetings = () => {
  const t = i18n.t.bind(i18n);
  return previousMeetings.map(meeting => ({
    id: meeting.id,
    title: t(meeting.titleKey),
    participants: t(meeting.participantsKey),
    date: t(meeting.dateKey),
    status: t(meeting.statusKey),
  }));
};
