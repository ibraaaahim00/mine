'use client';

import { useEffect, useState } from 'react';
import { getDoctors, getSpecialties, deleteDoctor, createDoctor, updateDoctor } from '@/services/doctor-service';
import type { Doctor, Specialty } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
import { Search, Plus, Pencil, Trash2, Star } from 'lucide-react';

export default function AdminDoctorsPage() {
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [specialties, setSpecialties] = useState<Specialty[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSpecialty, setSelectedSpecialty] = useState<string>('all');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        specialtyId: '',
        bio: '',
        experience: '',
        consultationFee: '',
    });

    const fetchDoctors = async () => {
        try {
            setIsLoading(true);
            setError(null);

            const [doctorsRes, specialtiesRes] = await Promise.all([
                getDoctors({
                    specialtyId: selectedSpecialty !== 'all' ? selectedSpecialty : undefined,
                    search: searchQuery || undefined,
                    pageSize: 100,
                }),
                getSpecialties(),
            ]);

            if (doctorsRes.success && doctorsRes.data) {
                setDoctors(doctorsRes.data.data);
            }

            if (specialtiesRes.success && specialtiesRes.data) {
                setSpecialties(specialtiesRes.data);
            }
        } catch {
            setError('حدث خطأ أثناء تحميل البيانات');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchDoctors();
    }, [selectedSpecialty, searchQuery]);

    const handleOpenDialog = (doctor?: Doctor) => {
        if (doctor) {
            setSelectedDoctor(doctor);
            setFormData({
                name: doctor.name || '',
                email: doctor.email || '',
                password: '',
                phone: doctor.phone || '',
                specialtyId: doctor.specialtyId || '',
                bio: doctor.bio || '',
                experience: doctor.experience?.toString() || '',
                consultationFee: doctor.consultationFee?.toString() || '',
            });
        } else {
            setSelectedDoctor(null);
            setFormData({
                name: '',
                email: '',
                password: '',
                phone: '',
                specialtyId: '',
                bio: '',
                experience: '',
                consultationFee: '',
            });
        }
        setDialogOpen(true);
    };

    const handleSubmit = async () => {
        if (!formData.name || !formData.email || !formData.specialtyId) {
            toast.error('يرجى ملء جميع الحقول المطلوبة');
            return;
        }

        setIsSubmitting(true);

        const data = {
            name: formData.name,
            email: formData.email,
            password: formData.password || 'doctor123',
            phone: formData.phone,
            specialtyId: formData.specialtyId,
            bio: formData.bio,
            experience: parseInt(formData.experience) || 0,
            consultationFee: parseInt(formData.consultationFee) || 0,
            availableDays: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday'],
            workingHours: { start: '09:00', end: '17:00' },
        };

        let response;
        if (selectedDoctor) {
            response = await updateDoctor(selectedDoctor.id, data);
        } else {
            response = await createDoctor(data);
        }

        if (response.success) {
            toast.success(selectedDoctor ? 'تم تحديث الطبيب بنجاح' : 'تم إضافة الطبيب بنجاح');
            setDialogOpen(false);
            fetchDoctors();
        } else {
            toast.error(response.error || 'حدث خطأ');
        }

        setIsSubmitting(false);
    };

    const handleDelete = async () => {
        if (!selectedDoctor) return;

        const response = await deleteDoctor(selectedDoctor.id);
        if (response.success) {
            toast.success('تم حذف الطبيب بنجاح');
            setDeleteDialogOpen(false);
            fetchDoctors();
        } else {
            toast.error(response.error || 'حدث خطأ');
        }
    };

    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).slice(0, 2).join('');
    };

    if (isLoading) return <LoadingState message="جاري تحميل الأطباء..." />;
    if (error) return <ErrorState message={error} onRetry={fetchDoctors} />;

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-2xl font-bold">إدارة الأطباء</h1>
                    <p className="text-muted-foreground">إضافة وتعديل وحذف الأطباء</p>
                </div>
                <Button onClick={() => handleOpenDialog()}>
                    <Plus className="ml-2 h-4 w-4" />
                    إضافة طبيب
                </Button>
            </div>

            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-col gap-4 md:flex-row">
                        <div className="relative flex-1">
                            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                placeholder="ابحث بالاسم..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pr-10"
                            />
                        </div>
                        <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
                            <SelectTrigger className="w-full md:w-48">
                                <SelectValue placeholder="التخصص" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">جميع التخصصات</SelectItem>
                                {specialties.map((specialty) => (
                                    <SelectItem key={specialty.id} value={specialty.id}>
                                        {specialty.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {doctors.length === 0 ? (
                <EmptyState
                    title="لا يوجد أطباء"
                    description="قم بإضافة أطباء جدد للنظام"
                    action={{ label: 'إضافة طبيب', onClick: () => handleOpenDialog() }}
                />
            ) : (
                <Card>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="text-right">الطبيب</TableHead>
                                    <TableHead className="text-right">التخصص</TableHead>
                                    <TableHead className="text-right">التقييم</TableHead>
                                    <TableHead className="text-right">رسوم الكشف</TableHead>
                                    <TableHead className="text-right">الإجراءات</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {doctors.map((doctor) => (
                                    <TableRow key={doctor.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-10 w-10">
                                                    <AvatarFallback className="bg-primary/10 text-primary text-sm">
                                                        {getInitials(doctor.name)}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-medium">{doctor.name}</p>
                                                    <p className="text-sm text-muted-foreground" dir="ltr">{doctor.email}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>{doctor.specialty?.name}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1">
                                                <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                                                {doctor.rating}
                                            </div>
                                        </TableCell>
                                        <TableCell>{doctor.consultationFee} ريال</TableCell>
                                        <TableCell>
                                            <div className="flex gap-2">
                                                <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(doctor)}>
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => { setSelectedDoctor(doctor); setDeleteDialogOpen(true); }}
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

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{selectedDoctor ? 'تعديل طبيب' : 'إضافة طبيب جديد'}</DialogTitle>
                        <DialogDescription>
                            {selectedDoctor ? 'تعديل بيانات الطبيب' : 'أدخل بيانات الطبيب الجديد'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">الاسم *</Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">الهاتف</Label>
                                <Input
                                    id="phone"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    dir="ltr"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">البريد الإلكتروني *</Label>
                            <Input
                                id="email"
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                dir="ltr"
                            />
                        </div>
                        {!selectedDoctor && (
                            <div className="space-y-2">
                                <Label htmlFor="password">كلمة المرور</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    placeholder="اتركها فارغة للباسورد الافتراضي doctor123"
                                    dir="ltr"
                                />
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="specialty">التخصص *</Label>
                            <Select
                                value={formData.specialtyId}
                                onValueChange={(value) => setFormData({ ...formData, specialtyId: value })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="اختر التخصص" />
                                </SelectTrigger>
                                <SelectContent>
                                    {specialties.map((specialty) => (
                                        <SelectItem key={specialty.id} value={specialty.id}>
                                            {specialty.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="experience">سنوات الخبرة</Label>
                                <Input
                                    id="experience"
                                    type="number"
                                    value={formData.experience}
                                    onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="fee">رسوم الكشف</Label>
                                <Input
                                    id="fee"
                                    type="number"
                                    value={formData.consultationFee}
                                    onChange={(e) => setFormData({ ...formData, consultationFee: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="bio">نبذة عن الطبيب</Label>
                            <Textarea
                                id="bio"
                                value={formData.bio}
                                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                rows={3}
                            />
                        </div>
                    </div>
                    <DialogFooter className="gap-2">
                        <Button variant="outline" onClick={() => setDialogOpen(false)}>إلغاء</Button>
                        <Button onClick={handleSubmit} disabled={isSubmitting}>
                            {isSubmitting ? 'جاري الحفظ...' : 'حفظ'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>تأكيد الحذف</AlertDialogTitle>
                        <AlertDialogDescription>
                            هل أنت متأكد من حذف الطبيب {selectedDoctor?.name}؟ لا يمكن التراجع عن هذا الإجراء.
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