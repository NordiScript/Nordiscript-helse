import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Clock, Zap, Trophy, Users, CheckCircle, XCircle, Flame, Crown, Sparkles } from "lucide-react";
import { useQuizBattleGame, QuizQuestion } from "@/hooks/useTeamQuizBattle";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface BattleGameProps {
  battleId: string;
  onExit: () => void;
}

export function BattleGame({ battleId, onExit }: BattleGameProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const {
    battle,
    isLoading,
    participants,
    myParticipant,
    currentQuestionIndex,
    currentQuestion,
    timeLeft,
    isAnswered,
    joinBattle,
    startBattle,
    submitAnswer,
    nextQuestion,
    isJoining,
    isStarting,
  } = useQuizBattleGame(battleId);

  // Auto-join on mount
  useEffect(() => {
    if (battle && !myParticipant && battle.status === "lobby") {
      joinBattle();
    }
  }, [battle, myParticipant]);

  // Auto-advance after answer
  useEffect(() => {
    if (isAnswered && battle?.mode === "realtime") {
      const timer = setTimeout(() => {
        nextQuestion();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isAnswered, battle?.mode, nextQuestion]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!battle) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">{t("studyHub.teams.quizBattle.battleNotFound")}</p>
        <Button variant="link" onClick={onExit}>
          {t("common.back")}
        </Button>
      </div>
    );
  }

  const isCreator = battle.created_by === user?.id;
  const questions = Array.isArray(battle.questions) ? battle.questions as QuizQuestion[] : [];
  const totalQuestions = questions.length;

  // Lobby view - Game style
  if (battle.status === "lobby") {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={onExit} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t("common.back")}
        </Button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="overflow-hidden border-2 border-violet-200 dark:border-violet-800">
            <div className="bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 p-6 text-white">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                  <Users className="h-8 w-8" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{battle.title}</h2>
                  <div className="flex items-center gap-3 text-white/80 text-sm mt-1">
                    <span className="flex items-center gap-1">
                      <Zap className="h-4 w-4 text-yellow-300" />
                      {battle.mode === "realtime"
                        ? t("studyHub.teams.quizBattle.modeRealtime")
                        : t("studyHub.teams.quizBattle.modeTurnBased")}
                    </span>
                    <span>•</span>
                    <span>{totalQuestions} {t("studyHub.quiz.questions")}</span>
                    <span>•</span>
                    <span>{battle.time_per_question}s</span>
                  </div>
                </div>
              </div>
            </div>
            
            <CardContent className="p-6 space-y-6">
              {/* Participants */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                  {t("studyHub.teams.quizBattle.participants")} ({participants.length})
                </h3>
                <div className="flex flex-wrap gap-3">
                  {participants.map((p, index) => {
                    const initials = p.profile?.full_name
                      ?.split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase() || "?";

                    return (
                      <motion.div
                        key={p.id}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-950/30 dark:to-purple-950/30 border-2 border-violet-200 dark:border-violet-800"
                      >
                        <Avatar className="h-8 w-8 ring-2 ring-violet-400">
                          <AvatarImage src={p.profile?.avatar_url || undefined} />
                          <AvatarFallback className="bg-gradient-to-br from-violet-500 to-purple-500 text-white text-xs">
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">
                          {p.profile?.full_name || t("common.anonymous")}
                        </span>
                        {p.user_id === user?.id && (
                          <Badge className="bg-violet-500/10 text-violet-600 border-violet-500/30 text-xs">
                            {t("studyHub.teams.members.you")}
                          </Badge>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Start button (creator only) */}
              {isCreator && participants.length >= 1 && (
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    onClick={() => startBattle()}
                    disabled={isStarting}
                    className="w-full h-14 text-lg font-bold bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:via-teal-600 hover:to-cyan-600 text-white shadow-lg shadow-emerald-500/25 border-0"
                  >
                    {isStarting ? t("common.loading") : (
                      <>
                        <Sparkles className="h-5 w-5 mr-2" />
                        {t("studyHub.teams.quizBattle.startBattle")}
                      </>
                    )}
                  </Button>
                </motion.div>
              )}

              {!isCreator && (
                <div className="text-center py-4">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-4xl mb-2"
                  >
                    ⏳
                  </motion.div>
                  <p className="text-muted-foreground">
                    {t("studyHub.teams.quizBattle.waitingForHost")}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  // Completed view - Celebration style
  if (battle.status === "completed") {
    const sortedParticipants = [...participants].sort((a, b) => b.score - a.score);
    const winner = sortedParticipants[0];

    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={onExit} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t("common.back")}
        </Button>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Card className="overflow-hidden border-2 border-amber-200 dark:border-amber-800">
            <div className="bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 p-8 text-center text-white">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-6xl mb-4"
              >
                🏆
              </motion.div>
              <h2 className="text-3xl font-bold">{t("studyHub.teams.quizBattle.battleComplete")}</h2>
            </div>
            <CardContent className="p-6 space-y-3">
              {sortedParticipants.map((p, index) => {
                const initials = p.profile?.full_name
                  ?.split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase() || "?";

                const getRankBg = (rank: number) => {
                  if (rank === 0) return "bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-950/30 dark:to-amber-950/30 border-yellow-400";
                  if (rank === 1) return "bg-gradient-to-r from-slate-50 to-gray-50 dark:from-slate-950/30 dark:to-gray-950/30 border-slate-400";
                  if (rank === 2) return "bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30 border-amber-600";
                  return "bg-card border-muted";
                };

                return (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-xl border-2",
                      getRankBg(index)
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "flex h-12 w-12 items-center justify-center rounded-xl font-bold text-xl",
                        index === 0 && "bg-gradient-to-br from-yellow-400 to-amber-500 text-white shadow-lg",
                        index === 1 && "bg-gradient-to-br from-slate-300 to-gray-400 text-white",
                        index === 2 && "bg-gradient-to-br from-amber-500 to-orange-500 text-white",
                        index > 2 && "bg-muted text-muted-foreground"
                      )}>
                        {index === 0 ? <Crown className="h-6 w-6" /> : index + 1}
                      </div>
                      <Avatar className="h-12 w-12 ring-2 ring-offset-2 ring-amber-400">
                        <AvatarImage src={p.profile?.avatar_url || undefined} />
                        <AvatarFallback className="bg-gradient-to-br from-violet-500 to-purple-500 text-white">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-bold text-lg">{p.profile?.full_name}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Flame className="h-4 w-4 text-orange-500" />
                          {p.max_streak} {t("studyHub.teams.quizBattle.streak")}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={cn(
                        "text-3xl font-bold",
                        index === 0 && "text-yellow-600"
                      )}>{p.score}</p>
                      <p className="text-xs text-muted-foreground">
                        +{p.streak_bonus} {t("studyHub.teams.quizBattle.bonus")}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  // Game in progress - Colorful game UI
  const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;
  const parsedQuestion = currentQuestion as QuizQuestion | undefined;
  const timerPercentage = (timeLeft / (battle.time_per_question || 15)) * 100;

  return (
    <div className="space-y-4">
      {/* Header - Game style */}
      <div className="flex items-center justify-between bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 rounded-2xl p-4 text-white">
        <Button variant="ghost" size="sm" onClick={onExit} className="text-white hover:bg-white/20">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex items-center gap-4">
          <Badge className="bg-white/20 text-white border-0 font-bold text-sm px-3 py-1">
            {currentQuestionIndex + 1} / {totalQuestions}
          </Badge>
          <div className={cn(
            "flex items-center gap-2 px-3 py-1 rounded-full font-bold",
            timeLeft <= 5 ? "bg-red-500 animate-pulse" : "bg-white/20"
          )}>
            <Clock className="h-4 w-4" />
            <span className="font-mono text-lg">{timeLeft}s</span>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-orange-500/80 px-3 py-1 rounded-full">
          <Flame className="h-4 w-4" />
          <span className="font-bold">{myParticipant?.current_streak || 0}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-3 bg-muted rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Timer bar */}
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <motion.div
          className={cn(
            "h-full rounded-full",
            timeLeft <= 5 
              ? "bg-gradient-to-r from-red-500 to-orange-500" 
              : "bg-gradient-to-r from-emerald-400 to-teal-400"
          )}
          initial={{ width: "100%" }}
          animate={{ width: `${timerPercentage}%` }}
          transition={{ duration: 1, ease: "linear" }}
        />
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestionIndex}
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -30, scale: 0.95 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="border-2 border-violet-200 dark:border-violet-800 overflow-hidden">
            <div className="bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-950/30 dark:to-purple-950/30 p-6">
              <h2 className="text-xl font-bold text-center">
                {parsedQuestion?.question}
              </h2>
            </div>

            <CardContent className="p-4">
              <div className="grid grid-cols-1 gap-3">
                {parsedQuestion?.options?.map((option, index) => {
                  const isCorrect = index === parsedQuestion.correctAnswer;
                  const wasSelected = isAnswered && 
                    Array.isArray(myParticipant?.answers) && 
                    (myParticipant.answers as { answer: number }[]).find(
                      a => a.answer === index
                    );

                  const optionColors = [
                    "from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600",
                    "from-fuchsia-500 to-pink-500 hover:from-fuchsia-600 hover:to-pink-600",
                    "from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600",
                    "from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600",
                  ];

                  return (
                    <motion.button
                      key={index}
                      whileHover={!isAnswered ? { scale: 1.02 } : {}}
                      whileTap={!isAnswered ? { scale: 0.98 } : {}}
                      className={cn(
                        "relative h-auto py-4 px-6 text-left rounded-xl font-medium transition-all",
                        !isAnswered && `bg-gradient-to-r ${optionColors[index % 4]} text-white shadow-lg`,
                        isAnswered && isCorrect && "bg-gradient-to-r from-green-500 to-emerald-500 text-white ring-4 ring-green-300",
                        isAnswered && wasSelected && !isCorrect && "bg-gradient-to-r from-red-500 to-rose-500 text-white ring-4 ring-red-300",
                        isAnswered && !isCorrect && !wasSelected && "bg-muted text-muted-foreground opacity-50"
                      )}
                      disabled={isAnswered}
                      onClick={() => {
                        const startTime = Date.now() - ((battle.time_per_question || 15) - timeLeft) * 1000;
                        submitAnswer({
                          answer: index,
                          timeMs: Date.now() - startTime,
                        });
                      }}
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20 font-bold">
                          {String.fromCharCode(65 + index)}
                        </span>
                        <span className="flex-1">{option}</span>
                        {isAnswered && isCorrect && (
                          <CheckCircle className="h-6 w-6" />
                        )}
                        {isAnswered && wasSelected && !isCorrect && (
                          <XCircle className="h-6 w-6" />
                        )}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* Live scores */}
      <Card className="border-2 border-emerald-200 dark:border-emerald-800">
        <CardContent className="py-3">
          <div className="flex items-center justify-between overflow-x-auto gap-4">
            {participants.slice(0, 5).map((p, index) => {
              const initials = p.profile?.full_name
                ?.split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase() || "?";

              return (
                <motion.div 
                  key={p.id} 
                  className="flex items-center gap-2 shrink-0"
                  animate={p.user_id === user?.id ? { scale: [1, 1.05, 1] } : {}}
                  transition={{ duration: 0.3 }}
                >
                  <Avatar className={cn(
                    "h-8 w-8 ring-2",
                    index === 0 && "ring-yellow-400",
                    index > 0 && "ring-muted"
                  )}>
                    <AvatarImage src={p.profile?.avatar_url || undefined} />
                    <AvatarFallback className="text-xs bg-gradient-to-br from-violet-500 to-purple-500 text-white">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className={cn(
                    "font-bold",
                    index === 0 && "text-yellow-600"
                  )}>{p.score}</span>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Turn-based: next button */}
      {battle.mode === "turn_based" && isAnswered && (
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Button
            onClick={nextQuestion}
            className="w-full h-14 text-lg font-bold bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-600 hover:via-purple-600 hover:to-fuchsia-600 text-white shadow-lg border-0"
          >
            {currentQuestionIndex < totalQuestions - 1
              ? t("studyHub.teams.quizBattle.nextQuestion")
              : t("studyHub.teams.quizBattle.seeResults")}
          </Button>
        </motion.div>
      )}
    </div>
  );
}
