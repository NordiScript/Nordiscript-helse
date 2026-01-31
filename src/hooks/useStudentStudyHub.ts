import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { Flashcard } from "@/components/student/tabs/FlashcardsTab";
import type { QuizQuestion } from "@/components/student/tabs/InteractiveQuiz";
import { parseQuizQuestions } from "@/components/student/tabs/InteractiveQuiz";

export interface FlashcardDeck {
  sessionId: string;
  title: string;
  createdAt: string;
  cards: Flashcard[];
}

export interface QuizDeck {
  sessionId: string;
  title: string;
  createdAt: string;
  questions: QuizQuestion[];
}

function parseFlashcards(flashcardsData: unknown): Flashcard[] {
  if (!flashcardsData) return [];
  
  let data = flashcardsData;
  
  // Parse if string
  if (typeof data === "string") {
    try {
      data = JSON.parse(data);
    } catch {
      return [];
    }
  }
  
  // Handle wrapped format: { flashcards: [...] }
  if (data && typeof data === "object" && !Array.isArray(data)) {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.flashcards)) {
      data = obj.flashcards;
    } else if (Array.isArray(obj.cards)) {
      data = obj.cards;
    }
  }
  
  if (!Array.isArray(data)) return [];
  
  return (data as Record<string, unknown>[]).map((card, index) => ({
    id: String(card.id || index + 1),
    front: String(card.front || card.question || card.term || ""),
    back: String(card.back || card.answer || card.definition || ""),
  })).filter(card => card.front && card.back);
}

export const useFlashcardDecks = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['flashcard-decks', user?.id],
    queryFn: async (): Promise<FlashcardDeck[]> => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from('student_sessions')
        .select('id, session_id, title, flashcards, created_at')
        .eq('user_id', user.id)
        .not('flashcards', 'is', null)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching flashcard decks:', error);
        return [];
      }
      
      // Filter to main sessions and those with valid flashcards
      const decks: FlashcardDeck[] = [];
      
      for (const session of data || []) {
        if (session.id !== session.session_id) continue;
        
        const cards = parseFlashcards(session.flashcards);
        if (cards.length === 0) continue;
        
        decks.push({
          sessionId: session.id,
          title: session.title || `Forelesning ${new Date(session.created_at).toLocaleDateString('no-NO')}`,
          createdAt: session.created_at,
          cards,
        });
      }
      
      return decks;
    },
    enabled: !!user?.id,
  });
};

export const useQuizDecks = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['quiz-decks', user?.id],
    queryFn: async (): Promise<QuizDeck[]> => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from('student_sessions')
        .select('id, session_id, title, quiz, created_at')
        .eq('user_id', user.id)
        .not('quiz', 'is', null)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching quiz decks:', error);
        return [];
      }
      
      // Filter to main sessions and those with valid quizzes
      const decks: QuizDeck[] = [];
      
      for (const session of data || []) {
        if (session.id !== session.session_id) continue;
        
        const questions = parseQuizQuestions(session.quiz);
        if (questions.length === 0) continue;
        
        decks.push({
          sessionId: session.id,
          title: session.title || `Forelesning ${new Date(session.created_at).toLocaleDateString('no-NO')}`,
          createdAt: session.created_at,
          questions,
        });
      }
      
      return decks;
    },
    enabled: !!user?.id,
  });
};

// Get all flashcards combined for "study all" mode
export const useAllFlashcards = () => {
  const { data: decks } = useFlashcardDecks();
  
  const allCards = decks?.flatMap(deck => 
    deck.cards.map(card => ({
      ...card,
      deckTitle: deck.title,
    }))
  ) || [];
  
  return { allCards, totalDecks: decks?.length || 0 };
};

// Get all quiz questions combined for "mega quiz" mode
export const useAllQuizQuestions = () => {
  const { data: decks } = useQuizDecks();
  
  const allQuestions = decks?.flatMap(deck =>
    deck.questions.map(q => ({
      ...q,
      deckTitle: deck.title,
    }))
  ) || [];
  
  return { allQuestions, totalDecks: decks?.length || 0 };
};
