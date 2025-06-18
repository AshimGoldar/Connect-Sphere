
"use client";

import { useState, useEffect, type FormEvent } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { StudentProfile as StudentProfileType } from '@/lib/types';
import { Loader2, Save } from 'lucide-react';

// Mock student profile data
const MOCK_STUDENT_PROFILE: StudentProfileType = {
  id: 'student_profile_1',
  userId: 'student@example.com',
  academicYear: 'Class 12',
  intendedMajor: 'Computer Science',
  targetColleges: ['Stanford University', 'MIT', 'UC Berkeley'],
  academicInterests: ['Artificial Intelligence', 'Web Development', 'Cybersecurity'],
  bio: 'Aspiring software engineer passionate about creating innovative solutions. Eager to learn from experienced mentors and gain insights into top tech programs.',
};

export default function StudentProfilePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<Partial<StudentProfileType>>(MOCK_STUDENT_PROFILE);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // In a real app, fetch profile based on user.studentProfileId
  useEffect(() => {
    if (user && user.studentProfileId) {
      setIsLoading(true);
      // Simulate API call
      setTimeout(() => {
        setProfile(MOCK_STUDENT_PROFILE); // Assume MOCK_STUDENT_PROFILE matches user.studentProfileId
        setIsLoading(false);
      }, 500);
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === "targetColleges" || name === "academicInterests") {
      setProfile(prev => ({ ...prev, [name]: value.split(',').map(item => item.trim()).filter(Boolean) }));
    } else {
      setProfile(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Updated student profile:', profile);
    toast({
      title: 'Profile Updated',
      description: 'Your profile has been successfully updated.',
    });
    setIsSaving(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="My Profile" description="Manage your student profile details." />
      
      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Personal & Academic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" name="name" value={user?.name || ''} disabled />
                <p className="text-xs text-muted-foreground">Your name is managed in account settings.</p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" value={user?.email || ''} disabled />
                 <p className="text-xs text-muted-foreground">Your email is managed in account settings.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                    <Label htmlFor="academicYear">Current Academic Year</Label>
                    <Input id="academicYear" name="academicYear" value={profile.academicYear || ''} onChange={handleChange} placeholder="e.g., Class 12, Freshman" />
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="intendedMajor">Intended Major/Field of Study</Label>
                    <Input id="intendedMajor" name="intendedMajor" value={profile.intendedMajor || ''} onChange={handleChange} placeholder="e.g., Computer Science, Economics" />
                </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="targetColleges">Target Colleges (comma-separated)</Label>
              <Input id="targetColleges" name="targetColleges" value={profile.targetColleges?.join(', ') || ''} onChange={handleChange} placeholder="e.g., Stanford University, MIT" />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="academicInterests">Academic Interests (comma-separated)</Label>
              <Input id="academicInterests" name="academicInterests" value={profile.academicInterests?.join(', ') || ''} onChange={handleChange} placeholder="e.g., AI, Quantum Physics, Ancient History" />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bio">Brief Bio</Label>
              <Textarea id="bio" name="bio" value={profile.bio || ''} onChange={handleChange} placeholder="Tell mentors a bit about yourself, your goals, and what you're looking for." rows={4} />
            </div>
            
            <div className="flex justify-end pt-4">
                <Button type="submit" disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    Save Changes
                </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}

