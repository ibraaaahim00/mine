'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import {
  Stethoscope,
  Menu,
  LogOut,
  User,
  LayoutDashboard,
  Users,
  Calendar,
  UserCog,
  ClipboardList,
  Settings,
} from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

interface DashboardLayoutProps {
  children: React.ReactNode;
  navItems: NavItem[];
  title: string;
}

export function DashboardLayout({ children, navItems, title }: DashboardLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const getInitials = (name: string) => {
    return name.split(' ').map((n) => n[0]).slice(0, 2).join('');
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'patient': return 'مريض';
      case 'doctor': return 'طبيب';
      case 'admin': return 'مدير';
      default: return role;
    }
  };

  return (
      <div className="flex min-h-screen flex-col bg-background">
        <header className="sticky top-0 z-50 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
          <div className="flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-3">
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild className="md:hidden">
                  <Button variant="ghost" size="icon">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">القائمة</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-72">
                  <SheetHeader>
                    <SheetTitle className="flex items-center gap-2 text-right">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                        <Stethoscope className="h-4 w-4" />
                      </div>
                      {title}
                    </SheetTitle>
                  </SheetHeader>
                  <nav className="mt-6 flex flex-col gap-2">
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className={cn(
                                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                                pathname === item.href
                                    ? 'bg-primary text-primary-foreground'
                                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                            )}
                        >
                          {item.icon}
                          {item.label}
                        </Link>
                    ))}
                  </nav>
                </SheetContent>
              </Sheet>

              <Link href="/" className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Stethoscope className="h-5 w-5" />
                </div>
                <span className="hidden font-semibold md:inline-block">{title}</span>
              </Link>
            </div>

            <nav className="hidden items-center gap-1 md:flex">
              {navItems.map((item) => (
                  <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                          'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                          pathname === item.href
                              ? 'bg-primary/10 text-primary'
                              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                      )}
                  >
                    {item.icon}
                    {item.label}
                  </Link>
              ))}
            </nav>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 px-2">
                  <div className="hidden text-right md:block">
                    <p className="text-sm font-medium leading-none">{user?.name}</p>
                    <p className="text-xs text-muted-foreground">{getRoleLabel(user?.role || '')}</p>
                  </div>
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary/10 text-primary text-xs">
                      {user?.name ? getInitials(user.name) : 'م'}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span>{user?.name}</span>
                    <span className="text-xs font-normal text-muted-foreground">{user?.email}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    الملف الشخصي
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/settings" className="flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    الإعدادات
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-destructive focus:text-destructive"
                >
                  <LogOut className="h-4 w-4" />
                  تسجيل الخروج
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">
          {children}
        </main>
      </div>
  );
}

export function PatientLayout({ children }: { children: React.ReactNode }) {
  const navItems: NavItem[] = [
    { label: 'لوحة التحكم', href: '/patient', icon: <LayoutDashboard className="h-4 w-4" /> },
    { label: 'الأطباء', href: '/patient/doctors', icon: <Users className="h-4 w-4" /> },
    { label: 'مواعيدي', href: '/patient/appointments', icon: <Calendar className="h-4 w-4" /> },
  ];

  return (
      <DashboardLayout navItems={navItems} title="لوحة تحكم المريض">
        {children}
      </DashboardLayout>
  );
}

export function DoctorLayout({ children }: { children: React.ReactNode }) {
  const navItems: NavItem[] = [
    { label: 'لوحة التحكم', href: '/doctor', icon: <LayoutDashboard className="h-4 w-4" /> },
    { label: 'مواعيدي', href: '/doctor/appointments', icon: <Calendar className="h-4 w-4" /> },
    { label: 'المرضى', href: '/doctor/patients', icon: <Users className="h-4 w-4" /> },
  ];

  return (
      <DashboardLayout navItems={navItems} title="لوحة تحكم الطبيب">
        {children}
      </DashboardLayout>
  );
}

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const navItems: NavItem[] = [
    { label: 'لوحة التحكم', href: '/admin', icon: <LayoutDashboard className="h-4 w-4" /> },
    { label: 'الأطباء', href: '/admin/doctors', icon: <UserCog className="h-4 w-4" /> },
    { label: 'المرضى', href: '/admin/patients', icon: <Users className="h-4 w-4" /> },
    { label: 'التخصصات', href: '/admin/specialties', icon: <ClipboardList className="h-4 w-4" /> },
    { label: 'المواعيد', href: '/admin/appointments', icon: <Calendar className="h-4 w-4" /> },
    { label: 'توليد المواعيد', href: '/admin/schedule', icon: <Settings className="h-4 w-4" /> },
  ];

  return (
      <DashboardLayout navItems={navItems} title="لوحة تحكم المدير">
        {children}
      </DashboardLayout>
  );
}