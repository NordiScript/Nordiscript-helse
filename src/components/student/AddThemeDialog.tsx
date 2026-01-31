import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Plus, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useStudentThemesManagement } from "@/hooks/student/useStudentThemesManagement";

const THEME_COLORS = [
  "#6366f1", // indigo
  "#8b5cf6", // violet
  "#a855f7", // purple
  "#ec4899", // pink
  "#f43f5e", // rose
  "#ef4444", // red
  "#f97316", // orange
  "#eab308", // yellow
  "#22c55e", // green
  "#14b8a6", // teal
];

interface AddThemeDialogProps {
  subjectId: string;
}

export const AddThemeDialog = ({ subjectId }: AddThemeDialogProps) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [selectedColor, setSelectedColor] = useState(THEME_COLORS[0]);

  const { createTheme } = useStudentThemesManagement(subjectId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    await createTheme.mutateAsync({ name, color: selectedColor });
    setName("");
    setSelectedColor(THEME_COLORS[0]);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 rounded-lg">
          <Plus className="h-4 w-4" />
          {t("student.theme.addTheme")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px] rounded-lg">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-primary" />
              {t("student.theme.addTheme")}
            </DialogTitle>
            <DialogDescription>
              {t("student.theme.addThemeDesc")}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="theme-name">{t("student.theme.themeName")}</Label>
              <Input
                id="theme-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("student.theme.themeNamePlaceholder")}
                className="rounded-lg"
                autoFocus
              />
            </div>
            <div className="grid gap-2">
              <Label>{t("student.theme.color")}</Label>
              <div className="flex flex-wrap gap-2">
                {THEME_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={cn(
                      "w-8 h-8 rounded-lg transition-all",
                      selectedColor === color && "ring-2 ring-offset-2 ring-primary"
                    )}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="submit"
              disabled={!name.trim() || createTheme.isPending}
              className="rounded-lg"
            >
              {createTheme.isPending ? t("common.creating") : t("student.theme.create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
