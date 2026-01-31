import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  sourceTitle?: string;
}

export interface QuizPoolEntry {
  id: string;
  team_id: string;
  session_id: string | null;
  team_session_id: string | null;
  contributed_by: string;
  created_at: string;
  session?: {
    id: string;
    title: string | null;
    quiz: string | null;
  };
  team_session?: {
    id: string;
    title: string | null;
    quiz: string | null;
  };
  contributor?: {
    full_name: string | null;
    avatar_url: string | null;
  };
}

export interface QuizBattle {
  id: string;
  team_id: string;
  title: string;
  mode: string;
  status: string;
  created_by: string;
  question_count: number;
  time_per_question: number;
  questions: unknown;
  started_at: string | null;
  ended_at: string | null;
  created_at: string;
  creator?: {
    full_name: string | null;
    avatar_url: string | null;
  };
}

export interface QuizParticipant {
  id: string;
  battle_id: string;
  user_id: string;
  score: number;
  streak_bonus: number;
  current_streak: number;
  max_streak: number;
  answers: unknown;
  joined_at: string;
  finished_at: string | null;
  profile?: {
    full_name: string | null;
    avatar_url: string | null;
  };
}

export interface LeaderboardEntry {
  id: string;
  team_id: string;
  user_id: string;
  total_score: number;
  battles_played: number;
  battles_won: number;
  total_correct: number;
  total_questions: number;
  best_streak: number;
  profile?: {
    full_name: string | null;
    avatar_url: string | null;
  };
}

export interface Achievement {
  id: string;
  team_id: string;
  user_id: string;
  achievement_type: string;
  earned_at: string;
}

// Achievement definitions
export const ACHIEVEMENTS = {
  first_win: { icon: "🏆", name: "First Victory" },
  streak_5: { icon: "🔥", name: "On Fire (5 streak)" },
  streak_10: { icon: "⚡", name: "Unstoppable (10 streak)" },
  perfect_game: { icon: "💯", name: "Perfect Score" },
  quiz_master: { icon: "🎓", name: "Quiz Master (10 wins)" },
  speed_demon: { icon: "⏱️", name: "Speed Demon" },
  consistent: { icon: "📊", name: "Consistent (5 games)" },
} as const;

export function useTeamQuizBattle(teamId: string | undefined) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Fetch quiz pool
  const quizPoolQuery = useQuery({
    queryKey: ["team-quiz-pool", teamId],
    queryFn: async () => {
      if (!teamId) return [];

      // Fetch pool entries
      const { data: poolData, error: poolError } = await supabase
        .from("student_team_quiz_pool")
        .select("*")
        .eq("team_id", teamId);

      if (poolError) throw poolError;
      if (!poolData?.length) return [];

      // Fetch related sessions
      const sessionIds = poolData.filter(p => p.session_id).map(p => p.session_id);
      const teamSessionIds = poolData.filter(p => p.team_session_id).map(p => p.team_session_id);
      const contributorIds = [...new Set(poolData.map(p => p.contributed_by))];

      const [sessionsRes, teamSessionsRes, profilesRes] = await Promise.all([
        sessionIds.length > 0
          ? supabase.from("student_sessions").select("id, title, quiz").in("id", sessionIds)
          : { data: [] },
        teamSessionIds.length > 0
          ? supabase.from("student_team_sessions").select("id, title, quiz").in("id", teamSessionIds)
          : { data: [] },
        supabase.from("profiles").select("user_id, full_name, avatar_url").in("user_id", contributorIds),
      ]);

      const sessionMap = new Map((sessionsRes.data || []).map(s => [s.id, s]));
      const teamSessionMap = new Map((teamSessionsRes.data || []).map(s => [s.id, s]));
      const profileMap = new Map((profilesRes.data || []).map(p => [p.user_id, p]));

      return poolData.map(entry => ({
        ...entry,
        session: entry.session_id ? sessionMap.get(entry.session_id) : undefined,
        team_session: entry.team_session_id ? teamSessionMap.get(entry.team_session_id) : undefined,
        contributor: profileMap.get(entry.contributed_by),
      })) as QuizPoolEntry[];
    },
    enabled: !!teamId && !!user?.id,
  });

  // Fetch user's personal sessions with quizzes for contribution
  const userSessionsQuery = useQuery({
    queryKey: ["user-sessions-with-quiz", teamId],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from("student_sessions")
        .select("id, title, quiz, created_at")
        .eq("user_id", user.id)
        .not("quiz", "is", null)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Get which ones are already in pool
      const poolEntries = quizPoolQuery.data || [];
      const contributedIds = new Set(poolEntries.filter(p => p.session_id).map(p => p.session_id));

      return (data || []).map(session => ({
        ...session,
        isContributed: contributedIds.has(session.id),
      }));
    },
    enabled: !!user?.id && quizPoolQuery.isSuccess,
  });

  // Fetch battles
  const battlesQuery = useQuery({
    queryKey: ["team-quiz-battles", teamId],
    queryFn: async () => {
      if (!teamId) return [];

      const { data, error } = await supabase
        .from("student_team_quiz_battles")
        .select("*")
        .eq("team_id", teamId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (!data?.length) return [];

      const creatorIds = [...new Set(data.map(b => b.created_by))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, full_name, avatar_url")
        .in("user_id", creatorIds);

      const profileMap = new Map((profiles || []).map(p => [p.user_id, p]));

      return data.map(battle => ({
        ...battle,
        creator: profileMap.get(battle.created_by),
      })) as QuizBattle[];
    },
    enabled: !!teamId && !!user?.id,
  });

  // Fetch leaderboard
  const leaderboardQuery = useQuery({
    queryKey: ["team-quiz-leaderboard", teamId],
    queryFn: async () => {
      if (!teamId) return [];

      const { data, error } = await supabase
        .from("student_team_quiz_leaderboard")
        .select("*")
        .eq("team_id", teamId)
        .order("total_score", { ascending: false });

      if (error) throw error;

      if (!data?.length) return [];

      const userIds = data.map(e => e.user_id);
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, full_name, avatar_url")
        .in("user_id", userIds);

      const profileMap = new Map((profiles || []).map(p => [p.user_id, p]));

      return data.map(entry => ({
        ...entry,
        profile: profileMap.get(entry.user_id),
      })) as LeaderboardEntry[];
    },
    enabled: !!teamId && !!user?.id,
  });

  // Fetch user achievements
  const achievementsQuery = useQuery({
    queryKey: ["team-quiz-achievements", teamId, user?.id],
    queryFn: async () => {
      if (!teamId || !user?.id) return [];

      const { data, error } = await supabase
        .from("student_team_quiz_achievements")
        .select("*")
        .eq("team_id", teamId)
        .eq("user_id", user.id);

      if (error) throw error;
      return data as Achievement[];
    },
    enabled: !!teamId && !!user?.id,
  });

  // Add session to pool
  const addToPoolMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      if (!teamId || !user?.id) throw new Error("Not ready");

      const { error } = await supabase
        .from("student_team_quiz_pool")
        .insert({
          team_id: teamId,
          session_id: sessionId,
          contributed_by: user.id,
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-quiz-pool", teamId] });
      queryClient.invalidateQueries({ queryKey: ["user-sessions-with-quiz", teamId] });
      toast.success(t("studyHub.teams.quizBattle.addedToPool"));
    },
    onError: () => {
      toast.error(t("studyHub.teams.quizBattle.addError"));
    },
  });

  // Remove from pool
  const removeFromPoolMutation = useMutation({
    mutationFn: async (poolEntryId: string) => {
      const { error } = await supabase
        .from("student_team_quiz_pool")
        .delete()
        .eq("id", poolEntryId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-quiz-pool", teamId] });
      queryClient.invalidateQueries({ queryKey: ["user-sessions-with-quiz", teamId] });
      toast.success(t("studyHub.teams.quizBattle.removedFromPool"));
    },
    onError: () => {
      toast.error(t("studyHub.teams.quizBattle.removeError"));
    },
  });

  // Create battle
  const createBattleMutation = useMutation({
    mutationFn: async (params: {
      title: string;
      mode: "realtime" | "turn_based";
      questionCount: number;
      timePerQuestion: number;
    }) => {
      if (!teamId || !user?.id) throw new Error("Not ready");

      // Get questions from pool
      const poolEntries = quizPoolQuery.data || [];
      const allQuestions: QuizQuestion[] = [];

      for (const entry of poolEntries) {
        const quizData = entry.session?.quiz || entry.team_session?.quiz;
        if (!quizData) continue;

        try {
          const parsed = typeof quizData === "string" ? JSON.parse(quizData) : quizData;
          const questions = parsed.questions || parsed || [];
          
          for (const q of questions) {
            if (q.question && q.options && Array.isArray(q.options)) {
              // Support both formats: correctAnswer (index) and correct_answer (text)
              let correctAnswerIndex: number;
              
              if (typeof q.correctAnswer === "number") {
                correctAnswerIndex = q.correctAnswer;
              } else if (typeof q.correct_answer === "string") {
                // Find the index of the correct answer text in options
                correctAnswerIndex = q.options.findIndex(
                  (opt: string) => opt === q.correct_answer
                );
                if (correctAnswerIndex === -1) correctAnswerIndex = 0;
              } else {
                continue; // Skip invalid question
              }

              allQuestions.push({
                question: q.question,
                options: q.options,
                correctAnswer: correctAnswerIndex,
                sourceTitle: entry.session?.title || entry.team_session?.title || undefined,
              });
            }
          }
        } catch {
          // Skip invalid quiz data
        }
      }

      if (allQuestions.length < params.questionCount) {
        throw new Error(`Not enough questions. Have ${allQuestions.length}, need ${params.questionCount}`);
      }

      // Shuffle and pick random questions
      const shuffled = allQuestions.sort(() => Math.random() - 0.5);
      const selectedQuestions = shuffled.slice(0, params.questionCount);

      const insertData = {
        team_id: teamId,
        title: params.title,
        mode: params.mode,
        created_by: user.id,
        question_count: params.questionCount,
        time_per_question: params.timePerQuestion,
        questions: selectedQuestions as unknown,
      };

      const { data, error } = await supabase
        .from("student_team_quiz_battles")
        .insert(insertData as never)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-quiz-battles", teamId] });
      toast.success(t("studyHub.teams.quizBattle.battleCreated"));
    },
    onError: (error: Error) => {
      toast.error(error.message || t("studyHub.teams.quizBattle.createError"));
    },
  });

  return {
    // Quiz pool
    quizPool: quizPoolQuery.data || [],
    isLoadingPool: quizPoolQuery.isLoading,
    userSessions: userSessionsQuery.data || [],
    addToPool: addToPoolMutation.mutate,
    removeFromPool: removeFromPoolMutation.mutate,

    // Battles
    battles: battlesQuery.data || [],
    isLoadingBattles: battlesQuery.isLoading,
    createBattle: createBattleMutation.mutateAsync,
    isCreatingBattle: createBattleMutation.isPending,

    // Leaderboard
    leaderboard: leaderboardQuery.data || [],
    isLoadingLeaderboard: leaderboardQuery.isLoading,

    // Achievements
    achievements: achievementsQuery.data || [],
    isLoadingAchievements: achievementsQuery.isLoading,

    // Computed
    totalQuestionsInPool: (quizPoolQuery.data || []).reduce((acc, entry) => {
      const quizData = entry.session?.quiz || entry.team_session?.quiz;
      if (!quizData) return acc;
      try {
        const parsed = typeof quizData === "string" ? JSON.parse(quizData) : quizData;
        const questions = parsed.questions || parsed || [];
        // Count only valid questions
        const validCount = Array.isArray(questions) 
          ? questions.filter((q: { question?: unknown; options?: unknown }) => 
              q.question && q.options
            ).length 
          : 0;
        return acc + validCount;
      } catch {
        return acc;
      }
    }, 0),
  };
}

// Separate hook for active battle gameplay
export function useQuizBattleGame(battleId: string | undefined) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isAnswered, setIsAnswered] = useState(false);

  // Fetch battle details
  const battleQuery = useQuery({
    queryKey: ["quiz-battle", battleId],
    queryFn: async () => {
      if (!battleId) return null;

      const { data, error } = await supabase
        .from("student_team_quiz_battles")
        .select("*")
        .eq("id", battleId)
        .single();

      if (error) throw error;
      return data as QuizBattle;
    },
    enabled: !!battleId,
  });

  // Fetch participants
  const participantsQuery = useQuery({
    queryKey: ["quiz-battle-participants", battleId],
    queryFn: async () => {
      if (!battleId) return [];

      const { data, error } = await supabase
        .from("student_team_quiz_participants")
        .select("*")
        .eq("battle_id", battleId)
        .order("score", { ascending: false });

      if (error) throw error;

      if (!data?.length) return [];

      const userIds = data.map(p => p.user_id);
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, full_name, avatar_url")
        .in("user_id", userIds);

      const profileMap = new Map((profiles || []).map(p => [p.user_id, p]));

      return data.map(p => ({
        ...p,
        profile: profileMap.get(p.user_id),
      })) as QuizParticipant[];
    },
    enabled: !!battleId,
    refetchInterval: battleQuery.data?.status === "in_progress" ? 1000 : false,
  });

  // Join battle
  const joinBattleMutation = useMutation({
    mutationFn: async () => {
      if (!battleId || !user?.id) throw new Error("Not ready");

      const { error } = await supabase
        .from("student_team_quiz_participants")
        .insert({
          battle_id: battleId,
          user_id: user.id,
        });

      if (error && !error.message.includes("duplicate")) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quiz-battle-participants", battleId] });
    },
  });

  // Start battle (creator only)
  const startBattleMutation = useMutation({
    mutationFn: async () => {
      if (!battleId) throw new Error("Not ready");

      const { error } = await supabase
        .from("student_team_quiz_battles")
        .update({
          status: "in_progress",
          started_at: new Date().toISOString(),
        })
        .eq("id", battleId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quiz-battle", battleId] });
      setCurrentQuestionIndex(0);
      setTimeLeft(battleQuery.data?.time_per_question || 15);
    },
  });

  // Submit answer
  const submitAnswerMutation = useMutation({
    mutationFn: async (params: { answer: number; timeMs: number }) => {
      if (!battleId || !user?.id || !battleQuery.data?.questions) throw new Error("Not ready");

      const currentQuestion = battleQuery.data.questions[currentQuestionIndex];
      const isCorrect = params.answer === currentQuestion.correctAnswer;

      // Get current participant data
      const participant = participantsQuery.data?.find(p => p.user_id === user.id);
      if (!participant) throw new Error("Not a participant");

      const newStreak = isCorrect ? participant.current_streak + 1 : 0;
      const streakBonus = isCorrect && newStreak >= 3 ? Math.floor(newStreak / 3) * 50 : 0;
      const baseScore = isCorrect ? 100 : 0;
      const timeBonus = isCorrect ? Math.floor((params.timeMs < 5000 ? 50 : 0)) : 0;

      const existingAnswers = Array.isArray(participant.answers) ? participant.answers : [];
      const newAnswers = [
        ...existingAnswers,
        {
          question_index: currentQuestionIndex,
          answer: params.answer,
          correct: isCorrect,
          time_ms: params.timeMs,
        },
      ];

      const { error } = await supabase
        .from("student_team_quiz_participants")
        .update({
          score: participant.score + baseScore + streakBonus + timeBonus,
          streak_bonus: participant.streak_bonus + streakBonus,
          current_streak: newStreak,
          max_streak: Math.max(participant.max_streak, newStreak),
          answers: newAnswers,
          finished_at: currentQuestionIndex === (battleQuery.data?.question_count || 10) - 1
            ? new Date().toISOString()
            : null,
        })
        .eq("id", participant.id);

      if (error) throw error;
      return { isCorrect, streakBonus, timeBonus };
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["quiz-battle-participants", battleId] });
      setIsAnswered(true);
      
      if (result.isCorrect) {
        if (result.streakBonus > 0) {
          toast.success(`+${100 + result.streakBonus + result.timeBonus} 🔥`);
        } else {
          toast.success("+100 ✅");
        }
      }
    },
  });

  // Timer effect
  useEffect(() => {
    if (battleQuery.data?.status !== "in_progress" || isAnswered) return;

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          // Auto-submit wrong answer on timeout
          submitAnswerMutation.mutate({ answer: -1, timeMs: battleQuery.data?.time_per_question * 1000 || 15000 });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [battleQuery.data?.status, isAnswered, currentQuestionIndex]);

  // Move to next question
  const nextQuestion = useCallback(() => {
    const questions = battleQuery.data?.questions;
    if (!questions || !Array.isArray(questions)) return;
    
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setTimeLeft(battleQuery.data?.time_per_question || 15);
      setIsAnswered(false);
    }
  }, [currentQuestionIndex, battleQuery.data]);

  // Subscribe to realtime updates
  useEffect(() => {
    if (!battleId) return;

    const channel = supabase
      .channel(`quiz-battle-${battleId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "student_team_quiz_battles",
          filter: `id=eq.${battleId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["quiz-battle", battleId] });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "student_team_quiz_participants",
          filter: `battle_id=eq.${battleId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["quiz-battle-participants", battleId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [battleId, queryClient]);

  const myParticipant = participantsQuery.data?.find(p => p.user_id === user?.id);
  const currentQuestion = battleQuery.data?.questions?.[currentQuestionIndex];

  return {
    battle: battleQuery.data,
    isLoading: battleQuery.isLoading,
    participants: participantsQuery.data || [],
    myParticipant,
    
    // Game state
    currentQuestionIndex,
    currentQuestion,
    timeLeft,
    isAnswered,
    
    // Actions
    joinBattle: joinBattleMutation.mutate,
    startBattle: startBattleMutation.mutate,
    submitAnswer: submitAnswerMutation.mutate,
    nextQuestion,
    
    isJoining: joinBattleMutation.isPending,
    isStarting: startBattleMutation.isPending,
    isSubmitting: submitAnswerMutation.isPending,
  };
}
