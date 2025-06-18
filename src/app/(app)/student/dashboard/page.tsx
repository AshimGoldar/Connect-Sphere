
"use client";

import { useAuth } from '@/hooks/useAuth';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { ArrowRight, Search, Users, CalendarCheck, UserStar, Presentation } from 'lucide-react';
import Image from 'next/image';
import type { MentorProfile, OpenSession, Appointment, User as AppUser } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

// Mock Data
const mockMentors: (MentorProfile & { user: AppUser })[] = [
  { id: 'm1', userId: 'mu1', user: { id: 'mu1', name: 'Dr. Evelyn Reed', email: 'e.reed@example.com', role: 'mentor', avatarUrl: 'https://placehold.co/150x150.png' }, collegeAttended: 'Stanford University', degreeMajor: 'PhD in Computer Science', expertiseTags: ['AI/ML', 'Software Engineering', 'Career Advice'], bio: 'Experienced AI researcher and software engineer. Passionate about mentoring students.', availabilitySlots: [], acceptedSessionDurations: [30, 60] },
  { id: 'm2', userId: 'mu2', user: { id: 'mu2', name: 'John Carter', email: 'j.carter@example.com', role: 'mentor', avatarUrl: 'https://placehold.co/150x150.png' }, collegeAttended: 'MIT', degreeMajor: 'MBA', expertiseTags: ['Business Strategy', 'Startups', 'Product Management'], bio: 'Serial entrepreneur and product leader. Helping students navigate the business world.', availabilitySlots: [], acceptedSessionDurations: [45, 60] },
  { id: 'm3', userId: 'mu3', user: { id: 'mu3', name: 'Alice Wonderland', email: 'a.wonder@example.com', role: 'mentor', avatarUrl: 'https://placehold.co/150x150.png' }, collegeAttended: 'Harvard University', degreeMajor: 'BA in Arts', expertiseTags: ['Creative Writing', 'Liberal Arts', 'College Applications'], bio: 'Creative professional with experience in college application essays.', availabilitySlots: [], acceptedSessionDurations: [30, 45] },
];

const mockOpenSessions: OpenSession[] = [
  { id: 'os1', mentorId: 'm1', mentorName: 'Dr. Evelyn Reed', title: 'AMA on AI Careers', description: 'Ask me anything about starting a career in Artificial Intelligence.', dateTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), duration: 60, topicTag: 'AI/ML', maxAttendees: 50, registeredAttendees: [], coverImageUrl: 'https://placehold.co/300x200.png' },
  { id: 'os2', mentorId: 'm2', mentorName: 'John Carter', title: 'Startup Ideation Workshop', description: 'Learn how to brainstorm and validate startup ideas.', dateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), duration: 90, topicTag: 'Startups', maxAttendees: 30, registeredAttendees: [], coverImageUrl: 'https://placehold.co/300x200.png' },
];

const mockUpcomingAppointments: Appointment[] = [
    { id: 'apt1', studentId: 's1', studentName: 'Alex Student', mentorId: 'm1', mentorName: 'Dr. Evelyn Reed', dateTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), duration: 30, status: 'confirmed', topic: 'AI Project Idea Discussion' },
];


export default function StudentDashboardPage() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="space-y-8">
      <PageHeader title={`Welcome, ${user.name}!`} description="Your personal hub for college guidance and mentorship." />

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Link href="/student/mentors" passHref>
          <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
            <CardHeader>
              <CardTitle className="flex items-center text-base">
                <Search className="mr-2 h-5 w-5 text-primary" /> Find a Mentor
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Browse and connect with experienced mentors.</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/student/open-sessions" passHref>
          <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
            <CardHeader>
              <CardTitle className="flex items-center text-base">
                <Users className="mr-2 h-5 w-5 text-primary" /> Browse Open Sessions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Join group AMAs and topic-specific Q&As.</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/student/sessions" passHref>
          <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
            <CardHeader>
              <CardTitle className="flex items-center text-base">
                <CalendarCheck className="mr-2 h-5 w-5 text-primary" /> My Sessions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">View your upcoming and past sessions.</p>
            </CardContent>
          </Card>
        </Link>
      </section>
      
      {mockUpcomingAppointments.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold mb-4 font-headline">Upcoming Sessions</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {mockUpcomingAppointments.map(session => (
              <Card key={session.id}>
                <CardHeader>
                  <CardTitle className="text-base">{session.topic || `Session with ${session.mentorName}`}</CardTitle>
                  <CardDescription className="text-xs">
                    {new Date(session.dateTime).toLocaleString()} ({session.duration} mins)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm">With: <strong>{session.mentorName}</strong></p>
                  <p className="text-sm capitalize">Status: <span className="font-medium text-primary">{session.status}</span></p>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/student/sessions`}>View Details</Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold font-headline">Top Mentors</h2>
          <Button variant="link" asChild>
            <Link href="/student/mentors">View All <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {mockMentors.slice(0,3).map(mentor => (
            <Card key={mentor.id} className="overflow-hidden">
              <CardHeader className="flex flex-row items-start gap-4 space-y-0 p-4">
                <Avatar className="h-16 w-16 border">
                  <AvatarImage src={mentor.user.avatarUrl} alt={mentor.user.name} data-ai-hint="person portrait" />
                  <AvatarFallback>{mentor.user.name.substring(0,1)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <CardTitle className="text-base">{mentor.user.name}</CardTitle>
                  <CardDescription className="text-xs">{mentor.collegeAttended} - {mentor.degreeMajor}</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{mentor.bio}</p>
                <div className="flex flex-wrap gap-1">
                  {mentor.expertiseTags.slice(0,3).map(tag => (
                    <span key={tag} className="px-2 py-0.5 text-xs bg-secondary text-secondary-foreground rounded-full">{tag}</span>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="p-4 pt-0">
                 <Button variant="default" size="sm" className="w-full" asChild>
                    <Link href={`/student/mentors/${mentor.id}`}>View Profile</Link>
                  </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold font-headline">Popular Open Sessions</h2>
           <Button variant="link" asChild>
            <Link href="/student/open-sessions">View All <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {mockOpenSessions.map(session => (
            <Card key={session.id} className="overflow-hidden">
              {session.coverImageUrl && (
                <div className="aspect-[16/9] relative w-full">
                    <Image src={session.coverImageUrl} alt={session.title} layout="fill" objectFit="cover" data-ai-hint="presentation education"/>
                </div>
              )}
              <CardHeader className="p-4">
                <CardTitle className="text-base">{session.title}</CardTitle>
                <CardDescription className="text-xs">By {session.mentorName} - {new Date(session.dateTime).toLocaleDateString()}</CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{session.description}</p>
                <span className="px-2 py-0.5 text-xs bg-accent text-accent-foreground rounded-full">{session.topicTag}</span>
              </CardContent>
              <CardFooter className="p-4 pt-0">
                <Button variant="default" size="sm" className="w-full" asChild>
                  <Link href={`/student/open-sessions/${session.id}`}>View Details & Register</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

    