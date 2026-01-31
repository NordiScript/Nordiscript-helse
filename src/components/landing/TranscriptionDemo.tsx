import { User, Mic, FileText } from "lucide-react";
import { useTranslation } from "react-i18next";

export const TranscriptionDemo = () => {
  const { t } = useTranslation();

  const conversation = [
    { speaker: t('transcriptionDemo.person1'), text: t('transcriptionDemo.conversation.line1'), isFirst: true },
    { speaker: t('transcriptionDemo.person2'), text: t('transcriptionDemo.conversation.line2'), isFirst: false },
    { speaker: t('transcriptionDemo.person1'), text: t('transcriptionDemo.conversation.line3'), isFirst: true },
    { speaker: t('transcriptionDemo.person2'), text: t('transcriptionDemo.conversation.line4'), isFirst: false },
    { speaker: t('transcriptionDemo.person1'), text: t('transcriptionDemo.conversation.line5'), isFirst: true },
  ];

  const summaryPoints = t('transcriptionDemo.summaryPoints', { returnObjects: true }) as string[];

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
              <h3 className="font-semibold text-foreground">{t('transcriptionDemo.liveTranscription')}</h3>
              <p className="text-sm text-muted-foreground">{t('transcriptionDemo.autoRecording')}</p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs text-muted-foreground">{t('transcriptionDemo.active')}</span>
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
              <h3 className="font-semibold text-foreground">{t('transcriptionDemo.summary')}</h3>
              <p className="text-sm text-muted-foreground">{t('transcriptionDemo.aiOverview')}</p>
            </div>
            <div className="ml-auto">
              <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">
                {t('transcriptionDemo.generated')}
              </span>
            </div>
          </div>
          
          {/* Summary Content */}
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-3">{t('transcriptionDemo.mainPoints')}</h4>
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
              <h4 className="text-sm font-semibold text-foreground mb-2">{t('transcriptionDemo.actionItems')}</h4>
              <div className="flex items-center gap-2 p-3 bg-accent/50 rounded-lg">
                <div className="w-4 h-4 rounded border-2 border-primary/50" />
                <span className="text-sm text-foreground">{t('transcriptionDemo.actionItem1')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
