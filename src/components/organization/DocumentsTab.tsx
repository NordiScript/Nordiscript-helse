import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  FileText,
  Upload,
  Download,
  Trash2,
  Loader2,
  FolderOpen,
  File,
  FileImage,
  FileSpreadsheet,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { nb, enUS, sv } from "date-fns/locale";

const dateLocales: Record<string, typeof nb> = { no: nb, en: enUS, sv: sv };

interface DocumentsTabProps {
  organizationId: string;
  hasAdminAccess: boolean;
  defaultCategory?: string;
}

interface Document {
  id: string;
  organization_id: string;
  uploaded_by: string;
  file_name: string;
  file_path: string;
  file_size: number | null;
  file_type: string | null;
  category: string | null;
  description: string | null;
  created_at: string;
  uploader_name?: string | null;
}

const CATEGORY_KEYS = ["general", "contracts", "invoices", "correspondence", "technical", "other"] as const;

const DocumentsTab = ({ organizationId, hasAdminAccess, defaultCategory }: DocumentsTabProps) => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadCategory, setUploadCategory] = useState(defaultCategory || "general");
  const [uploadDescription, setUploadDescription] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>(defaultCategory || "all");
  const [deleteDocId, setDeleteDocId] = useState<string | null>(null);

  const dateLocale = dateLocales[i18n.language] || nb;

  const getCategoryLabel = (key: string) => t(`documents.categories.${key}`);

  // Fetch documents for this organization
  const { data: documents, isLoading } = useQuery({
    queryKey: ["organization-documents", organizationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("organization_documents")
        .select("*")
        .eq("organization_id", organizationId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Get uploader names
      const uploaderIds = [...new Set(data?.map((d) => d.uploaded_by) || [])];
      const { data: profiles } = uploaderIds.length > 0
        ? await supabase
            .from("profiles")
            .select("user_id, full_name")
            .in("user_id", uploaderIds)
        : { data: [] };

      const profileMap = new Map<string, string | null>();
      profiles?.forEach((p) => {
        if (p.user_id) profileMap.set(p.user_id, p.full_name);
      });

      return data?.map((doc) => ({
        ...doc,
        uploader_name: profileMap.get(doc.uploaded_by) || t('documents.unknown'),
      })) as Document[];
    },
    enabled: !!organizationId,
  });

  // Upload document mutation
  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!selectedFile || !user?.id) throw new Error("Missing file or user");

      const fileExt = selectedFile.name.split(".").pop();
      const fileName = `${organizationId}/${Date.now()}-${selectedFile.name}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from("organization-documents")
        .upload(fileName, selectedFile);

      if (uploadError) throw uploadError;

      // Save metadata to database
      const { error: dbError } = await supabase
        .from("organization_documents")
        .insert({
          organization_id: organizationId,
          uploaded_by: user.id,
          file_name: selectedFile.name,
          file_path: fileName,
          file_size: selectedFile.size,
          file_type: selectedFile.type || fileExt,
          category: uploadCategory,
          description: uploadDescription || null,
        });

      if (dbError) throw dbError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization-documents", organizationId] });
      setIsUploadDialogOpen(false);
      setSelectedFile(null);
      setUploadCategory("general");
      setUploadDescription("");
      toast({
        title: t('documents.documentUploaded'),
        description: t('documents.documentUploadedDesc'),
      });
    },
    onError: (error) => {
      console.error("Upload error:", error);
      toast({
        title: t('documents.uploadError'),
        description: t('documents.uploadErrorDesc'),
        variant: "destructive",
      });
    },
  });

  // Download document
  const handleDownload = async (doc: Document) => {
    try {
      const { data, error } = await supabase.storage
        .from("organization-documents")
        .download(doc.file_path);

      if (error) throw error;

      // Create download link
      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = doc.file_name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download error:", error);
      toast({
        title: t('documents.downloadError'),
        description: t('documents.downloadErrorDesc'),
        variant: "destructive",
      });
    }
  };

  // Delete document mutation
  const deleteMutation = useMutation({
    mutationFn: async (docId: string) => {
      const doc = documents?.find((d) => d.id === docId);
      if (!doc) throw new Error("Document not found");

      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from("organization-documents")
        .remove([doc.file_path]);

      if (storageError) console.warn("Storage delete warning:", storageError);

      // Delete from database
      const { error: dbError } = await supabase
        .from("organization_documents")
        .delete()
        .eq("id", docId);

      if (dbError) throw dbError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization-documents", organizationId] });
      setDeleteDocId(null);
      toast({
        title: t('documents.documentDeleted'),
        description: t('documents.documentDeletedDesc'),
      });
    },
    onError: () => {
      toast({
        title: t('documents.deleteError'),
        description: t('documents.deleteErrorDesc'),
        variant: "destructive",
      });
    },
  });

  const getFileIcon = (fileType: string | null) => {
    if (!fileType) return <File className="h-5 w-5" />;
    if (fileType.includes("image")) return <FileImage className="h-5 w-5" />;
    if (fileType.includes("spreadsheet") || fileType.includes("excel") || fileType.includes("csv"))
      return <FileSpreadsheet className="h-5 w-5" />;
    if (fileType.includes("pdf")) return <FileText className="h-5 w-5 text-red-500" />;
    return <File className="h-5 w-5" />;
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "-";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const filteredDocuments = documents?.filter(
    (doc) => categoryFilter === "all" || doc.category === categoryFilter
  );

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 20 * 1024 * 1024) {
        toast({
          title: t('documents.fileTooLarge'),
          description: t('documents.fileTooLargeDesc'),
          variant: "destructive",
        });
        return;
      }
      setSelectedFile(file);
      setIsUploadDialogOpen(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with upload button and filter */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        {hasAdminAccess && (
          <div>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFileSelect}
              accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.png,.jpg,.jpeg,.gif"
            />
            <Button onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4 mr-2" />
              {t('documents.uploadDocument')}
            </Button>
          </div>
        )}
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder={t('documents.filterCategory')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('documents.allCategories')}</SelectItem>
            {CATEGORY_KEYS.map((key) => (
              <SelectItem key={key} value={key}>
                {getCategoryLabel(key)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Documents list */}
      <div className="rounded-xl bg-card border border-border/50 shadow-soft overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : filteredDocuments && filteredDocuments.length > 0 ? (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left p-4 font-semibold text-foreground">{t('documents.document')}</th>
                <th className="text-left p-4 font-semibold text-foreground hidden md:table-cell">
                  {t('documents.category')}
                </th>
                <th className="text-left p-4 font-semibold text-foreground hidden sm:table-cell">
                  {t('documents.uploadedAt')}
                </th>
                <th className="text-left p-4 font-semibold text-foreground hidden lg:table-cell">
                  {t('documents.size')}
                </th>
                <th className="text-right p-4 font-semibold text-foreground">{t('documents.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredDocuments.map((doc) => (
                <tr key={doc.id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                        {getFileIcon(doc.file_type)}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{doc.file_name}</p>
                        {doc.description && (
                          <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                            {doc.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-muted-foreground hidden md:table-cell">
                    <span className="px-2 py-1 rounded-full text-xs bg-muted">
                      {doc.category ? getCategoryLabel(doc.category) : getCategoryLabel('general')}
                    </span>
                  </td>
                  <td className="p-4 hidden sm:table-cell">
                    <div>
                      <p className="text-foreground text-sm">
                        {format(new Date(doc.created_at), "d. MMM yyyy", { locale: dateLocale })}
                      </p>
                      <p className="text-xs text-muted-foreground">{doc.uploader_name}</p>
                    </div>
                  </td>
                  <td className="p-4 text-muted-foreground hidden lg:table-cell">
                    {formatFileSize(doc.file_size)}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDownload(doc)}
                        title={t('documents.download')}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      {hasAdminAccess && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteDocId(doc.id)}
                          title={t('documents.deleteDocument')}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="text-center py-12">
            <FolderOpen className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
            <p className="text-muted-foreground">{t('documents.noDocuments')}</p>
            {hasAdminAccess && (
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4 mr-2" />
                {t('documents.uploadFirst')}
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Upload Dialog */}
      <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('documents.uploadDocumentTitle')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {selectedFile && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                {getFileIcon(selectedFile.type)}
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{selectedFile.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="upload-category">{t('documents.categoryLabel')}</Label>
              <Select value={uploadCategory} onValueChange={setUploadCategory}>
                <SelectTrigger id="upload-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORY_KEYS.map((key) => (
                    <SelectItem key={key} value={key}>
                      {getCategoryLabel(key)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="upload-description">{t('documents.descriptionLabel')}</Label>
              <Input
                id="upload-description"
                placeholder={t('documents.descriptionPlaceholder')}
                value={uploadDescription}
                onChange={(e) => setUploadDescription(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsUploadDialogOpen(false);
                setSelectedFile(null);
              }}
            >
              {t('documents.cancel')}
            </Button>
            <Button onClick={() => uploadMutation.mutate()} disabled={uploadMutation.isPending}>
              {uploadMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {t('documents.upload')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteDocId} onOpenChange={() => setDeleteDocId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('documents.deleteConfirmTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('documents.deleteConfirmDescription')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('documents.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteDocId && deleteMutation.mutate(deleteDocId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {t('common.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default DocumentsTab;
