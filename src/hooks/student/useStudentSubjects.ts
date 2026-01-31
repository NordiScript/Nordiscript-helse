import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export function useStudentSubjects() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["student-subjects", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      // Fetch subjects from both sources:
      // 1. Managed subjects table (user-created categories)
      // 2. Unique subject_names from sessions
      
      const [managedResult, sessionsResult] = await Promise.all([
        supabase
          .from("student_subjects")
          .select("name")
          .eq("user_id", user.id)
          .order("name"),
        supabase
          .from("student_sessions")
          .select("subject_name")
          .eq("user_id", user.id)
          .not("subject_name", "is", null)
          .order("subject_name")
      ]);
      
      if (managedResult.error) throw managedResult.error;
      if (sessionsResult.error) throw sessionsResult.error;
      
      // Combine and deduplicate
      const managedNames = (managedResult.data || []).map(s => s.name);
      const sessionNames = (sessionsResult.data || []).map(s => s.subject_name).filter(Boolean) as string[];
      
      const uniqueSubjects = [...new Set([...managedNames, ...sessionNames])].sort();
      return uniqueSubjects;
    },
    enabled: !!user?.id,
  });
}

