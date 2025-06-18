
"use client";

import { useState, useEffect, type FormEvent } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import type { OpenSession } from '@/lib/types';
import { Loader2, PlusCircle, Edit, Trash2, Users, Calendar, Tag, Info } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { format, parseISO } from 'date-fns';

// Mock Data
let mockMentorOpenSessions: OpenSession[] = [
  { id: 'mos1', mentorId: 'mentor@example.com', mentorName: 'Dr. Emily Mentor', title: 'Intro to University Applications', description: 'Covering common pitfalls and tips for USA university applications.', dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), duration: 60, topicTag: 'College Applications', maxAttendees: 25, registeredAttendees: ['s1', 's2', 's3'], coverImageUrl: 'https://placehold.co/600x338.png' },
  { id: 'mos2', mentorId: 'mentor@example.com', mentorName: 'Dr. Emily Mentor', title: 'Tech Interview Prep AMA', description: 'Ask me anything about preparing for technical interviews at FAANG companies.', dateTime: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), duration: 90, topicTag: 'Career Prep', maxAttendees: 50, registeredAttendees: [], coverImageUrl: 'https://placehold.co/600x338.png' },
];

const initialSessionState: Partial<OpenSession> = {
  title: '',
  description: '',
  dateTime: format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), "yyyy-MM-dd'T'HH:mm"), // Default to one week from now
  duration: 60,
  topicTag: '',
  maxAttendees: 25,
};

export default function MentorOpenSessionsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [sessions, setSessions] = useState<OpenSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentSession, setCurrentSession] = useState<Partial<OpenSession>>(initialSessionState);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setIsLoading(true);
      // Simulate API call
      setTimeout(() => {
        setSessions(mockMentorOpenSessions.filter(s => s.mentorId === user.id));
        setIsLoading(false);
      }, 500);
    }
  }, [user]);

   useEffect(() => {
    if (searchParams.get('action') === 'create' && !isDialogOpen) {
      handleOpenDialog(null); // Open dialog for new session if not already open
    }
  }, [searchParams, isDialogOpen]);


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const val = name === 'duration' || name === 'maxAttendees' ? parseInt(value) : value;
    setCurrentSession(prev => ({ ...prev, [name]: val }));
  };

  const handleOpenDialog = (session: OpenSession | null) => {
    if (session) {
      const formattedDateTime = session.dateTime ? format(parseISO(session.dateTime), "yyyy-MM-dd'T'HH:mm") : '';
      setCurrentSession({ ...session, dateTime: formattedDateTime });
      setEditingSessionId(session.id);
    } else {
      setCurrentSession(initialSessionState);
      setEditingSessionId(null);
    }
    setIsDialogOpen(true);
  };

  const handleDialogClose = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
        // Clear action from URL when dialog is closed
        router.replace('/mentor/open-sessions', { scroll: false });
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setIsSubmitting(true);

    const sessionDataToSave: OpenSession = {
      ...initialSessionState, 
      ...currentSession,
      id: editingSessionId || `mos${Date.now()}`, 
      mentorId: user.id,
      mentorName: user.name,
      dateTime: currentSession.dateTime ? new Date(currentSession.dateTime).toISOString() : new Date().toISOString(), 
      registeredAttendees: editingSessionId ? sessions.find(s=>s.id === editingSessionId)?.registeredAttendees || [] : [],
    } as OpenSession;

    await new Promise(resolve => setTimeout(resolve, 1000));
    if (editingSessionId) {
      mockMentorOpenSessions = mockMentorOpenSessions.map(s => s.id === editingSessionId ? sessionDataToSave : s);
      setSessions(prev => prev.map(s => s.id === editingSessionId ? sessionDataToSave : s));
      toast({ title: 'Session Updated', description: `"${sessionDataToSave.title}" has been updated.` });
    } else {
      mockMentorOpenSessions.push(sessionDataToSave);
      setSessions(prev => [...prev, sessionDataToSave]);
      toast({ title: 'Session Created', description: `"${sessionDataToSave.title}" has been created.` });
    }
    
    setIsSubmitting(false);
    handleDialogClose(false); // Close dialog and clear URL params
  };

  const handleDeleteSession = (sessionId: string) => {
    mockMentorOpenSessions = mockMentorOpenSessions.filter(s => s.id !== sessionId);
    setSessions(prev => prev.filter(s => s.id !== sessionId));
    toast({ title: 'Session Deleted', description: 'The open session has been deleted.' });
  };


  if (isLoading) {
    return <div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={handleDialogClose}>
      <div className="space-y-6">
        <PageHeader 
          title="My Open Sessions" 
          description="Create and manage your group sessions for students."
          actions={
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog(null)}>
                <PlusCircle className="mr-2 h-4 w-4" /> Create New Session
              </Button>
            </DialogTrigger>
          }
        />
        
        {sessions.length === 0 ? (
          <Card className="text-center py-12">
              <CardContent>
                  <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-xl font-semibold">No Open Sessions Yet</h3>
                  <p className="text-muted-foreground mt-2 mb-4">Create your first open session to engage with students.</p>
                  <DialogTrigger asChild>
                      <Button onClick={() => handleOpenDialog(null)}>
                          <PlusCircle className="mr-2 h-4 w-4" /> Create New Session
                      </Button>
                  </DialogTrigger>
              </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sessions.map(session => (
              <Card key={session.id}>
                <CardHeader>
                  <CardTitle className="text-base">{session.title}</CardTitle>
                  <CardDescription className="text-xs">
                    {format(new Date(session.dateTime), 'PPP @ p')} ({session.duration} mins)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  <p className="flex items-center"><Tag className="h-3 w-3 mr-2 text-primary" />Topic: {session.topicTag}</p>
                  <p className="flex items-center"><Users className="h-3 w-3 mr-2 text-primary" />{session.registeredAttendees.length} / {session.maxAttendees} Registered</p>
                  <p className="line-clamp-2"><Info className="h-3 w-3 mr-2 text-primary inline-block align-text-top" />{session.description}</p>
                </CardContent>
                <CardFooter className="flex justify-end gap-2">
                  <DialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => handleOpenDialog(session)}>
                          <Edit className="mr-1 h-3 w-3" /> Edit
                      </Button>
                  </DialogTrigger>
                  <Button variant="destructive" size="sm" onClick={() => handleDeleteSession(session.id)}>
                    <Trash2 className="mr-1 h-3 w-3" /> Delete
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-lg">{editingSessionId ? 'Edit' : 'Create'} Open Session</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 py-2">
            <div>
              <Label htmlFor="title">Session Title</Label>
              <Input id="title" name="title" value={currentSession.title || ''} onChange={handleInputChange} required />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" value={currentSession.description || ''} onChange={handleInputChange} rows={3} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="dateTime">Date & Time</Label>
                <Input id="dateTime" name="dateTime" type="datetime-local" value={currentSession.dateTime || ''} onChange={handleInputChange} required />
              </div>
              <div>
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input id="duration" name="duration" type="number" value={currentSession.duration || 60} onChange={handleInputChange} min="15" required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="topicTag">Topic Tag</Label>
                <Input id="topicTag" name="topicTag" value={currentSession.topicTag || ''} onChange={handleInputChange} placeholder="e.g., AI, Startups" required />
              </div>
              <div>
                <Label htmlFor="maxAttendees">Max Attendees</Label>
                <Input id="maxAttendees" name="maxAttendees" type="number" value={currentSession.maxAttendees || 25} onChange={handleInputChange} min="1" required />
              </div>
            </div>
             <div>
                <Label htmlFor="coverImageUrl">Cover Image URL (Optional)</Label>
                <Input id="coverImageUrl" name="coverImageUrl" value={currentSession.coverImageUrl || ''} onChange={handleInputChange} placeholder="https://example.com/image.png" />
              </div>
            <DialogFooter className="pt-4">
              <DialogClose asChild>
                <Button type="button" variant="outline" onClick={() => handleDialogClose(false)}>Cancel</Button>
              </DialogClose>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {editingSessionId ? 'Save Changes' : 'Create Session'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </div>
    </Dialog>
  );
}
