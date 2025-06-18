"use client";

import Link from 'next/link';
import { UserNav } from './UserNav';
import { SidebarTrigger, useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { Users } from 'lucide-react'; // Placeholder for logo

export function AppHeader() {
  const { isMobile } = useSidebar();

  return (
    <header className="sticky top-0 z-30 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center">
        <div className="mr-4 flex items-center">
          {isMobile && <SidebarTrigger className="mr-2" />}
          <Link href="/" className="flex items-center space-x-2">
            <Users className="h-6 w-6 text-primary" />
            <span className="font-bold font-headline text-base text-primary">ConnectSphere</span>
          </Link>
        </div>
        {/* Future navigation links can go here if needed outside sidebar */}
        {/* <nav className="flex items-center space-x-6 text-sm font-medium">
          <Link href="/features" className="text-foreground/60 transition-colors hover:text-foreground/80">Features</Link>
        </nav> */}
        <div className="flex flex-1 items-center justify-end space-x-4">
          <UserNav />
        </div>
      </div>
    </header>
  );
}
