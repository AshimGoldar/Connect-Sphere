
"use client";

import { useState, type FormEvent, useEffect } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { PlatformSettings } from '@/lib/types';
import { Loader2, Save, Settings as SettingsIcon, Bell, ShieldCheck, Palette } from 'lucide-react';

const initialPlatformSettings: PlatformSettings = {
  appName: 'ConnectSphere',
  tagline: 'Connecting students with mentors for college guidance.',
  adminEmail: 'admin@connectsphere.com',
  maintenanceMode: false,
  notificationPreferences: {
    newUserSignup: true,
    sessionBooked: true,
    sessionCancelled: true,
  },
  securitySettings: {
    twoFactorAuth: 'disabled', // placeholder values
    sessionTimeout: '30_minutes',
  },
  themeColor: '#4C33E1', // Main purple - Read Only
  logoUrl: '', // Placeholder
};

export default function AdminPlatformSettingsPage() {
  const [settings, setSettings] = useState<PlatformSettings>(initialPlatformSettings);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  // Simulate fetching settings
  useEffect(() => {
      // In a real app, fetch settings from backend
      // For now, we just use initialPlatformSettings
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };
  
  const handleNotificationToggle = (key: string, checked: boolean) => {
    setSettings(prev => ({
        ...prev,
        notificationPreferences: {
            ...prev.notificationPreferences,
            [key]: checked,
        }
    }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Updated platform settings:', settings); // Placeholder
    toast({
      title: 'Settings Updated',
      description: 'Platform settings have been successfully updated.',
    });
    setIsSaving(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Platform Settings" description="Configure various aspects of the ConnectSphere application." />

      <form onSubmit={handleSubmit}>
        <Tabs defaultValue="general" className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 mb-6">
            <TabsTrigger value="general"><SettingsIcon className="mr-2 h-4 w-4" />General</TabsTrigger>
            <TabsTrigger value="notifications"><Bell className="mr-2 h-4 w-4" />Notifications</TabsTrigger>
            <TabsTrigger value="security"><ShieldCheck className="mr-2 h-4 w-4" />Security</TabsTrigger>
            <TabsTrigger value="appearance"><Palette className="mr-2 h-4 w-4" />Appearance</TabsTrigger>
          </TabsList>

          {/* General Settings Tab */}
          <TabsContent value="general">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">General Application Settings</CardTitle>
                <CardDescription>Basic configuration for your platform.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="appName">Application Name</Label>
                  <Input id="appName" name="appName" value={settings.appName} onChange={handleInputChange} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="tagline">Tagline</Label>
                  <Input id="tagline" name="tagline" value={settings.tagline} onChange={handleInputChange} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="adminEmail">Admin Email</Label>
                  <Input id="adminEmail" name="adminEmail" type="email" value={settings.adminEmail} onChange={handleInputChange} />
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                  <div className="space-y-0.5">
                    <Label htmlFor="maintenanceMode" className="text-sm font-medium">Maintenance Mode</Label>
                    <p className="text-xs text-muted-foreground">
                      Temporarily disable access for non-admin users.
                    </p>
                  </div>
                  <Switch id="maintenanceMode" name="maintenanceMode" checked={settings.maintenanceMode} onCheckedChange={(checked) => setSettings(p => ({...p, maintenanceMode: checked}))} />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Settings Tab */}
          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Notification Preferences</CardTitle>
                <CardDescription>Control email notifications sent by the platform. (Placeholder functionality)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(settings.notificationPreferences).map(([key, value]) => (
                     <div key={key} className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                        <Label htmlFor={`notif-${key}`} className="text-sm font-medium capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</Label>
                        <Switch id={`notif-${key}`} checked={value} onCheckedChange={(checked) => handleNotificationToggle(key, checked)} />
                    </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Settings Tab */}
          <TabsContent value="security">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Security Settings</CardTitle>
                <CardDescription>Manage security configurations for the platform. (Placeholder)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Two-Factor Authentication</Label>
                  <p className="text-sm text-muted-foreground">Currently: {settings.securitySettings.twoFactorAuth} (Placeholder)</p>
                </div>
                <div className="space-y-1.5">
                  <Label>Session Timeout</Label>
                  <p className="text-sm text-muted-foreground">Currently: {settings.securitySettings.sessionTimeout.replace('_', ' ')} (Placeholder)</p>
                </div>
                 <Button variant="outline" disabled>Configure Security (Placeholder)</Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Appearance Settings Tab */}
          <TabsContent value="appearance">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Appearance Settings</CardTitle>
                <CardDescription>Customize the look and feel of your application.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Logo</Label>
                  {settings.logoUrl ? (
                    <img src={settings.logoUrl} alt="Current Logo" className="h-16 border rounded p-2" data-ai-hint="company logo"/>
                  ) : (
                    <p className="text-sm text-muted-foreground">No logo uploaded.</p>
                  )}
                  <Button variant="outline" disabled>Upload Logo (Placeholder)</Button>
                </div>
                <div className="space-y-1.5">
                  <Label>Theme Primary Color (Read-only)</Label>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded border" style={{ backgroundColor: settings.themeColor }}></div>
                    <Input value={settings.themeColor} readOnly className="w-32" />
                  </div>
                   <p className="text-xs text-muted-foreground">This color is set in the application's theme configuration.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end mt-8 pt-6 border-t">
          <Button type="submit" disabled={isSaving}>
            {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save All Settings
          </Button>
        </div>
      </form>
    </div>
  );
}
