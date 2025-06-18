
"use client";

import { useState, useMemo, useEffect } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Appointment, OpenSession } from '@/lib/types';
import { CalendarCheck, CheckCircle, Clock, AlertTriangle, Loader2, Users, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/ui/badge';

// Mock Data
const mockAppointments: Appointment[] = [
  { id: 'apt1', studentId: 'student@example.com', studentName: 'Alex Student', mentorId: 'm1', mentorName: 'Dr. Evelyn Reed', dateTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), duration: 30, status: 'confirmed', topic: 'AI Project Idea Discussion' },
  { id: 'apt2', studentId: 'student@example.com', studentName: 'Alex Student', mentorId: 'm2', mentorName: 'John Carter', dateTime: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(), duration: 45, status: 'pending', topic: 'Startup Pitch Review' },
  { id: 'apt3', studentId: 'student@example.com', studentName: 'Alex Student', mentorId: 'm3', mentorName: 'Alice Wonderland', dateTime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), duration: 60, status: 'completed', topic: 'College Essay Brainstorming' },
];

const mockRegisteredOpenSessions: OpenSession[] = [
   { id: 'os1', mentorId: 'm1', mentorName: 'Dr. Evelyn Reed', title: 'AMA on AI Careers', description: 'Ask me anything about starting a career in Artificial Intelligence.', dateTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), duration: 60, topicTag: 'AI/ML', maxAttendees: 50, registeredAttendees: ['student@example.com', 's2'] },
   { id: 'os3', mentorId: 'm3', mentorName: 'Alice Wonderland', title: 'Crafting Compelling College Essays', description: 'Tips and tricks for writing application essays that stand out.', dateTime: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), duration: 60, topicTag: 'College Applications', maxAttendees: 40, registeredAttendees: ['student@example.com'] },
];

export default function StudentSessionsPage() {
  const { user } = useAuth();
  const [upcomingSessions, setUpcomingSessions] = useState<(Appointment | OpenSession)[]>([]);
  const [pastSessions, setPastSessions] = useState<(Appointment | OpenSession)[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      setIsLoading(true);
      // Simulate API call to fetch student's sessions
      setTimeout(() => {
        const now = new Date();
        
        const studentAppointments = mockAppointments.filter(apt => apt.studentId === user.id);
        const studentOpenSessions = mockRegisteredOpenSessions.filter(os => os.registeredAttendees.includes(user.id));
        
        const allSessions = [
          ...studentAppointments.map(apt => ({ ...apt, type: 'appointment' as const })),
          ...studentOpenSessions.map(os => ({ ...os, type: 'open-session' as const }))
        ];
        
        allSessions.sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime());

        setUpcomingSessions(allSessions.filter(s => new Date(s.dateTime) >= now));
        setPastSessions(allSessions.filter(s => new Date(s.dateTime) < now));
        setIsLoading(false);
      }, 1000);
    }
  }, [user]);

  const renderSessionCard = (session: (Appointment | OpenSession) & {type: 'appointment' | 'open-session'}) => {
    const isAppointment = session.type === 'appointment';
    const title = isAppointment ? (session as Appointment).topic || `1-on-1 with ${(session as Appointment).mentorName}` : (session as OpenSession).title;
    const description = isAppointment ? `Mentor: ${(session as Appointment).mentorName}` : `Hosted by: ${(session as OpenSession).mentorName}`;
    const status = isAppointment ? (session as Appointment).status : 'Registered';

    let statusIcon = <Clock className="h-4 w-4 text-yellow-500" />;
    if (status === 'confirmed' || status === 'Registered') statusIcon = <CheckCircle className="h-4 w-4 text-green-500" />;
    if (status === 'completed') statusIcon = <CheckCircle className="h-4 w-4 text-gray-500" />;
    if (status === 'cancelled' || status === 'rescheduled_by_mentor') statusIcon = <AlertTriangle className="h-4 w-4 text-red-500" />;
    
    const linkTo = isAppointment ? `/student/mentors/${(session as Appointment).mentorId}` : `/student/open-sessions/${session.id}`;

    return (
      <Card key={session.id}>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-base">{title}</CardTitle>
              <CardDescription className="text-xs">{description}</CardDescription>
            </div>
            <Badge variant={status === 'confirmed' || status === 'Registered' ? 'default' : 'outline'} className="capitalize text-xs whitespace-nowrap">
              {statusIcon} <span className="ml-1">{status}</span>
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-1 text-xs">
          <p className="flex items-center"><CalendarCheck className="h-3 w-3 mr-2 text-primary" /> {format(new Date(session.dateTime), 'EEE, MMM d, yyyy @ p')}</p>
          <p className="flex items-center"><Clock className="h-3 w-3 mr-2 text-primary" /> Duration: {session.duration} minutes</p>
          {isAppointment && (session as Appointment).notes && <p className="flex items-center"><MessageSquare className="h-3 w-3 mr-2 text-primary" /> Notes: {(session as Appointment).notes}</p>}
          {!isAppointment && <p className="flex items-center"><Users className="h-3 w-3 mr-2 text-primary" /> Type: Open Session - {(session as OpenSession).topicTag}</p>}
        </CardContent>
        <CardFooter>
          <Button variant="outline" size="sm" asChild>
            <Link href={linkTo}>View Details</Link>
          </Button>
          {/* Add more actions like "Reschedule" or "Cancel" if applicable */}
        </CardFooter>
      </Card>
    );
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
      <PageHeader title="My Sessions" description="Manage and view your upcoming and past mentorship sessions." />

      <Tabs defaultValue="upcoming">
        <TabsList className="grid w-full grid-cols-2 md:w-1/2">
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="past">Past</TabsTrigger>
        </TabsList>
        <TabsContent value="upcoming" className="mt-6">
          {upcomingSessions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {upcomingSessions.map(renderSessionCard)}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">No upcoming sessions scheduled.</p>
          )}
        </TabsContent>
        <TabsContent value="past" className="mt-6">
          {pastSessions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pastSessions.map(renderSessionCard)}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">No past sessions found.</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
