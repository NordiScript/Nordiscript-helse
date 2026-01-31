import React from "react";
import { useTranslation } from "react-i18next";
import { Trophy, Zap, Target, Medal, Crown, Flame, Star } from "lucide-react";
import { useTeamQuizBattle, ACHIEVEMENTS } from "@/hooks/useTeamQuizBattle";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface LeaderboardProps {
  teamId: string;
}

export function Leaderboard({ teamId }: LeaderboardProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const {
    leaderboard,
    isLoadingLeaderboard,
    achievements,
    isLoadingAchievements,
  } = useTeamQuizBattle(teamId);

  if (isLoadingLeaderboard) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
    );
  }

  const myEntry = leaderboard.find(e => e.user_id === user?.id);
  const myAchievementTypes = new Set(achievements.map(a => a.achievement_type));

  return (
    <div className="space-y-6">
      {/* My stats - Game style */}
      {myEntry && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="overflow-hidden border-2 border-violet-200 dark:border-violet-800">
            <div className="bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 p-4 text-white">
              <div className="flex items-center gap-3">
                <Target className="h-6 w-6" />
                <h3 className="font-bold text-lg">{t("studyHub.teams.quizBattle.yourStats")}</h3>
              </div>
            </div>
            <CardContent className="p-0">
              <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0">
                <div className="p-4 text-center bg-gradient-to-b from-violet-50 to-transparent dark:from-violet-950/30">
                  <p className="text-3xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                    {myEntry.total_score}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {t("studyHub.teams.quizBattle.totalScore")}
                  </p>
                </div>
                <div className="p-4 text-center bg-gradient-to-b from-amber-50 to-transparent dark:from-amber-950/30">
                  <p className="text-3xl font-bold text-amber-500">
                    🏆 {myEntry.battles_won}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {t("studyHub.teams.quizBattle.wins")}
                  </p>
                </div>
                <div className="p-4 text-center bg-gradient-to-b from-emerald-50 to-transparent dark:from-emerald-950/30">
                  <p className="text-3xl font-bold text-emerald-500">
                    {myEntry.total_questions > 0
                      ? Math.round((myEntry.total_correct / myEntry.total_questions) * 100)
                      : 0}%
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {t("studyHub.teams.quizBattle.accuracy")}
                  </p>
                </div>
                <div className="p-4 text-center bg-gradient-to-b from-orange-50 to-transparent dark:from-orange-950/30">
                  <p className="text-3xl font-bold text-orange-500">
                    🔥 {myEntry.best_streak}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {t("studyHub.teams.quizBattle.bestStreak")}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Two-column layout: Leaderboard (2/3) + Achievements (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Leaderboard - Podium style (Left - 2/3) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2"
        >
          <Card className="overflow-hidden border-2 border-emerald-200 dark:border-emerald-800 h-full">
            <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 p-4 text-white">
              <div className="flex items-center gap-3">
                <Trophy className="h-6 w-6" />
                <h3 className="font-bold text-lg">{t("studyHub.teams.quizBattle.leaderboard")}</h3>
              </div>
            </div>
            <CardContent className="p-4">
              {leaderboard.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🏅</div>
                  <p className="text-muted-foreground font-medium">
                    {t("studyHub.teams.quizBattle.noLeaderboard")}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {t("studyHub.teams.quizBattle.noLeaderboardHint")}
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {leaderboard.map((entry, index) => {
                    const initials = entry.profile?.full_name
                      ?.split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase() || "?";

                    const isMe = entry.user_id === user?.id;
                    const accuracy = entry.total_questions > 0
                      ? (entry.total_correct / entry.total_questions) * 100
                      : 0;

                    const getRankStyle = (rank: number) => {
                      if (rank === 0) return "from-yellow-400 via-amber-400 to-orange-400";
                      if (rank === 1) return "from-slate-300 via-gray-300 to-slate-400";
                      if (rank === 2) return "from-amber-600 via-orange-500 to-amber-700";
                      return "";
                    };

                    const getRankBg = (rank: number) => {
                      if (rank === 0) return "bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-950/30 dark:to-amber-950/30 border-yellow-400";
                      if (rank === 1) return "bg-gradient-to-r from-slate-50 to-gray-50 dark:from-slate-950/30 dark:to-gray-950/30 border-slate-400";
                      if (rank === 2) return "bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30 border-amber-600";
                      return "bg-card border-muted";
                    };

                    return (
                      <motion.div
                        key={entry.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.05 * index }}
                        className={cn(
                          "flex items-center justify-between p-4 rounded-xl border-2 transition-all",
                          getRankBg(index),
                          isMe && index > 2 && "ring-2 ring-violet-500 ring-offset-2"
                        )}
                      >
                        <div className="flex items-center gap-4">
                          {/* Rank badge */}
                          <div className={cn(
                            "flex h-10 w-10 items-center justify-center rounded-xl font-bold text-lg",
                            index < 3 
                              ? `bg-gradient-to-br ${getRankStyle(index)} text-white shadow-lg` 
                              : "bg-muted text-muted-foreground"
                          )}>
                            {index === 0 ? <Crown className="h-5 w-5" /> : 
                             index === 1 ? "2" : 
                             index === 2 ? "3" : index + 1}
                          </div>
                          
                          <Avatar className={cn(
                            "h-12 w-12 ring-2",
                            index === 0 && "ring-yellow-400",
                            index === 1 && "ring-slate-400",
                            index === 2 && "ring-amber-600",
                            index > 2 && "ring-muted"
                          )}>
                            <AvatarImage src={entry.profile?.avatar_url || undefined} />
                            <AvatarFallback className={cn(
                              "text-white font-bold",
                              index < 3 
                                ? `bg-gradient-to-br ${getRankStyle(index)}` 
                                : "bg-muted text-muted-foreground"
                            )}>{initials}</AvatarFallback>
                          </Avatar>
                          
                          <div>
                            <p className="font-bold flex items-center gap-2">
                              {entry.profile?.full_name || t("common.anonymous")}
                              {isMe && (
                                <Badge className="bg-violet-500/10 text-violet-600 border-violet-500/30 text-xs">
                                  {t("studyHub.teams.members.you")}
                                </Badge>
                              )}
                            </p>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                🎮 {entry.battles_played} {t("studyHub.teams.quizBattle.games")}
                              </span>
                              <span className="flex items-center gap-1">
                                <Flame className="h-3 w-3 text-orange-500" />
                                {entry.best_streak}
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <p className={cn(
                            "text-2xl font-bold",
                            index === 0 && "text-yellow-600",
                            index === 1 && "text-slate-500",
                            index === 2 && "text-amber-600",
                            index > 2 && "text-foreground"
                          )}>{entry.total_score}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full transition-all"
                                style={{ width: `${accuracy}%` }}
                              />
                            </div>
                            <span className="text-xs font-medium text-emerald-600">
                              {Math.round(accuracy)}%
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Achievements - Compact right column (1/3) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-1"
        >
          <Card className="overflow-hidden border-2 border-amber-200 dark:border-amber-800 h-full">
            <div className="bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-400 p-4 text-white">
              <div className="flex items-center gap-3">
                <Medal className="h-6 w-6" />
                <h3 className="font-bold text-lg">{t("studyHub.teams.quizBattle.achievements")}</h3>
              </div>
            </div>
            <CardContent className="p-3">
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(ACHIEVEMENTS).map(([key, { icon, name }], index) => {
                  const earned = myAchievementTypes.has(key);
                  return (
                    <motion.div
                      key={key}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.05 * index }}
                      whileHover={{ scale: earned ? 1.05 : 1 }}
                      className={cn(
                        "relative flex flex-col items-center p-2 rounded-lg border text-center transition-all",
                        earned 
                          ? "bg-gradient-to-b from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border-amber-400 shadow-md shadow-amber-200/50 dark:shadow-amber-900/30" 
                          : "bg-muted/30 border-muted opacity-50 grayscale"
                      )}
                    >
                      {earned && (
                        <div className="absolute -top-1 -right-1">
                          <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                        </div>
                      )}
                      <span className="text-xl mb-1">{icon}</span>
                      <span className="text-xs font-medium leading-tight line-clamp-2">{name}</span>
                    </motion.div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
