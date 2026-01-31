import React, { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Upload, FileText, Download, Trash2, File, Share2, FolderOpen, Check, X, Users, User } from "lucide-react";
import { useTeamSharedDocuments } from "@/hooks/useTeamSharedDocuments";
import { useStudentTeam } from "@/hooks/useStudentTeams";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { format } from "date-fns";
import { nb, enUS, sv } from "date-fns/locale";

interface TeamSharedFilesProps {
  teamId: string;
}

export function TeamSharedFiles({ teamId }: TeamSharedFilesProps) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { isAdmin } = useStudentTeam(teamId);
  const {
    sharedDocuments,
    personalDocuments,
    isLoading,
    shareDocument,
    unshareDocument,
    uploadAndShare,
    isUploading,
    isSharing,
    getDownloadUrl,
  } = useTeamSharedDocuments(teamId);

  const [manageDialogOpen, setManageDialogOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dateLocale = i18n.language === "no" ? nb : i18n.language === "sv" ? sv : enUS;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadAndShare({ file });
      e.target.value = "";
    }
  };

  const handleDownload = async (filePath: string, fileName: string) => {
    const url = await getDownloadUrl(filePath);
    if (url) {
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      a.click();
    }
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (fileType: string | null) => {
    if (fileType?.includes("pdf")) return FileText;
    return File;
  };

  const unsharedPersonalDocs = personalDocuments.filter(d => !d.isSharedWithTeam);
  const sharedByMe = sharedDocuments.filter(d => d.shared_by === user?.id);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-16" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with actions */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileChange}
          className="hidden"
          accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.md"
        />
        <Button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          variant="ghost"
          className="gap-2 !bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] border-0 hover:!bg-[hsl(168,42%,36%,0.2)]"
        >
          <Upload className="h-4 w-4" />
          {isUploading ? t("common.uploading") : t("studyHub.teams.sharedFiles.uploadNew")}
        </Button>

        <Dialog open={manageDialogOpen} onOpenChange={setManageDialogOpen}>
          <DialogTrigger asChild>
            <Button
              variant="ghost"
              className="gap-2 !bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] border-0 hover:!bg-[hsl(168,42%,36%,0.2)]"
            >
              <FolderOpen className="h-4 w-4" />
              {t("studyHub.teams.sharedFiles.manageSharing")}
              {unsharedPersonalDocs.length > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                  {unsharedPersonalDocs.length}
                </Badge>
              )}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[80vh] overflow-hidden flex flex-col">
            <DialogHeader>
              <DialogTitle>{t("studyHub.teams.sharedFiles.manageTitle")}</DialogTitle>
              <DialogDescription>
                {t("studyHub.teams.sharedFiles.manageDescription")}
              </DialogDescription>
            </DialogHeader>

            <Tabs defaultValue="personal" className="flex-1 overflow-hidden flex flex-col">
              <TabsList className="bg-muted/50">
                <TabsTrigger value="personal" className="gap-2">
                  <User className="h-4 w-4" />
                  {t("studyHub.teams.sharedFiles.myFiles")}
                </TabsTrigger>
                <TabsTrigger value="shared" className="gap-2">
                  <Users className="h-4 w-4" />
                  {t("studyHub.teams.sharedFiles.sharedByMe")}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="personal" className="flex-1 overflow-auto mt-4">
                {personalDocuments.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    {t("studyHub.teams.sharedFiles.noPersonalDocs")}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {personalDocuments.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center gap-3 p-3 rounded-lg border border-border/50 bg-card/50"
                      >
                        <Checkbox
                          checked={doc.isSharedWithTeam}
                          disabled={isSharing}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              shareDocument(doc.id);
                            } else {
                              unshareDocument(doc.id);
                            }
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{doc.file_name}</p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(doc.created_at), "d. MMM yyyy", { locale: dateLocale })}
                            {doc.file_size && ` • ${formatFileSize(doc.file_size)}`}
                          </p>
                        </div>
                        {doc.isSharedWithTeam && (
                          <Badge variant="secondary" className="shrink-0 bg-primary/10 text-primary">
                            <Share2 className="h-3 w-3 mr-1" />
                            {t("studyHub.teams.sharedFiles.shared")}
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="shared" className="flex-1 overflow-auto mt-4">
                {sharedByMe.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    {t("studyHub.teams.sharedFiles.noSharedByMe")}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {sharedByMe.map((share) => (
                      <div
                        key={share.id}
                        className="flex items-center gap-3 p-3 rounded-lg border border-border/50 bg-card/50"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{share.document.file_name}</p>
                          <p className="text-xs text-muted-foreground">
                            {t("studyHub.teams.sharedFiles.sharedOn")}{" "}
                            {format(new Date(share.created_at), "d. MMM yyyy", { locale: dateLocale })}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => unshareDocument(share.document_id)}
                          className="shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <X className="h-4 w-4 mr-1" />
                          {t("studyHub.teams.sharedFiles.stopSharing")}
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>

      {/* Shared documents list */}
      {sharedDocuments.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Share2 className="h-12 w-12 text-muted-foreground/30 mb-4" />
            <h3 className="font-medium text-foreground mb-2">
              {t("studyHub.teams.sharedFiles.empty")}
            </h3>
            <p className="text-muted-foreground text-sm text-center max-w-sm">
              {t("studyHub.teams.sharedFiles.emptyDescription")}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {sharedDocuments.map((share) => {
            const FileIcon = getFileIcon(share.document.file_type);
            const canRemove = share.shared_by === user?.id || isAdmin;
            const initials = share.sharer_profile?.full_name
              ?.split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase() || "?";

            return (
              <Card key={share.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="h-10 w-10 rounded bg-primary/10 flex items-center justify-center shrink-0">
                    <FileIcon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{share.document.file_name}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Avatar className="h-4 w-4">
                          <AvatarImage src={share.sharer_profile?.avatar_url || undefined} />
                          <AvatarFallback className="text-[8px] bg-muted">
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                        {share.sharer_profile?.full_name || t("common.anonymous")}
                      </span>
                      <span>•</span>
                      <span>
                        {format(new Date(share.created_at), "d. MMM yyyy", { locale: dateLocale })}
                      </span>
                      {share.document.file_size && (
                        <>
                          <span>•</span>
                          <span>{formatFileSize(share.document.file_size)}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDownload(share.document.file_path, share.document.file_name)}
                      className="h-8 w-8"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    {canRemove && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => unshareDocument(share.document_id)}
                        className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
