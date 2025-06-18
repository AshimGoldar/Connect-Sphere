
"use client";

import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
// import { AppHeader } from '@/components/layout/AppHeader'; // Removed AppHeader import
import { AppSidebar } from '@/components/layout/AppSidebar';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { Loader2 } from 'lucide-react';

export default function AppLayout({ children }: { children: ReactNode }) {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.replace('/login');
      } else if (user) {
        // Check if user is trying to access a page not matching their role
        const pathRole = pathname.split('/')[1]; // e.g., 'student', 'mentor', 'admin'
        if (pathRole !== user.role && (pathRole === 'student' || pathRole === 'mentor' || pathRole === 'admin')) {
           // Redirect to their own dashboard
           router.replace(`/${user.role}/dashboard`);
        }
      }
    }
  }, [user, loading, isAuthenticated, router, pathname]);

  if (loading || !isAuthenticated || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }
  
  // User is authenticated and role matches path (or path is generic)
  return (
    <SidebarProvider> {/* Removed defaultOpen, it's handled by cookie or default in provider */}
        <div className="flex min-h-screen w-full flex-col bg-background">
          {/* <AppHeader /> Removed AppHeader component */}
          <div className="flex flex-1 overflow-hidden">
            <AppSidebar />
            <SidebarInset className="flex-1 overflow-y-auto">
              <main className="container mx-auto max-w-screen-2xl flex-1 p-4 md:p-6 lg:p-8">
                {children}
              </main>
            </SidebarInset>
          </div>
        </div>
    </SidebarProvider>
  );
}
