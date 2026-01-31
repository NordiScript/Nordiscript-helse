import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSnakeGame } from "@/hooks/useSnakeGame";
import { Button } from "@/components/ui/button";
import { Play, Trophy, Sparkles, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";

export const SnakeGame = () => {
  const { t } = useTranslation();
  const { 
    snake, 
    food, 
    score, 
    weeklyRecord, 
    isPlaying, 
    gameOver, 
    isNewRecord, 
    startGame, 
    changeDirection,
    gridSize 
  } = useSnakeGame();

  const cellSize = 280 / gridSize;

  // Lock scroll when game is playing to prevent arrow keys from scrolling the page
  useEffect(() => {
    if (isPlaying && !gameOver) {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
          e.preventDefault();
        }
      };
      
      document.addEventListener("keydown", handleKeyDown, { passive: false });
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [isPlaying, gameOver]);

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Stats */}
      <div className="flex justify-between w-full px-2">
        <div className="text-sm">
          <span className="text-muted-foreground">{t('student.game.score')}: </span>
          <span className="font-semibold">{score}</span>
        </div>
        <div className="text-sm flex items-center gap-1">
          <Trophy className="h-4 w-4 text-warning" />
          <span className="text-muted-foreground">{t('student.game.weeklyRecord')}: </span>
          <span className="font-semibold">{weeklyRecord ?? '-'}</span>
        </div>
      </div>

      {/* Game Grid */}
      <div 
        className="relative bg-muted/50 rounded-md overflow-hidden border border-border"
        style={{ 
          width: '280px',
          height: '280px'
        }}
      >
        {/* Food */}
        <motion.div
          key={`food-${food.x}-${food.y}`}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute bg-destructive rounded-full"
          style={{
            width: cellSize - 2,
            height: cellSize - 2,
            left: food.x * cellSize + 1,
            top: food.y * cellSize + 1,
          }}
        />

        {/* Snake */}
        {snake.map((segment, index) => (
          <motion.div
            key={`${segment.x}-${segment.y}-${index}`}
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.05 }}
            className={`absolute rounded-sm ${
              index === 0 ? 'bg-primary' : 'bg-primary/80'
            }`}
            style={{
              width: cellSize - 2,
              height: cellSize - 2,
              left: segment.x * cellSize + 1,
              top: segment.y * cellSize + 1,
            }}
          />
        ))}

        {/* Start/Game Over Overlay */}
        <AnimatePresence>
          {(!isPlaying || gameOver) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-4"
            >
              {gameOver ? (
                <>
                  {isNewRecord ? (
                    <div className="flex flex-col items-center gap-2">
                      <motion.div
                        animate={{ 
                          rotate: [0, -10, 10, -10, 10, 0],
                          scale: [1, 1.2, 1.2, 1.2, 1.2, 1]
                        }}
                        transition={{ duration: 0.6 }}
                      >
                        <Sparkles className="h-8 w-8 text-warning" />
                      </motion.div>
                      <p className="text-lg font-semibold text-primary">
                        🎉 {t('student.game.newRecord')}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('student.game.finalScore', { score })}
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-1">
                      <p className="text-lg font-semibold text-foreground">
                        {t('student.game.gameOver')}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('student.game.finalScore', { score })}
                      </p>
                    </div>
                  )}
                  <Button onClick={startGame} size="sm" className="gap-2">
                    <Play className="h-4 w-4" />
                    {t('student.game.playAgain')}
                  </Button>
                </>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <p className="text-sm text-muted-foreground text-center px-4">
                    {t('student.game.snakeInstructions')}
                  </p>
                  <Button onClick={startGame} size="sm" className="gap-2">
                    <Play className="h-4 w-4" />
                    {t('student.game.startGame')}
                  </Button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Controls */}
      {isPlaying && !gameOver && (
        <div className="grid grid-cols-3 gap-1 w-32">
          <div />
          <Button 
            variant="outline" 
            size="icon" 
            className="h-10 w-10"
            onClick={() => changeDirection("UP")}
          >
            <ArrowUp className="h-4 w-4" />
          </Button>
          <div />
          <Button 
            variant="outline" 
            size="icon" 
            className="h-10 w-10"
            onClick={() => changeDirection("LEFT")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <Button 
            variant="outline" 
            size="icon" 
            className="h-10 w-10"
            onClick={() => changeDirection("DOWN")}
          >
            <ArrowDown className="h-4 w-4" />
          </Button>
          <Button 
            variant="outline" 
            size="icon" 
            className="h-10 w-10"
            onClick={() => changeDirection("RIGHT")}
          >
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
};
