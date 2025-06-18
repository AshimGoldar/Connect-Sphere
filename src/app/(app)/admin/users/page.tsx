
"use client";

import { useState, useMemo } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import type { User as AppUser } from '@/lib/types';
import { MoreHorizontal, Search as SearchIcon, UserPlus, Edit2, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';

// Mock Data
const mockUsersData: AppUser[] = [
  { id: 's1', name: 'Alex Student', email: 'alex.student@example.com', role: 'student', avatarUrl: 'https://placehold.co/40x40.png' },
  { id: 's2', name: 'Bob K. Student', email: 'bob.student@example.com', role: 'student', avatarUrl: 'https://placehold.co/40x40.png' },
  { id: 'm1', name: 'Dr. Evelyn Reed', email: 'e.reed@example.com', role: 'mentor', avatarUrl: 'https://placehold.co/40x40.png' },
  { id: 'm2', name: 'John Carter', email: 'j.carter@example.com', role: 'mentor', avatarUrl: 'https://placehold.co/40x40.png' },
  { id: 'a1', name: 'Chris Admin', email: 'admin@example.com', role: 'admin', avatarUrl: 'https://placehold.co/40x40.png' },
];

export default function AdminUsersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'student' | 'mentor' | 'all'>('all');
  const { toast } = useToast();

  const filteredUsers = useMemo(() => {
    return mockUsersData.filter(user => {
      const nameMatch = user.name.toLowerCase().includes(searchTerm.toLowerCase());
      const emailMatch = user.email.toLowerCase().includes(searchTerm.toLowerCase());
      const roleMatch = roleFilter === 'all' || user.role === roleFilter;
      return (nameMatch || emailMatch) && roleMatch && user.role !== 'admin'; // Exclude other admins from list
    });
  }, [searchTerm, roleFilter]);

  const students = useMemo(() => filteredUsers.filter(u => u.role === 'student'), [filteredUsers]);
  const mentors = useMemo(() => filteredUsers.filter(u => u.role === 'mentor'), [filteredUsers]);

  const handleUserAction = (userId: string, action: 'edit' | 'remove') => {
    toast({
      title: `Action: ${action}`,
      description: `User ${userId} action is a placeholder.`,
    });
  };

  const getInitials = (name: string) => {
    const names = name.split(' ');
    let initials = names[0].substring(0, 1).toUpperCase();
    if (names.length > 1) {
      initials += names[names.length - 1].substring(0, 1).toUpperCase();
    }
    return initials;
  };

  const renderUserTable = (users: AppUser[], userType: string) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[60px]">Avatar</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.length > 0 ? users.map(user => (
          <TableRow key={user.id}>
            <TableCell>
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.avatarUrl || `https://placehold.co/40x40.png?text=${getInitials(user.name)}`} alt={user.name} data-ai-hint="person avatar"/>
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
              </Avatar>
            </TableCell>
            <TableCell className="font-medium">{user.name}</TableCell>
            <TableCell>{user.email}</TableCell>
            <TableCell className="text-right">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleUserAction(user.id, 'edit')}>
                    <Edit2 className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" /> Edit (Placeholder)
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleUserAction(user.id, 'remove')} className="text-red-600 focus:text-red-600 focus:bg-red-50">
                    <Trash2 className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" /> Remove (Placeholder)
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        )) : (
          <TableRow>
            <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
              No {userType} found matching your criteria.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description="View, add, edit, and remove student and mentor accounts."
        actions={
          <Button disabled>
            <UserPlus className="mr-2 h-4 w-4" /> Add User (Placeholder)
          </Button>
        }
      />

      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            <div className="md:w-1/4">
              <Select value={roleFilter} onValueChange={(value) => setRoleFilter(value as 'student' | 'mentor' | 'all')}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles (Students & Mentors)</SelectItem>
                  <SelectItem value="student">Students Only</SelectItem>
                  <SelectItem value="mentor">Mentors Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="students" onValueChange={(value) => setRoleFilter(value as 'student' | 'mentor')}>
        <TabsList className="grid w-full grid-cols-2 md:w-1/3">
          <TabsTrigger value="students">Students ({students.length})</TabsTrigger>
          <TabsTrigger value="mentors">Mentors ({mentors.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="students" className="mt-4">
          <Card>{renderUserTable(students, 'students')}</Card>
        </TabsContent>
        <TabsContent value="mentors" className="mt-4">
          <Card>{renderUserTable(mentors, 'mentors')}</Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

    