import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSuperadminT } from '@/hooks/useSuperadminT';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, GripVertical, Languages, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { Language } from '@/hooks/useLanguages';
import { handleError } from '@/lib/errorHandler';

type LanguageFormData = {
  code: string;
  name: string;
  native_name: string;
  flag: string;
  is_active: boolean;
  sort_order: number;
};

const initialFormData: LanguageFormData = {
  code: '',
  name: '',
  native_name: '',
  flag: '🌐',
  is_active: true,
  sort_order: 0,
};

export default function SuperAdminLanguages() {
  const { t } = useSuperadminT();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingLanguage, setEditingLanguage] = useState<Language | null>(null);
  const [formData, setFormData] = useState<LanguageFormData>(initialFormData);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const { data: languages, isLoading } = useQuery({
    queryKey: ['languages', true],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('languages')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) throw error;
      return data as Language[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: LanguageFormData) => {
      const { error } = await supabase.from('languages').insert([data]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['languages'] });
      toast.success(t('languages.languageCreated'));
      closeDialog();
    },
    onError: (error: Error) => {
      handleError(error, "language", (key) => toast.error(t(key)));
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: LanguageFormData }) => {
      const { error } = await supabase.from('languages').update(data).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['languages'] });
      toast.success(t('languages.languageUpdated'));
      closeDialog();
    },
    onError: (error: Error) => {
      handleError(error, "language", (key) => toast.error(t(key)));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('languages').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['languages'] });
      toast.success(t('languages.languageDeleted'));
      setDeleteConfirmId(null);
    },
    onError: (error: Error) => {
      handleError(error, "language", (key) => toast.error(t(key)));
    },
  });

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingLanguage(null);
    setFormData(initialFormData);
  };

  const openEditDialog = (language: Language) => {
    setEditingLanguage(language);
    setFormData({
      code: language.code,
      name: language.name,
      native_name: language.native_name,
      flag: language.flag,
      is_active: language.is_active,
      sort_order: language.sort_order,
    });
    setIsDialogOpen(true);
  };

  const openCreateDialog = () => {
    const maxSortOrder = Math.max(0, ...(languages?.map(l => l.sort_order) || [0]));
    setFormData({ ...initialFormData, sort_order: maxSortOrder + 1 });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingLanguage) {
      updateMutation.mutate({ id: editingLanguage.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Languages className="h-6 w-6" />
            {t('languages.title')}
          </h1>
          <p className="text-muted-foreground">
            {t('languages.subtitle')}
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" />
          {t('languages.addLanguage')}
        </Button>
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <strong>{t('common.note')}:</strong> {t('languages.noteTranslationFile')}
          <code>src/locales/sv.json</code>{t('languages.andRegisterIn')}{' '}
          <code>src/lib/i18n.ts</code>.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>{t('languages.languageList')}</CardTitle>
          <CardDescription>
            {t('languages.languageListDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">{t('common.loading')}</div>
          ) : languages?.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">{t('languages.noLanguagesFound')}</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12"></TableHead>
                  <TableHead>{t('languages.flag')}</TableHead>
                  <TableHead>{t('languages.code')}</TableHead>
                  <TableHead>{t('languages.name')}</TableHead>
                  <TableHead>{t('languages.nativeName')}</TableHead>
                  <TableHead>{t('languages.status')}</TableHead>
                  <TableHead className="text-right">{t('languages.actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {languages?.map((language) => (
                  <TableRow key={language.id}>
                    <TableCell>
                      <GripVertical className="h-4 w-4 text-muted-foreground" />
                    </TableCell>
                    <TableCell className="text-2xl">{language.flag}</TableCell>
                    <TableCell>
                      <code className="bg-muted px-2 py-0.5 rounded text-sm">{language.code}</code>
                    </TableCell>
                    <TableCell>{language.name}</TableCell>
                    <TableCell>{language.native_name}</TableCell>
                    <TableCell>
                      <Badge variant={language.is_active ? 'default' : 'secondary'}>
                        {language.is_active ? t('languages.active') : t('languages.inactive')}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(language)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setDeleteConfirmId(language.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingLanguage ? t('languages.editLanguage') : t('languages.addNewLanguage')}
            </DialogTitle>
            <DialogDescription>
              {editingLanguage 
                ? t('languages.updateLanguageInfo')
                : t('languages.fillNewLanguageInfo')}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="code">{t('languages.languageCode')}</Label>
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toLowerCase() })}
                  placeholder="no, en, sv, da..."
                  maxLength={5}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="flag">{t('languages.flagEmoji')}</Label>
                <Input
                  id="flag"
                  value={formData.flag}
                  onChange={(e) => setFormData({ ...formData, flag: e.target.value })}
                  placeholder="🇳🇴"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">{t('languages.englishName')}</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Norwegian"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="native_name">{t('languages.nativeNameLabel')}</Label>
              <Input
                id="native_name"
                value={formData.native_name}
                onChange={(e) => setFormData({ ...formData, native_name: e.target.value })}
                placeholder="Norsk"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sort_order">{t('languages.sortOrder')}</Label>
              <Input
                id="sort_order"
                type="number"
                value={formData.sort_order}
                onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 0 })}
                min={0}
              />
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
              <Label htmlFor="is_active">{t('languages.activeInSelector')}</Label>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>
                {t('common.cancel')}
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? t('common.saving') : editingLanguage ? t('common.save') : t('common.add')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirmId} onOpenChange={() => setDeleteConfirmId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('languages.confirmDelete')}</DialogTitle>
            <DialogDescription>
              {t('languages.confirmDeleteLanguage')}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmId(null)}>
              {t('common.cancel')}
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirmId && deleteMutation.mutate(deleteConfirmId)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? t('common.deleting') : t('common.delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
