import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAuth } from "@/hooks/useAuth";
import { WelcomeDialog } from "@/components/dashboard/WelcomeDialog";
import { useHeader } from "@/contexts/HeaderContext";
import { StudentQuickTools, StudentStudyTools } from "@/components/student/dashboard";

import { StudentStreakBadge } from "@/components/student/dashboard/StudentStreakBadge";
import { StudentRecommendations } from "@/components/student/dashboard/StudentRecommendations";
import { StudentQuickNotes } from "@/components/student/dashboard/StudentQuickNotes";
import { StudentImportantDates } from "@/components/student/dashboard/StudentImportantDates";
import { StudentCalendar } from "@/components/student/calendar";
import {
  useRecentStudentSessions,
  useStudentContentSummary,
} from "@/hooks/useStudentDashboardData";
import { useStudentStreak } from "@/hooks/useStudentStreak";
import { useStudentRecommendations } from "@/hooks/useStudentRecommendations";

const StudentDashboardHome = () => {
  const { t } = useTranslation();
  const { displayName, loading: profileLoading } = useUserProfile();
  const { user } = useAuth();
  const { setLeftContent, setRightContent } = useHeader();

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('dashboard.greeting.morning');
    if (hour < 17) return t('dashboard.greeting.afternoon');
    return t('dashboard.greeting.evening');
  };

  // Fetch student-specific data
  const { data: recentSessions, isLoading: sessionsLoading } = useRecentStudentSessions(user?.id);
  const { data: contentSummary } = useStudentContentSummary(user?.id);
  const { data: streakData, isLoading: streakLoading } = useStudentStreak(user?.id);
  const { data: recommendations, isLoading: recommendationsLoading } = useStudentRecommendations(user?.id);

  // Inject welcome greeting into header left side - use light text for dark header
  useEffect(() => {
    setLeftContent(
      <div>
        <h1 className="text-lg font-medium text-[#E8F5F0]">
          {getGreeting()}, {profileLoading ? "..." : displayName}
        </h1>
        <p className="text-sm text-[#A0B8B0]">{t('studentDashboard.subtitle')}</p>
      </div>
    );
    return () => setLeftContent(null);
  }, [profileLoading, displayName, t, setLeftContent]);

  // Inject streak badge into header right side
  useEffect(() => {
    setRightContent(
      <StudentStreakBadge 
        streak={streakData?.streak || 0} 
        isActiveToday={streakData?.isActiveToday || false}
        isLoading={streakLoading}
        isNewMilestone={streakData?.isNewMilestone || false}
        currentMilestone={streakData?.currentMilestone || null}
      />
    );
    return () => setRightContent(null);
  }, [streakData, streakLoading, setRightContent]);

  return (
    <>
      <WelcomeDialog userName={displayName} />
      <div className="space-y-8" data-tutorial="dashboard-overview">
        {/* Quick Tools - Action rows and Archive */}
        <StudentQuickTools 
          contentSummary={contentSummary} 
          recentSessions={recentSessions}
          isLoadingSessions={sessionsLoading}
        />

        {/* Divider */}
        <div className="border-t border-border" />

        {/* Study Tools & Recommendations - Side by side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <StudentStudyTools contentSummary={contentSummary} />
          <StudentRecommendations 
            recommendations={recommendations || []} 
            isLoading={recommendationsLoading} 
          />
        </div>

        {/* Divider */}
        <div className="border-t border-border" />

        {/* Quick Notes & Important Dates - Side by side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <StudentQuickNotes />
          <StudentImportantDates />
        </div>

        {/* Divider */}
        <div className="border-t border-border" />

        {/* Calendar */}
        <StudentCalendar />
      </div>
    </>
  );
};

export default StudentDashboardHome;
