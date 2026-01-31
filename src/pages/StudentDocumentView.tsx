import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import { ArrowLeft, FileText, Download, Loader2, Check, AlertCircle, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VerificationGuard } from "@/components/VerificationGuard";
import { useHeader } from "@/contexts/HeaderContext";
import { usePersona } from "@/contexts/PersonaContext";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { getDateLocale } from "@/lib/formatUtils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import * as pdfjsLib from 'pdfjs-dist';
// Use a locally bundled PDF.js worker (avoids CORS/module-worker issues from CDNs)
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

interface DocumentData {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  filePath: string;
  extractedText: string | null;
  extractionStatus: string;
  createdAt: string;
  sessionId: string | null;
  sessionTitle?: string | null;
}

const StudentDocumentView = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { setLeftContent } = useHeader();
  const { persona } = usePersona();
  const isStudent = persona === 'student';
  const dateLocale = getDateLocale(i18n.language);
  
  const [document, setDocument] = useState<DocumentData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  
  // PDF rendering state
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [pageImages, setPageImages] = useState<string[]>([]);
  const [isRenderingPdf, setIsRenderingPdf] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchDocument = async () => {
      if (!id) return;
      
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('student_session_documents')
          .select(`
            id,
            file_name,
            file_type,
            file_size,
            file_path,
            extracted_text,
            extraction_status,
            created_at,
            session_id,
            student_sessions (
              title
            )
          `)
          .eq('id', id)
          .single();

        if (error) throw error;

        setDocument({
          id: data.id,
          fileName: data.file_name,
          fileType: data.file_type,
          fileSize: data.file_size || 0,
          filePath: data.file_path,
          extractedText: data.extracted_text,
          extractionStatus: data.extraction_status,
          createdAt: data.created_at,
          sessionId: data.session_id,
          sessionTitle: data.student_sessions?.title,
        });

        // Generate signed URL for PDF viewing
        if (data.file_type.includes('pdf') || data.file_path.endsWith('.pdf')) {
          const { data: signedUrlData } = await supabase.storage
            .from('student-documents')
            .createSignedUrl(data.file_path, 3600);
          if (signedUrlData?.signedUrl) {
            setPdfUrl(signedUrlData.signedUrl);
          }
        }
      } catch (error) {
        console.error('Error fetching document:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDocument();
  }, [id]);

  useEffect(() => {
    setLeftContent(
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('/student/dashboard/upload')}
          className={isStudent ? "text-[#A0B8B0] hover:text-[#E8F5F0] hover:bg-[#2A5A4A]" : ""}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className={isStudent ? "text-lg font-semibold text-[#E8F5F0]" : "text-lg font-semibold text-foreground"}>
            {document?.fileName || t('student.documentView.title')}
          </h1>
          <p className={isStudent ? "text-sm text-[#A0B8B0]" : "text-sm text-muted-foreground"}>
            {t('student.documentView.subtitle')}
          </p>
        </div>
      </div>
    );
    return () => setLeftContent(null);
  }, [t, setLeftContent, isStudent, navigate, document?.fileName]);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
      case 'processing':
        return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;
      case 'completed':
        return <Check className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-destructive" />;
      default:
        return null;
    }
  };

  const handleDownload = async () => {
    if (!document) return;
    
    const { data, error } = await supabase.storage
      .from('student-documents')
      .download(document.filePath);
    
    if (error) {
      console.error('Download error:', error);
      return;
    }
    
    const url = URL.createObjectURL(data);
    const a = window.document.createElement('a');
    a.href = url;
    a.download = document.fileName;
    window.document.body.appendChild(a);
    a.click();
    window.document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const isPdf = document?.fileType.includes('pdf') || document?.filePath.endsWith('.pdf');

  // Load PDF and render all pages as images
  useEffect(() => {
    if (!pdfUrl || !isPdf) return;
    // IMPORTANT: Do not use a CDN module worker; Chrome often blocks cross-origin module workers.
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
    
    const loadAndRenderPdf = async () => {
      setIsRenderingPdf(true);
      try {
        const loadingTask = pdfjsLib.getDocument({ url: pdfUrl });
        const pdf = await loadingTask.promise;
        setPdfDoc(pdf);
        setTotalPages(pdf.numPages);
        
        // Render all pages to images
        const images: string[] = [];
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: 1.5 }); // Higher scale for better quality
          
          const canvas = window.document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) continue;
          
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          
          await page.render({
            canvasContext: ctx,
            viewport: viewport,
          }).promise;
          
          images.push(canvas.toDataURL('image/png'));
        }
        
        setPageImages(images);
      } catch (error) {
        console.error('Error loading PDF:', error);
      } finally {
        setIsRenderingPdf(false);
      }
    };
    
    loadAndRenderPdf();
  }, [pdfUrl, isPdf]);

  if (isLoading) {
    return (
      <VerificationGuard>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </VerificationGuard>
    );
  }

  if (!document) {
    return (
      <VerificationGuard>
        <div className="text-center py-20">
          <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
          <p className="text-muted-foreground">{t('student.documentView.notFound')}</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => navigate('/student/dashboard/upload')}
          >
            {t('student.documentView.backToLibrary')}
          </Button>
        </div>
      </VerificationGuard>
    );
  }

  return (
    <VerificationGuard>
      <div className="space-y-6">
        {/* Document info header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <div className={cn(
              "w-14 h-14 rounded-lg flex items-center justify-center shrink-0",
              isPdf ? "bg-red-100 dark:bg-red-900/20" : "bg-blue-100 dark:bg-blue-900/20"
            )}>
              <FileText className={cn(
                "h-7 w-7",
                isPdf ? "text-red-600 dark:text-red-400" : "text-blue-600 dark:text-blue-400"
              )} />
            </div>
            <div>
              <h2 className="text-xl font-semibold">{document.fileName}</h2>
              <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1 flex-wrap">
                <span>{formatFileSize(document.fileSize)}</span>
                <span>•</span>
                <span>{format(new Date(document.createdAt), "d. MMM yyyy, HH:mm", { locale: dateLocale })}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  {getStatusIcon(document.extractionStatus)}
                  {t(`document.status${document.extractionStatus.charAt(0).toUpperCase() + document.extractionStatus.slice(1)}`)}
                </span>
              </div>
              {document.sessionTitle && (
                <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
                  <ExternalLink className="h-3 w-3" />
                  {t('student.documentLibrary.usedIn')}: {document.sessionTitle}
                </p>
              )}
            </div>
          </div>
          <Button
            variant="outline"
            onClick={handleDownload}
            className="gap-2"
          >
            <Download className="h-4 w-4" />
            {t('student.documentView.download')}
          </Button>
        </div>

        {/* Content tabs */}
        <Tabs defaultValue={isPdf && pdfUrl ? "preview" : "text"} className="w-full">
          <TabsList>
            {isPdf && pdfUrl && (
              <TabsTrigger value="preview">{t('student.documentView.preview')}</TabsTrigger>
            )}
            <TabsTrigger value="text">{t('student.documentView.extractedText')}</TabsTrigger>
          </TabsList>

          {isPdf && pdfUrl && (
            <TabsContent value="preview" className="mt-4">
              <div 
                ref={containerRef}
                className="border rounded-lg overflow-auto bg-muted/20" 
                style={{ maxHeight: 'calc(100vh - 16rem)' }}
              >
                {isRenderingPdf ? (
                  <div className="flex flex-col items-center justify-center py-20 gap-3">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground">
                      {t('student.documentView.rendering')} ({pageImages.length}/{totalPages})
                    </p>
                  </div>
                ) : pageImages.length > 0 ? (
                  <div className="flex flex-col items-center gap-6 p-6">
                    {pageImages.map((imgSrc, index) => (
                      <div key={index} className="relative w-full max-w-4xl">
                        <div className="absolute -top-3 left-4 bg-background border rounded-full px-3 py-1 text-xs text-muted-foreground shadow-sm">
                          {t('student.documentView.page')} {index + 1} / {totalPages}
                        </div>
                        <img
                          src={imgSrc}
                          alt={`${document.fileName} - ${t('student.documentView.page')} ${index + 1}`}
                          className="w-full rounded-lg shadow-lg border bg-white"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                    <AlertCircle className="h-8 w-8 mb-2" />
                    <p>{t('student.documentView.noPdfPreview')}</p>
                  </div>
                )}
              </div>
            </TabsContent>
          )}

          <TabsContent value="text" className="mt-4">
            <div className="border rounded-lg bg-card" style={{ height: 'calc(100vh - 20rem)' }}>
              <ScrollArea className="h-full p-4">
                {document.extractedText ? (
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                    {document.extractedText}
                  </pre>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                    <AlertCircle className="h-8 w-8 mb-2" />
                    <p>{t('student.documentView.noText')}</p>
                  </div>
                )}
              </ScrollArea>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </VerificationGuard>
  );
};

export default StudentDocumentView;
