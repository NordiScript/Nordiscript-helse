import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface AuditChange {
  field: string;
  old_value: unknown;
  new_value: unknown;
}

interface AuditLogParams {
  tableName: string;
  recordId: string;
  action: string;
  changes?: AuditChange[];
}

// Field name translation keys - maps database field names to i18n keys
const fieldTranslationKeys: Record<string, string> = {
  name: 'audit.fields.name',
  plan_type: 'audit.fields.planType',
  mrr_value: 'audit.fields.mrrValue',
  contract_start_date: 'audit.fields.contractStart',
  contract_end_date: 'audit.fields.contractEnd',
  billing_address: 'audit.fields.billingAddress',
  status: 'audit.fields.status',
  full_name: 'audit.fields.fullName',
  email: 'audit.fields.email',
  phone_number: 'audit.fields.phone',
  job_title: 'audit.fields.jobTitle',
  organization_id: 'audit.fields.organization',
  is_verified: 'audit.fields.verified',
  website: 'audit.fields.website',
  invoice_email: 'audit.fields.invoiceEmail',
  primary_contact_id: 'audit.fields.primaryContact',
  department: 'audit.fields.department',
  notes: 'audit.fields.notes',
};

/**
 * Get field label - returns the translation key for use with t()
 * Usage: t(getFieldLabelKey(field), { defaultValue: field })
 */
export function getFieldLabelKey(field: string): string {
  return fieldTranslationKeys[field] || `audit.fields.${field}`;
}

/**
 * Format audit value for display using i18n
 * @param value - The value to format
 * @param t - Translation function (required for proper i18n)
 * @param language - Language code for number formatting ('no', 'en', 'sv')
 */
export function formatAuditValue(
  value: unknown, 
  t: (key: string) => string,
  language: string = 'no'
): string {
  const localeMap: Record<string, string> = { no: 'nb-NO', en: 'en-GB', sv: 'sv-SE' };
  const locale = localeMap[language] || 'nb-NO';
  
  if (value === null || value === undefined) return t('audit.values.empty');
  if (typeof value === 'boolean') return value ? t('audit.values.yes') : t('audit.values.no');
  if (typeof value === 'number') return value.toLocaleString(locale);
  return String(value);
}

export function useAuditLog() {
  const { user } = useAuth();

  const logChange = async ({ tableName, recordId, action, changes }: AuditLogParams) => {
    if (!user?.id) {
      console.warn('Cannot log audit: no user');
      return;
    }

    try {
      const { error } = await supabase.from('audit_logs').insert({
        user_id: user.id,
        action,
        table_name: tableName,
        record_id: recordId,
        changes: changes ? JSON.stringify(changes) : null,
      });

      if (error) {
        console.error('Audit log error:', error);
      }
    } catch (err) {
      console.error('Audit log exception:', err);
    }
  };

  // Helper to detect changed fields between old and new objects
  const getChanges = <T extends Record<string, unknown>>(
    oldData: T,
    newData: Partial<T>,
    fieldsToTrack?: (keyof T)[]
  ): AuditChange[] => {
    const changes: AuditChange[] = [];
    const keys = fieldsToTrack || (Object.keys(newData) as (keyof T)[]);

    for (const key of keys) {
      const oldVal = oldData[key];
      const newVal = newData[key];
      
      // Skip if new value is undefined (not being updated)
      if (newVal === undefined) continue;
      
      // Compare values (handle null/undefined equality)
      const oldNormalized = oldVal === undefined ? null : oldVal;
      const newNormalized = newVal === undefined ? null : newVal;
      
      if (oldNormalized !== newNormalized) {
        changes.push({
          field: String(key),
          old_value: oldNormalized,
          new_value: newNormalized,
        });
      }
    }

    return changes;
  };

  return { logChange, getChanges };
}
