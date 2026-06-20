'use client';

import { useEffect, useState } from 'react';
import { getSpecialties, createSpecialty, updateSpecialty, deleteSpecialty } from '@/services/doctor-service';
import type { Specialty } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { LoadingState, EmptyState, ErrorState } from '@/components/ui/states';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2 } from 'lucide-react';

export default function AdminSpecialtiesPage() {
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Dialog states
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedSpecialty, setSelectedSpecialty] = useState<Specialty | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });

  const fetchSpecialties = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await getSpecialties();
      if (response.success && response.data) {
        setSpecialties(response.data);
      }
    } catch {
      setError('حدث خطأ أثناء تحميل البيانات');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSpecialties();
  }, []);

  const handleOpenDialog = (specialty?: Specialty) => {
    if (specialty) {
      setSelectedSpecialty(specialty);
      setFormData({
        name: specialty.name,
        description: specialty.description,
      });
    } else {
      setSelectedSpecialty(null);
      setFormData({
        name: '',
        description: '',
      });
    }
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.name) {
      toast.error('يرجى إدخال اسم التخصص');
      return;
    }

    setIsSubmitting(true);

    let response;
    if (selectedSpecialty) {
      response = await updateSpecialty(selectedSpecialty.id, formData);
    } else {
      response = await createSpecialty(formData);
    }

    if (response.success) {
      toast.success(selectedSpecialty ? 'تم تحديث التخصص بنجاح' : 'تم إضافة التخصص بنجاح');
      setDialogOpen(false);
      fetchSpecialties();
    } else {
      toast.error(response.error || 'حدث خطأ');
    }

    setIsSubmitting(false);
  };

  const handleDelete = async () => {
    if (!selectedSpecialty) return;

    const response = await deleteSpecialty(selectedSpecialty.id);
    if (response.success) {
      toast.success('تم حذف التخصص بنجاح');
      setDeleteDialogOpen(false);
      fetchSpecialties();
    } else {
      toast.error(response.error || 'حدث خطأ');
    }
  };

  if (isLoading) {
    return <LoadingState message="جاري تحميل التخصصات..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchSpecialties} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold">إدارة التخصصات</h1>
          <p className="text-muted-foreground">إضافة وتعديل التخصصات الطبية</p>
        </div>
        <Button onClick={() => handleOpenDialog()}>
          <Plus className="ml-2 h-4 w-4" />
          إضافة تخصص
        </Button>
      </div>

      {/* Table */}
      {specialties.length === 0 ? (
        <EmptyState
          title="لا يوجد تخصصات"
          description="قم بإضافة تخصصات جديدة للنظام"
          action={{ label: 'إضافة تخصص', onClick: () => handleOpenDialog() }}
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">التخصص</TableHead>
                  <TableHead className="text-right">الوصف</TableHead>
                  <TableHead className="text-right w-32">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {specialties.map((specialty) => (
                  <TableRow key={specialty.id}>
                    <TableCell className="font-medium">{specialty.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {specialty.description}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDialog(specialty)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedSpecialty(specialty);
                            setDeleteDialogOpen(true);
                          }}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedSpecialty ? 'تعديل تخصص' : 'إضافة تخصص جديد'}</DialogTitle>
            <DialogDescription>
              {selectedSpecialty ? 'تعديل بيانات التخصص' : 'أدخل بيانات التخصص الجديد'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">اسم التخصص *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="مثال: طب الأطفال"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">الوصف</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="وصف مختصر للتخصص"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              إلغاء
            </Button>
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? 'جاري الحفظ...' : 'حفظ'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>تأكيد الحذف</AlertDialogTitle>
            <AlertDialogDescription>
              هل أنت متأكد من حذف تخصص {selectedSpecialty?.name}؟ لا يمكن التراجع عن هذا الإجراء.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              حذف
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
