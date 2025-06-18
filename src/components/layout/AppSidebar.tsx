"use client";

import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import {
  LayoutDashboard,
  Users,
  UserCircle,
  Briefcase,
  CalendarDays,
  BookOpenCheck,
  DollarSign,
  Settings,
  Bot,
  LogOut,
  ShieldCheck,
  Palette,
  Bell,
  SlidersHorizontal,
  Search,
  ListChecks,
  PlusCircle
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  roles: ('student' | 'mentor' | 'admin')[];
}

const navItems: NavItem[] = [
  // Student
  { href: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['student'] },
  { href: '/student/profile', label: 'My Profile', icon: UserCircle, roles: ['student'] },
  { href: '/student/mentors', label: 'Find Mentors', icon: Search, roles: ['student'] },
  { href: '/student/ai-mentor-match', label: 'AI Mentor Match', icon: Bot, roles: ['student'] },
  { href: '/student/open-sessions', label: 'Open Sessions', icon: Users, roles: ['student'] },
  { href: '/student/sessions', label: 'My Sessions', icon: CalendarDays, roles: ['student'] },
  { href: '/student/settings', label: 'Settings', icon: Settings, roles: ['student'] },

  // Mentor
  { href: '/mentor/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['mentor'] },
  { href: '/mentor/profile', label: 'My Profile', icon: UserCircle, roles: ['mentor'] },
  { href: '/mentor/appointments', label: 'Appointments', icon: ListChecks, roles: ['mentor'] },
  { href: '/mentor/open-sessions', label: 'My Open Sessions', icon: Briefcase, roles: ['mentor'] },
  { href: '/mentor/settings', label: 'Settings', icon: Settings, roles: ['mentor'] },
  
  // Admin
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin'] },
  { href: '/admin/users', label: 'User Management', icon: Users, roles: ['admin'] },
  { href: '/admin/pricing', label: 'Pricing', icon: DollarSign, roles: ['admin'] },
  { href: '/admin/settings', label: 'Platform Settings', icon: SlidersHorizontal, roles: ['admin'] },
  // { href: '/admin/account-settings', label: 'Account Settings', icon: Settings, roles: ['admin'] }, // Merged into Platform settings or specific profile
];


export function AppSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  if (!user) return null;

  const userNavItems = navItems.filter(item => item.roles.includes(user.role));

  return (
    <Sidebar collapsible="icon" defaultOpen={true} >
      <SidebarContent className="p-2">
        <SidebarMenu>
          {userNavItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <Link href={item.href} passHref legacyBehavior>
                <SidebarMenuButton
                  isActive={pathname.startsWith(item.href)}
                  tooltip={{ children: item.label, side: 'right', className: "text-xs" }}
                  className="justify-start"
                >
                  <item.icon className="h-4 w-4 mr-2 shrink-0" />
                  <span className="truncate text-sm">{item.label}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-2 border-t border-sidebar-border">
        <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton onClick={() => logout()} className="justify-start" tooltip={{ children: "Logout", side: 'right', className: "text-xs" }}>
                    <LogOut className="h-4 w-4 mr-2 shrink-0" />
                    <span className="truncate text-sm">Logout</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
