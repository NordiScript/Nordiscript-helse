import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Plus, BookMarked } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useStudentSubjectsManagement } from "@/hooks/student/useStudentSubjectsManagement";

const SUBJECT_COLORS = [
  "#6366f1", // Indigo
  "#8b5cf6", // Violet
  "#ec4899", // Pink
  "#ef4444", // Red
  "#f97316", // Orange
  "#eab308", // Yellow
  "#22c55e", // Green
  "#14b8a6", // Teal
  "#06b6d4", // Cyan
  "#3b82f6", // Blue
];

interface AddSubjectDialogProps {
  trigger?: React.ReactNode;
}

export function AddSubjectDialog({ trigger }: AddSubjectDialogProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [selectedColor, setSelectedColor] = useState(SUBJECT_COLORS[0]);
  const { createSubject } = useStudentSubjectsManagement();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      await createSubject.mutateAsync({ name, color: selectedColor });
      setName("");
      setSelectedColor(SUBJECT_COLORS[0]);
      setOpen(false);
    } catch {
      // Error handled in hook
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className="gap-2 rounded-[5px]">
            <Plus className="h-4 w-4" />
            {t("student.subject.addSubject")}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px] rounded-[5px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BookMarked className="h-5 w-5 text-primary" />
              {t("student.subject.addSubject")}
            </DialogTitle>
            <DialogDescription>
              {t("student.subject.addSubjectDesc")}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="subject-name">{t("student.subject.subjectName")}</Label>
              <Input
                id="subject-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("student.subject.subjectNamePlaceholder")}
                className="rounded-[5px]"
                autoFocus
              />
            </div>
            <div className="grid gap-2">
              <Label>{t("student.subject.color")}</Label>
              <div className="flex flex-wrap gap-2">
                {SUBJECT_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      selectedColor === color
                        ? "border-foreground scale-110"
                        : "border-transparent hover:scale-105"
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setSelectedColor(color)}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="rounded-[5px]"
            >
              {t("student.archive.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={!name.trim() || createSubject.isPending}
              className="rounded-[5px]"
            >
              {createSubject.isPending ? t("common.creating") : t("student.subject.create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
