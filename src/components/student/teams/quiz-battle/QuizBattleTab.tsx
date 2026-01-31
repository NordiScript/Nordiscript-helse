import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Gamepad2, Trophy, Settings2, Users, Zap, Sparkles } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QuizPoolManager } from "./QuizPoolManager";
import { BattleLobby } from "./BattleLobby";
import { Leaderboard } from "./Leaderboard";
import { useTeamQuizBattle } from "@/hooks/useTeamQuizBattle";
import { motion } from "framer-motion";

interface QuizBattleTabProps {
  teamId: string;
}

export function QuizBattleTab({ teamId }: QuizBattleTabProps) {
  const { t } = useTranslation();
  const [activeView, setActiveView] = useState<"battles" | "pool" | "leaderboard">("battles");
  const { totalQuestionsInPool } = useTeamQuizBattle(teamId);

  return (
    <div className="space-y-6">
      {/* Colorful game header */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-500 p-6 text-white shadow-xl"
      >
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-4 -right-4 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute bottom-0 left-0 h-24 w-24 rounded-full bg-yellow-400/20 blur-xl" />
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute top-2 right-8 text-4xl opacity-20"
          >
            ⭐
          </motion.div>
          <motion.div 
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute bottom-4 right-20 text-2xl opacity-30"
          >
            🎮
          </motion.div>
        </div>
        
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
              <Gamepad2 className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                {t("studyHub.teams.quizBattle.title")}
                <Sparkles className="h-5 w-5 text-yellow-300" />
              </h2>
              <p className="text-white/80 text-sm">
                {t("studyHub.teams.quizBattle.description")}
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 backdrop-blur-sm">
            <Zap className="h-5 w-5 text-yellow-300" />
            <span className="font-bold">{totalQuestionsInPool}</span>
            <span className="text-white/80 text-sm">{t("studyHub.teams.quizBattle.questionsInPool")}</span>
          </div>
        </div>
      </motion.div>

      {/* Game-style navigation tabs */}
      <Tabs value={activeView} onValueChange={(v) => setActiveView(v as typeof activeView)}>
        <TabsList className="grid w-full grid-cols-3 bg-gradient-to-r from-slate-100 to-slate-50 dark:from-slate-800 dark:to-slate-900 p-1.5 rounded-xl h-auto">
          <TabsTrigger 
            value="battles" 
            className="gap-2 py-4 text-base font-medium data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-500 data-[state=active]:to-purple-500 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg transition-all"
          >
            <Users className="h-5 w-5" />
            <span className="hidden sm:inline">{t("studyHub.teams.quizBattle.battles")}</span>
          </TabsTrigger>
          <TabsTrigger 
            value="pool" 
            className="gap-2 py-4 text-base font-medium data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500 data-[state=active]:to-teal-500 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg transition-all"
          >
            <Settings2 className="h-5 w-5" />
            <span className="hidden sm:inline">{t("studyHub.teams.quizBattle.quizPool")}</span>
          </TabsTrigger>
          <TabsTrigger 
            value="leaderboard" 
            className="gap-2 py-4 text-base font-medium data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-500 data-[state=active]:to-orange-500 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg transition-all"
          >
            <Trophy className="h-5 w-5" />
            <span className="hidden sm:inline">{t("studyHub.teams.quizBattle.leaderboard")}</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="battles" className="mt-6">
          <BattleLobby teamId={teamId} />
        </TabsContent>

        <TabsContent value="pool" className="mt-6">
          <QuizPoolManager teamId={teamId} />
        </TabsContent>

        <TabsContent value="leaderboard" className="mt-6">
          <Leaderboard teamId={teamId} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
