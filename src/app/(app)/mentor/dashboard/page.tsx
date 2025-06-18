
"use client";

import { useAuth } from '@/hooks/useAuth';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { ArrowRight, UserCircle, CalendarPlus, BarChart3, CheckSquare, Clock, Users } from 'lucide-react';
import type { Appointment } from '@/lib/types';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';


// Mock Data
const mockPendingRequests: Appointment[] = [
  { id: 'apt2', studentId: 's2', studentName: 'Bob Student', mentorId: 'mentor@example.com', mentorName: 'Dr. Emily Mentor', dateTime: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(), duration: 45, status: 'pending', topic: 'Startup Pitch Review' },
  { id: 'apt4', studentId: 's3', studentName: 'Charlie Student', mentorId: 'mentor@example.com', mentorName: 'Dr. Emily Mentor', dateTime: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(), duration: 60, status: 'pending', topic: 'Career Path Discussion' },
];

const mockUpcomingAppointments: Appointment[] = [
  { id: 'apt1', studentId: 's1', studentName: 'Alex Student', mentorId: 'mentor@example.com', mentorName: 'Dr. Emily Mentor', dateTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), duration: 30, status: 'confirmed', topic: 'AI Project Idea Discussion' },
];

export default function MentorDashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  if (!user) return null;

  // Placeholder actions
  const handleManageRequest = (appointmentId: string, action: 'accept' | 'reschedule') => {
    console.log(`Mentor action: ${action} appointment ${appointmentId}`);
    toast({
      title: `Request ${action === 'accept' ? 'Accepted' : 'Reschedule Initiated'}`,
      description: `Action for appointment ${appointmentId} is a placeholder.`,
    });
    // In a real app, update state and call API
  };


  return (
    <div className="space-y-8">
      <PageHeader title={`Welcome back, ${user.name}!`} description="Manage your mentorship activities and connect with students." />

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="flex items-center text-base">
              <CheckSquare className="mr-2 h-5 w-5 text-primary" /> {mockPendingRequests.length} Pending Requests
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Review and respond to new session requests from students.</p>
          </CardContent>
          <CardFooter>
            <Button variant="default" size="sm" asChild>
              <Link href="/mentor/appointments">View Requests <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </CardFooter>
        </Card>
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="flex items-center text-base">
              <CalendarPlus className="mr-2 h-5 w-5 text-primary" /> Create Open Session
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Host group AMAs or topic-specific Q&As for multiple students.</p>
          </CardContent>
          <CardFooter>
            <Button variant="outline" size="sm" asChild>
               <Link href="/mentor/open-sessions?action=create">Create Session <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </CardFooter>
        </Card>
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="flex items-center text-base">
              <UserCircle className="mr-2 h-5 w-5 text-primary" /> My Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Keep your availability and expertise up-to-date.</p>
          </CardContent>
          <CardFooter>
             <Button variant="outline" size="sm" asChild>
               <Link href="/mentor/profile">Update Profile <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </CardFooter>
        </Card>
      </section>
      
      <section>
        <h2 className="text-xl font-semibold mb-4 font-headline">Pending Session Requests</h2>
        {mockPendingRequests.length > 0 ? (
          <div className="space-y-4">
            {mockPendingRequests.map(req => (
              <Card key={req.id}>
                <CardHeader>
                  <CardTitle className="text-base">{req.topic || `Session with ${req.studentName}`}</CardTitle>
                  <CardDescription className="text-xs">From: {req.studentName} for {format(new Date(req.dateTime), 'PPP @ p')} ({req.duration} mins)</CardDescription>
                </CardHeader>
                <CardFooter className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleManageRequest(req.id, 'reschedule')}>Reschedule</Button>
                  <Button size="sm" onClick={() => handleManageRequest(req.id, 'accept')}>Accept</Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No pending requests at the moment.</p>
        )}
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4 font-headline">Upcoming Confirmed Appointments</h2>
        {mockUpcomingAppointments.length > 0 ? (
          <div className="space-y-4">
            {mockUpcomingAppointments.map(apt => (
              <Card key={apt.id}>
                <CardHeader>
                   <div className="flex justify-between items-start">
                        <div>
                            <CardTitle className="text-base">{apt.topic || `Session with ${apt.studentName}`}</CardTitle>
                            <CardDescription className="text-xs">With: {apt.studentName} on {format(new Date(apt.dateTime), 'PPP @ p')} ({apt.duration} mins)</CardDescription>
                        </div>
                        <Badge variant="default" className="capitalize text-xs whitespace-nowrap">
                            <CheckSquare className="h-3 w-3 mr-1" /> Confirmed
                        </Badge>
                    </div>
                </CardHeader>
                 <CardFooter>
                     <Button variant="link" size="sm" asChild className="p-0 h-auto">
                        <Link href={`/mentor/appointments`}>View Details</Link>
                    </Button>
                 </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No upcoming confirmed appointments.</p>
        )}
      </section>
    </div>
  );
}
