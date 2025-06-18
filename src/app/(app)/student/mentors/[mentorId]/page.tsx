"use client";

import { useParams } from 'next/navigation';
import { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { MentorProfile, User as AppUser, AvailabilitySlot } from '@/lib/types';
import { Calendar, Clock, Briefcase, GraduationCap, Info, DollarSign, Loader2, ArrowLeft, Edit3 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar as ShadCalendar } from "@/components/ui/calendar"; // Renamed to avoid conflict
import { Label } from '@/components/ui/label';
import { add, format, parse, isBefore, startOfToday, isEqual, parseISO } from 'date-fns';

// Mock Data - use the same mentor data as discovery page for consistency
const mockMentorsData: (MentorProfile & { user: AppUser })[] = [
  { id: 'm1', userId: 'mu1', user: { id: 'mu1', name: 'Dr. Evelyn Reed', email: 'e.reed@example.com', role: 'mentor', avatarUrl: 'https://placehold.co/150x150.png' }, collegeAttended: 'Stanford University', degreeMajor: 'PhD in Computer Science', expertiseTags: ['AI/ML', 'Software Engineering', 'Career Advice', 'PhD Applications'], bio: 'Experienced AI researcher and software engineer. Passionate about mentoring students in tech. Proven track record of helping students get into top CS programs. I offer guidance on research projects, interview preparation, and navigating academic challenges. Looking forward to helping you achieve your goals!', availabilitySlots: [{date: format(add(new Date(), {days: 2}), 'yyyy-MM-dd'), timeSlots: ["09:00", "10:00", "14:00"]}, {date: format(add(new Date(), {days: 3}), 'yyyy-MM-dd'), timeSlots: ["11:00", "15:00"]}], acceptedSessionDurations: [30, 60], professionalExperience: "Senior AI Researcher at TechCorp" },
  { id: 'm2', userId: 'mu2', user: { id: 'mu2', name: 'John Carter', email: 'j.carter@example.com', role: 'mentor', avatarUrl: 'https://placehold.co/150x150.png' }, collegeAttended: 'MIT', degreeMajor: 'MBA', expertiseTags: ['Business Strategy', 'Startups', 'Product Management', 'Finance'], bio: 'Serial entrepreneur and product leader. Helping students navigate the business world and build successful careers. Expertise in market analysis, fundraising, and scaling businesses.', availabilitySlots: [{date: format(add(new Date(), {days: 4}), 'yyyy-MM-dd'), timeSlots: ["10:00", "11:00", "16:00"]}, {date: format(add(new Date(), {days: 5}), 'yyyy-MM-dd'), timeSlots: ["13:00", "14:00"]}], acceptedSessionDurations: [45, 60], professionalExperience: "Founder & CEO at InnovateX" },
];

// Placeholder prices based on duration
const MOCK_PRICES: Record<number, number> = { 15: 25, 30: 45, 45: 60, 60: 75 };

export default function MentorDetailPage() {
  const params = useParams();
  const mentorId = params.mentorId as string;
  const { toast } = useToast();

  const [mentor, setMentor] = useState<(MentorProfile & { user: AppUser }) | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBooking, setIsBooking] = useState(false);
  
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string | undefined>(undefined);
  const [selectedDuration, setSelectedDuration] = useState<number | undefined>(undefined);

  useEffect(() => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      const foundMentor = mockMentorsData.find(m => m.id === mentorId);
      setMentor(foundMentor || null);
      if (foundMentor && foundMentor.acceptedSessionDurations.length > 0) {
        setSelectedDuration(foundMentor.acceptedSessionDurations[0]);
      }
      setIsLoading(false);
    }, 500);
  }, [mentorId]);

  const availableDatesForCalendar = useMemo(() => {
    if (!mentor) return [];
    const today = startOfToday();
    return mentor.availabilitySlots
      .map(slot => parse(slot.date, 'yyyy-MM-dd', new Date()))
      .filter(date => !isBefore(date, today) || isEqual(date, today));
  }, [mentor]);

  const timeSlotsForSelectedDate = useMemo(() => {
    if (!mentor || !selectedDate) return [];
    const formattedSelectedDate = format(selectedDate, 'yyyy-MM-dd');
    const slot = mentor.availabilitySlots.find(s => s.date === formattedSelectedDate);
    return slot ? slot.timeSlots : [];
  }, [mentor, selectedDate]);

  const handleBooking = async () => {
    if (!selectedDate || !selectedTime || !selectedDuration || !mentor) {
      toast({ title: "Booking Error", description: "Please select a date, time, and duration.", variant: "destructive" });
      return;
    }
    setIsBooking(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log('Booking request:', { mentorId: mentor.id, date: format(selectedDate, 'yyyy-MM-dd'), time: selectedTime, duration: selectedDuration });
    toast({
      title: "Booking Request Sent!",
      description: `Your request for a ${selectedDuration}-minute session with ${mentor.user.name} on ${format(selectedDate, 'PPP')} at ${selectedTime} has been sent.`,
    });
    setSelectedDate(undefined);
    setSelectedTime(undefined);
    // setSelectedDuration(mentor.acceptedSessionDurations[0]); // Reset duration or keep it
    setIsBooking(false);
  };

  const getInitials = (name: string) => {
    const names = name.split(' ');
    let initials = names[0].substring(0, 1).toUpperCase();
    if (names.length > 1) {
      initials += names[names.length - 1].substring(0, 1).toUpperCase();
    }
    return initials;
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

  if (!mentor) {
    return <PageHeader title="Mentor Not Found" description="The mentor you are looking for does not exist or is unavailable." />;
  }
  
  const estimatedCost = selectedDuration ? MOCK_PRICES[selectedDuration] : 0;

  return (
    <div className="space-y-8">
      <Button variant="outline" size="sm" onClick={() => window.history.back()} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Mentors
      </Button>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Mentor Info */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-col sm:flex-row items-start gap-4">
              <Avatar className="h-24 w-24 border text-3xl">
                <AvatarImage src={mentor.user.avatarUrl} alt={mentor.user.name} data-ai-hint="person portrait" />
                <AvatarFallback>{getInitials(mentor.user.name)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <CardTitle className="font-headline">{mentor.user.name}</CardTitle>
                <CardDescription className="text-sm text-muted-foreground">{mentor.degreeMajor} from {mentor.collegeAttended}</CardDescription>
                {mentor.professionalExperience && (
                    <p className="text-xs text-primary mt-1 flex items-center">
                        <Briefcase className="h-4 w-4 mr-2"/> {mentor.professionalExperience}
                    </p>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-xs font-medium text-muted-foreground flex items-center mb-1"><Info className="h-4 w-4 mr-2"/> About Me</h3>
                <p className="text-sm whitespace-pre-line">{mentor.bio}</p>
              </div>
              <div>
                <h3 className="text-xs font-medium text-muted-foreground flex items-center mb-1"><GraduationCap className="h-4 w-4 mr-2"/> Areas of Expertise</h3>
                <div className="flex flex-wrap gap-2 mt-1">
                  {mentor.expertiseTags.map(tag => (
                    <Badge key={tag} variant="secondary">{tag}</Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Booking */}
        <div className="md:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Book a Session</CardTitle>
              <CardDescription>Select a date, time, and session length.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-xs">Session Duration</Label>
                <Select 
                  value={selectedDuration?.toString()} 
                  onValueChange={(val) => setSelectedDuration(parseInt(val))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select duration" />
                  </SelectTrigger>
                  <SelectContent>
                    {mentor.acceptedSessionDurations.map(dur => (
                      <SelectItem key={dur} value={dur.toString()}>{dur} minutes</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs">Select Date</Label>
                <ShadCalendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => { setSelectedDate(date); setSelectedTime(undefined); }}
                  disabled={(date) => 
                    isBefore(date, startOfToday()) || 
                    !availableDatesForCalendar.some(availableDate => isEqual(date, availableDate))
                  }
                  initialFocus
                  className="rounded-md border p-0"
                />
              </div>

              {selectedDate && timeSlotsForSelectedDate.length > 0 && (
                <div>
                  <Label className="text-xs">Available Times for {format(selectedDate, 'PPP')}</Label>
                  <Select value={selectedTime} onValueChange={setSelectedTime}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a time slot" />
                    </SelectTrigger>
                    <SelectContent>
                      {timeSlotsForSelectedDate.map(time => (
                        <SelectItem key={time} value={time}>{time}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              {selectedDate && timeSlotsForSelectedDate.length === 0 && (
                 <p className="text-xs text-muted-foreground">No available time slots for the selected date.</p>
              )}

              {selectedDuration && (
                <div className="text-sm text-muted-foreground flex items-center">
                  <DollarSign className="h-4 w-4 mr-1 text-primary"/> Estimated Cost: <strong className="ml-1 text-foreground">${estimatedCost.toFixed(2)}</strong> (Placeholder)
                </div>
              )}

              <Button 
                className="w-full" 
                onClick={handleBooking} 
                disabled={!selectedDate || !selectedTime || !selectedDuration || isBooking}
              >
                {isBooking ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Edit3 className="mr-2 h-4 w-4" />}
                {isBooking ? 'Sending Request...' : 'Request Session'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
