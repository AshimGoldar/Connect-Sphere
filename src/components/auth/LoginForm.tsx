
"use client";

import { useState, type FormEvent } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { Role } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LogIn } from 'lucide-react';
import Link from 'next/link';

export function LoginForm() {
  const [email, setEmail] = useState('');
  // const [password, setPassword] = useState(''); // Password validation not implemented
  const [selectedRole, setSelectedRole] = useState<Role | undefined>(undefined);
  const { login, loading } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!email) {
        toast({ title: "Login Error", description: "Please enter an email address.", variant: "destructive" });
        return;
    }
    try {
      await login(email, selectedRole);
      // Redirect is handled within AuthContext
    } catch (error) {
      toast({
        title: 'Login Failed',
        description: (error as Error).message || 'An unexpected error occurred.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Card className="w-full max-w-sm shadow-xl">
      <CardHeader className="text-center">
        <CardTitle className="font-headline">ConnectSphere</CardTitle>
        <CardDescription>Sign in to access your account</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          {/* <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              placeholder="••••••••"
            />
          </div> */}
          <div className="space-y-2">
            <Label htmlFor="role-select">Login as (for testing)</Label>
            <Select onValueChange={(value) => setSelectedRole(value as Role)} defaultValue={selectedRole} disabled={loading}>
              <SelectTrigger id="role-select">
                <SelectValue placeholder="Select a role to auto-login" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="student">Student (student@example.com)</SelectItem>
                <SelectItem value="mentor">Mentor (mentor@example.com)</SelectItem>
                <SelectItem value="admin">Admin (admin@example.com)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Enter any email or select a role for quick login with mock data. Password field is disabled.
            </p>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button type="submit" className="w-full" disabled={loading}>
            <LogIn className="mr-2 h-4 w-4" />
            {loading ? 'Logging in...' : 'Login'}
          </Button>
          <Button variant="link" size="sm" asChild className="p-0 h-auto">
            <Link href="/register">Don't have an account? Register</Link>
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
