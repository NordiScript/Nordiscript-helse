import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Recommendation {
  id: string;
  type: 'flashcards' | 'quiz' | 'notes' | 'glossary' | 'manual_notes';
  sessionId: string;
  sessionTitle: string | null;
  sessionDate: string;
  count?: number;
  unseenCount?: number;
  daysSinceLastUse?: number;
  priority: 'high' | 'medium' | 'low';
}

// Calculate days since a date
const daysSince = (dateString: string): number => {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = now.getTime() - date.getTime();
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
};

export const useStudentRecommendations = (userId: string | undefined) => {
  return useQuery({
    queryKey: ['student-recommendations', userId],
    queryFn: async (): Promise<Recommendation[]> => {
      if (!userId) return [];

      // Fetch sessions, flashcard progress, and quiz progress in parallel
      const [sessionsResult, flashcardProgressResult, quizProgressResult] = await Promise.all([
        supabase
          .from('student_sessions')
          .select('id, session_id, title, lecture_notes, flashcards, quiz, glossary, note_type, created_at, updated_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(30),
        supabase
          .from('student_flashcard_progress')
          .select('session_id, card_index, is_mastered, last_seen_at')
          .eq('user_id', userId),
        supabase
          .from('student_quiz_progress')
          .select('session_id, last_attempted_at, best_score, total_questions')
          .eq('user_id', userId)
      ]);

      const sessions = sessionsResult.data || [];
      const flashcardProgressData = flashcardProgressResult.data || [];
      const quizProgressData = quizProgressResult.data || [];

      // Create maps for flashcard progress
      const flashcardsBySession = new Map<string, { 
        seenCount: number; 
        masteredCount: number; 
        lastSeen: Date | null;
      }>();
      
      flashcardProgressData.forEach(p => {
        const existing = flashcardsBySession.get(p.session_id) || { 
          seenCount: 0, 
          masteredCount: 0, 
          lastSeen: null 
        };
        existing.seenCount++;
        if (p.is_mastered) existing.masteredCount++;
        const seenDate = new Date(p.last_seen_at);
        if (!existing.lastSeen || seenDate > existing.lastSeen) {
          existing.lastSeen = seenDate;
        }
        flashcardsBySession.set(p.session_id, existing);
      });

      // Create map for quiz progress
      const quizBySession = new Map<string, {
        lastAttempted: Date;
        bestScore: number | null;
        totalQuestions: number | null;
      }>();
      
      quizProgressData.forEach(p => {
        quizBySession.set(p.session_id, {
          lastAttempted: new Date(p.last_attempted_at),
          bestScore: p.best_score,
          totalQuestions: p.total_questions,
        });
      });

      // Filter to main sessions only
      const mainSessions = sessions.filter(s => s.id === s.session_id);
      const recommendations: Recommendation[] = [];

      for (const session of mainSessions) {
        // Use session title or pass null to let UI handle fallback with i18n
        const sessionTitle = session.title || null;
        const sessionDate = session.created_at;
        const flashcardProgress = flashcardsBySession.get(session.id);
        const quizProgress = quizBySession.get(session.id);
        
        // Check if this is a manual note
        const isManualNote = session.note_type === 'manual' || 
          (session.note_type && session.note_type.includes('manual'));

        // Check for flashcards
        if (session.flashcards) {
          try {
            let cards = typeof session.flashcards === 'string' 
              ? JSON.parse(session.flashcards) 
              : session.flashcards;

            // Handle wrapped format
            if (cards && typeof cards === 'object' && !Array.isArray(cards)) {
              if (Array.isArray(cards.flashcards)) cards = cards.flashcards;
              else if (Array.isArray(cards.cards)) cards = cards.cards;
            }

            if (Array.isArray(cards) && cards.length > 0) {
              const totalCards = cards.length;
              const seenCount = flashcardProgress?.seenCount || 0;
              const masteredCount = flashcardProgress?.masteredCount || 0;
              const unseenCount = totalCards - seenCount;
              const unmasteredCount = totalCards - masteredCount;
              
              // Calculate days since last review
              let daysSinceReview: number | null = null;
              if (flashcardProgress?.lastSeen) {
                daysSinceReview = daysSince(flashcardProgress.lastSeen.toISOString());
              }

              // Recommend if: never used, has unseen cards, or hasn't been reviewed in 3+ days
              const shouldRecommend = 
                unseenCount > 0 || 
                unmasteredCount > 0 ||
                (daysSinceReview !== null && daysSinceReview >= 3);

              if (shouldRecommend) {
                // Priority based on time and unseen cards
                let priority: 'high' | 'medium' | 'low' = 'low';
                if (unseenCount > 5 || (daysSinceReview !== null && daysSinceReview >= 7)) {
                  priority = 'high';
                } else if (unseenCount > 0 || (daysSinceReview !== null && daysSinceReview >= 3)) {
                  priority = 'medium';
                }

                recommendations.push({
                  id: `flashcards-${session.id}`,
                  type: 'flashcards',
                  sessionId: session.id,
                  sessionTitle,
                  sessionDate,
                  count: totalCards,
                  unseenCount: unseenCount > 0 ? unseenCount : unmasteredCount,
                  daysSinceLastUse: daysSinceReview ?? undefined,
                  priority,
                });
              }
            }
          } catch {
            // Ignore parse errors
          }
        }

        // Check for quiz
        if (session.quiz && String(session.quiz).length > 10) {
          try {
            const quizData = typeof session.quiz === 'string' ? JSON.parse(session.quiz) : session.quiz;
            let questions = quizData;

            if (quizData && typeof quizData === 'object' && !Array.isArray(quizData)) {
              if (Array.isArray(quizData.questions)) questions = quizData.questions;
              else if (Array.isArray(quizData.quiz)) questions = quizData.quiz;
            }

            if (Array.isArray(questions) && questions.length > 0) {
              // Calculate days since last quiz attempt
              let daysSinceQuiz: number | null = null;
              if (quizProgress?.lastAttempted) {
                daysSinceQuiz = daysSince(quizProgress.lastAttempted.toISOString());
              }

              // Recommend if: never attempted, or hasn't been taken in 5+ days
              const neverAttempted = !quizProgress;
              const shouldRecommend = neverAttempted || (daysSinceQuiz !== null && daysSinceQuiz >= 5);

              if (shouldRecommend) {
                // Priority based on time and attempts
                let priority: 'high' | 'medium' | 'low' = 'low';
                if (neverAttempted) {
                  priority = 'high';
                } else if (daysSinceQuiz !== null && daysSinceQuiz >= 7) {
                  priority = 'high';
                } else if (daysSinceQuiz !== null && daysSinceQuiz >= 5) {
                  priority = 'medium';
                }

                recommendations.push({
                  id: `quiz-${session.id}`,
                  type: 'quiz',
                  sessionId: session.id,
                  sessionTitle,
                  sessionDate,
                  count: questions.length,
                  daysSinceLastUse: daysSinceQuiz ?? undefined,
                  priority,
                });
              }
            }
          } catch {
            // Ignore parse errors
          }
        }

        // Check for manual notes - use updated_at to track last interaction
        if (isManualNote && session.lecture_notes && session.lecture_notes.length > 50) {
          // Use updated_at as proxy for when user last worked on the note
          const lastWorkedOn = session.updated_at || session.created_at;
          const daysSinceLastWork = daysSince(lastWorkedOn);
          
          // Recommend reviewing manual notes if it's been 3+ days since last edit
          if (daysSinceLastWork >= 3) {
            let priority: 'high' | 'medium' | 'low' = 'low';
            if (daysSinceLastWork >= 10) {
              priority = 'high';
            } else if (daysSinceLastWork >= 5) {
              priority = 'medium';
            }

            recommendations.push({
              id: `manual_notes-${session.id}`,
              type: 'manual_notes',
              sessionId: session.id,
              sessionTitle,
              sessionDate,
              daysSinceLastUse: daysSinceLastWork,
              priority,
            });
          }
        }
        // Check for lecture notes (transcribed) that haven't been reviewed
        else if (!isManualNote && session.lecture_notes && session.lecture_notes.length > 100) {
          // Use updated_at if available, otherwise created_at
          const lastInteraction = session.updated_at || session.created_at;
          const daysSinceInteraction = daysSince(lastInteraction);
          
          // Recommend reviewing notes if session is 5+ days old
          if (daysSinceInteraction >= 5) {
            let priority: 'high' | 'medium' | 'low' = 'low';
            if (daysSinceInteraction >= 14) {
              priority = 'high';
            } else if (daysSinceInteraction >= 7) {
              priority = 'medium';
            }

            recommendations.push({
              id: `notes-${session.id}`,
              type: 'notes',
              sessionId: session.id,
              sessionTitle,
              sessionDate,
              daysSinceLastUse: daysSinceInteraction,
              priority,
            });
          }
        }

        // Check for glossary that hasn't been reviewed
        if (session.glossary && session.glossary.length > 50) {
          const lastInteraction = session.updated_at || session.created_at;
          const daysSinceInteraction = daysSince(lastInteraction);
          
          // Recommend reviewing glossary if session is 4+ days old
          if (daysSinceInteraction >= 4) {
            let priority: 'high' | 'medium' | 'low' = 'low';
            if (daysSinceInteraction >= 10) {
              priority = 'high';
            } else if (daysSinceInteraction >= 6) {
              priority = 'medium';
            }

            recommendations.push({
              id: `glossary-${session.id}`,
              type: 'glossary',
              sessionId: session.id,
              sessionTitle,
              sessionDate,
              daysSinceLastUse: daysSinceInteraction,
              priority,
            });
          }
        }
      }

      // Sort by priority and limit to top 5 for better study planning
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return recommendations
        .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
        .slice(0, 5);
    },
    enabled: !!userId,
  });
};
