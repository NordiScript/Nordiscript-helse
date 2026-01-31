import { User, Mic, FileText, CheckSquare } from "lucide-react";
import { useTranslation } from "react-i18next";

export const BusinessTranscriptionDemo = () => {
  const { t } = useTranslation();

  const conversation = [
    { speaker: t('businessDemo.conversation.projectLead'), text: t('businessDemo.conversation.line1'), isFirst: true },
    { speaker: t('businessDemo.conversation.productManager'), text: t('businessDemo.conversation.line2'), isFirst: false },
    { speaker: t('businessDemo.conversation.projectLead'), text: t('businessDemo.conversation.line3'), isFirst: true },
    { speaker: t('businessDemo.conversation.marketingManager'), text: t('businessDemo.conversation.line4'), isFirst: false },
    { speaker: t('businessDemo.conversation.projectLead'), text: t('businessDemo.conversation.line5'), isFirst: true },
  ];

  const summaryPoints = [
    t('businessDemo.summary.point1'),
    t('businessDemo.summary.point2'),
    t('businessDemo.summary.point3'),
  ];

  const actionItems = [
    { text: t('businessDemo.actionItems.item1'), assignee: t('businessDemo.actionItems.assignee1') },
    { text: t('businessDemo.actionItems.item2'), assignee: t('businessDemo.actionItems.assignee2') },
    { text: t('businessDemo.actionItems.item3'), assignee: t('businessDemo.actionItems.assignee3') },
  ];

  return (
    <div className="max-w-5xl mx-auto">
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Transcription Panel */}
        <div className="relative bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl p-6 shadow-elevated">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border/50">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Mic className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{t('businessDemo.transcription.title')}</h3>
              <p className="text-sm text-muted-foreground">{t('businessDemo.transcription.subtitle')}</p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs text-muted-foreground">{t('businessDemo.status.active')}</span>
            </div>
          </div>
          
          {/* Conversation */}
          <div className="space-y-4 max-h-[320px] overflow-y-auto pr-2">
            {conversation.map((msg, i) => (
              <div key={i} className="flex gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.isFirst 
                    ? 'bg-primary/15 text-primary' 
                    : 'bg-blue-500/15 text-blue-600'
                }`}>
                  <User className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <span className={`text-xs font-medium ${
                    msg.isFirst ? 'text-primary' : 'text-blue-600'
                  }`}>
                    {msg.speaker}
                  </span>
                  <p className="text-sm text-foreground mt-1">{msg.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Summary Panel */}
        <div className="relative bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl p-6 shadow-elevated">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border/50">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{t('businessDemo.summary.title')}</h3>
              <p className="text-sm text-muted-foreground">{t('businessDemo.summary.subtitle')}</p>
            </div>
            <div className="ml-auto">
              <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">
                {t('businessDemo.status.generated')}
              </span>
            </div>
          </div>
          
          {/* Summary Content */}
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-3">{t('businessDemo.summary.decisions')}</h4>
              <ul className="space-y-2.5">
                {summaryPoints.map((point, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-medium flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="text-sm text-foreground">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="pt-4 border-t border-border/50">
              <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <CheckSquare className="h-4 w-4 text-primary" />
                {t('businessDemo.summary.followUpPoints')}
              </h4>
              <div className="space-y-2">
                {actionItems.map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-2.5 bg-accent/50 rounded-lg">
                    <div className="w-4 h-4 rounded border-2 border-primary/50 shrink-0" />
                    <span className="text-sm text-foreground flex-1">{item.text}</span>
                    <span className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full">
                      {item.assignee}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
