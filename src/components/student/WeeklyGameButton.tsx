import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Gamepad2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SnakeGame } from "./SnakeGame";
import { cn } from "@/lib/utils";

export const WeeklyGameButton = () => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          variant="outline"
          size="sm"
          className="fixed bottom-6 right-24 z-40 gap-2 shadow-lg bg-background hover:bg-accent"
        >
          <Gamepad2 className="h-4 w-4" />
          {t('student.game.playWeeklyGame')}
        </Button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-24 z-40 w-[360px] rounded-lg border bg-card shadow-xl">
          <div className="flex items-center justify-between p-3 border-b">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <Gamepad2 className="h-4 w-4" />
              {t('student.game.snakeTitle')}
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => setIsOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="p-3">
            <SnakeGame />
          </div>
        </div>
      )}
    </>
  );
};
