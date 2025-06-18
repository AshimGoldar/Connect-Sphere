
"use client";

import { useState, useMemo, useEffect } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { MentorCard } from '@/components/MentorCard';
import { PaginationControls } from '@/components/PaginationControls';
import type { MentorProfile, User as AppUser } from '@/lib/types';
import { LayoutGrid, List, Search as SearchIcon, SlidersHorizontal, X } from 'lucide-react';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

// Extended mock data
const mockMentorsData: (MentorProfile & { user: AppUser })[] = [
  { id: 'm1', userId: 'mu1', user: { id: 'mu1', name: 'Dr. Evelyn Reed', email: 'e.reed@example.com', role: 'mentor', avatarUrl: 'https://placehold.co/100x100.png' }, collegeAttended: 'Stanford University', degreeMajor: 'PhD in Computer Science', expertiseTags: ['AI/ML', 'Software Engineering', 'Career Advice', 'PhD Applications'], bio: 'Experienced AI researcher and software engineer. Passionate about mentoring students in tech.', availabilitySlots: [], acceptedSessionDurations: [30, 60] },
  { id: 'm2', userId: 'mu2', user: { id: 'mu2', name: 'John Carter', email: 'j.carter@example.com', role: 'mentor', avatarUrl: 'https://placehold.co/100x100.png' }, collegeAttended: 'MIT', degreeMajor: 'MBA', expertiseTags: ['Business Strategy', 'Startups', 'Product Management', 'Finance'], bio: 'Serial entrepreneur and product leader. Helping students navigate the business world and build successful careers.', availabilitySlots: [], acceptedSessionDurations: [45, 60] },
  { id: 'm3', userId: 'mu3', user: { id: 'mu3', name: 'Alice Wonderland', email: 'a.wonder@example.com', role: 'mentor', avatarUrl: 'https://placehold.co/100x100.png' }, collegeAttended: 'Harvard University', degreeMajor: 'BA in Arts & Humanities', expertiseTags: ['Creative Writing', 'Liberal Arts', 'College Applications', 'Essay Writing'], bio: 'Creative professional with extensive experience in college application essays and navigating liberal arts programs.', availabilitySlots: [], acceptedSessionDurations: [30, 45] },
  { id: 'm4', userId: 'mu4', user: { id: 'mu4', name: 'Robert Brown', email: 'r.brown@example.com', role: 'mentor', avatarUrl: 'https://placehold.co/100x100.png' }, collegeAttended: 'UC Berkeley', degreeMajor: 'MS in Data Science', expertiseTags: ['Data Analysis', 'Machine Learning', 'Python', 'Statistics'], bio: 'Data scientist with a knack for explaining complex topics simply. Focus on data-driven careers.', availabilitySlots: [], acceptedSessionDurations: [30, 60] },
  { id: 'm5', userId: 'mu5', user: { id: 'mu5', name: 'Linda Green', email: 'l.green@example.com', role: 'mentor', avatarUrl: 'https://placehold.co/100x100.png' }, collegeAttended: 'Yale University', degreeMajor: 'JD (Law)', expertiseTags: ['Law School Apps', 'Legal Careers', 'LSAT Prep', 'Public Interest Law'], bio: 'Practicing lawyer offering guidance on law school applications and legal career paths.', availabilitySlots: [], acceptedSessionDurations: [45, 60] },
  { id: 'm6', userId: 'mu6', user: { id: 'mu6', name: 'Michael Blue', email: 'm.blue@example.com', role: 'mentor', avatarUrl: 'https://placehold.co/100x100.png' }, collegeAttended: 'Stanford University', degreeMajor: 'BS in Electrical Engineering', expertiseTags: ['Hardware Engineering', 'IoT', 'Circuit Design', 'Career Advice'], bio: 'Hardware engineer at a leading tech company, loves to discuss engineering challenges.', availabilitySlots: [], acceptedSessionDurations: [30, 60] },
];


const ITEMS_PER_PAGE = 6;

export default function MentorDiscoveryPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [collegeFilter, setCollegeFilter] = useState<string | undefined>(undefined);
  const [expertiseFilter, setExpertiseFilter] = useState<string | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');

  const uniqueColleges = useMemo(() => Array.from(new Set(mockMentorsData.map(m => m.collegeAttended))).sort(), []);
  const uniqueExpertiseAreas = useMemo(() => Array.from(new Set(mockMentorsData.flatMap(m => m.expertiseTags))).sort(), []);

  const filteredMentors = useMemo(() => {
    return mockMentorsData.filter(mentor => {
      const nameMatch = mentor.user.name.toLowerCase().includes(searchTerm.toLowerCase());
      const collegeMatch = !collegeFilter || mentor.collegeAttended === collegeFilter;
      const expertiseMatch = !expertiseFilter || mentor.expertiseTags.includes(expertiseFilter);
      return nameMatch && collegeMatch && expertiseMatch;
    });
  }, [searchTerm, collegeFilter, expertiseFilter]);

  const paginatedMentors = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    return filteredMentors.slice(start, end);
  }, [filteredMentors, currentPage]);

  const totalPages = Math.ceil(filteredMentors.length / ITEMS_PER_PAGE);

  const getInitials = (name: string) => {
    const names = name.split(' ');
    let initials = names[0].substring(0, 1).toUpperCase();
    if (names.length > 1) {
      initials += names[names.length - 1].substring(0, 1).toUpperCase();
    }
    return initials;
  };

  const clearFilters = () => {
    setSearchTerm('');
    setCollegeFilter(undefined);
    setExpertiseFilter(undefined);
    setCurrentPage(1);
  };
  
  const hasActiveFilters = searchTerm || collegeFilter || expertiseFilter;

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Find Your Mentor" 
        description="Discover experienced mentors to guide you on your college journey."
      />

      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div className="space-y-1.5">
              <Label htmlFor="search-mentor">Search by Name</Label>
              <div className="relative">
                <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search-mentor"
                  placeholder="e.g., Dr. Evelyn Reed"
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="filter-college">Filter by College</Label>
              <Select value={collegeFilter} onValueChange={(value) => { setCollegeFilter(value === 'all' ? undefined : value); setCurrentPage(1); }}>
                <SelectTrigger id="filter-college">
                  <SelectValue placeholder="All Colleges" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Colleges</SelectItem>
                  {uniqueColleges.map(college => (
                    <SelectItem key={college} value={college}>{college}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="filter-expertise">Filter by Guidance Area</Label>
              <Select value={expertiseFilter} onValueChange={(value) => { setExpertiseFilter(value === 'all' ? undefined : value); setCurrentPage(1); }}>
                <SelectTrigger id="filter-expertise">
                  <SelectValue placeholder="All Areas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Areas</SelectItem>
                  {uniqueExpertiseAreas.map(area => (
                    <SelectItem key={area} value={area}>{area}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
                {hasActiveFilters && (
                  <Button variant="ghost" onClick={clearFilters} className="w-full md:w-auto" aria-label="Clear filters">
                    <X className="h-4 w-4 mr-2" />
                    Clear
                  </Button>
                )}
                 <div className="hidden md:flex items-center gap-1 ml-auto border p-1 rounded-md">
                    <Button variant={viewMode === 'card' ? 'default' : 'ghost'} size="icon" onClick={() => setViewMode('card')} aria-label="Card view">
                        <LayoutGrid className="h-4 w-4" />
                    </Button>
                    <Button variant={viewMode === 'table' ? 'default' : 'ghost'} size="icon" onClick={() => setViewMode('table')} aria-label="Table view">
                        <List className="h-4 w-4" />
                    </Button>
                </div>
            </div>
          </div>
           <div className="flex md:hidden items-center justify-end gap-1 border p-1 rounded-md">
              <Button variant={viewMode === 'card' ? 'default' : 'ghost'} size="icon" onClick={() => setViewMode('card')} aria-label="Card view">
                  <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button variant={viewMode === 'table' ? 'default' : 'ghost'} size="icon" onClick={() => setViewMode('table')} aria-label="Table view">
                  <List className="h-4 w-4" />
              </Button>
          </div>
        </CardContent>
      </Card>
      
      {filteredMentors.length === 0 && (
        <div className="text-center py-10">
          <SlidersHorizontal className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-2 text-lg font-medium">No Mentors Found</h3>
          <p className="mt-1 text-sm text-muted-foreground">Try adjusting your search or filter criteria.</p>
           {hasActiveFilters && (
            <Button variant="outline" onClick={clearFilters} className="mt-4">
              Clear All Filters
            </Button>
          )}
        </div>
      )}


      {filteredMentors.length > 0 && (
        viewMode === 'card' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedMentors.map(mentor => (
              <MentorCard key={mentor.id} mentor={mentor} />
            ))}
          </div>
        ) : (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Avatar</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>College</TableHead>
                  <TableHead>Major</TableHead>
                  <TableHead>Expertise</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedMentors.map(mentor => (
                  <TableRow key={mentor.id}>
                    <TableCell>
                      <Avatar className="h-10 w-10">
                         <AvatarImage src={mentor.user.avatarUrl || `https://placehold.co/40x40.png?text=${getInitials(mentor.user.name)}`} alt={mentor.user.name} data-ai-hint="person portrait" />
                        <AvatarFallback>{getInitials(mentor.user.name)}</AvatarFallback>
                      </Avatar>
                    </TableCell>
                    <TableCell className="font-medium">{mentor.user.name}</TableCell>
                    <TableCell>{mentor.collegeAttended}</TableCell>
                    <TableCell>{mentor.degreeMajor}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {mentor.expertiseTags.slice(0, 2).map(tag => (
                          <Badge key={tag} variant="secondary" className="text-xs whitespace-nowrap">{tag}</Badge>
                        ))}
                        {mentor.expertiseTags.length > 2 && <Badge variant="outline" className="text-xs">+{mentor.expertiseTags.length-2}</Badge>}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/student/mentors/${mentor.id}`}>View</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )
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
