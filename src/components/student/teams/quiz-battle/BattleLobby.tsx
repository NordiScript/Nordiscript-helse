import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Plus, Play, Users, Clock, Zap, Trophy, Sparkles, Rocket } from "lucide-react";
import { useTeamQuizBattle } from "@/hooks/useTeamQuizBattle";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { BattleGame } from "./BattleGame";
import { motion } from "framer-motion";

interface BattleLobbyProps {
  teamId: string;
}

export function BattleLobby({ teamId }: BattleLobbyProps) {
  const { t } = useTranslation();
  const {
    battles,
    isLoadingBattles,
    createBattle,
    isCreatingBattle,
    totalQuestionsInPool,
  } = useTeamQuizBattle(teamId);

  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [mode, setMode] = useState<"realtime" | "turn_based">("realtime");
  const [questionCount, setQuestionCount] = useState(5);
  const [timePerQuestion, setTimePerQuestion] = useState(15);
  const [activeBattleId, setActiveBattleId] = useState<string | null>(null);

  // Update questionCount when pool data loads
  useEffect(() => {
    if (totalQuestionsInPool > 0 && questionCount > totalQuestionsInPool) {
      setQuestionCount(totalQuestionsInPool);
    }
  }, [totalQuestionsInPool]);

  const handleCreate = async () => {
    if (!title.trim()) return;

    try {
      const battle = await createBattle({
        title: title.trim(),
        mode,
        questionCount,
        timePerQuestion,
      });
      setCreateOpen(false);
      setTitle("");
      if (battle) {
        setActiveBattleId(battle.id);
      }
    } catch {
      // Error handled by hook
    }
  };

  // Show active battle game
  if (activeBattleId) {
    return (
      <BattleGame
        battleId={activeBattleId}
        onExit={() => setActiveBattleId(null)}
      />
    );
  }

  if (isLoadingBattles) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    );
  }

  const activeBattles = battles.filter(b => b.status === "lobby" || b.status === "in_progress");
  const completedBattles = battles.filter(b => b.status === "completed");

  return (
    <div className="space-y-6">
      {/* Create battle button - game style */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogTrigger asChild>
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              className="w-full h-16 text-lg font-bold bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-600 hover:via-purple-600 hover:to-fuchsia-600 text-white shadow-lg shadow-purple-500/25 border-0"
              disabled={totalQuestionsInPool < 1}
            >
              <Rocket className="h-6 w-6 mr-3" />
              {t("studyHub.teams.quizBattle.createBattle")}
              <Sparkles className="h-5 w-5 ml-2 text-yellow-300" />
            </Button>
          </motion.div>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <span className="text-2xl">🎮</span>
              {t("studyHub.teams.quizBattle.createBattle")}
            </DialogTitle>
            <DialogDescription>
              {t("studyHub.teams.quizBattle.createBattleDescription")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-5 py-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">{t("studyHub.teams.quizBattle.battleTitle")}</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t("studyHub.teams.quizBattle.battleTitlePlaceholder")}
                className="h-11"
              />
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-medium">{t("studyHub.teams.quizBattle.gameMode")}</Label>
              <RadioGroup value={mode} onValueChange={(v) => setMode(v as typeof mode)} className="space-y-2">
                <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                  <label 
                    htmlFor="realtime"
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      mode === "realtime" 
                        ? "border-violet-500 bg-violet-500/10" 
                        : "border-muted hover:border-violet-300"
                    }`}
                  >
                    <RadioGroupItem value="realtime" id="realtime" className="sr-only" />
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                      mode === "realtime" ? "bg-violet-500 text-white" : "bg-muted"
                    }`}>
                      <Zap className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">{t("studyHub.teams.quizBattle.modeRealtime")}</p>
                      <p className="text-xs text-muted-foreground">
                        {t("studyHub.teams.quizBattle.modeRealtimeDesc")}
                      </p>
                    </div>
                  </label>
                </motion.div>
                <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                  <label 
                    htmlFor="turn_based"
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      mode === "turn_based" 
                        ? "border-emerald-500 bg-emerald-500/10" 
                        : "border-muted hover:border-emerald-300"
                    }`}
                  >
                    <RadioGroupItem value="turn_based" id="turn_based" className="sr-only" />
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                      mode === "turn_based" ? "bg-emerald-500 text-white" : "bg-muted"
                    }`}>
                      <Clock className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">{t("studyHub.teams.quizBattle.modeTurnBased")}</p>
                      <p className="text-xs text-muted-foreground">
                        {t("studyHub.teams.quizBattle.modeTurnBasedDesc")}
                      </p>
                    </div>
                  </label>
                </motion.div>
              </RadioGroup>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">{t("studyHub.teams.quizBattle.questionCount")}</Label>
                <span className="text-2xl font-bold text-violet-600">{questionCount}</span>
              </div>
              <Slider
                value={[questionCount]}
                onValueChange={([v]) => setQuestionCount(v)}
                min={1}
                max={Math.max(totalQuestionsInPool, 1)}
                step={1}
                className="[&_[role=slider]]:bg-violet-500 [&_[role=slider]]:border-violet-500 [&_.bg-primary]:bg-violet-500"
              />
              <p className="text-xs text-muted-foreground text-center">
                {t("studyHub.teams.quizBattle.availableQuestions", { count: totalQuestionsInPool })}
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">{t("studyHub.teams.quizBattle.timePerQuestion")}</Label>
                <span className="text-2xl font-bold text-amber-500">{timePerQuestion}s</span>
              </div>
              <Slider
                value={[timePerQuestion]}
                onValueChange={([v]) => setTimePerQuestion(v)}
                min={5}
                max={30}
                step={5}
                className="[&_[role=slider]]:bg-amber-500 [&_[role=slider]]:border-amber-500 [&_.bg-primary]:bg-amber-500"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              {t("common.cancel")}
            </Button>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                onClick={handleCreate}
                disabled={!title.trim() || isCreatingBattle}
                className="bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600 text-white border-0 px-6"
              >
                {isCreatingBattle ? t("common.loading") : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    {t("studyHub.teams.quizBattle.startBattle")}
                  </>
                )}
              </Button>
            </motion.div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {totalQuestionsInPool < 1 && (
        <p className="text-sm text-muted-foreground text-center">
          {t("studyHub.teams.quizBattle.poolEmpty")}
        </p>
      )}

      {/* Active battles */}
      {activeBattles.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            {t("studyHub.teams.quizBattle.activeBattles")}
          </h3>
          {activeBattles.map((battle, index) => {
            const initials = battle.creator?.full_name
              ?.split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase() || "?";

            return (
              <motion.div
                key={battle.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
              >
                <Card
                  className="cursor-pointer overflow-hidden border-2 border-violet-200 dark:border-violet-800 hover:border-violet-400 transition-all shadow-lg hover:shadow-xl"
                  onClick={() => setActiveBattleId(battle.id)}
                >
                  <CardContent className="p-0">
                    <div className="flex items-center">
                      {/* Color stripe */}
                      <div className={`w-2 self-stretch ${
                        battle.status === "in_progress" 
                          ? "bg-gradient-to-b from-green-400 to-emerald-500" 
                          : "bg-gradient-to-b from-violet-400 to-purple-500"
                      }`} />
                      <div className="flex-1 p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <Avatar className="h-12 w-12 ring-2 ring-violet-200 dark:ring-violet-800">
                                <AvatarImage src={battle.creator?.avatar_url || undefined} />
                                <AvatarFallback className="bg-gradient-to-br from-violet-500 to-purple-500 text-white">
                                  {initials}
                                </AvatarFallback>
                              </Avatar>
                              {battle.status === "in_progress" && (
                                <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-green-500 text-[10px]">
                                  🎮
                                </span>
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-lg">{battle.title}</p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span>{battle.creator?.full_name}</span>
                                <span className="text-violet-400">•</span>
                                <span className="flex items-center gap-1">
                                  <Zap className="h-3 w-3 text-amber-500" />
                                  {battle.question_count} {t("studyHub.quiz.questions")}
                                </span>
                                <span className="text-violet-400">•</span>
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3 text-blue-500" />
                                  {battle.time_per_question}s
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge className={`${
                              battle.status === "in_progress"
                                ? "bg-green-500/10 text-green-600 border-green-500/30"
                                : "bg-violet-500/10 text-violet-600 border-violet-500/30"
                            }`}>
                              {battle.status === "lobby"
                                ? t("studyHub.teams.quizBattle.statusLobby")
                                : t("studyHub.teams.quizBattle.statusInProgress")}
                            </Badge>
                            <Button 
                              size="sm" 
                              className="bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600 text-white h-10 w-10 p-0 rounded-xl"
                            >
                              <Play className="h-5 w-5" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Completed battles */}
      {completedBattles.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-500" />
            {t("studyHub.teams.quizBattle.completedBattles")}
          </h3>
          {completedBattles.slice(0, 5).map((battle) => (
            <Card key={battle.id} className="border-muted/50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🏆</span>
                    <div>
                      <p className="font-medium">{battle.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(battle.created_at), "dd.MM.yyyy HH:mm")}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="border-amber-500/30 text-amber-600">
                    {t("studyHub.teams.quizBattle.statusCompleted")}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empty state */}
      {battles.length === 0 && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16 px-4"
        >
          <div className="relative inline-block mb-6">
            <div className="text-7xl">🎮</div>
            <motion.div 
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute -top-2 -right-2 text-3xl"
            >
              ✨
            </motion.div>
          </div>
          <p className="text-lg font-medium text-muted-foreground">
            {t("studyHub.teams.quizBattle.noBattles")}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {t("studyHub.teams.quizBattle.noBattlesHint")}
          </p>
        </motion.div>
      )}
    </div>
  );
}
