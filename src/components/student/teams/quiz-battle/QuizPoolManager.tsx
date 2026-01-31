import React from "react";
import { useTranslation } from "react-i18next";
import { Plus, Minus, FileText, Users, Sparkles, BookOpen } from "lucide-react";
import { useTeamQuizBattle } from "@/hooks/useTeamQuizBattle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns";
import { motion } from "framer-motion";

interface QuizPoolManagerProps {
  teamId: string;
}

export function QuizPoolManager({ teamId }: QuizPoolManagerProps) {
  const { t } = useTranslation();
  const {
    quizPool,
    isLoadingPool,
    userSessions,
    addToPool,
    removeFromPool,
  } = useTeamQuizBattle(teamId);

  // Count questions in a quiz
  const countQuestions = (quiz: string | null | undefined): number => {
    if (!quiz) return 0;
    try {
      const parsed = typeof quiz === "string" ? JSON.parse(quiz) : quiz;
      const questions = parsed.questions || parsed || [];
      return Array.isArray(questions) ? questions.length : 0;
    } catch {
      return 0;
    }
  };

  if (isLoadingPool) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* My sessions section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="overflow-hidden border-2 border-blue-200 dark:border-blue-800 h-full">
          <div className="bg-gradient-to-r from-blue-500 via-indigo-500 to-sky-500 p-4 text-white">
            <div className="flex items-center gap-3">
              <FileText className="h-6 w-6" />
              <div>
                <h3 className="font-bold text-lg">{t("studyHub.teams.quizBattle.mySessions")}</h3>
                <p className="text-sm text-white/80">
                  {t("studyHub.teams.quizBattle.mySessionsDescription")}
                </p>
              </div>
            </div>
          </div>
          <CardContent className="p-4">
            {userSessions.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-5xl mb-4">📚</div>
                <p className="text-muted-foreground">
                  {t("studyHub.teams.quizBattle.noQuizSessions")}
                </p>
              </div>
            ) : (
              <ScrollArea className="h-[300px]">
                <div className="space-y-2 pr-4">
                  {userSessions.map((session, index) => {
                    const questionCount = countQuestions(session.quiz);
                    return (
                      <motion.div
                        key={session.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border border-blue-200 dark:border-blue-800 hover:shadow-md transition-all"
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600">
                            <BookOpen className="h-5 w-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">
                              {session.title || t("studyHub.teams.archive.untitled")}
                            </p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Sparkles className="h-3 w-3 text-amber-500" />
                                {questionCount} {t("studyHub.quiz.questions")}
                              </span>
                              <span>•</span>
                              <span>{format(new Date(session.created_at), "dd.MM.yyyy")}</span>
                            </div>
                          </div>
                        </div>
                        {session.isContributed ? (
                          <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                            ✓ {t("studyHub.teams.quizBattle.contributed")}
                          </Badge>
                        ) : (
                          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                            <Button
                              size="sm"
                              onClick={() => addToPool(session.id)}
                              className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white border-0"
                            >
                              <Plus className="h-4 w-4 mr-1" />
                              {t("studyHub.teams.quizBattle.addToPool")}
                            </Button>
                          </motion.div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Team quiz pool */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="overflow-hidden border-2 border-emerald-200 dark:border-emerald-800 h-full">
          <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 p-4 text-white">
            <div className="flex items-center gap-3">
              <Users className="h-6 w-6" />
              <div>
                <h3 className="font-bold text-lg">{t("studyHub.teams.quizBattle.teamPool")}</h3>
                <p className="text-sm text-white/80">
                  {t("studyHub.teams.quizBattle.teamPoolDescription")}
                </p>
              </div>
            </div>
          </div>
          <CardContent className="p-4">
            {quizPool.length === 0 ? (
              <div className="text-center py-10">
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-6xl mb-4"
                >
                  🎯
                </motion.div>
                <p className="text-muted-foreground font-medium">
                  {t("studyHub.teams.quizBattle.poolEmpty")}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {t("studyHub.teams.quizBattle.poolEmptyHint")}
                </p>
              </div>
            ) : (
              <ScrollArea className="h-[300px]">
                <div className="space-y-2 pr-4">
                  {quizPool.map((entry, index) => {
                    const session = entry.session || entry.team_session;
                    const questionCount = countQuestions(session?.quiz);
                    const initials = entry.contributor?.full_name
                      ?.split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase() || "?";

                    return (
                      <motion.div
                        key={entry.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20 border border-emerald-200 dark:border-emerald-800 hover:shadow-md transition-all"
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <Avatar className="h-10 w-10 ring-2 ring-emerald-400">
                            <AvatarImage src={entry.contributor?.avatar_url || undefined} />
                            <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-teal-500 text-white text-xs">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">
                              {session?.title || t("studyHub.teams.archive.untitled")}
                            </p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span>{entry.contributor?.full_name}</span>
                              <span className="text-emerald-400">•</span>
                              <span className="flex items-center gap-1">
                                <Sparkles className="h-3 w-3 text-amber-500" />
                                {questionCount} {t("studyHub.quiz.questions")}
                              </span>
                            </div>
                          </div>
                        </div>
                        <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeFromPool(entry.id)}
                            className="h-9 w-9 p-0 text-red-500 hover:text-red-600 hover:bg-red-500/10"
                          >
                            <Minus className="h-5 w-5" />
                          </Button>
                        </motion.div>
                      </motion.div>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
