import { useState } from "react";
import { User, Mic, FileText, CheckSquare, Users, BookOpen } from "lucide-react";
import { useTranslation } from "react-i18next";

type TabType = "group" | "lecture";

export const StudentTranscriptionDemo = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>("group");

  const groupConversation = [
    { speaker: t('studentDemo.group.speaker1'), text: t('studentDemo.group.line1'), isFirst: true },
    { speaker: t('studentDemo.group.speaker2'), text: t('studentDemo.group.line2'), isFirst: false },
    { speaker: t('studentDemo.group.speaker3'), text: t('studentDemo.group.line3'), isFirst: false },
    { speaker: t('studentDemo.group.speaker1'), text: t('studentDemo.group.line4'), isFirst: true },
    { speaker: t('studentDemo.group.speaker2'), text: t('studentDemo.group.line5'), isFirst: false },
  ];

  const groupSummaryPoints = [
    t('studentDemo.group.summary.point1'),
    t('studentDemo.group.summary.point2'),
    t('studentDemo.group.summary.point3'),
  ];

  const groupActionItems = [
    { text: t('studentDemo.group.actionItems.item1'), assignee: t('studentDemo.group.speaker3') },
    { text: t('studentDemo.group.actionItems.item2'), assignee: t('studentDemo.group.speaker2') },
    { text: t('studentDemo.group.actionItems.item3'), assignee: t('studentDemo.group.speaker1') },
  ];

  const lectureConversation = [
    { speaker: t('studentDemo.lecture.speaker'), text: t('studentDemo.lecture.line1'), isFirst: true },
    { speaker: t('studentDemo.lecture.speaker'), text: t('studentDemo.lecture.line2'), isFirst: true },
    { speaker: t('studentDemo.lecture.speaker'), text: t('studentDemo.lecture.line3'), isFirst: true },
    { speaker: t('studentDemo.lecture.speaker'), text: t('studentDemo.lecture.line4'), isFirst: true },
  ];

  const lectureSummaryPoints = [
    t('studentDemo.lecture.summary.point1'),
    t('studentDemo.lecture.summary.point2'),
    t('studentDemo.lecture.summary.point3'),
    t('studentDemo.lecture.summary.point4'),
    t('studentDemo.lecture.summary.point5'),
  ];

  const conversation = activeTab === "group" ? groupConversation : lectureConversation;
  const summaryPoints = activeTab === "group" ? groupSummaryPoints : lectureSummaryPoints;

  return (
    <div className="max-w-5xl mx-auto">
      {/* Tabs */}
      <div className="flex justify-center gap-2 mb-6">
        <button
          onClick={() => setActiveTab("group")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
            activeTab === "group"
              ? "bg-primary text-primary-foreground shadow-lg"
              : "bg-card/80 text-muted-foreground hover:bg-accent border border-border/50"
          }`}
        >
          <Users className="h-4 w-4" />
          {t('studentDemo.tabs.group')}
        </button>
        <button
          onClick={() => setActiveTab("lecture")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
            activeTab === "lecture"
              ? "bg-primary text-primary-foreground shadow-lg"
              : "bg-card/80 text-muted-foreground hover:bg-accent border border-border/50"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          {t('studentDemo.tabs.lecture')}
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Transcription Panel */}
        <div className="relative bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl p-6 shadow-elevated">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border/50">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Mic className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">
                {activeTab === "group" ? t('studentDemo.transcription.groupTitle') : t('studentDemo.transcription.lectureTitle')}
              </h3>
              <p className="text-sm text-muted-foreground">
                {activeTab === "group" ? t('studentDemo.transcription.groupSubtitle') : t('studentDemo.transcription.lectureSubtitle')}
              </p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs text-muted-foreground">{t('studentDemo.status.active')}</span>
            </div>
          </div>
          
          {/* Conversation */}
          <div className="space-y-4 max-h-[320px] overflow-y-auto pr-2">
            {conversation.map((msg, i) => (
              <div key={i} className="flex gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  activeTab === "lecture"
                    ? 'bg-primary/15 text-primary'
                    : msg.isFirst 
                      ? 'bg-primary/15 text-primary' 
                      : 'bg-blue-500/15 text-blue-600'
                }`}>
                  {activeTab === "lecture" ? (
                    <BookOpen className="h-4 w-4" />
                  ) : (
                    <User className="h-4 w-4" />
                  )}
                </div>
                <div className="flex-1">
                  <span className={`text-xs font-medium ${
                    activeTab === "lecture"
                      ? 'text-primary'
                      : msg.isFirst ? 'text-primary' : 'text-blue-600'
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
              <h3 className="font-semibold text-foreground">
                {activeTab === "group" ? t('studentDemo.summary.groupTitle') : t('studentDemo.summary.lectureTitle')}
              </h3>
              <p className="text-sm text-muted-foreground">
                {activeTab === "group" ? t('studentDemo.summary.groupSubtitle') : t('studentDemo.summary.lectureSubtitle')}
              </p>
            </div>
            <div className="ml-auto">
              <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">
                {t('studentDemo.status.generated')}
              </span>
            </div>
          </div>
          
          {/* Summary Content */}
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-3">
                {activeTab === "group" ? t('studentDemo.summary.decisions') : t('studentDemo.summary.mainPoints')}
              </h4>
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
            
            {activeTab === "group" && (
              <div className="pt-4 border-t border-border/50">
                <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                  <CheckSquare className="h-4 w-4 text-primary" />
                  {t('studentDemo.summary.whoDoesWhat')}
                </h4>
                <div className="space-y-2">
                  {groupActionItems.map((item, i) => (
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
            )}

            {activeTab === "lecture" && (
              <div className="pt-4 border-t border-border/50">
                <div className="p-3 bg-accent/50 rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1">📝 {t('studentDemo.summary.examTip')}</p>
                  <p className="text-sm text-foreground">
                    {t('studentDemo.lecture.examTipText')}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
