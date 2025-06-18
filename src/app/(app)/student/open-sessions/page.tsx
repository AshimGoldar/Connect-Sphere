
"use client";

import { useState, useMemo } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { PaginationControls } from '@/components/PaginationControls';
import type { OpenSession } from '@/lib/types';
import { Search as SearchIcon, Tag, Calendar, Users, ArrowRight, SlidersHorizontal, X } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { format } from 'date-fns';

const mockOpenSessionsData: OpenSession[] = [
  { id: 'os1', mentorId: 'm1', mentorName: 'Dr. Evelyn Reed', title: 'AMA on AI Careers', description: 'Ask me anything about starting a career in Artificial Intelligence. We will cover trends, required skills, and application tips.', dateTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), duration: 60, topicTag: 'AI/ML', maxAttendees: 50, registeredAttendees: ['s1', 's2'], coverImageUrl: 'https://placehold.co/600x338.png' },
  { id: 'os2', mentorId: 'm2', mentorName: 'John Carter', title: 'Startup Ideation Workshop', description: 'Learn how to brainstorm and validate startup ideas. Interactive session with case studies.', dateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), duration: 90, topicTag: 'Startups', maxAttendees: 30, registeredAttendees: [], coverImageUrl: 'https://placehold.co/600x338.png' },
  { id: 'os3', mentorId: 'm3', mentorName: 'Alice Wonderland', title: 'Crafting Compelling College Essays', description: 'Tips and tricks for writing application essays that stand out.', dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), duration: 60, topicTag: 'College Applications', maxAttendees: 40, registeredAttendees: ['s3'], coverImageUrl: 'https://placehold.co/600x338.png' },
  { id: 'os4', mentorId: 'm1', mentorName: 'Dr. Evelyn Reed', title: 'Deep Dive into Neural Networks', description: 'An advanced session for those interested in the technical aspects of neural networks.', dateTime: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(), duration: 75, topicTag: 'AI/ML', maxAttendees: 20, registeredAttendees: [], coverImageUrl: 'https://placehold.co/600x338.png' },
];

const ITEMS_PER_PAGE = 6;

export default function OpenSessionsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [topicFilter, setTopicFilter] = useState<string | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);

  const uniqueTopics = useMemo(() => Array.from(new Set(mockOpenSessionsData.map(s => s.topicTag))).sort(), []);

  const filteredSessions = useMemo(() => {
    return mockOpenSessionsData.filter(session => {
      const titleMatch = session.title.toLowerCase().includes(searchTerm.toLowerCase());
      const mentorNameMatch = session.mentorName.toLowerCase().includes(searchTerm.toLowerCase());
      const topicMatch = !topicFilter || session.topicTag === topicFilter;
      return (titleMatch || mentorNameMatch) && topicMatch;
    });
  }, [searchTerm, topicFilter]);

  const paginatedSessions = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    return filteredSessions.slice(start, end);
  }, [filteredSessions, currentPage]);

  const totalPages = Math.ceil(filteredSessions.length / ITEMS_PER_PAGE);
  
  const clearFilters = () => {
    setSearchTerm('');
    setTopicFilter(undefined);
    setCurrentPage(1);
  };
  const hasActiveFilters = searchTerm || topicFilter;

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Open Group Sessions" 
        description="Join free group sessions hosted by experienced mentors. Learn, ask questions, and connect!"
      />

      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="search-session">Search by Title or Mentor</Label>
              <div className="relative">
                <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search-session"
                  placeholder="e.g., AI Careers, Dr. Reed"
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="filter-topic">Filter by Topic</Label>
              <Select value={topicFilter} onValueChange={(value) => { setTopicFilter(value === 'all' ? undefined : value); setCurrentPage(1); }}>
                <SelectTrigger id="filter-topic">
                  <SelectValue placeholder="All Topics" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Topics</SelectItem>
                  {uniqueTopics.map(topic => (
                    <SelectItem key={topic} value={topic}>{topic}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
             {hasActiveFilters && (
              <div className="md:col-start-3 flex justify-end">
                <Button variant="ghost" onClick={clearFilters} aria-label="Clear filters">
                  <X className="h-4 w-4 mr-2" />
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {filteredSessions.length === 0 && (
        <div className="text-center py-10">
          <SlidersHorizontal className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-2 text-lg font-medium">No Open Sessions Found</h3>
          <p className="mt-1 text-sm text-muted-foreground">Try adjusting your search or filter criteria, or check back later for new sessions.</p>
          {hasActiveFilters && (
            <Button variant="outline" onClick={clearFilters} className="mt-4">
              Clear All Filters
            </Button>
          )}
        </div>
      )}

      {filteredSessions.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedSessions.map(session => (
            <Card key={session.id} className="flex flex-col h-full overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-200 rounded-lg">
              {session.coverImageUrl && (
                <div className="aspect-[16/9] relative w-full">
                  <Image src={session.coverImageUrl} alt={session.title} layout="fill" objectFit="cover" data-ai-hint="presentation education"/>
                </div>
              )}
              <CardHeader className="p-4">
                <CardTitle className="text-base mb-1">{session.title}</CardTitle>
                <CardDescription className="text-xs">
                  By {session.mentorName}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0 flex-grow">
                <p className="text-xs text-muted-foreground mb-3 line-clamp-3">{session.description}</p>
                <div className="flex flex-wrap gap-2 text-xs items-center text-muted-foreground">
                  <span className="flex items-center"><Tag className="h-3 w-3 mr-1 text-primary"/>{session.topicTag}</span>
                  <span className="flex items-center"><Calendar className="h-3 w-3 mr-1 text-primary"/>{format(new Date(session.dateTime), 'MMM d, yyyy HH:mm')}</span>
                  <span className="flex items-center"><Users className="h-3 w-3 mr-1 text-primary"/>{session.registeredAttendees.length}/{session.maxAttendees} spots</span>
                </div>
              </CardContent>
              <CardFooter className="p-4 pt-0">
                <Button asChild variant="default" size="sm" className="w-full">
                  <Link href={`/student/open-sessions/${session.id}`}>View Details & Register</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          hasNextPage={currentPage < totalPages}
          hasPrevPage={currentPage > 1}
        />
      )}
    </div>
  );
}
