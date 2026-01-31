import { useState, useEffect, useCallback } from "react";
import { CheckCircle2, XCircle, RotateCcw, Trophy, ChevronRight, Sparkles, Zap, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { FlashcardConfetti } from "./FlashcardConfetti";
import { motion, AnimatePresence } from "framer-motion";

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

interface InteractiveQuizProps {
  questions: QuizQuestion[];
  sessionId?: string;
  onComplete?: (score: number, totalQuestions: number) => void;
}

const optionColors = [
  { bg: "from-rose-500 to-pink-600", ring: "ring-rose-400", text: "text-rose-50" },
  { bg: "from-amber-500 to-orange-600", ring: "ring-amber-400", text: "text-amber-50" },
  { bg: "from-emerald-500 to-teal-600", ring: "ring-emerald-400", text: "text-emerald-50" },
  { bg: "from-violet-500 to-purple-600", ring: "ring-violet-400", text: "text-violet-50" },
];

export function InteractiveQuiz({ questions, sessionId, onComplete }: InteractiveQuizProps) {
  const { t } = useTranslation();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [answeredQuestions, setAnsweredQuestions] = useState<Set<number>>(new Set());
  const [isComplete, setIsComplete] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIndex];
  const progressPercent = (answeredQuestions.size / totalQuestions) * 100;

  // Reset when questions change
  useEffect(() => {
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setHasAnswered(false);
    setScore(0);
    setAnsweredQuestions(new Set());
    setIsComplete(false);
    setShowConfetti(false);
  }, [questions]);

  const handleSelectAnswer = useCallback((optionIndex: number) => {
    if (hasAnswered) return;
    
    setSelectedAnswer(optionIndex);
    setHasAnswered(true);
    
    const isCorrect = optionIndex === currentQuestion.correctIndex;
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
    
    setAnsweredQuestions(prev => new Set([...prev, currentIndex]));
  }, [hasAnswered, currentQuestion, currentIndex]);

  const handleNext = useCallback(() => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setHasAnswered(false);
    } else {
      setIsComplete(true);
      // Call onComplete callback with final score
      const finalScore = score + (selectedAnswer === currentQuestion.correctIndex ? 1 : 0);
      onComplete?.(finalScore, totalQuestions);
      // Show confetti if perfect score
      if (finalScore === totalQuestions) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 4000);
      }
    }
  }, [currentIndex, totalQuestions, score, selectedAnswer, currentQuestion?.correctIndex, onComplete]);

  const handleReset = useCallback(() => {
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setHasAnswered(false);
    setScore(0);
    setAnsweredQuestions(new Set());
    setIsComplete(false);
    setShowConfetti(false);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isComplete) return;
      
      if (e.key >= "1" && e.key <= "4") {
        const index = parseInt(e.key) - 1;
        if (index < currentQuestion.options.length) {
          handleSelectAnswer(index);
        }
      } else if ((e.key === "Enter" || e.key === " ") && hasAnswered) {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isComplete, currentQuestion, hasAnswered, handleSelectAnswer, handleNext]);

  if (isComplete) {
    const percentage = Math.round((score / totalQuestions) * 100);
    const isPerfect = score === totalQuestions;
    const isGood = percentage >= 70;
    
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl mx-auto relative"
      >
        <FlashcardConfetti isActive={showConfetti} />
        
        {/* Game-style completion card */}
        <div className={cn(
          "relative overflow-hidden rounded-3xl p-8 text-center",
          isPerfect 
            ? "bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-500" 
            : isGood 
              ? "bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500"
              : "bg-gradient-to-br from-slate-600 via-slate-700 to-slate-800"
        )}>
          {/* Animated background elements */}
          <div className="absolute inset-0 overflow-hidden">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute -top-8 -right-8 text-8xl opacity-20"
            >
              {isPerfect ? "👑" : isGood ? "🎉" : "📚"}
            </motion.div>
            <motion.div 
              animate={{ y: [0, -15, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute bottom-4 left-8 text-4xl opacity-30"
            >
              ⭐
            </motion.div>
            <div className="absolute -bottom-4 -left-4 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
          </div>
          
          <div className="relative z-10">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
              className={cn(
                "w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-6",
                "bg-white/20 backdrop-blur-sm shadow-xl"
              )}
            >
              <Trophy className="h-12 w-12 text-white" />
            </motion.div>
            
            <motion.h3 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-3xl font-bold text-white mb-2"
            >
              {isPerfect ? t("student.quiz.perfectScore") : t("student.quiz.completed")}
            </motion.h3>
            
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mb-4"
            >
              <p className="text-6xl font-black text-white mb-2">
                {score} / {totalQuestions}
              </p>
              <p className="text-white/80 text-lg">
                {percentage}% {t("student.quiz.correct")}
              </p>
            </motion.div>
            
            {isPerfect && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.5 }}
                className="flex items-center justify-center gap-2 text-white font-medium mb-6"
              >
                <Sparkles className="h-5 w-5" />
                <span>🎉 {t("student.quiz.perfectMessage")}</span>
                <Sparkles className="h-5 w-5" />
              </motion.div>
            )}
            
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              <Button 
                onClick={handleReset} 
                size="lg"
                className="bg-white/20 hover:bg-white/30 text-white border-2 border-white/30 gap-2 rounded-full px-8 backdrop-blur-sm"
              >
                <RotateCcw className="h-5 w-5" />
                {t("student.quiz.tryAgain")}
              </Button>
            </motion.div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Game-style progress header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-500 p-4 mb-6 shadow-lg"
      >
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-4 -right-4 h-20 w-20 rounded-full bg-white/10 blur-xl" />
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            className="absolute top-2 right-4 text-2xl opacity-30"
          >
            ⭐
          </motion.div>
        </div>
        
        <div className="relative flex items-center justify-between text-white mb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20">
              <Zap className="h-4 w-4" />
            </div>
            <span className="font-bold">
              {t("student.quiz.questionProgress", { current: currentIndex + 1, total: totalQuestions })}
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-white/20 px-3 py-1">
            <Star className="h-4 w-4 text-yellow-300" />
            <span className="font-bold">{score}/{answeredQuestions.size}</span>
          </div>
        </div>
        
        {/* Progress bar */}
        <div className="h-3 bg-white/20 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </motion.div>
      
      {/* Question card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.3 }}
        >
          <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-2xl p-6 mb-6 shadow-lg border border-slate-200 dark:border-slate-700">
            <h4 className="text-xl font-bold text-foreground leading-relaxed">
              {currentQuestion.question}
            </h4>
          </div>
          
          {/* Game-style options */}
          <div className="grid gap-3 mb-6">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedAnswer === idx;
              const isCorrect = idx === currentQuestion.correctIndex;
              const showCorrect = hasAnswered && isCorrect;
              const showIncorrect = hasAnswered && isSelected && !isCorrect;
              const colorSet = optionColors[idx % optionColors.length];
              
              return (
                <motion.button
                  key={idx}
                  onClick={() => handleSelectAnswer(idx)}
                  disabled={hasAnswered}
                  whileHover={!hasAnswered ? { scale: 1.02 } : {}}
                  whileTap={!hasAnswered ? { scale: 0.98 } : {}}
                  className={cn(
                    "w-full p-4 rounded-xl text-left transition-all flex items-center gap-4",
                    "focus:outline-none focus:ring-4",
                    !hasAnswered && `bg-gradient-to-r ${colorSet.bg} text-white shadow-lg hover:shadow-xl ${colorSet.ring}`,
                    hasAnswered && !showCorrect && !showIncorrect && !isSelected && "bg-slate-200 dark:bg-slate-700 text-muted-foreground opacity-50",
                    hasAnswered && isSelected && !showCorrect && !showIncorrect && "bg-slate-300 dark:bg-slate-600",
                    showCorrect && "bg-gradient-to-r from-emerald-500 to-green-600 text-white ring-4 ring-emerald-300 shadow-lg shadow-emerald-500/30",
                    showIncorrect && "bg-gradient-to-r from-red-500 to-rose-600 text-white ring-4 ring-red-300 shadow-lg shadow-red-500/30"
                  )}
                >
                  <span className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold flex-shrink-0",
                    !hasAnswered && "bg-white/20",
                    hasAnswered && "bg-white/30"
                  )}>
                    {showCorrect ? (
                      <CheckCircle2 className="h-6 w-6" />
                    ) : showIncorrect ? (
                      <XCircle className="h-6 w-6" />
                    ) : (
                      String.fromCharCode(65 + idx)
                    )}
                  </span>
                  <span className="flex-1 font-medium">
                    {option}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>
      
      {/* Next button */}
      <AnimatePresence>
        {hasAnswered && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="flex justify-center"
          >
            <Button 
              onClick={handleNext} 
              size="lg"
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white gap-2 rounded-full px-8 shadow-lg shadow-purple-500/30"
            >
              {currentIndex < totalQuestions - 1 
                ? t("student.quiz.nextQuestion")
                : t("student.quiz.seeResults")
              }
              <ChevronRight className="h-5 w-5" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Keyboard hint */}
      <p className="text-xs text-muted-foreground text-center mt-6 opacity-60">
        {t("student.quiz.keyboardHint")}
      </p>
    </div>
  );
}

// Helper function to parse quiz from various formats
export function parseQuizQuestions(quizData: unknown): QuizQuestion[] {
  if (!quizData) return [];
  
  let data: unknown = quizData;
  
  // Parse string if needed
  if (typeof data === "string") {
    try {
      data = JSON.parse(data);
    } catch {
      // Try to extract JSON from markdown code block
      const jsonMatch = (data as string).match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) {
        try {
          data = JSON.parse(jsonMatch[1].trim());
        } catch {
          return [];
        }
      } else {
        return [];
      }
    }
  }
  
  // Handle nested structures
  if (data && typeof data === "object" && !Array.isArray(data)) {
    const dataObj = data as Record<string, unknown>;
    const nested = dataObj.questions || dataObj.quiz || dataObj.data;
    if (Array.isArray(nested)) {
      data = nested;
    }
  }
  
  if (!Array.isArray(data)) return [];
  
  // Normalize question format
  return (data as Record<string, unknown>[]).map((q, index) => {
    const options = Array.isArray(q.options) 
      ? (q.options as unknown[]).map(String)
      : Array.isArray(q.choices)
        ? (q.choices as unknown[]).map(String)
        : Array.isArray(q.alternatives)
          ? (q.alternatives as unknown[]).map(String)
          : [];
    
    // Determine correct index - support multiple formats
    let correctIndex = 0;
    
    if (typeof q.correctIndex === "number") {
      correctIndex = q.correctIndex;
    } else if (typeof q.correct === "number") {
      correctIndex = q.correct;
    } else if (typeof q.answer === "number") {
      correctIndex = q.answer;
    } else if (typeof q.correct_answer === "string") {
      // Find index by matching the correct answer text
      const correctText = q.correct_answer as string;
      const foundIndex = options.findIndex(opt => 
        opt.toLowerCase().trim() === correctText.toLowerCase().trim()
      );
      correctIndex = foundIndex >= 0 ? foundIndex : 0;
    } else if (typeof q.correctAnswer === "string") {
      // Alternative camelCase format
      const correctText = q.correctAnswer as string;
      const foundIndex = options.findIndex(opt => 
        opt.toLowerCase().trim() === correctText.toLowerCase().trim()
      );
      correctIndex = foundIndex >= 0 ? foundIndex : 0;
    }
    
    return {
      id: String(q.id || index + 1),
      question: String(q.question || q.text || q.prompt || ""),
      options,
      correctIndex,
    };
  }).filter(q => q.question && q.options.length >= 2);
}
