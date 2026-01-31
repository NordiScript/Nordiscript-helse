import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link2, Trash2, RefreshCw, AlertCircle, Check, ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/useAuth";
import { useCalendarSubscriptions } from "@/hooks/useCalendarSubscriptions";
import { toast } from "sonner";
import { format } from "date-fns";
import { getDateLocale } from "@/lib/formatUtils";

interface ImportCalendarDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ImportCalendarDialog = ({ open, onOpenChange }: ImportCalendarDialogProps) => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { 
    data: subscriptions, 
    isLoading,
    createSubscription,
    deleteSubscription,
    syncSubscription,
    toggleSubscription,
  } = useCalendarSubscriptions(user?.id);

  const dateLocale = getDateLocale(i18n.language);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !url.trim()) {
      toast.error(t('importCalendar.fieldsRequired'));
      return;
    }

    // Basic URL validation
    if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('webcal://')) {
      toast.error(t('importCalendar.invalidUrl'));
      return;
    }

    // Convert webcal:// to https://
    const normalizedUrl = url.replace('webcal://', 'https://');

    setIsSubmitting(true);
    try {
      await createSubscription.mutateAsync({ name: name.trim(), ical_url: normalizedUrl });
      toast.success(t('importCalendar.subscriptionAdded'));
      setName("");
      setUrl("");
    } catch (error) {
      console.error('Error creating subscription:', error);
      toast.error(t('importCalendar.addError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (subscriptionId: string) => {
    try {
      await deleteSubscription.mutateAsync(subscriptionId);
      toast.success(t('importCalendar.subscriptionDeleted'));
    } catch (error) {
      console.error('Error deleting subscription:', error);
      toast.error(t('importCalendar.deleteError'));
    }
  };

  const handleSync = async (subscriptionId: string) => {
    try {
      const result = await syncSubscription.mutateAsync(subscriptionId);
      if (result.success) {
        toast.success(t('importCalendar.syncSuccess', { 
          imported: result.imported || 0, 
          updated: result.updated || 0 
        }));
      } else {
        toast.error(t('importCalendar.syncError'));
      }
    } catch (error) {
      console.error('Error syncing subscription:', error);
      toast.error(t('importCalendar.syncError'));
    }
  };

  const handleToggle = async (subscriptionId: string, isActive: boolean) => {
    try {
      await toggleSubscription.mutateAsync({ subscriptionId, isActive });
    } catch (error) {
      console.error('Error toggling subscription:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Link2 className="h-5 w-5" />
            {t('importCalendar.title')}
          </DialogTitle>
          <DialogDescription>
            {t('importCalendar.description')}
          </DialogDescription>
        </DialogHeader>

        {/* Add new subscription form */}
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="sub-name">{t('importCalendar.calendarName')}</Label>
            <Input
              id="sub-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('importCalendar.namePlaceholder')}
              disabled={isSubmitting}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ical-url">{t('importCalendar.icalUrl')}</Label>
            <Input
              id="ical-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/calendar.ics"
              disabled={isSubmitting}
            />
            <p className="text-xs text-muted-foreground">
              {t('importCalendar.urlHint')}
            </p>
          </div>
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Link2 className="h-4 w-4 mr-2" />
            )}
            {t('importCalendar.addCalendar')}
          </Button>
        </form>

        {/* Existing subscriptions */}
        {!isLoading && subscriptions && subscriptions.length > 0 && (
          <div className="mt-6 space-y-3">
            <h4 className="text-sm font-medium">{t('importCalendar.existingSubscriptions')}</h4>
            <div className="space-y-2">
              {subscriptions.map((sub) => (
                <div 
                  key={sub.id} 
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm truncate">{sub.name}</span>
                      {sub.sync_error && (
                        <AlertCircle className="h-4 w-4 text-destructive flex-shrink-0" />
                      )}
                      {!sub.sync_error && sub.last_synced_at && (
                        <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                      )}
                    </div>
                    {sub.last_synced_at && (
                      <p className="text-xs text-muted-foreground">
                        {t('importCalendar.lastSynced')}: {format(new Date(sub.last_synced_at), 'PPp', { locale: dateLocale })}
                      </p>
                    )}
                    {sub.sync_error && (
                      <p className="text-xs text-destructive truncate" title={sub.sync_error}>
                        {sub.sync_error}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 ml-2">
                    <Switch
                      checked={sub.is_active}
                      onCheckedChange={(checked) => handleToggle(sub.id, checked)}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleSync(sub.id)}
                      disabled={syncSubscription.isPending}
                    >
                      <RefreshCw className={`h-4 w-4 ${syncSubscription.isPending ? 'animate-spin' : ''}`} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => handleDelete(sub.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Help section */}
        <div className="mt-4 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
          <h4 className="text-sm font-medium flex items-center gap-2 text-blue-700 dark:text-blue-300">
            <ExternalLink className="h-4 w-4" />
            {t('importCalendar.whereToFind')}
          </h4>
          <ul className="mt-2 text-xs text-blue-600 dark:text-blue-400 space-y-1">
            <li>• <strong>TimeEdit:</strong> {t('importCalendar.timeEditHint')}</li>
            <li>• <strong>Google Calendar:</strong> {t('importCalendar.googleHint')}</li>
            <li>• <strong>Outlook:</strong> {t('importCalendar.outlookHint')}</li>
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
};
