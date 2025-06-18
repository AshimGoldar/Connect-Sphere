
"use client";

import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Appointment } from '@/lib/types';
import { CalendarCheck, CheckCircle, Clock, AlertTriangle, User, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

// Mock Data
const mockMentorAppointments: Appointment[] = [
  { id: 'apt1', studentId: 's1', studentName: 'Alex Student', mentorId: 'mentor@example.com', mentorName: 'Dr. Emily Mentor', dateTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), duration: 30, status: 'confirmed', topic: 'AI Project Idea Discussion' },
  { id: 'apt2', studentId: 's2', studentName: 'Bob Student', mentorId: 'mentor@example.com', mentorName: 'Dr. Emily Mentor', dateTime: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(), duration: 45, status: 'pending', topic: 'Startup Pitch Review' },
  { id: 'apt3', studentId: 's1', studentName: 'Alex Student', mentorId: 'mentor@example.com', mentorName: 'Dr. Emily Mentor', dateTime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), duration: 60, status: 'completed', topic: 'College Essay Brainstorming' },
  { id: 'apt4', studentId: 's3', studentName: 'Charlie Student', mentorId: 'mentor@example.com', mentorName: 'Dr. Emily Mentor', dateTime: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(), duration: 60, status: 'pending', topic: 'Career Path Discussion' },
  { id: 'apt5', studentId: 's4', studentName: 'Dana Student', mentorId: 'mentor@example.com', mentorName: 'Dr. Emily Mentor', dateTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), duration: 30, status: 'confirmed', topic: 'Interview Prep' },
  { id: 'apt6', studentId: 's2', studentName: 'Bob Student', mentorId: 'mentor@example.com', mentorName: 'Dr. Emily Mentor', dateTime: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), duration: 45, status: 'completed', topic: 'Market Research Guidance' },
];

export default function MentorAppointmentsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [pendingRequests, setPendingRequests] = useState<Appointment[]>([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);
  const [pastAppointments, setPastAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      setIsLoading(true);
      // Simulate API call
      setTimeout(() => {
        const mentorApts = mockMentorAppointments.filter(apt => apt.mentorId === user.id);
        const now = new Date();
        setPendingRequests(mentorApts.filter(apt => apt.status === 'pending' && new Date(apt.dateTime) >= now).sort((a,b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()));
        setUpcomingAppointments(mentorApts.filter(apt => apt.status === 'confirmed' && new Date(apt.dateTime) >= now).sort((a,b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()));
        setPastAppointments(mentorApts.filter(apt => new Date(apt.dateTime) < now || apt.status === 'completed' || apt.status === 'cancelled').sort((a,b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime()));
        setIsLoading(false);
      }, 1000);
    }
  }, [user]);

  const handleManageRequest = (appointmentId: string, newStatus: 'confirmed' | 'rescheduled_by_mentor' | 'cancelled') => {
    // Placeholder action
    console.log(`Mentor action: ${newStatus} for appointment ${appointmentId}`);
    toast({
      title: `Session ${newStatus}`,
      description: `Session ${appointmentId} has been marked as ${newStatus}. (Placeholder action)`,
    });
    // In a real app, update state by refetching or manually updating the lists
    // For this mock, let's just remove it from pending and potentially add to upcoming
    setPendingRequests(prev => prev.filter(p => p.id !== appointmentId));
    if (newStatus === 'confirmed') {
        const confirmedApt = mockMentorAppointments.find(apt => apt.id === appointmentId);
        if(confirmedApt) setUpcomingAppointments(prev => [...prev, {...confirmedApt, status: 'confirmed'}].sort((a,b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()));
    }
  };

  const renderAppointmentCard = (appointment: Appointment, isPending: boolean = false) => {
    let statusIcon = <Clock className="h-4 w-4 text-yellow-500" />;
    if (appointment.status === 'confirmed') statusIcon = <CheckCircle className="h-4 w-4 text-green-500" />;
    if (appointment.status === 'completed') statusIcon = <CheckCircle className="h-4 w-4 text-gray-500" />;
    if (appointment.status === 'cancelled' || appointment.status === 'rescheduled_by_mentor') statusIcon = <AlertTriangle className="h-4 w-4 text-red-500" />;

    return (
      <Card key={appointment.id}>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
                <CardTitle className="text-base">{appointment.topic || `Session with ${appointment.studentName}`}</CardTitle>
                <CardDescription className="text-xs">With: {appointment.studentName}</CardDescription>
            </div>
            <Badge variant={appointment.status === 'confirmed' ? 'default' : 'outline'} className="capitalize text-xs whitespace-nowrap">
                {statusIcon} <span className="ml-1">{appointment.status}</span>
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="text-xs space-y-1">
          <p className="flex items-center"><CalendarCheck className="h-3 w-3 mr-2 text-primary" /> {format(new Date(appointment.dateTime), 'EEE, MMM d, yyyy @ p')}</p>
          <p className="flex items-center"><Clock className="h-3 w-3 mr-2 text-primary" /> Duration: {appointment.duration} minutes</p>
          {appointment.notes && <p className="text-xs text-muted-foreground mt-1">Notes: {appointment.notes}</p>}
        </CardContent>
        {isPending && (
          <CardFooter className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => handleManageRequest(appointment.id, 'rescheduled_by_mentor')}>Reschedule</Button>
            <Button size="sm" onClick={() => handleManageRequest(appointment.id, 'confirmed')}>Accept</Button>
          </CardFooter>
        )}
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
      <PageHeader title="Manage Appointments" description="View and manage your 1-on-1 session requests and schedule." />

      <Tabs defaultValue="pending">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending">Pending Requests ({pendingRequests.length})</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming ({upcomingAppointments.length})</TabsTrigger>
          <TabsTrigger value="past">Past ({pastAppointments.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-6">
          {pendingRequests.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingRequests.map(apt => renderAppointmentCard(apt, true))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">No pending session requests.</p>
          )}
        </TabsContent>

        <TabsContent value="upcoming" className="mt-6">
          {upcomingAppointments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {upcomingAppointments.map(renderAppointmentCard)}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">No upcoming confirmed appointments.</p>
          )}
        </TabsContent>

        <TabsContent value="past" className="mt-6">
          {pastAppointments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pastAppointments.map(renderAppointmentCard)}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">No past appointments found.</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
