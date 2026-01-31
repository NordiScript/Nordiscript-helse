import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mic, MicOff, FileText, CheckCircle2, Copy, Check, Smartphone, Download, Mail, Share2, Clock, ChevronRight, Users, ListChecks, BookOpen, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PersonaMeshBackground } from "@/components/landing/PersonaMeshBackground";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import jsPDF from "jspdf";
import { useTranslation } from "react-i18next";
import { studentDemoScenarios, getTranslatedScenario, getTranslatedPreviousNotes, type StudentDemoScenario } from "@/data/studentDemoData";

interface TranslatedScenario {
  id: string;
  name: string;
  icon: typeof Users;
  sessionType: string;
  participants: string[];
  conversation: { speaker: string; text: string; delay: number }[];
  summary: string;
  keyPoints: string[];
  decisions?: { text: string }[];
  actionItems: { text: string; assignee?: string; deadline?: string }[];
  examTip?: string;
}

const PhoneMockup = ({ 
  isRecording, 
  transcription, 
  showSummary,
  scenario 
}: { 
  isRecording: boolean; 
  transcription: { speaker: string; text: string }[];
  showSummary: boolean;
  scenario: TranslatedScenario;
}) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<"opptak" | "notater" | "dele">("opptak");
  const Icon = scenario.icon;
  const translatedNotes = getTranslatedPreviousNotes();

  useEffect(() => {
    if (isRecording || transcription.length > 0) {
      setActiveTab("opptak");
    }
  }, [isRecording, transcription]);
  
  return (
    <div className="relative mx-auto w-[280px] animate-fade-in">
      <div className="relative bg-gray-900 rounded-[3rem] p-3 shadow-2xl">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-gray-900 rounded-b-2xl z-20" />
        
        <div className="relative bg-white rounded-[2.25rem] overflow-hidden h-[520px]">
          <div className="bg-gray-100 px-6 py-2 flex justify-between items-center text-xs text-gray-600">
            <span>09:41</span>
            <div className="flex gap-1">
              <div className="w-4 h-2 bg-gray-400 rounded-sm" />
              <div className="w-4 h-2 bg-gray-400 rounded-sm" />
              <div className="w-6 h-3 bg-green-500 rounded-sm" />
            </div>
          </div>
          
          <div className="bg-primary px-4 py-3">
            <h3 className="text-white font-semibold text-sm">Nordiscript</h3>
            <p className="text-white/70 text-xs">
              {activeTab === "notater" ? t('studentDemoPage.myNotes') : scenario.sessionType}
            </p>
          </div>
          
          <div className="p-3 overflow-y-auto h-[380px] scrollbar-thin scrollbar-thumb-gray-300">
            {activeTab === "opptak" && (
              <>
                {isRecording && (
                  <div className="flex items-center gap-2 p-3 bg-red-50 rounded-xl animate-pulse mb-3">
                    <span className="w-3 h-3 bg-red-500 rounded-full" />
                    <span className="text-xs text-red-600 font-medium">{t('studentDemoPage.recording...')}</span>
                  </div>
                )}
                
                {transcription.length > 0 && (
                  <div className="bg-gray-50 rounded-xl p-3 mb-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className="h-3 w-3 text-primary" />
                      <span className="text-xs font-medium text-primary">{t('studentDemoPage.liveTranscription')}</span>
                    </div>
                    <div className="space-y-2 max-h-[150px] overflow-y-auto">
                      {transcription.map((item, i) => (
                        <div key={i} className="text-[10px]">
                          <span className="font-semibold text-primary">{item.speaker}:</span>
                          <span className="text-gray-700">{item.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {showSummary && (
                  <div className="space-y-3 animate-fade-in">
                    <div className="bg-green-50 rounded-xl p-3">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <span className="text-xs font-medium text-green-700">{t('studentDemoPage.notesReady')}</span>
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 rounded-xl p-3">
                      <h4 className="text-xs font-semibold text-gray-800 mb-2">{t('studentDemoPage.summary')}</h4>
                      <p className="text-[10px] text-gray-600 leading-relaxed">{scenario.summary}</p>
                    </div>
                    
                    <div className="bg-blue-50 rounded-xl p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <BookOpen className="h-3 w-3 text-blue-600" />
                        <h4 className="text-xs font-semibold text-blue-800">{t('studentDemoPage.keyPoints')}</h4>
                      </div>
                      <ul className="space-y-1">
                        {scenario.keyPoints.slice(0, 3).map((point, i) => (
                          <li key={i} className="text-[10px] text-blue-700 flex items-start gap-1">
                            <span className="text-blue-400">•</span>
                            {point}
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    {scenario.actionItems.length > 0 && (
                      <div className="bg-amber-50 rounded-xl p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <ListChecks className="h-3 w-3 text-amber-600" />
                          <h4 className="text-xs font-semibold text-amber-800">{t('studentDemoPage.actionItems')}</h4>
                        </div>
                        <ul className="space-y-1">
                          {scenario.actionItems.slice(0, 2).map((item, i) => (
                            <li key={i} className="text-[10px] text-amber-700">
                              {item.assignee && <span className="font-medium">{item.assignee}: </span>}
                              {item.text}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {scenario.examTip && (
                      <div className="bg-purple-50 rounded-xl p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <Lightbulb className="h-3 w-3 text-purple-600" />
                          <h4 className="text-[10px] font-semibold text-purple-800">{t('studentDemoPage.examTip')}</h4>
                        </div>
                        <p className="text-[10px] text-purple-700">{scenario.examTip}</p>
                      </div>
                    )}
                    
                    <div className="flex gap-2">
                      <div className="flex-1 bg-primary text-white text-[10px] font-medium py-2 rounded-lg text-center flex items-center justify-center gap-1">
                        <Share2 className="h-3 w-3" />
                        {t('studentDemoPage.share')}
                      </div>
                      <div className="flex-1 bg-blue-500 text-white text-[10px] font-medium py-2 rounded-lg text-center flex items-center justify-center gap-1">
                        <Download className="h-3 w-3" />
                        {t('studentDemoPage.pdf')}
                      </div>
                    </div>
                  </div>
                )}
                
                {transcription.length === 0 && !isRecording && (
                  <div className="flex flex-col items-center justify-center h-48 text-gray-400">
                    <Mic className="h-8 w-8 mb-2 opacity-50" />
                    <span className="text-xs">{t('studentDemoPage.pressToRecord')}</span>
                  </div>
                )}
              </>
            )}

            {activeTab === "notater" && (
              <div className="space-y-3 animate-fade-in">
                <div className="text-xs text-gray-500 mb-2">{t('studentDemoPage.last30days')}</div>
                {translatedNotes.map((note) => (
                  <div 
                    key={note.id} 
                    className="bg-gray-50 rounded-xl p-3 flex items-center gap-3 cursor-pointer hover:bg-gray-100 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-semibold text-gray-800 truncate">{note.title}</h4>
                      <p className="text-[10px] text-gray-500">{note.course}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="h-3 w-3 text-gray-400" />
                        <span className="text-[10px] text-gray-400">{note.date}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700">
                          {note.type}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </div>
                ))}
              </div>
            )}

            {activeTab === "dele" && (
              <div className="space-y-3 animate-fade-in">
                <div className="bg-gray-50 rounded-xl p-3">
                  <h4 className="text-xs font-semibold text-gray-800 mb-3">{t('studentDemoPage.shareNotes')}</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 p-2 bg-white rounded-lg border">
                      <Mail className="h-4 w-4 text-gray-400" />
                      <span className="text-[11px] text-gray-600">{t('studentDemoPage.sendByEmail')}</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-white rounded-lg border">
                      <Share2 className="h-4 w-4 text-gray-400" />
                      <span className="text-[11px] text-gray-600">{t('studentDemoPage.shareWithGroup')}</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-white rounded-lg border">
                      <Download className="h-4 w-4 text-gray-400" />
                      <span className="text-[11px] text-gray-600">{t('studentDemoPage.downloadPdf')}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <div className="absolute bottom-0 left-0 right-0 bg-gray-50 border-t border-gray-200 px-6 py-3 flex justify-around">
            <button onClick={() => setActiveTab("opptak")} className="flex flex-col items-center gap-0.5">
              <Mic className={`h-5 w-5 ${activeTab === "opptak" ? "text-primary" : "text-gray-400"}`} />
              <span className={`text-[10px] font-medium ${activeTab === "opptak" ? "text-primary" : "text-gray-400"}`}>{t('studentDemoPage.recording')}</span>
            </button>
            <button onClick={() => setActiveTab("notater")} className="flex flex-col items-center gap-0.5">
              <FileText className={`h-5 w-5 ${activeTab === "notater" ? "text-primary" : "text-gray-400"}`} />
              <span className={`text-[10px] font-medium ${activeTab === "notater" ? "text-primary" : "text-gray-400"}`}>{t('studentDemoPage.notes')}</span>
            </button>
            <button onClick={() => setActiveTab("dele")} className="flex flex-col items-center gap-0.5">
              <Share2 className={`h-5 w-5 ${activeTab === "dele" ? "text-primary" : "text-gray-400"}`} />
              <span className={`text-[10px] font-medium ${activeTab === "dele" ? "text-primary" : "text-gray-400"}`}>{t('studentDemoPage.shareTab')}</span>
            </button>
          </div>
        </div>
      </div>
      
      <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-primary text-white text-xs font-medium px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5">
        <Smartphone className="h-3 w-3" />
        {t('studentDemoPage.mobileView')}
      </div>
    </div>
  );
};

const StudentDemo = () => {
  const { t, i18n } = useTranslation();
  const [activeScenario, setActiveScenario] = useState<string>("group-project");
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState<{ speaker: string; text: string }[]>([]);
  const [showSummary, setShowSummary] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [emailAddress, setEmailAddress] = useState("");

  const rawScenario = studentDemoScenarios.find(s => s.id === activeScenario) || studentDemoScenarios[0];
  const scenario = getTranslatedScenario(rawScenario);
  const Icon = scenario.icon;

  // Re-translate when language changes
  useEffect(() => {
    // Force re-render when language changes
  }, [i18n.language]);

  useEffect(() => {
    setTranscription([]);
    setShowSummary(false);
    setIsRecording(false);
    setIsGenerating(false);
  }, [activeScenario]);

  useEffect(() => {
    if (!isRecording) return;

    const timeouts: NodeJS.Timeout[] = [];
    
    scenario.conversation.forEach((item, index) => {
      const timeout = setTimeout(() => {
        setTranscription(prev => [...prev, { speaker: item.speaker, text: item.text }]);
        
        if (index === scenario.conversation.length - 1) {
          setTimeout(() => {
            setIsRecording(false);
            setIsGenerating(true);
            setTimeout(() => {
              setIsGenerating(false);
              setShowSummary(true);
            }, 2000);
          }, 1500);
        }
      }, item.delay);
      
      timeouts.push(timeout);
    });

    return () => timeouts.forEach(clearTimeout);
  }, [isRecording, scenario]);

  const handleStartDemo = () => {
    setTranscription([]);
    setShowSummary(false);
    setIsRecording(true);
  };

  const handleReset = () => {
    setTranscription([]);
    setShowSummary(false);
    setIsRecording(false);
    setIsGenerating(false);
  };

  const handleCopy = async () => {
    const summaryText = `${t('studentDemoPage.studyNotes').toUpperCase()}: ${scenario.name.toUpperCase()}
================

${t('studentDemoPage.type')}: ${scenario.sessionType}
${scenario.participants.length > 1 ? `${t('studentDemoPage.participants')}: ${scenario.participants.join(", ")}` : ""}
${t('studentDemoPage.date')}: ${new Date().toLocaleDateString(i18n.language === 'en' ? 'en-US' : 'no-NO')}

${t('studentDemoPage.summary').toUpperCase()}
------------
${scenario.summary}

${t('studentDemoPage.keyPoints').toUpperCase()}
------------
${scenario.keyPoints.map((point, i) => `${i + 1}. ${point}`).join('\n')}

${scenario.actionItems.length > 0 ? `${t('studentDemoPage.actionItems').toUpperCase()}
--------
${scenario.actionItems.map(item => `• ${item.text}${item.assignee ? ` (${item.assignee})` : ''}${item.deadline ? ` - ${item.deadline}` : ''}`).join('\n')}` : ''}

${scenario.examTip ? `${t('studentDemoPage.examTip').toUpperCase()}
------------
${scenario.examTip}` : ''}`;
    
    await navigator.clipboard.writeText(summaryText);
    setCopied(true);
    toast.success(t('studentDemoPage.notesCopied'));
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 20;
    
    doc.setFontSize(24);
    doc.setFont("helvetica", "bold");
    doc.text(t('studentDemoPage.studyNotes').toUpperCase(), pageWidth / 2, y, { align: "center" });
    y += 10;
    doc.setFontSize(16);
    doc.text(scenario.name, pageWidth / 2, y, { align: "center" });
    y += 15;
    
    doc.setDrawColor(200);
    doc.line(20, y, pageWidth - 20, y);
    y += 15;
    
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text(`${t('studentDemoPage.type')}: ${scenario.sessionType}`, 20, y);
    y += 7;
    if (scenario.participants.length > 1) {
      doc.text(`${t('studentDemoPage.participants')}: ${scenario.participants.join(", ")}`, 20, y);
      y += 7;
    }
    doc.text(`${t('studentDemoPage.date')}: ${new Date().toLocaleDateString(i18n.language === 'en' ? 'en-US' : 'no-NO')}`, 20, y);
    y += 15;
    
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(t('studentDemoPage.summary').toUpperCase(), 20, y);
    y += 10;
    
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    const summaryLines = doc.splitTextToSize(scenario.summary, pageWidth - 45);
    doc.text(summaryLines, 20, y);
    y += summaryLines.length * 6 + 10;
    
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(t('studentDemoPage.keyPoints').toUpperCase(), 20, y);
    y += 10;
    
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    scenario.keyPoints.forEach((point, i) => {
      const lines = doc.splitTextToSize(`${i + 1}. ${point}`, pageWidth - 50);
      doc.text(lines, 25, y);
      y += lines.length * 6 + 3;
    });
    y += 7;
    
    if (scenario.actionItems.length > 0) {
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text(t('studentDemoPage.actionItems').toUpperCase(), 20, y);
      y += 10;
      
      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");
      scenario.actionItems.forEach((item) => {
        const text = `• ${item.text}${item.assignee ? ` (${item.assignee})` : ''}${item.deadline ? ` - ${item.deadline}` : ''}`;
        const lines = doc.splitTextToSize(text, pageWidth - 50);
        doc.text(lines, 25, y);
        y += lines.length * 6 + 3;
      });
      y += 7;
    }
    
    if (scenario.examTip) {
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text(t('studentDemoPage.examTip').toUpperCase(), 20, y);
      y += 10;
      
      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");
      const tipLines = doc.splitTextToSize(scenario.examTip, pageWidth - 45);
      doc.text(tipLines, 20, y);
    }
    
    doc.save(`${t('studentDemoPage.studyNotesFilename')}-${scenario.id}-${new Date().toISOString().split('T')[0]}.pdf`);
    toast.success(t('studentDemoPage.pdfDownloaded'));
  };

  const handleSendEmail = () => {
    if (!emailAddress || !emailAddress.includes('@')) {
      toast.error(t('studentDemoPage.pleaseEnterValidEmail'));
      return;
    }
    toast.success(t('studentDemoPage.notesSentTo', { email: emailAddress }));
    setEmailDialogOpen(false);
    setEmailAddress("");
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <PersonaMeshBackground />
      
      <div className="relative z-10">
        {/* Header */}
        <div className="border-b border-border/50 bg-background/80 backdrop-blur-sm sticky top-0 z-20">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <Link to="/student" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
                <ArrowLeft className="h-4 w-4" />
                <span className="text-sm">{t('studentDemoPage.back')}</span>
              </Link>
              <h1 className="text-lg font-semibold text-foreground">{t('studentDemoPage.studentDemo')}</h1>
              <div className="w-20" />
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          {/* Scenario Tabs */}
          <div className="flex justify-center mb-8">
            <Tabs value={activeScenario} onValueChange={setActiveScenario} className="w-full max-w-5xl">
              <TabsList className="w-full flex flex-wrap justify-center h-auto gap-1 bg-accent/50 p-2 rounded-xl">
                {studentDemoScenarios.map((s) => {
                  const ScenarioIcon = s.icon;
                  const translatedName = t(s.nameKey);
                  return (
                    <TabsTrigger
                      key={s.id}
                      value={s.id}
                      className="flex flex-col items-center gap-1 py-2 px-4 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all"
                    >
                      <ScenarioIcon className="h-5 w-5" />
                      <span className="text-xs font-medium">{translatedName}</span>
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </Tabs>
          </div>

          {/* Demo description */}
          <div className="text-center mb-8">
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {t('studentDemoPage.demoDescription')}
            </p>
          </div>

          {/* Main demo area */}
          <div className="max-w-5xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Recording Panel */}
              <div className="bg-card/90 backdrop-blur-sm border border-border/50 rounded-2xl p-6 shadow-elevated">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border/50">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{scenario.sessionType}</h3>
                    <p className="text-sm text-muted-foreground">{scenario.participants.join(", ")}</p>
                  </div>
                  {isRecording && (
                    <div className="ml-auto flex items-center gap-2">
                      <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                      <span className="text-sm text-red-500 font-medium">{t('studentDemoPage.recording...')}</span>
                    </div>
                  )}
                </div>

                {/* Transcription display */}
                <div className="min-h-[250px] mb-6 p-4 bg-accent/30 rounded-xl max-h-[300px] overflow-y-auto">
                  {transcription.length > 0 ? (
                    <div className="space-y-3">
                      {transcription.map((item, i) => (
                        <div key={i} className="flex gap-3">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-primary/15 text-primary">
                            <Users className="h-4 w-4" />
                          </div>
                          <div>
                            <span className="text-xs font-medium text-primary">{item.speaker}</span>
                            <p className="text-sm text-foreground mt-0.5">{item.text}</p>
                          </div>
                        </div>
                      ))}
                      {isRecording && <span className="animate-pulse text-primary">|</span>}
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                      {isRecording ? t('studentDemoPage.listening') : t('studentDemoPage.pressStartToBeginDemo')}
                    </div>
                  )}
                </div>

                {/* Controls */}
                <div className="flex gap-3">
                  {!isRecording && !showSummary && (
                    <Button onClick={handleStartDemo} className="flex-1 gap-2">
                      <Mic className="h-4 w-4" />
                      {t('studentDemoPage.startDemo')}
                    </Button>
                  )}
                  {isRecording && (
                    <Button disabled className="flex-1 gap-2 bg-red-500 hover:bg-red-500">
                      <MicOff className="h-4 w-4" />
                      {t('studentDemoPage.recording...')}
                    </Button>
                  )}
                  {(showSummary || transcription.length > 0) && !isRecording && (
                    <Button onClick={handleReset} variant="outline" className="flex-1">
                      {t('studentDemoPage.restart')}
                    </Button>
                  )}
                </div>
              </div>

              {/* Summary Panel */}
              <div className="bg-card/90 backdrop-blur-sm border border-border/50 rounded-2xl p-6 shadow-elevated">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border/50">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{t('studentDemoPage.generatedNotes')}</h3>
                    <p className="text-sm text-muted-foreground">{t('studentDemoPage.aiGeneratedDocumentation')}</p>
                  </div>
                  {showSummary && (
                    <div className="ml-auto flex gap-1.5">
                      <Button variant="ghost" size="sm" onClick={handleCopy} className="gap-1 px-2">
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        <span className="hidden sm:inline">{copied ? t('studentDemoPage.copied') : t('studentDemoPage.copy')}</span>
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setEmailDialogOpen(true)} className="gap-1 px-2">
                        <Mail className="h-4 w-4" />
                        <span className="hidden sm:inline">{t('studentDemoPage.email')}</span>
                      </Button>
                      <Button variant="default" size="sm" onClick={handleDownloadPDF} className="gap-1 px-2">
                        <Download className="h-4 w-4" />
                        <span className="hidden sm:inline">{t('studentDemoPage.pdf')}</span>
                      </Button>
                    </div>
                  )}
                </div>

                <div className="max-h-[400px] overflow-y-auto pr-2">
                  {isGenerating && (
                    <div className="h-64 flex flex-col items-center justify-center gap-4">
                      <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                      <p className="text-muted-foreground text-sm">{t('studentDemoPage.generatingNotes')}</p>
                    </div>
                  )}
                  
                  {showSummary && (
                    <div className="space-y-5 animate-fade-in">
                      <div className="flex items-center gap-2 text-green-600">
                        <CheckCircle2 className="h-5 w-5" />
                        <span className="font-medium text-sm">{t('studentDemoPage.notesReady')}</span>
                      </div>
                      
                      {/* Summary */}
                      <div>
                        <h4 className="text-sm font-semibold text-foreground mb-2">{t('studentDemoPage.summary')}</h4>
                        <p className="text-sm text-muted-foreground">{scenario.summary}</p>
                      </div>
                      
                      {/* Key Points */}
                      <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg">
                        <div className="flex items-center gap-2 mb-3">
                          <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                          <h4 className="text-sm font-semibold text-blue-800 dark:text-blue-300">{t('studentDemoPage.keyPoints')}</h4>
                        </div>
                        <ul className="space-y-2">
                          {scenario.keyPoints.map((point, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-blue-700 dark:text-blue-300">
                              <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 text-xs flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                              {point}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      {/* Action Items */}
                      {scenario.actionItems.length > 0 && (
                        <div className="p-4 bg-amber-50 dark:bg-amber-950/30 rounded-lg">
                          <div className="flex items-center gap-2 mb-3">
                            <ListChecks className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                            <h4 className="text-sm font-semibold text-amber-800 dark:text-amber-300">{t('studentDemoPage.actionItems')}</h4>
                          </div>
                          <ul className="space-y-2">
                            {scenario.actionItems.map((item, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-amber-700 dark:text-amber-300">
                                <div className="w-4 h-4 rounded border-2 border-amber-400 dark:border-amber-500 shrink-0 mt-0.5" />
                                <div>
                                  <span>{item.text}</span>
                                  {item.assignee && <span className="text-amber-600 dark:text-amber-400"> • {item.assignee}</span>}
                                  {item.deadline && <span className="text-amber-500 dark:text-amber-500 text-xs block">{item.deadline}</span>}
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {/* Exam Tip */}
                      {scenario.examTip && (
                        <div className="p-4 bg-purple-50 dark:bg-purple-950/30 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <Lightbulb className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                            <h4 className="text-sm font-semibold text-purple-800 dark:text-purple-300">{t('studentDemoPage.examTip')}</h4>
                          </div>
                          <p className="text-sm text-purple-700 dark:text-purple-300">{scenario.examTip}</p>
                        </div>
                      )}
                    </div>
                  )}
                  
                  {!isGenerating && !showSummary && (
                    <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">
                      {t('studentDemoPage.notesGeneratedAutomatically')}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Phone Mockup Section */}
            <div className="mt-12 flex flex-col lg:flex-row items-center gap-8 lg:gap-16">
              <div className="flex-1 text-center lg:text-left">
                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                  {t('studentDemoPage.worksOnMobile')}
                </h2>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto lg:mx-0">
                  {t('studentDemoPage.mobileDescription')}
                </p>
                <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-accent/50 rounded-full text-sm">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    {t('studentDemoPage.offlineSupport')}
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-accent/50 rounded-full text-sm">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    {t('studentDemoPage.cloudSync')}
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-accent/50 rounded-full text-sm">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    {t('studentDemoPage.iosAndroid')}
                  </div>
                </div>
              </div>
              
              <div className="flex-shrink-0">
                <PhoneMockup 
                  isRecording={isRecording} 
                  transcription={transcription} 
                  showSummary={showSummary}
                  scenario={scenario}
                />
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center mt-16">
            <p className="text-muted-foreground mb-4">{t('studentDemoPage.readyToTry')}</p>
            <Link to="/auth">
              <Button size="lg" className="glow-button">
                {t('studentDemoPage.startFree')}
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Email Dialog */}
      <Dialog open={emailDialogOpen} onOpenChange={setEmailDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-primary" />
              {t('studentDemoPage.sendNotesByEmail')}
            </DialogTitle>
            <DialogDescription>
              {t('studentDemoPage.emailDescription')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('studentDemoPage.emailAddress')}</label>
              <Input
                type="email"
                placeholder={t('studentDemoPage.emailPlaceholder')}
                value={emailAddress}
                onChange={(e) => setEmailAddress(e.target.value)}
              />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setEmailDialogOpen(false)} className="flex-1">
                {t('studentDemoPage.cancel')}
              </Button>
              <Button onClick={handleSendEmail} className="flex-1 gap-2">
                <Mail className="h-4 w-4" />
                {t('studentDemoPage.send')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StudentDemo;
