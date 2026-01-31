import { Mic, FileText, Wrench } from "lucide-react";
import { useTranslation } from "react-i18next";

export const FieldTranscriptionDemo = () => {
  const { t } = useTranslation();

  const conversation = [
    { 
      speaker: t('fieldDemo.conversation.speaker'),
      text: t('fieldDemo.conversation.line1'),
      isFirst: true 
    },
    { 
      speaker: t('fieldDemo.conversation.speaker'),
      text: t('fieldDemo.conversation.line2'),
      isFirst: true 
    },
    { 
      speaker: t('fieldDemo.conversation.speaker'),
      text: t('fieldDemo.conversation.line3'),
      isFirst: true 
    },
    { 
      speaker: t('fieldDemo.conversation.speaker'),
      text: t('fieldDemo.conversation.line4'),
      isFirst: true 
    },
  ];

  const summaryPoints = [
    t('fieldDemo.summary.point1'),
    t('fieldDemo.summary.point2'),
    t('fieldDemo.summary.point3'),
    t('fieldDemo.summary.point4'),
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
              <h3 className="font-semibold text-foreground">{t('fieldDemo.transcription.title')}</h3>
              <p className="text-sm text-muted-foreground">{t('fieldDemo.transcription.subtitle')}</p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs text-muted-foreground">{t('fieldDemo.status.active')}</span>
            </div>
          </div>
          
          {/* Conversation */}
          <div className="space-y-4 max-h-[320px] overflow-y-auto pr-2">
            {conversation.map((msg, i) => (
              <div key={i} className="flex gap-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-primary/15 text-primary">
                  <Wrench className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <span className="text-xs font-medium text-primary">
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
              <h3 className="font-semibold text-foreground">{t('fieldDemo.report.title')}</h3>
              <p className="text-sm text-muted-foreground">{t('fieldDemo.report.subtitle')}</p>
            </div>
            <div className="ml-auto">
              <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">
                {t('fieldDemo.status.generated')}
              </span>
            </div>
          </div>
          
          {/* Summary Content */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{t('fieldDemo.report.serviceReport')}</span>
                <span className="text-xs text-muted-foreground">• {t('fieldDemo.report.location')}</span>
              </div>
              <h4 className="text-sm font-semibold text-foreground mb-3">{t('fieldDemo.report.workPerformed')}</h4>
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
              <h4 className="text-sm font-semibold text-foreground mb-2">{t('fieldDemo.report.followUp')}</h4>
              <div className="flex items-center gap-2 p-3 bg-accent/50 rounded-lg">
                <div className="w-4 h-4 rounded border-2 border-primary/50" />
                <span className="text-sm text-foreground">{t('fieldDemo.report.sendEmail')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
