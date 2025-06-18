
"use client";

import { useState, useEffect, type FormEvent } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import type { StudentProfile, MentorProfile, User as AppUser, MatchedMentor } from '@/lib/types';
import { aiMentorMatch, type AIMentorMatchInput } from '@/ai/flows/ai-mentor-match';
import { Bot, Loader2, Sparkles } from 'lucide-react';
import { MentorCard } from '@/components/MentorCard';
import { useAuth } from '@/hooks/useAuth';

// Mock student profile data and mentor profiles for AI input
const MOCK_STUDENT_PROFILE_FOR_AI: Partial<StudentProfile> = {
  academicYear: 'Class 12',
  intendedMajor: 'Computer Science',
  targetColleges: ['Stanford University', 'MIT'],
  academicInterests: ['Artificial Intelligence', 'Quantum Computing'],
  bio: 'Highly motivated student aiming for top CS programs. Interested in research opportunities in AI. Looking for mentors who can guide on advanced project work and PhD applications at elite universities.',
};

const MOCK_MENTOR_PROFILES_FOR_AI: (MentorProfile & { user: AppUser })[] = [
  { id: 'm1', userId: 'mu1', user: { id: 'mu1', name: 'Dr. Evelyn Reed', email: 'e.reed@example.com', role: 'mentor', avatarUrl: 'https://placehold.co/100x100.png' }, collegeAttended: 'Stanford University', degreeMajor: 'PhD in Computer Science', expertiseTags: ['AI/ML', 'Software Engineering', 'Career Advice', 'PhD Applications', 'Research'], bio: 'Experienced AI researcher at a top tech firm and Stanford alum. Specializes in guiding students towards PhD programs and advanced research in AI, including quantum computing applications.', availabilitySlots: [], acceptedSessionDurations: [30, 60] },
  { id: 'm2', userId: 'mu2', user: { id: 'mu2', name: 'John Carter', email: 'j.carter@example.com', role: 'mentor', avatarUrl: 'https://placehold.co/100x100.png' }, collegeAttended: 'MIT', degreeMajor: 'MBA', expertiseTags: ['Business Strategy', 'Startups', 'Product Management'], bio: 'Entrepreneur with experience in tech startups. Focus on business development and product strategy. Not specialized in deep tech research.', availabilitySlots: [], acceptedSessionDurations: [45, 60] },
  { id: 'm3', userId: 'mu3', user: { id: 'mu3', name: 'Alice Wonderland', email: 'a.wonder@example.com', role: 'mentor', avatarUrl: 'https://placehold.co/100x100.png' }, collegeAttended: 'Harvard University', degreeMajor: 'BA in Arts', expertiseTags: ['Creative Writing', 'Liberal Arts', 'College Applications'], bio: 'Expert in crafting compelling college application essays, particularly for humanities and liberal arts programs.', availabilitySlots: [], acceptedSessionDurations: [30, 45] },
  { id: 'm4', userId: 'mu4', user: { id: 'mu4', name: 'Dr. Quantum Solver', email: 'q.solver@example.com', role: 'mentor', avatarUrl: 'https://placehold.co/100x100.png' }, collegeAttended: 'Caltech', degreeMajor: 'PhD in Physics', expertiseTags: ['Quantum Computing', 'Physics Research', 'Graduate Applications'], bio: 'Postdoctoral researcher in Quantum Computing at Caltech. Actively working on cutting-edge quantum algorithms. Can guide on physics and quantum computing grad school applications.', availabilitySlots: [], acceptedSessionDurations: [60] },
];

function formatStudentProfileForAI(profile: Partial<StudentProfile>, studentName?: string): string {
    return `
Student Name: ${studentName || 'N/A'}
Academic Year: ${profile.academicYear || 'N/A'}
Intended Major: ${profile.intendedMajor || 'N/A'}
Target Colleges: ${(profile.targetColleges || []).join(', ') || 'N/A'}
Academic Interests: ${(profile.academicInterests || []).join(', ') || 'N/A'}
Bio: ${profile.bio || 'N/A'}
    `.trim();
}

function formatMentorProfileForAI(mentor: MentorProfile & { user: AppUser }): string {
    return `
Mentor ID: ${mentor.id}
Mentor Name: ${mentor.user.name}
College Attended: ${mentor.collegeAttended}
Degree/Major: ${mentor.degreeMajor}
Areas of Expertise: ${mentor.expertiseTags.join(', ')}
Bio: ${mentor.bio}
    `.trim();
}


export default function AIMentorMatchPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [studentProfileText, setStudentProfileText] = useState('');
  const [matchedMentors, setMatchedMentors] = useState<MatchedMentor[]>([]);
  const [isMatching, setIsMatching] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);


  useEffect(() => {
    // In a real app, fetch student's profile
    setIsLoadingProfile(true);
    setTimeout(() => { // Simulate fetch
      setStudentProfileText(formatStudentProfileForAI(MOCK_STUDENT_PROFILE_FOR_AI, user?.name));
      setIsLoadingProfile(false);
    }, 500);
  }, [user]);

  const handleMatchMentors = async (event: FormEvent) => {
    event.preventDefault();
    if (!studentProfileText.trim()) {
      toast({ title: "Error", description: "Please provide your profile details.", variant: "destructive" });
      return;
    }
    setIsMatching(true);
    setMatchedMentors([]);

    const inputForAI: AIMentorMatchInput = {
        studentProfile: studentProfileText,
        mentorProfiles: MOCK_MENTOR_PROFILES_FOR_AI.map(formatMentorProfileForAI)
    };

    try {
      const results = await aiMentorMatch(inputForAI);
      // Map AI results back to full mentor objects
      const populatedResults: MatchedMentor[] = results.map(result => {
        const originalMentor = MOCK_MENTOR_PROFILES_FOR_AI.find(m => formatMentorProfileForAI(m) === result.mentorProfile);
        return {
          mentorProfile: originalMentor || {} as (MentorProfile & {user: AppUser}), // Fallback, should always find
          rank: result.rank,
          reason: result.reason,
        };
      }).filter(item => item.mentorProfile.id); // Ensure mentor was found

      setMatchedMentors(populatedResults.sort((a,b) => a.rank - b.rank));
      toast({ title: "Mentors Matched!", description: "Here are your AI-powered mentor suggestions." });
    } catch (error) {
      console.error("AI Mentor Match Error:", error);
      toast({ title: "Matching Error", description: "Could not retrieve mentor matches at this time.", variant: "destructive" });
    } finally {
      setIsMatching(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="AI Mentor Match"
        description="Let our AI find the best mentors for your specific needs and goals."
      />

      <Card>
        <form onSubmit={handleMatchMentors}>
          <CardHeader>
            <CardTitle className="text-base">Your Profile for Matching</CardTitle>
            <CardDescription>
              Review and update your profile details below. The more accurate your profile, the better the matches!
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingProfile ? (
                <div className="flex justify-center items-center h-32">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : (
                <div className="space-y-2">
                    <Label htmlFor="student-profile-ai">Profile Details</Label>
                    <Textarea
                        id="student-profile-ai"
                        value={studentProfileText}
                        onChange={(e) => setStudentProfileText(e.target.value)}
                        rows={10}
                        placeholder="Describe your academic background, goals, interests, and what you seek in a mentor."
                        className="text-sm"
                    />
                </div>
            )}
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isMatching || isLoadingProfile} className="w-full md:w-auto">
              {isMatching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              {isMatching ? 'Finding Matches...' : 'Find My Mentors'}
            </Button>
          </CardFooter>
        </form>
      </Card>

      {matchedMentors.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-xl font-semibold font-headline flex items-center">
            <Bot className="mr-2 h-6 w-6 text-primary" /> Your Top Mentor Matches
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matchedMentors.map((match, index) => (
              <Card key={match.mentorProfile.id || index} className="flex flex-col">
                <CardHeader className="bg-muted/30 p-4">
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-base">Rank #{match.rank}</CardTitle>
                        <Sparkles className="h-5 w-5 text-accent"/>
                    </div>
                </CardHeader>
                <CardContent className="p-0 flex-grow">
                    <MentorCard mentor={match.mentorProfile} />
                </CardContent>
                <CardFooter className="p-4 border-t">
                    <div>
                        <p className="text-xs font-semibold text-muted-foreground mb-1">AI Recommendation Reason:</p>
                        <p className="text-xs">{match.reason}</p>
                    </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
