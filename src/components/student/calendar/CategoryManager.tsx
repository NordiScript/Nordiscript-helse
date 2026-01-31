import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Plus, Trash2, Palette } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/hooks/useAuth";
import { useEventCategories, type EventCategory } from "@/hooks/useStudentCalendar";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { CUSTOM_CATEGORY_COLORS } from "./categoryColors";

interface CategoryManagerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: EventCategory[];
}

export const CategoryManager = ({
  open,
  onOpenChange,
  categories,
}: CategoryManagerProps) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { createCategory, deleteCategory } = useEventCategories(user?.id);

  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryColor, setNewCategoryColor] = useState(CUSTOM_CATEGORY_COLORS[0]);
  const [isAddingNew, setIsAddingNew] = useState(false);

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.error(t('studentCalendar.categoryNameRequired'));
      return;
    }

    try {
      await createCategory.mutateAsync({
        name: newCategoryName.trim(),
        color: newCategoryColor,
      });
      setNewCategoryName("");
      setIsAddingNew(false);
      toast.success(t('studentCalendar.categoryCreated'));
    } catch {
      toast.error(t('studentCalendar.categoryCreateError'));
    }
  };

  const handleDeleteCategory = async (category: EventCategory) => {
    if (category.is_system) {
      toast.error(t('studentCalendar.cannotDeleteSystemCategory'));
      return;
    }

    try {
      await deleteCategory.mutateAsync(category.id);
      toast.success(t('studentCalendar.categoryDeleted'));
    } catch {
      toast.error(t('studentCalendar.categoryDeleteError'));
    }
  };

  const systemCategories = categories.filter(c => c.is_system);
  const customCategories = categories.filter(c => !c.is_system);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{t('studentCalendar.manageCategories')}</DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-6">
            {/* System categories */}
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-3">
                {t('studentCalendar.systemCategories')}
              </h3>
              <div className="space-y-2">
                {systemCategories.map((category) => (
                  <div
                    key={category.id}
                    className="flex items-center gap-3 p-3 rounded-md bg-muted/30"
                  >
                    <div
                      className="w-4 h-4 rounded-full flex-shrink-0"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="flex-1 text-sm">{category.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {t('studentCalendar.systemLabel')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Custom categories */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-muted-foreground">
                  {t('studentCalendar.customCategories')}
                </h3>
                {!isAddingNew && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsAddingNew(true)}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    {t('studentCalendar.addCategory')}
                  </Button>
                )}
              </div>

              {customCategories.length === 0 && !isAddingNew && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  {t('studentCalendar.noCustomCategories')}
                </p>
              )}

              <div className="space-y-2">
                {customCategories.map((category) => (
                  <div
                    key={category.id}
                    className="flex items-center gap-3 p-3 rounded-md bg-muted/30 group"
                  >
                    <div
                      className="w-4 h-4 rounded-full flex-shrink-0"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="flex-1 text-sm">{category.name}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleDeleteCategory(category)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}

                {/* Add new category form */}
                {isAddingNew && (
                  <div className="p-4 rounded-md border border-border/60 space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="category-name">
                        {t('studentCalendar.categoryName')}
                      </Label>
                      <Input
                        id="category-name"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        placeholder={t('studentCalendar.categoryNamePlaceholder')}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        <Palette className="h-4 w-4" />
                        {t('studentCalendar.color')}
                      </Label>
                      <div className="flex flex-wrap gap-2">
                        {CUSTOM_CATEGORY_COLORS.map((color) => (
                          <button
                            key={color}
                            type="button"
                            className={cn(
                              "w-8 h-8 rounded-full transition-all",
                              newCategoryColor === color 
                                ? "ring-2 ring-offset-2 ring-primary" 
                                : "hover:scale-110"
                            )}
                            style={{ backgroundColor: color }}
                            onClick={() => setNewCategoryColor(color)}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2 justify-end">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setIsAddingNew(false);
                          setNewCategoryName("");
                        }}
                      >
                        {t('common.cancel')}
                      </Button>
                      <Button
                        size="sm"
                        onClick={handleAddCategory}
                        disabled={createCategory.isPending}
                      >
                        {t('studentCalendar.addCategory')}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
