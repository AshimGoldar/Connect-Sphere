
"use client";
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import type { MentorProfile, User as AppUser } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

interface MentorCardProps {
  mentor: MentorProfile & { user: AppUser }; // User details are nested
}

export function MentorCard({ mentor }: MentorCardProps) {
  const getInitials = (name: string) => {
    const names = name.split(' ');
    let initials = names[0].substring(0, 1).toUpperCase();
    if (names.length > 1) {
      initials += names[names.length - 1].substring(0, 1).toUpperCase();
    }
    return initials;
  };

  return (
    <Card className="flex flex-col h-full overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-200 rounded-lg">
      <CardHeader className="p-4">
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16 border">
            <AvatarImage src={mentor.user.avatarUrl || `https://placehold.co/100x100.png?text=${getInitials(mentor.user.name)}`} alt={mentor.user.name} data-ai-hint="person portrait"/>
            <AvatarFallback>{getInitials(mentor.user.name)}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <CardTitle className="text-base mb-0.5">{mentor.user.name}</CardTitle>
            <CardDescription className="text-xs">{mentor.collegeAttended} - {mentor.degreeMajor}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0 flex-grow">
        <p className="text-xs text-muted-foreground mb-2 line-clamp-3">{mentor.bio}</p>
        <div className="flex flex-wrap gap-1 mt-2">
          {mentor.expertiseTags.slice(0, 3).map((tag, index) => (
            <Badge key={index} variant="secondary" className="text-xs">{tag}</Badge>
          ))}
          {mentor.expertiseTags.length > 3 && (
            <Badge variant="outline" className="text-xs">+{mentor.expertiseTags.length - 3} more</Badge>
          )}
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button asChild variant="default" size="sm" className="w-full">
          <Link href={`/student/mentors/${mentor.id}`}>View Profile & Book</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
