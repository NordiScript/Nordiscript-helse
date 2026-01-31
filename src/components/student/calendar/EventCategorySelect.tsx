import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Plus, Palette } from "lucide-react";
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
import { cn } from "@/lib/utils";
import { type EventCategory } from "@/hooks/useStudentCalendar";
import { CUSTOM_CATEGORY_COLORS } from "./categoryColors";

interface EventCategorySelectProps {
  categoryId: string;
  onCategoryChange: (id: string) => void;
  categories: EventCategory[];
  onCreateCategory: (name: string, color: string) => Promise<string | null>;
  isCreating: boolean;
}

export const EventCategorySelect = ({
  categoryId,
  onCategoryChange,
  categories,
  onCreateCategory,
  isCreating,
}: EventCategorySelectProps) => {
  const { t } = useTranslation();
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryColor, setNewCategoryColor] = useState(CUSTOM_CATEGORY_COLORS[0]);

  const selectedCategory = categories.find(c => c.id === categoryId);

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;
    
    const newId = await onCreateCategory(newCategoryName.trim(), newCategoryColor);
    if (newId) {
      onCategoryChange(newId);
      setNewCategoryName("");
      setIsAddingCategory(false);
    }
  };

  const handleCancel = () => {
    setIsAddingCategory(false);
    setNewCategoryName("");
    setNewCategoryColor(CUSTOM_CATEGORY_COLORS[0]);
  };

  if (isAddingCategory) {
    return (
      <div className="space-y-2">
        <Label>{t('studentCalendar.category')}</Label>
        <div className="p-3 rounded-md border border-border/60 space-y-3 bg-muted/20">
          <div className="space-y-1.5">
            <Label htmlFor="new-category-name" className="text-xs">
              {t('studentCalendar.categoryName')}
            </Label>
            <Input
              id="new-category-name"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder={t('studentCalendar.categoryNamePlaceholder')}
              className="h-9"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="flex items-center gap-1.5 text-xs">
              <Palette className="h-3 w-3" />
              {t('studentCalendar.color')}
            </Label>
            <div className="flex flex-wrap gap-1.5">
              {CUSTOM_CATEGORY_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={cn(
                    "w-6 h-6 rounded-full transition-all",
                    newCategoryColor === color 
                      ? "ring-2 ring-offset-1 ring-primary scale-110" 
                      : "hover:scale-110"
                  )}
                  style={{ backgroundColor: color }}
                  onClick={() => setNewCategoryColor(color)}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-2 justify-end pt-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleCancel}
            >
              {t('common.cancel')}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleAddCategory}
              disabled={isCreating || !newCategoryName.trim()}
            >
              {t('studentCalendar.addCategory')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label>{t('studentCalendar.category')}</Label>
      <div className="space-y-2">
        <Select value={categoryId} onValueChange={onCategoryChange}>
          <SelectTrigger>
            <SelectValue placeholder={t('studentCalendar.selectCategory')}>
              {selectedCategory && (
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: selectedCategory.color }}
                  />
                  {selectedCategory.name}
                </div>
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  {cat.name}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-full text-muted-foreground hover:text-foreground"
          onClick={() => setIsAddingCategory(true)}
        >
          <Plus className="h-4 w-4 mr-1" />
          {t('studentCalendar.newCategory')}
        </Button>
      </div>
    </div>
  );
};
