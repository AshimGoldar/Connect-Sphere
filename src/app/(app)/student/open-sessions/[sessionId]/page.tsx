
"use client";

import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { OpenSession } from '@/lib/types';
import { Calendar, Clock, Users, Tag, Info, UserCircle, Loader2, ArrowLeft, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { format } from 'date-fns';
import { useAuth } from '@/hooks/useAuth';

// Mock Data (same as the listing page for consistency)
const mockOpenSessionsData: OpenSession[] = [
  { id: 'os1', mentorId: 'm1', mentorName: 'Dr. Evelyn Reed', title: 'AMA on AI Careers', description: 'Ask me anything about starting a career in Artificial Intelligence. We will cover trends, required skills, and application tips. This session is interactive, so come prepared with your questions!', dateTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), duration: 60, topicTag: 'AI/ML', maxAttendees: 50, registeredAttendees: ['s1', 's2'], coverImageUrl: 'https://placehold.co/800x450.png' },
  { id: 'os2', mentorId: 'm2', mentorName: 'John Carter', title: 'Startup Ideation Workshop', description: 'Learn how to brainstorm and validate startup ideas. Interactive session with case studies and group activities designed to help you flesh out your entrepreneurial concepts.', dateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), duration: 90, topicTag: 'Startups', maxAttendees: 30, registeredAttendees: [], coverImageUrl: 'https://placehold.co/800x450.png' },
  { id: 'os3', mentorId: 'm3', mentorName: 'Alice Wonderland', title: 'Crafting Compelling College Essays', description: 'Tips and tricks for writing application essays that stand out. We will analyze successful essay examples and discuss common pitfalls to avoid.', dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), duration: 60, topicTag: 'College Applications', maxAttendees: 40, registeredAttendees: ['s3'], coverImageUrl: 'https://placehold.co/800x450.png' },
];

export default function OpenSessionDetailPage() {
  const params = useParams();
  const sessionId = params.sessionId as string;
  const { toast } = useToast();
  const { user } = useAuth();

  const [session, setSession] = useState<OpenSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      const foundSession = mockOpenSessionsData.find(s => s.id === sessionId);
      setSession(foundSession || null);
      if (foundSession && user) {
        setIsRegistered(foundSession.registeredAttendees.includes(user.id));
      }
      setIsLoading(false);
    }, 500);
  }, [sessionId, user]);

  const handleRegister = async () => {
    if (!session || !user) return;
    setIsRegistering(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Update mock data (in a real app, this would be a backend update)
    if (session) {
        const updatedSession = {
            ...session,
            registeredAttendees: [...session.registeredAttendees, user.id],
        };
        // This part is tricky with mock data; ideally, we'd update the source
        // For now, just update local state for UI feedback
        setSession(updatedSession);
    }

    setIsRegistered(true);
    toast({
      title: "Successfully Registered!",
      description: `You've registered for "${session.title}".`,
    });
    setIsRegistering(false);
  };
  
  // const handleUnregister - Placeholder for unregistering

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

  if (!session) {
    return <PageHeader title="Session Not Found" description="The open session you are looking for does not exist or is no longer available." />;
  }

  const spotsLeft = session.maxAttendees - session.registeredAttendees.length;
  const canRegister = spotsLeft > 0 && !isRegistered;

  return (
    <div className="space-y-8">
       <Button variant="outline" size="sm" onClick={() => window.history.back()} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Open Sessions
      </Button>

      {session.coverImageUrl && (
        <div className="relative aspect-[16/9] w-full rounded-lg overflow-hidden shadow-lg">
          <Image src={session.coverImageUrl} alt={session.title} layout="fill" objectFit="cover" data-ai-hint="presentation education online"/>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl font-headline">{session.title}</CardTitle>
              <CardDescription className="text-base text-muted-foreground">
                Hosted by <span className="text-primary font-medium">{session.mentorName}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground flex items-center mb-1"><Info className="h-4 w-4 mr-2"/> Session Description</h3>
                <p className="text-sm whitespace-pre-line">{session.description}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="flex items-center text-sm">
                  <Calendar className="h-4 w-4 mr-2 text-primary" />
                  <span>Date: {format(new Date(session.dateTime), 'EEEE, MMMM d, yyyy')}</span>
                </div>
                <div className="flex items-center text-sm">
                  <Clock className="h-4 w-4 mr-2 text-primary" />
                  <span>Time: {format(new Date(session.dateTime), 'p')} ({session.duration} mins)</span>
                </div>
                <div className="flex items-center text-sm">
                  <Tag className="h-4 w-4 mr-2 text-primary" />
                  <span>Topic: <Badge variant="secondary">{session.topicTag}</Badge></span>
                </div>
                <div className="flex items-center text-sm">
                  <Users className="h-4 w-4 mr-2 text-primary" />
                  <span>Attendees: {session.registeredAttendees.length} / {session.maxAttendees}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Registration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {isRegistered ? (
                <div className="flex items-center text-green-600 bg-green-50 p-3 rounded-md">
                  <CheckCircle className="h-5 w-5 mr-2" />
                  <span className="text-sm font-medium">You are registered for this session!</span>
                </div>
              ) : spotsLeft > 0 ? (
                <p className="text-sm text-muted-foreground">{spotsLeft} spot(s) left. Register now to secure your place.</p>
              ) : (
                <p className="text-sm text-destructive-foreground bg-destructive p-3 rounded-md">This session is full.</p>
              )}
              
              {canRegister && (
                <Button className="w-full" onClick={handleRegister} disabled={isRegistering}>
                  {isRegistering ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  {isRegistering ? 'Registering...' : 'Register for Session'}
                </Button>
              )}
              {/* Placeholder for unregister button if needed */}
              {/* {isRegistered && <Button variant="outline" className="w-full">Unregister</Button>} */}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
