import { useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, LayoutDashboard, Users, Activity, FolderOpen, Mail, Briefcase } from "lucide-react";
import DocumentsTab from "@/components/organization/DocumentsTab";
import { EmailLogsTab } from "@/components/organization/EmailLogsTab";
import { EnterprisePricingTab } from "@/components/organization/EnterprisePricingTab";
import { useOrganizationDetail, type Profile } from "@/hooks/useOrganizationDetail";
import { OrgDetailHeader } from "@/components/organization/detail/OrgDetailHeader";
import { OverviewTab } from "@/components/organization/detail/OverviewTab";
import { MembersTab } from "@/components/organization/detail/MembersTab";
import { ActivityTab } from "@/components/organization/detail/ActivityTab";
import { OrgDetailDialogs } from "@/components/organization/detail/OrgDetailDialogs";
import { ChildOrgsSection } from "@/components/organization/detail/ChildOrgsSection";
import type { PersonaType } from "@/contexts/PersonaContext";

const OrganizationDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("overview");

  // Dialog states
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAddEmployeeDialogOpen, setIsAddEmployeeDialogOpen] = useState(false);
  const [isInviteUserDialogOpen, setIsInviteUserDialogOpen] = useState(false);
  const [isEditMemberDialogOpen, setIsEditMemberDialogOpen] = useState(false);
  const [isDeleteMemberDialogOpen, setIsDeleteMemberDialogOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Profile | null>(null);
  const [deletingMember, setDeletingMember] = useState<Profile | null>(null);
  const [emailLogsMember, setEmailLogsMember] = useState<Profile | null>(null);
  const [personaConfirmDialog, setPersonaConfirmDialog] = useState<{ open: boolean; persona: PersonaType | null }>({ open: false, persona: null });

  // Form states
  const [editForm, setEditForm] = useState({
    name: "",
    pricing_plan_id: "",
    contract_start_date: "",
    contract_end_date: "",
    billing_address: "",
    status: "Aktiv" as "Aktiv" | "Pauset" | "Oppsagt" | "Churned",
    website: "",
    invoice_email: "",
    invoice_reference: "",
  });

  const [newEmployeeForm, setNewEmployeeForm] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    job_title: "",
  });

  const [editMemberForm, setEditMemberForm] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    job_title: "",
    department: "",
    notes: "",
  });

  // Activity states
  const [activityFilter, setActivityFilter] = useState<"all" | "audit" | "interaction">("all");
  const [newInteraction, setNewInteraction] = useState({ interaction_type: "", description: "" });
  const [employeeSearch, setEmployeeSearch] = useState("");

  const hookData = useOrganizationDetail({ organizationId: id });

  const {
    organization,
    parentOrg,
    childOrgs,
    members,
    memberRoles,
    pricingPlans,
    combinedActivity,
    invoiceStats,
    removedMembers,
    orgLoading,
    membersLoading,
    activityLoading,
    hasAdminAccess,
    isSuperAdmin,
    updateOrgMutation,
    createInteractionMutation,
    createEmployeeMutation,
    linkProfileMutation,
    verifyMemberMutation,
    updateMemberPricingPlanMutation,
    updateMemberPersonaMutation,
    updateOrgPersonaMutation,
    updateMemberMutation,
    deleteMemberMutation,
    restoreMemberMutation,
    setPrimaryContactMutation,
    queryClient,
  } = hookData;

  // Handlers
  const handleOpenEditDialog = () => {
    if (organization) {
      setEditForm({
        name: organization.name || "",
        pricing_plan_id: organization.pricing_plan_id || "",
        contract_start_date: organization.contract_start_date || "",
        contract_end_date: organization.contract_end_date || "",
        billing_address: organization.billing_address || "",
        status: organization.status || "Aktiv",
        website: organization.website || "",
        invoice_email: organization.invoice_email || "",
        invoice_reference: organization.invoice_reference || "",
      });
      setIsEditDialogOpen(true);
    }
  };

  const handleSaveEdit = () => {
    updateOrgMutation.mutate(editForm, {
      onSuccess: () => setIsEditDialogOpen(false),
    });
  };

  const handleOpenEditMember = (member: Profile) => {
    setEditingMember(member);
    setEditMemberForm({
      full_name: member.full_name || "",
      email: member.email || "",
      phone_number: member.phone_number || "",
      job_title: member.job_title || "",
      department: member.department || "",
      notes: member.notes || "",
    });
    setIsEditMemberDialogOpen(true);
  };

  const handleUpdateMember = () => {
    if (editingMember) {
      updateMemberMutation.mutate({
        profileId: editingMember.id,
        ...editMemberForm,
        oldFullName: editingMember.full_name || undefined,
      }, {
        onSuccess: () => {
          setIsEditMemberDialogOpen(false);
          setEditingMember(null);
        },
      });
    }
  };

  const handleDeleteMember = () => {
    if (deletingMember) {
      deleteMemberMutation.mutate(deletingMember, {
        onSuccess: () => {
          setIsDeleteMemberDialogOpen(false);
          setDeletingMember(null);
        },
      });
    }
  };

  const handleConfirmPersonaChange = () => {
    if (personaConfirmDialog.persona) {
      updateOrgPersonaMutation.mutate(personaConfirmDialog.persona, {
        onSuccess: () => setPersonaConfirmDialog({ open: false, persona: null }),
      });
    }
  };

  const handleCreateEmployee = () => {
    createEmployeeMutation.mutate(newEmployeeForm, {
      onSuccess: () => {
        setIsAddEmployeeDialogOpen(false);
        setNewEmployeeForm({ full_name: "", email: "", phone_number: "", job_title: "" });
      },
    });
  };

  const handleAddInteraction = () => {
    if (newInteraction.interaction_type && newInteraction.description) {
      createInteractionMutation.mutate(newInteraction, {
        onSuccess: () => setNewInteraction({ interaction_type: "", description: "" }),
      });
    }
  };

  if (orgLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!organization) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">{t("orgDetail.notFound")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <OrgDetailHeader
        organization={organization}
        childOrgs={childOrgs}
        parentOrg={parentOrg}
      />

      {activeTab === "overview" && <ChildOrgsSection childOrgs={childOrgs} />}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-6 lg:w-auto lg:inline-grid">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <LayoutDashboard className="h-4 w-4" />
            <span className="hidden sm:inline">{t("orgDetail.tabs.overview")}</span>
          </TabsTrigger>
          <TabsTrigger value="members" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">{t("orgDetail.tabs.members")}</span>
          </TabsTrigger>
          <TabsTrigger value="activity" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            <span className="hidden sm:inline">{t("orgDetail.tabs.activity")}</span>
          </TabsTrigger>
          <TabsTrigger value="documents" className="flex items-center gap-2">
            <FolderOpen className="h-4 w-4" />
            <span className="hidden sm:inline">{t("orgDetail.tabs.documents")}</span>
          </TabsTrigger>
          <TabsTrigger value="emails" className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            <span className="hidden sm:inline">{t("orgDetail.tabs.emails")}</span>
          </TabsTrigger>
          <TabsTrigger value="enterprise" className="flex items-center gap-2">
            <Briefcase className="h-4 w-4" />
            <span className="hidden sm:inline">{t("orgDetail.tabs.enterprise")}</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <OverviewTab
            organization={organization}
            members={members}
            invoiceStats={invoiceStats}
            hasAdminAccess={hasAdminAccess}
            isSuperAdmin={isSuperAdmin}
            onEditClick={handleOpenEditDialog}
            onPersonaChange={(persona) => setPersonaConfirmDialog({ open: true, persona })}
            isUpdatingPersona={updateOrgPersonaMutation.isPending}
            personaConfirmDialog={personaConfirmDialog}
            setPersonaConfirmDialog={setPersonaConfirmDialog}
          />
        </TabsContent>

        <TabsContent value="members" className="mt-6">
          <MembersTab
            members={members}
            membersLoading={membersLoading}
            memberRoles={memberRoles}
            pricingPlans={pricingPlans}
            organizationId={organization.id}
            primaryContactId={organization.primary_contact_id}
            hasAdminAccess={hasAdminAccess}
            isSuperAdmin={isSuperAdmin}
            removedMembers={removedMembers}
            onAddEmployee={() => setIsAddEmployeeDialogOpen(true)}
            onInviteUser={() => setIsInviteUserDialogOpen(true)}
            onEditMember={handleOpenEditMember}
            onDeleteMember={(member) => {
              setDeletingMember(member);
              setIsDeleteMemberDialogOpen(true);
            }}
            onViewEmailLogs={setEmailLogsMember}
            onSetPrimaryContact={(memberId) => setPrimaryContactMutation.mutate(memberId)}
            onVerifyMember={(memberId) => verifyMemberMutation.mutate(memberId)}
            onUpdatePricingPlan={(params) => updateMemberPricingPlanMutation.mutate(params)}
            onUpdateMemberPersona={(params) => updateMemberPersonaMutation.mutate(params)}
            onRestoreMember={(profile) => restoreMemberMutation.mutate(profile)}
            employeeSearch={employeeSearch}
            onEmployeeSearchChange={setEmployeeSearch}
            unassignedProfiles={undefined}
            onLinkProfile={(profileId) => linkProfileMutation.mutate(profileId)}
            isSettingPrimaryContact={setPrimaryContactMutation.isPending}
            isVerifying={verifyMemberMutation.isPending}
            isUpdatingPlan={updateMemberPricingPlanMutation.isPending}
            isUpdatingPersona={updateMemberPersonaMutation.isPending}
            isLinkingProfile={linkProfileMutation.isPending}
            isRestoringMember={restoreMemberMutation.isPending}
          />
        </TabsContent>

        <TabsContent value="activity" className="mt-6">
          <ActivityTab
            combinedActivity={combinedActivity}
            activityLoading={activityLoading}
            activityFilter={activityFilter}
            setActivityFilter={setActivityFilter}
            hasAdminAccess={hasAdminAccess}
            newInteraction={newInteraction}
            setNewInteraction={setNewInteraction}
            onAddInteraction={handleAddInteraction}
            isCreatingInteraction={createInteractionMutation.isPending}
          />
        </TabsContent>

        <TabsContent value="documents" className="mt-6">
          <DocumentsTab organizationId={organization.id} hasAdminAccess={hasAdminAccess} />
        </TabsContent>

        <TabsContent value="emails" className="mt-6">
          <EmailLogsTab organizationId={organization.id} />
        </TabsContent>

        <TabsContent value="enterprise" className="mt-6">
          <EnterprisePricingTab organizationId={organization.id} hasAdminAccess={hasAdminAccess} />
        </TabsContent>
      </Tabs>

      <OrgDetailDialogs
        organization={organization}
        organizationId={organization.id}
        pricingPlans={pricingPlans}
        isEditDialogOpen={isEditDialogOpen}
        setIsEditDialogOpen={setIsEditDialogOpen}
        editForm={editForm}
        setEditForm={setEditForm}
        onSaveEdit={handleSaveEdit}
        isUpdatingOrg={updateOrgMutation.isPending}
        isAddEmployeeDialogOpen={isAddEmployeeDialogOpen}
        setIsAddEmployeeDialogOpen={setIsAddEmployeeDialogOpen}
        newEmployeeForm={newEmployeeForm}
        setNewEmployeeForm={setNewEmployeeForm}
        onCreateEmployee={handleCreateEmployee}
        isCreatingEmployee={createEmployeeMutation.isPending}
        isInviteUserDialogOpen={isInviteUserDialogOpen}
        setIsInviteUserDialogOpen={setIsInviteUserDialogOpen}
        isEditMemberDialogOpen={isEditMemberDialogOpen}
        setIsEditMemberDialogOpen={setIsEditMemberDialogOpen}
        editingMember={editingMember}
        editMemberForm={editMemberForm}
        setEditMemberForm={setEditMemberForm}
        onUpdateMember={handleUpdateMember}
        isUpdatingMember={updateMemberMutation.isPending}
        isDeleteMemberDialogOpen={isDeleteMemberDialogOpen}
        setIsDeleteMemberDialogOpen={setIsDeleteMemberDialogOpen}
        deletingMember={deletingMember}
        setDeletingMember={setDeletingMember}
        onDeleteMember={handleDeleteMember}
        isDeletingMember={deleteMemberMutation.isPending}
        personaConfirmDialog={personaConfirmDialog}
        setPersonaConfirmDialog={setPersonaConfirmDialog}
        onConfirmPersonaChange={handleConfirmPersonaChange}
        isUpdatingPersona={updateOrgPersonaMutation.isPending}
        membersCount={members?.length || 0}
        emailLogsMember={emailLogsMember}
        setEmailLogsMember={setEmailLogsMember}
      />
    </div>
  );
};

export default OrganizationDetail;
