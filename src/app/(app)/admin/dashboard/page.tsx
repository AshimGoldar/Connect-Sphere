
"use client";

import { PageHeader } from '@/components/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Users, Activity, DollarSign, Settings, UserPlus, BarChartHorizontalBig, ArrowRight } from 'lucide-react';

// Mock Data
const mockPlatformStats = {
  totalUsers: 1250,
  activeStudents: 780,
  activeMentors: 120,
  activeSessionsToday: 15,
  totalRevenue: 5230.50, // Placeholder
};

const mockRecentActivity = [
  { id: 'act1', type: 'New User', description: 'Student "Alex Johnson" registered.', timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString() },
  { id: 'act2', type: 'Session Booked', description: 'Mentor "Dr. Reed" accepted a session with "Bob K."', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
  { id: 'act3', type: 'Open Session', description: 'Mentor "John Carter" created "Startup AMA".', timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString() },
  { id: 'act4', type: 'Profile Update', description: 'Admin updated pricing for 30-min sessions.', timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() },
];


export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <PageHeader title="Admin Dashboard" description="Overview of ConnectSphere platform activity and management tools." />

      <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockPlatformStats.totalUsers.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">All registered students & mentors</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Sessions Today</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockPlatformStats.activeSessionsToday}</div>
            <p className="text-xs text-muted-foreground">1-on-1 and group sessions</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockPlatformStats.activeStudents}</div>
            <p className="text-xs text-muted-foreground">Logged in past 30 days</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Mentors</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockPlatformStats.activeMentors}</div>
            <p className="text-xs text-muted-foreground">Logged in past 30 days</p>
          </CardContent>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/admin/users"><Users className="mr-2 h-4 w-4" /> Manage Users</Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" disabled>
              <UserPlus className="mr-2 h-4 w-4" /> Add New User (Placeholder)
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/admin/pricing"><DollarSign className="mr-2 h-4 w-4" /> Manage Pricing</Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/admin/settings"><Settings className="mr-2 h-4 w-4" /> Platform Settings</Link>
            </Button>
          </CardContent>
        </Card>
        
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Recent Platform Activity</CardTitle>
            <CardDescription>Latest actions and events on the platform. (Placeholder)</CardDescription>
          </CardHeader>
          <CardContent>
            {mockRecentActivity.length > 0 ? (
              <ul className="space-y-3">
                {mockRecentActivity.map(activity => (
                  <li key={activity.id} className="flex items-start space-x-3 text-xs">
                    <div className="flex-shrink-0 pt-0.5">
                      {activity.type === 'New User' && <UserPlus className="h-4 w-4 text-green-500" />}
                      {activity.type === 'Session Booked' && <Activity className="h-4 w-4 text-blue-500" />}
                      {activity.type === 'Open Session' && <Users className="h-4 w-4 text-purple-500" />}
                      {activity.type === 'Profile Update' && <Settings className="h-4 w-4 text-orange-500" />}
                    </div>
                    <div>
                      <span className="font-medium">{activity.type}:</span> {activity.description}
                      <p className="text-muted-foreground">{new Date(activity.timestamp).toLocaleString()}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No recent activity to display.</p>
            )}
          </CardContent>
           <CardFooter>
            <Button variant="link" size="sm" className="p-0 h-auto text-xs" disabled>
                View All Activity (Placeholder) <ArrowRight className="ml-1 h-3 w-3" />
            </Button>
          </CardFooter>
        </Card>
      </section>
    </div>
  );
}
