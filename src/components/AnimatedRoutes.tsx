import { Routes, Route, useLocation } from "react-router-dom";
import ProtectedRoute from "@/components/ProtectedRoute";
import { DashboardRedirect } from "@/components/DashboardRedirect";
import SuperAdminRoute from "@/components/SuperAdminRoute";
import OrgAdminRoute from "@/components/OrgAdminRoute";

// Pages
// PersonaSelector removed - now using StudentLanding directly
import StudentLanding from "@/pages/StudentLanding";
import StudentDemo from "@/pages/StudentDemo";
import Sikkerhet from "@/pages/Sikkerhet";
import Abonnementer from "@/pages/Abonnementer";
import OmOss from "@/pages/OmOss";
import Kontakt from "@/pages/Kontakt";
import Cookies from "@/pages/Cookies";
import Auth from "@/pages/Auth";
import ResetPassword from "@/pages/ResetPassword";
import AdminLogin from "@/pages/AdminLogin";
import GetStarted from "@/pages/GetStarted";
import DashboardLayout from "@/pages/DashboardLayout";
import StudentDashboardHome from "@/pages/StudentDashboardHome";
import FlashcardsHub from "@/pages/FlashcardsHub";
import QuizHub from "@/pages/QuizHub";
import NewStudentSession from "@/pages/NewStudentSession";
import StudentArchive from "@/pages/StudentArchive";
import StudentSessionView from "@/pages/StudentSessionView";
import StudentSubjectView from "@/pages/StudentSubjectView";
import StudentManualNote from "@/pages/StudentManualNote";
import StudentNoteEditor from "@/pages/StudentNoteEditor";
import StudentDocumentLibrary from "@/pages/StudentDocumentLibrary";
import StudentDocumentView from "@/pages/StudentDocumentView";
import StudentTeams from "@/pages/StudentTeams";
import StudentTeamView from "@/pages/StudentTeamView";
import TeamInvitePage from "@/pages/TeamInvitePage";
import StudentPrivacy from "@/pages/StudentPrivacy";
import StudentTerms from "@/pages/StudentTerms";
import FAQ from "@/pages/FAQ";
import Sprak from "@/pages/Sprak";
import SettingsLayout from "@/pages/settings/SettingsLayout";
import ProfileSettings from "@/pages/settings/ProfileSettings";
import SubscriptionSettings from "@/pages/settings/SubscriptionSettings";
import SecuritySettings from "@/pages/settings/SecuritySettings";
import NotificationSettings from "@/pages/settings/NotificationSettings";
import AppearanceSettings from "@/pages/settings/AppearanceSettings";
import SupportSettings from "@/pages/settings/SupportSettings";
import SuperAdminLayout from "@/pages/SuperAdminLayout";
import SuperAdminHome from "@/pages/superadmin/SuperAdminHome";
import SuperAdminOrganizations from "@/pages/superadmin/SuperAdminOrganizations";
import SuperAdminInvoices from "@/pages/superadmin/SuperAdminInvoices";
import SuperAdminSupportCenter from "@/pages/superadmin/SuperAdminSupportCenter";
import SuperAdminTickets from "@/pages/superadmin/SuperAdminTickets";
import SuperAdminEmailLogs from "@/pages/superadmin/SuperAdminEmailLogs";
import SuperAdminStaff from "@/pages/superadmin/SuperAdminStaff";
import SuperAdminPricing from "@/pages/superadmin/SuperAdminPricing";
import SuperAdminLanguages from "@/pages/superadmin/SuperAdminLanguages";
import SuperAdminReports from "@/pages/superadmin/SuperAdminReports";
import OrganizationDetail from "@/pages/OrganizationDetail";
import OrganizationChildren from "@/pages/superadmin/OrganizationChildren";
import OrgAdminLayout from "@/pages/OrgAdminLayout";
import OrgAdminHome from "@/pages/orgadmin/OrgAdminHome";
import OrgAdminMembers from "@/pages/orgadmin/OrgAdminMembers";
import OrgAdminInvoices from "@/pages/orgadmin/OrgAdminInvoices";
import OrgAdminSubscriptions from "@/pages/orgadmin/OrgAdminSubscriptions";
import OrgAdminSettings from "@/pages/orgadmin/OrgAdminSettings";
import NotFound from "@/pages/NotFound";

export const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <div key={location.pathname} className="animate-fade-in">
      <Routes location={location}>
        {/* Root - Redirect to student landing */}
        <Route path="/" element={<StudentLanding />} />
        
        {/* Student landing pages */}
        <Route path="/student" element={<StudentLanding />} />
        <Route path="/student/demo" element={<StudentDemo />} />
        
        {/* Student subpages */}
        <Route path="/student/sikkerhet" element={<Sikkerhet />} />
        <Route path="/student/abonnementer" element={<Abonnementer />} />
        <Route path="/student/personvern" element={<StudentPrivacy />} />
        <Route path="/student/vilkar" element={<StudentTerms />} />
        
        {/* Shared pages */}
        <Route path="/om-oss" element={<OmOss />} />
        <Route path="/kontakt" element={<Kontakt />} />
        <Route path="/cookies" element={<Cookies />} />
        
        {/* Legacy routes - redirect for backwards compatibility */}
        <Route path="/sikkerhet" element={<Sikkerhet />} />
        <Route path="/abonnementer" element={<Abonnementer />} />
        
        {/* Auth routes */}
        <Route path="/auth" element={<Auth />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/kom-i-gang" element={<GetStarted />} />
        <Route path="/team-invite" element={<TeamInvitePage />} />
        
        {/* Student dashboard routes */}
        <Route 
          path="/student/dashboard" 
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<StudentDashboardHome />} />
          <Route path="new" element={<NewStudentSession />} />
          <Route path="archive" element={<StudentArchive />} />
          <Route path="archive/subject/:subjectName" element={<StudentSubjectView />} />
          <Route path="archive/:id" element={<StudentSessionView />} />
          <Route path="note/new" element={<StudentManualNote />} />
          <Route path="note/edit/:id" element={<StudentNoteEditor />} />
          <Route path="upload" element={<StudentDocumentLibrary />} />
          <Route path="document/:id" element={<StudentDocumentView />} />
          <Route path="flashcards" element={<FlashcardsHub />} />
          <Route path="quiz" element={<QuizHub />} />
          <Route path="teams" element={<StudentTeams />} />
          <Route path="teams/:teamId" element={<StudentTeamView />} />
          <Route path="sprak" element={<Sprak />} />
          <Route path="faq" element={<FAQ />} />
          <Route path="settings" element={<SettingsLayout />}>
            <Route index element={<ProfileSettings />} />
            <Route path="profile" element={<ProfileSettings />} />
            <Route path="subscription" element={<SubscriptionSettings />} />
            <Route path="security" element={<SecuritySettings />} />
            <Route path="notifications" element={<NotificationSettings />} />
            <Route path="appearance" element={<AppearanceSettings />} />
            <Route path="support" element={<SupportSettings />} />
          </Route>
        </Route>
        
        {/* Legacy dashboard route - redirects to student dashboard */}
        <Route 
          path="/dashboard/*" 
          element={
            <ProtectedRoute>
              <DashboardRedirect />
            </ProtectedRoute>
          }
        />
        
        {/* SuperAdmin routes */}
        <Route
          path="/superadmin"
          element={
            <SuperAdminRoute>
              <SuperAdminLayout />
            </SuperAdminRoute>
          }
        >
          <Route index element={<SuperAdminHome />} />
          <Route path="organizations" element={<SuperAdminOrganizations />} />
          <Route path="organizations/:id" element={<OrganizationDetail />} />
          <Route path="organizations/:id/children" element={<OrganizationChildren />} />
          <Route path="invoices" element={<SuperAdminInvoices />} />
          <Route path="support" element={<SuperAdminSupportCenter />} />
          <Route path="tickets" element={<SuperAdminTickets />} />
          <Route path="email-logs" element={<SuperAdminEmailLogs />} />
          <Route path="staff" element={<SuperAdminStaff />} />
          <Route path="pricing" element={<SuperAdminPricing />} />
          <Route path="languages" element={<SuperAdminLanguages />} />
          <Route path="reports" element={<SuperAdminReports />} />
        </Route>

        {/* Org Admin routes */}
        <Route
          path="/org-admin"
          element={
            <OrgAdminRoute>
              <OrgAdminLayout />
            </OrgAdminRoute>
          }
        >
          <Route index element={<OrgAdminHome />} />
          <Route path="members" element={<OrgAdminMembers />} />
          <Route path="invoices" element={<OrgAdminInvoices />} />
          <Route path="subscriptions" element={<OrgAdminSubscriptions />} />
          <Route path="settings" element={<OrgAdminSettings />} />
        </Route>
        
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
};
