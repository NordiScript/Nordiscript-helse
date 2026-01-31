import { Wrench, Zap, HardHat, Hammer, Settings, Home } from "lucide-react";

export interface DemoConversationItem {
  textKey: string;
  delay: number;
}

export interface PriceItem {
  nameKey: string;
  quantity: number;
  unitPrice: number;
  category: "Materiell" | "Arbeid" | "Transport";
}

export interface WorkItem {
  textKey: string;
}

export interface DemoScenario {
  id: string;
  nameKey: string;
  icon: typeof Wrench;
  jobTitleKey: string;
  location: string;
  conversation: DemoConversationItem[];
  priceItems: PriceItem[];
  workPerformed: WorkItem[];
  recommendationKey: string;
}

export const demoScenarios: DemoScenario[] = [
  {
    id: "plumber",
    nameKey: "fieldDemoPage.scenarios.plumber",
    icon: Wrench,
    jobTitleKey: "fieldDemoPage.jobTitles.plumber",
    location: "Storgata 15",
    conversation: [
      { textKey: "fieldDemoPage.conversations.plumber.line1", delay: 1000 },
      { textKey: "fieldDemoPage.conversations.plumber.line2", delay: 2500 },
      { textKey: "fieldDemoPage.conversations.plumber.line3", delay: 4500 },
      { textKey: "fieldDemoPage.conversations.plumber.line4", delay: 6500 },
      { textKey: "fieldDemoPage.conversations.plumber.line5", delay: 9000 },
      { textKey: "fieldDemoPage.conversations.plumber.line6", delay: 11000 },
      { textKey: "fieldDemoPage.conversations.plumber.line7", delay: 14000 },
      { textKey: "fieldDemoPage.conversations.plumber.line8", delay: 16500 },
    ],
    priceItems: [
      { nameKey: "fieldDemoPage.priceItems.plumber.faucet", quantity: 1, unitPrice: 2490, category: "Materiell" },
      { nameKey: "fieldDemoPage.priceItems.plumber.hoses", quantity: 2, unitPrice: 189, category: "Materiell" },
      { nameKey: "fieldDemoPage.priceItems.laborHours", quantity: 1.5, unitPrice: 850, category: "Arbeid" },
      { nameKey: "fieldDemoPage.priceItems.callout", quantity: 1, unitPrice: 350, category: "Transport" },
    ],
    workPerformed: [
      { textKey: "fieldDemoPage.workPerformed.plumber.item1" },
      { textKey: "fieldDemoPage.workPerformed.plumber.item2" },
      { textKey: "fieldDemoPage.workPerformed.plumber.item3" },
    ],
    recommendationKey: "fieldDemoPage.recommendations.plumber",
  },
  {
    id: "electrician",
    nameKey: "fieldDemoPage.scenarios.electrician",
    icon: Zap,
    jobTitleKey: "fieldDemoPage.jobTitles.electrician",
    location: "Parkveien 42",
    conversation: [
      { textKey: "fieldDemoPage.conversations.electrician.line1", delay: 1000 },
      { textKey: "fieldDemoPage.conversations.electrician.line2", delay: 2500 },
      { textKey: "fieldDemoPage.conversations.electrician.line3", delay: 5000 },
      { textKey: "fieldDemoPage.conversations.electrician.line4", delay: 7500 },
      { textKey: "fieldDemoPage.conversations.electrician.line5", delay: 10000 },
      { textKey: "fieldDemoPage.conversations.electrician.line6", delay: 13000 },
      { textKey: "fieldDemoPage.conversations.electrician.line7", delay: 16000 },
      { textKey: "fieldDemoPage.conversations.electrician.line8", delay: 18500 },
    ],
    priceItems: [
      { nameKey: "fieldDemoPage.priceItems.electrician.rcd", quantity: 1, unitPrice: 890, category: "Materiell" },
      { nameKey: "fieldDemoPage.priceItems.electrician.outlet", quantity: 2, unitPrice: 189, category: "Materiell" },
      { nameKey: "fieldDemoPage.priceItems.electrician.breaker", quantity: 1, unitPrice: 245, category: "Materiell" },
      { nameKey: "fieldDemoPage.priceItems.electrician.cable", quantity: 5, unitPrice: 45, category: "Materiell" },
      { nameKey: "fieldDemoPage.priceItems.laborHours", quantity: 2.5, unitPrice: 950, category: "Arbeid" },
      { nameKey: "fieldDemoPage.priceItems.callout", quantity: 1, unitPrice: 450, category: "Transport" },
    ],
    workPerformed: [
      { textKey: "fieldDemoPage.workPerformed.electrician.item1" },
      { textKey: "fieldDemoPage.workPerformed.electrician.item2" },
      { textKey: "fieldDemoPage.workPerformed.electrician.item3" },
      { textKey: "fieldDemoPage.workPerformed.electrician.item4" },
    ],
    recommendationKey: "fieldDemoPage.recommendations.electrician",
  },
  {
    id: "construction",
    nameKey: "fieldDemoPage.scenarios.construction",
    icon: HardHat,
    jobTitleKey: "fieldDemoPage.jobTitles.construction",
    location: "Bjørklia 8",
    conversation: [
      { textKey: "fieldDemoPage.conversations.construction.line1", delay: 1000 },
      { textKey: "fieldDemoPage.conversations.construction.line2", delay: 3000 },
      { textKey: "fieldDemoPage.conversations.construction.line3", delay: 5500 },
      { textKey: "fieldDemoPage.conversations.construction.line4", delay: 8000 },
      { textKey: "fieldDemoPage.conversations.construction.line5", delay: 11000 },
      { textKey: "fieldDemoPage.conversations.construction.line6", delay: 13000 },
      { textKey: "fieldDemoPage.conversations.construction.line7", delay: 15000 },
      { textKey: "fieldDemoPage.conversations.construction.line8", delay: 17000 },
    ],
    priceItems: [
      { nameKey: "fieldDemoPage.priceItems.construction.beam", quantity: 3, unitPrice: 890, category: "Materiell" },
      { nameKey: "fieldDemoPage.priceItems.construction.deckBoard", quantity: 24, unitPrice: 145, category: "Materiell" },
      { nameKey: "fieldDemoPage.priceItems.construction.fittings", quantity: 1, unitPrice: 650, category: "Materiell" },
      { nameKey: "fieldDemoPage.priceItems.construction.drain", quantity: 2, unitPrice: 485, category: "Materiell" },
      { nameKey: "fieldDemoPage.priceItems.laborHours", quantity: 12, unitPrice: 750, category: "Arbeid" },
      { nameKey: "fieldDemoPage.priceItems.containerTransport", quantity: 1, unitPrice: 1200, category: "Transport" },
    ],
    workPerformed: [
      { textKey: "fieldDemoPage.workPerformed.construction.item1" },
      { textKey: "fieldDemoPage.workPerformed.construction.item2" },
      { textKey: "fieldDemoPage.workPerformed.construction.item3" },
      { textKey: "fieldDemoPage.workPerformed.construction.item4" },
    ],
    recommendationKey: "fieldDemoPage.recommendations.construction",
  },
  {
    id: "handyman",
    nameKey: "fieldDemoPage.scenarios.handyman",
    icon: Hammer,
    jobTitleKey: "fieldDemoPage.jobTitles.handyman",
    location: "Solskrenten 3B",
    conversation: [
      { textKey: "fieldDemoPage.conversations.handyman.line1", delay: 1000 },
      { textKey: "fieldDemoPage.conversations.handyman.line2", delay: 2500 },
      { textKey: "fieldDemoPage.conversations.handyman.line3", delay: 4500 },
      { textKey: "fieldDemoPage.conversations.handyman.line4", delay: 7000 },
      { textKey: "fieldDemoPage.conversations.handyman.line5", delay: 10000 },
      { textKey: "fieldDemoPage.conversations.handyman.line6", delay: 13000 },
      { textKey: "fieldDemoPage.conversations.handyman.line7", delay: 15500 },
      { textKey: "fieldDemoPage.conversations.handyman.line8", delay: 18000 },
    ],
    priceItems: [
      { nameKey: "fieldDemoPage.priceItems.handyman.wallReinforcement", quantity: 4, unitPrice: 75, category: "Materiell" },
      { nameKey: "fieldDemoPage.priceItems.handyman.screwSet", quantity: 2, unitPrice: 189, category: "Materiell" },
      { nameKey: "fieldDemoPage.priceItems.handyman.sealant", quantity: 1, unitPrice: 95, category: "Materiell" },
      { nameKey: "fieldDemoPage.priceItems.laborHours", quantity: 8, unitPrice: 650, category: "Arbeid" },
      { nameKey: "fieldDemoPage.priceItems.calloutWithTools", quantity: 1, unitPrice: 400, category: "Transport" },
    ],
    workPerformed: [
      { textKey: "fieldDemoPage.workPerformed.handyman.item1" },
      { textKey: "fieldDemoPage.workPerformed.handyman.item2" },
      { textKey: "fieldDemoPage.workPerformed.handyman.item3" },
      { textKey: "fieldDemoPage.workPerformed.handyman.item4" },
    ],
    recommendationKey: "fieldDemoPage.recommendations.handyman",
  },
  {
    id: "service",
    nameKey: "fieldDemoPage.scenarios.service",
    icon: Settings,
    jobTitleKey: "fieldDemoPage.jobTitles.service",
    location: "Industriveien 24",
    conversation: [
      { textKey: "fieldDemoPage.conversations.service.line1", delay: 1000 },
      { textKey: "fieldDemoPage.conversations.service.line2", delay: 3000 },
      { textKey: "fieldDemoPage.conversations.service.line3", delay: 5500 },
      { textKey: "fieldDemoPage.conversations.service.line4", delay: 8000 },
      { textKey: "fieldDemoPage.conversations.service.line5", delay: 10500 },
      { textKey: "fieldDemoPage.conversations.service.line6", delay: 13000 },
      { textKey: "fieldDemoPage.conversations.service.line7", delay: 15500 },
      { textKey: "fieldDemoPage.conversations.service.line8", delay: 18000 },
    ],
    priceItems: [
      { nameKey: "fieldDemoPage.priceItems.service.airFilter", quantity: 1, unitPrice: 395, category: "Materiell" },
      { nameKey: "fieldDemoPage.priceItems.service.refrigerant", quantity: 1, unitPrice: 890, category: "Materiell" },
      { nameKey: "fieldDemoPage.priceItems.service.cleaner", quantity: 1, unitPrice: 145, category: "Materiell" },
      { nameKey: "fieldDemoPage.priceItems.serviceHours", quantity: 1.5, unitPrice: 895, category: "Arbeid" },
      { nameKey: "fieldDemoPage.priceItems.callout", quantity: 1, unitPrice: 350, category: "Transport" },
    ],
    workPerformed: [
      { textKey: "fieldDemoPage.workPerformed.service.item1" },
      { textKey: "fieldDemoPage.workPerformed.service.item2" },
      { textKey: "fieldDemoPage.workPerformed.service.item3" },
      { textKey: "fieldDemoPage.workPerformed.service.item4" },
    ],
    recommendationKey: "fieldDemoPage.recommendations.service",
  },
];

export const calculatePriceTotal = (priceItems: { quantity: number; unitPrice: number }[]) => {
  const subtotal = priceItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  const vat = subtotal * 0.25;
  return { subtotal, vat, total: subtotal + vat };
};
