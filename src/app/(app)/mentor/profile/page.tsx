
"use client";

import { useState, useEffect, type FormEvent } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from '@/hooks/use-toast';
import type { MentorProfile as MentorProfileType, AvailabilitySlot } from '@/lib/types';
import { Loader2, Save, PlusCircle, Trash2, Calendar as CalendarIcon } from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';

// Mock mentor profile data
const MOCK_MENTOR_PROFILE: MentorProfileType = {
  id: 'mentor_profile_1',
  userId: 'mentor@example.com',
  professionalExperience: 'Senior Software Engineer at TechGiant Inc.',
  collegeAttended: 'Massachusetts Institute of Technology (MIT)',
  degreeMajor: 'M.Eng in Computer Science',
  expertiseTags: ['Software Architecture', 'Cloud Computing', 'Career Development', 'Interview Prep'],
  bio: 'Seasoned software engineer with over 10 years of experience in building scalable systems. Passionate about guiding aspiring engineers. I can help with technical deep-dives, career planning, and navigating the tech industry. My focus is on practical advice and actionable steps.',
  availabilitySlots: [
    { date: format(new Date(), 'yyyy-MM-dd'), timeSlots: ['09:00', '10:00', '14:00'] },
    { date: format(new Date(Date.now() + 24 * 60 * 60 * 1000), 'yyyy-MM-dd'), timeSlots: ['11:00', '15:00', '16:00'] },
  ],
  acceptedSessionDurations: [30, 45, 60],
};

const ALL_POSSIBLE_DURATIONS = [15, 30, 45, 60]; // in minutes

export default function MentorProfilePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<Partial<MentorProfileType>>(MOCK_MENTOR_PROFILE);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user && user.mentorProfileId) {
      setIsLoading(true);
      setTimeout(() => {
        setProfile(MOCK_MENTOR_PROFILE);
        setIsLoading(false);
      }, 500);
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
     if (name === "expertiseTags") {
      setProfile(prev => ({ ...prev, [name]: value.split(',').map(item => item.trim()).filter(Boolean) }));
    } else {
      setProfile(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleDurationChange = (duration: number, checked: boolean) => {
    setProfile(prev => {
      const currentDurations = prev.acceptedSessionDurations || [];
      if (checked) {
        return { ...prev, acceptedSessionDurations: [...currentDurations, duration].sort((a,b)=>a-b) };
      } else {
        return { ...prev, acceptedSessionDurations: currentDurations.filter(d => d !== duration) };
      }
    });
  };
  
  const handleAvailabilityChange = (index: number, field: keyof AvailabilitySlot, value: string | string[]) => {
    setProfile(prev => {
        const updatedSlots = [...(prev.availabilitySlots || [])];
        if (field === 'timeSlots' && typeof value === 'string') {
            updatedSlots[index] = { ...updatedSlots[index], [field]: value.split(',').map(t => t.trim()).filter(Boolean) };
        } else if (field === 'date' && typeof value === 'string') {
             updatedSlots[index] = { ...updatedSlots[index], [field]: value };
        }
        return { ...prev, availabilitySlots: updatedSlots };
    });
  };

  const addAvailabilitySlot = () => {
    setProfile(prev => ({
      ...prev,
      availabilitySlots: [...(prev.availabilitySlots || []), { date: format(new Date(), 'yyyy-MM-dd'), timeSlots: [] }]
    }));
  };

  const removeAvailabilitySlot = (index: number) => {
    setProfile(prev => ({
      ...prev,
      availabilitySlots: (prev.availabilitySlots || []).filter((_, i) => i !== index)
    }));
  };


  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Updated mentor profile:', profile);
    toast({
      title: 'Profile Updated',
      description: 'Your mentor profile has been successfully updated.',
    });
    setIsSaving(false);
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <PageHeader title="My Mentor Profile" description="Manage your public profile and availability." />
      
      <form onSubmit={handleSubmit}>
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Basic Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" value={user?.name || ''} disabled />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" value={user?.email || ''} disabled />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="professionalExperience">Professional Experience (Optional)</Label>
                <Input id="professionalExperience" name="professionalExperience" value={profile.professionalExperience || ''} onChange={handleChange} placeholder="e.g., Senior Developer at Google" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="space-y-1.5">
                    <Label htmlFor="collegeAttended">College Attended</Label>
                    <Input id="collegeAttended" name="collegeAttended" value={profile.collegeAttended || ''} onChange={handleChange} placeholder="e.g., Stanford University" />
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="degreeMajor">Degree / Major</Label>
                    <Input id="degreeMajor" name="degreeMajor" value={profile.degreeMajor || ''} onChange={handleChange} placeholder="e.g., B.S. in Computer Science" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Expertise & Bio</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="expertiseTags">Areas of Expertise/Guidance (comma-separated tags)</Label>
                <Input id="expertiseTags" name="expertiseTags" value={profile.expertiseTags?.join(', ') || ''} onChange={handleChange} placeholder="e.g., AI, College Applications, Career Advice" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="bio">Detailed Bio</Label>
                <Textarea id="bio" name="bio" value={profile.bio || ''} onChange={handleChange} placeholder="Share your experience, what you can help with, etc." rows={5} />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader><CardTitle className="text-base">Session Settings</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Accepted Session Durations</Label>
                <div className="flex flex-wrap gap-x-6 gap-y-2">
                  {ALL_POSSIBLE_DURATIONS.map(duration => (
                    <div key={duration} className="flex items-center space-x-2">
                      <Checkbox 
                        id={`duration-${duration}`} 
                        checked={profile.acceptedSessionDurations?.includes(duration)}
                        onCheckedChange={(checked) => handleDurationChange(duration, !!checked)}
                      />
                      <Label htmlFor={`duration-${duration}`} className="text-sm font-normal">{duration} minutes</Label>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-base">Availability Slots</CardTitle>
                <Button type="button" variant="outline" size="sm" onClick={addAvailabilitySlot}><PlusCircle className="h-4 w-4 mr-2"/> Add Slot</Button>
              </div>
              <CardDescription>Define dates and times you are available for sessions.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {(profile.availabilitySlots || []).map((slot, index) => (
                <div key={index} className="p-3 border rounded-md space-y-3">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs">Slot {index + 1}</Label>
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeAvailabilitySlot(index)} className="h-7 w-7">
                      <Trash2 className="h-4 w-4 text-destructive"/>
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor={`date-${index}`} className="text-xs">Date</Label>
                      <Input 
                        type="date" 
                        id={`date-${index}`} 
                        value={slot.date ? format(parseISO(slot.date), 'yyyy-MM-dd') : ''} // Ensure valid date string for input
                        onChange={(e) => handleAvailabilityChange(index, 'date', e.target.value)}
                        className="h-9"
                      />
                    </div>
                    <div>
                      <Label htmlFor={`times-${index}`} className="text-xs">Available Times (HH:mm, comma-separated)</Label>
                      <Input 
                        id={`times-${index}`} 
                        value={slot.timeSlots.join(', ')} 
                        onChange={(e) => handleAvailabilityChange(index, 'timeSlots', e.target.value)}
                        placeholder="e.g., 09:00, 10:30, 14:00"
                        className="h-9"
                      />
                    </div>
                  </div>
                </div>
              ))}
              {(!profile.availabilitySlots || profile.availabilitySlots.length === 0) && (
                <p className="text-xs text-muted-foreground text-center py-2">No availability slots defined. Click "Add Slot" to get started.</p>
              )}
            </CardContent>
          </Card>
            
          <div className="flex justify-end pt-2">
              <Button type="submit" disabled={isSaving}>
                  {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  Save Profile Changes
              </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
