import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { subDays, subMonths } from "date-fns";

export const useStudentStats = (userId: string | undefined) => {
  return useQuery({
    queryKey: ['student-dashboard-stats', userId],
    queryFn: async () => {
      if (!userId) return null;
      
      const thisWeekStart = subDays(new Date(), 7);
      const thisMonthStart = subMonths(new Date(), 1);

      // Get all sessions for the user
      const { data: allSessions } = await supabase
        .from('student_sessions')
        .select('id, session_id, lecture_notes, flashcards, quiz, glossary, group_work, study_technique, study_group, created_at, is_completed')
        .eq('user_id', userId);

      // Filter to main sessions only
      const mainSessions = allSessions?.filter(s => s.id === s.session_id) || [];
      
      // Sessions this week
      const weekSessions = mainSessions.filter(s => 
        new Date(s.created_at) >= thisWeekStart
      );

      // Sessions this month
      const monthSessions = mainSessions.filter(s => 
        new Date(s.created_at) >= thisMonthStart
      );

      // Count generated content types
      let lectureNotesCount = 0;
      let flashcardsCount = 0;
      let quizCount = 0;
      let glossaryCount = 0;

      mainSessions.forEach(s => {
        if (s.lecture_notes && s.lecture_notes.length > 50) lectureNotesCount++;
        if (s.flashcards) flashcardsCount++;
        if (s.quiz && s.quiz.length > 50) quizCount++;
        if (s.glossary && s.glossary.length > 50) glossaryCount++;
      });

      // Estimate study time saved (15 min per session)
      const timeSavedMinutes = mainSessions.length * 15;
      const hours = Math.floor(timeSavedMinutes / 60);
      const minutes = timeSavedMinutes % 60;

      return {
        totalSessions: mainSessions.length,
        sessionsThisWeek: weekSessions.length,
        sessionsThisMonth: monthSessions.length,
        lectureNotesCount,
        flashcardsCount,
        quizCount,
        glossaryCount,
        timeSaved: timeSavedMinutes > 0 ? `${hours}t ${minutes}m` : "0t",
      };
    },
    enabled: !!userId,
  });
};

export const useRecentStudentSessions = (userId: string | undefined) => {
  return useQuery({
    queryKey: ['student-recent-sessions', userId],
    queryFn: async () => {
      if (!userId) return [];
      
      const { data, error } = await supabase
        .from('student_sessions')
        .select('id, session_id, title, lecture_notes, flashcards, quiz, glossary, group_work, study_technique, study_group, created_at, is_completed')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) {
        console.error('Error fetching recent sessions:', error);
        return [];
      }

      // Filter to main sessions with content
      const mainSessions = data?.filter(s => {
        const isMainRow = s.id === s.session_id;
        if (!isMainRow) return false;
        
        const hasContent = 
          (s.lecture_notes && s.lecture_notes.length > 50) ||
          (s.flashcards) ||
          (s.quiz && s.quiz.length > 50) ||
          (s.glossary && s.glossary.length > 50);
        
        return hasContent || s.is_completed;
      }) || [];

      return mainSessions.slice(0, 5);
    },
    enabled: !!userId,
  });
};

export const useStudentContentSummary = (userId: string | undefined) => {
  return useQuery({
    queryKey: ['student-content-summary', userId],
    queryFn: async () => {
      if (!userId) return null;
      
      const { data } = await supabase
        .from('student_sessions')
        .select('id, session_id, flashcards, quiz')
        .eq('user_id', userId);

      const mainSessions = data?.filter(s => s.id === s.session_id) || [];
      
      let totalFlashcards = 0;
      let totalQuizQuestions = 0;
      let flashcardDecks = 0;
      let quizDecks = 0;

      mainSessions.forEach(s => {
        if (s.flashcards) {
          try {
            let cards = typeof s.flashcards === 'string' 
              ? JSON.parse(s.flashcards) 
              : s.flashcards;
            
            // Handle wrapped format
            if (cards && typeof cards === 'object' && !Array.isArray(cards)) {
              if (Array.isArray(cards.flashcards)) cards = cards.flashcards;
              else if (Array.isArray(cards.cards)) cards = cards.cards;
            }
            
            if (Array.isArray(cards) && cards.length > 0) {
              totalFlashcards += cards.length;
              flashcardDecks++;
            }
          } catch {
            // Ignore parse errors
          }
        }
        if (s.quiz && String(s.quiz).length > 10) {
          try {
            const quizData = typeof s.quiz === 'string' ? JSON.parse(s.quiz) : s.quiz;
            let questions = quizData;
            
            // Handle wrapped format: { questions: [...] }
            if (quizData && typeof quizData === 'object' && !Array.isArray(quizData)) {
              if (Array.isArray(quizData.questions)) {
                questions = quizData.questions;
              } else if (Array.isArray(quizData.quiz)) {
                questions = quizData.quiz;
              }
            }
            
            if (Array.isArray(questions) && questions.length > 0) {
              totalQuizQuestions += questions.length;
              quizDecks++;
            }
          } catch {
            // Ignore parse errors
          }
        }
      });

      return {
        totalFlashcards,
        totalQuizQuestions,
        flashcardDecks,
        quizDecks,
        sessionsWithContent: mainSessions.length,
      };
    },
    enabled: !!userId,
  });
};
