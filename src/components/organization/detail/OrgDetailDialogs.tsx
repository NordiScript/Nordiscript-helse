import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, AlertTriangle } from "lucide-react";
import { PERSONA_THEMES, type PersonaType } from "@/contexts/PersonaContext";
import InviteUserDialog from "@/components/organization/InviteUserDialog";
import { ProfileEmailLogsDialog } from "@/components/organization/ProfileEmailLogsDialog";
import type { Profile, OrganizationWithRelations } from "@/hooks/useOrganizationDetail";

interface EditForm {
  name: string;
  pricing_plan_id: string;
  contract_start_date: string;
  contract_end_date: string;
  billing_address: string;
  status: "Aktiv" | "Pauset" | "Oppsagt" | "Churned";
  website: string;
  invoice_email: string;
  invoice_reference: string;
}

interface NewEmployeeForm {
  full_name: string;
  email: string;
  phone_number: string;
  job_title: string;
}

interface EditMemberForm {
  full_name: string;
  email: string;
  phone_number: string;
  job_title: string;
  department: string;
  notes: string;
}

interface OrgDetailDialogsProps {
  organization: OrganizationWithRelations;
  organizationId: string;
  pricingPlans: { id: string; name: string; price: number; interval: string; persona: string | null }[] | undefined;
  
  // Edit Organization Dialog
  isEditDialogOpen: boolean;
  setIsEditDialogOpen: (open: boolean) => void;
  editForm: EditForm;
  setEditForm: (form: EditForm) => void;
  onSaveEdit: () => void;
  isUpdatingOrg: boolean;
  
  // Add Employee Dialog
  isAddEmployeeDialogOpen: boolean;
  setIsAddEmployeeDialogOpen: (open: boolean) => void;
  newEmployeeForm: NewEmployeeForm;
  setNewEmployeeForm: (form: NewEmployeeForm) => void;
  onCreateEmployee: () => void;
  isCreatingEmployee: boolean;
  
  // Invite User Dialog
  isInviteUserDialogOpen: boolean;
  setIsInviteUserDialogOpen: (open: boolean) => void;
  
  // Edit Member Dialog
  isEditMemberDialogOpen: boolean;
  setIsEditMemberDialogOpen: (open: boolean) => void;
  editingMember: Profile | null;
  editMemberForm: EditMemberForm;
  setEditMemberForm: (form: EditMemberForm) => void;
  onUpdateMember: () => void;
  isUpdatingMember: boolean;
  
  // Delete Member Dialog
  isDeleteMemberDialogOpen: boolean;
  setIsDeleteMemberDialogOpen: (open: boolean) => void;
  deletingMember: Profile | null;
  setDeletingMember: (member: Profile | null) => void;
  onDeleteMember: () => void;
  isDeletingMember: boolean;
  
  // Persona Confirm Dialog
  personaConfirmDialog: { open: boolean; persona: PersonaType | null };
  setPersonaConfirmDialog: (value: { open: boolean; persona: PersonaType | null }) => void;
  onConfirmPersonaChange: () => void;
  isUpdatingPersona: boolean;
  membersCount: number;
  
  // Email Logs Dialog
  emailLogsMember: Profile | null;
  setEmailLogsMember: (member: Profile | null) => void;
}

export function OrgDetailDialogs({
  organization,
  organizationId,
  pricingPlans,
  isEditDialogOpen,
  setIsEditDialogOpen,
  editForm,
  setEditForm,
  onSaveEdit,
  isUpdatingOrg,
  isAddEmployeeDialogOpen,
  setIsAddEmployeeDialogOpen,
  newEmployeeForm,
  setNewEmployeeForm,
  onCreateEmployee,
  isCreatingEmployee,
  isInviteUserDialogOpen,
  setIsInviteUserDialogOpen,
  isEditMemberDialogOpen,
  setIsEditMemberDialogOpen,
  editingMember,
  editMemberForm,
  setEditMemberForm,
  onUpdateMember,
  isUpdatingMember,
  isDeleteMemberDialogOpen,
  setIsDeleteMemberDialogOpen,
  deletingMember,
  setDeletingMember,
  onDeleteMember,
  isDeletingMember,
  personaConfirmDialog,
  setPersonaConfirmDialog,
  onConfirmPersonaChange,
  isUpdatingPersona,
  membersCount,
  emailLogsMember,
  setEmailLogsMember,
}: OrgDetailDialogsProps) {
  const { t } = useTranslation();

  return (
    <>
      {/* Persona Confirm Dialog */}
      <AlertDialog
        open={personaConfirmDialog.open}
        onOpenChange={(open) => setPersonaConfirmDialog({ ...personaConfirmDialog, open })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-warning" />
              {t("orgDetail.confirmPersonaChange")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("orgDetail.personaChangeWarning", {
                count: membersCount,
                persona: personaConfirmDialog.persona
                  ? PERSONA_THEMES[personaConfirmDialog.persona as Exclude<PersonaType, null>]?.displayName
                  : "",
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={onConfirmPersonaChange} disabled={isUpdatingPersona}>
              {isUpdatingPersona && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {t("orgDetail.confirmChange")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Organization Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("orgDetail.editOrganization")}</DialogTitle>
            <DialogDescription>{t("orgDetail.editOrganizationDescription")}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="org-name">{t("orgDetail.fields.name")}</Label>
              <Input
                id="org-name"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="org-plan">{t("orgDetail.fields.pricingPlan")}</Label>
                <Select
                  value={editForm.pricing_plan_id}
                  onValueChange={(value) => setEditForm({ ...editForm, pricing_plan_id: value })}
                >
                  <SelectTrigger id="org-plan">
                    <SelectValue placeholder={t("orgDetail.selectPlan")} />
                  </SelectTrigger>
                  <SelectContent>
                    {pricingPlans?.map((plan) => (
                      <SelectItem key={plan.id} value={plan.id}>
                        {plan.name} ({plan.price} kr/{plan.interval})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="org-status">{t("orgDetail.fields.status")}</Label>
                <Select
                  value={editForm.status}
                  onValueChange={(value) => setEditForm({ ...editForm, status: value as "Aktiv" | "Pauset" | "Oppsagt" | "Churned" })}
                >
                  <SelectTrigger id="org-status">
                    <SelectValue placeholder={t("orgDetail.selectStatus")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Aktiv">{t("orgDetail.statuses.active")}</SelectItem>
                    <SelectItem value="Pauset">{t("orgDetail.statuses.paused")}</SelectItem>
                    <SelectItem value="Oppsagt">{t("orgDetail.statuses.cancelled")}</SelectItem>
                    <SelectItem value="Churned">{t("orgDetail.statuses.churned")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="org-start">{t("orgDetail.fields.contractStart")}</Label>
                <Input
                  id="org-start"
                  type="date"
                  value={editForm.contract_start_date}
                  onChange={(e) =>
                    setEditForm({ ...editForm, contract_start_date: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="org-end">{t("orgDetail.fields.contractEnd")}</Label>
                <Input
                  id="org-end"
                  type="date"
                  value={editForm.contract_end_date}
                  onChange={(e) => setEditForm({ ...editForm, contract_end_date: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="org-website">{t("orgDetail.fields.website")}</Label>
              <Input
                id="org-website"
                placeholder="https://example.com"
                value={editForm.website}
                onChange={(e) => setEditForm({ ...editForm, website: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="org-invoice-email">{t("orgDetail.fields.invoiceEmail")}</Label>
              <Input
                id="org-invoice-email"
                type="email"
                placeholder="faktura@example.com"
                value={editForm.invoice_email}
                onChange={(e) => setEditForm({ ...editForm, invoice_email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="org-invoice-reference">{t("orgDetail.fields.invoiceReference")}</Label>
              <Input
                id="org-invoice-reference"
                placeholder={t("orgDetail.placeholders.invoiceReference")}
                value={editForm.invoice_reference}
                onChange={(e) => setEditForm({ ...editForm, invoice_reference: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="org-billing">{t("orgDetail.fields.billingAddress")}</Label>
              <Textarea
                id="org-billing"
                value={editForm.billing_address}
                onChange={(e) => setEditForm({ ...editForm, billing_address: e.target.value })}
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button onClick={onSaveEdit} disabled={isUpdatingOrg}>
              {isUpdatingOrg && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {t("common.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Employee Dialog */}
      <Dialog open={isAddEmployeeDialogOpen} onOpenChange={setIsAddEmployeeDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("orgDetail.addNewEmployee")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="employee-name">{t("orgDetail.fields.fullName")} *</Label>
              <Input
                id="employee-name"
                placeholder={t("orgDetail.placeholders.fullName")}
                value={newEmployeeForm.full_name}
                onChange={(e) =>
                  setNewEmployeeForm({ ...newEmployeeForm, full_name: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="employee-email">{t("orgDetail.fields.email")}</Label>
              <Input
                id="employee-email"
                type="email"
                placeholder={t("orgDetail.placeholders.email")}
                value={newEmployeeForm.email}
                onChange={(e) =>
                  setNewEmployeeForm({ ...newEmployeeForm, email: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="employee-phone">{t("orgDetail.fields.phone")}</Label>
              <Input
                id="employee-phone"
                type="tel"
                placeholder={t("placeholders.phoneNumber")}
                value={newEmployeeForm.phone_number}
                onChange={(e) =>
                  setNewEmployeeForm({ ...newEmployeeForm, phone_number: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="employee-title">{t("orgDetail.fields.jobTitle")}</Label>
              <Input
                id="employee-title"
                placeholder={t("orgDetail.placeholders.jobTitle")}
                value={newEmployeeForm.job_title}
                onChange={(e) =>
                  setNewEmployeeForm({ ...newEmployeeForm, job_title: e.target.value })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddEmployeeDialogOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button onClick={onCreateEmployee} disabled={isCreatingEmployee}>
              {isCreatingEmployee && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {t("common.add")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Invite User Dialog */}
      <InviteUserDialog
        open={isInviteUserDialogOpen}
        onOpenChange={setIsInviteUserDialogOpen}
        organizationId={organizationId}
        organizationName={organization.name}
      />

      {/* Edit Member Dialog */}
      <Dialog open={isEditMemberDialogOpen} onOpenChange={setIsEditMemberDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("orgDetail.editEmployee")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-member-name">{t("orgDetail.fields.fullName")}</Label>
                <Input
                  id="edit-member-name"
                  placeholder={t("orgDetail.placeholders.fullName")}
                  value={editMemberForm.full_name}
                  onChange={(e) =>
                    setEditMemberForm({ ...editMemberForm, full_name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-member-email">{t("orgDetail.fields.email")}</Label>
                <Input
                  id="edit-member-email"
                  type="email"
                  placeholder={t("orgDetail.placeholders.email")}
                  value={editMemberForm.email}
                  onChange={(e) =>
                    setEditMemberForm({ ...editMemberForm, email: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-member-phone">{t("orgDetail.fields.phone")}</Label>
                <Input
                  id="edit-member-phone"
                  type="tel"
                  placeholder="+47 123 45 678"
                  value={editMemberForm.phone_number}
                  onChange={(e) =>
                    setEditMemberForm({ ...editMemberForm, phone_number: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-member-title">{t("orgDetail.fields.jobTitle")}</Label>
                <Input
                  id="edit-member-title"
                  placeholder={t("orgDetail.placeholders.jobTitle")}
                  value={editMemberForm.job_title}
                  onChange={(e) =>
                    setEditMemberForm({ ...editMemberForm, job_title: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-member-department">{t("orgDetail.fields.department")}</Label>
              <Input
                id="edit-member-department"
                placeholder={t("orgDetail.placeholders.department")}
                value={editMemberForm.department}
                onChange={(e) =>
                  setEditMemberForm({ ...editMemberForm, department: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-member-notes">{t("orgDetail.fields.notes")}</Label>
              <Textarea
                id="edit-member-notes"
                placeholder={t("orgDetail.placeholders.notes")}
                value={editMemberForm.notes}
                onChange={(e) =>
                  setEditMemberForm({ ...editMemberForm, notes: e.target.value })
                }
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditMemberDialogOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button onClick={onUpdateMember} disabled={isUpdatingMember}>
              {isUpdatingMember && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {t("common.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Member Confirmation Dialog */}
      <AlertDialog open={isDeleteMemberDialogOpen} onOpenChange={setIsDeleteMemberDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("orgDetail.removeMemberTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("orgDetail.removeMemberDescription", {
                name:
                  deletingMember?.full_name || deletingMember?.email || t("orgDetail.thisEmployee"),
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeletingMember(null)}>
              {t("common.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={onDeleteMember}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeletingMember && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {t("orgDetail.remove")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Profile Email Logs Dialog */}
      <ProfileEmailLogsDialog
        open={!!emailLogsMember}
        onOpenChange={() => setEmailLogsMember(null)}
        profileId={emailLogsMember?.id || ""}
        profileName={emailLogsMember?.full_name || t("common.unknown")}
        profileEmail={emailLogsMember?.email || ""}
      />
    </>
  );
}
