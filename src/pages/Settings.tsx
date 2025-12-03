import { useState } from 'react';
import { Shield, Bell, Palette, Save, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/AuthContext';
import { toast } from '@/hooks/use-toast';

const Settings = () => {
  const { user } = useAuth();
  
  // Load settings from localStorage
  const loadSettings = () => {
    const saved = localStorage.getItem('quizwiz_settings');
    if (saved) {
      return JSON.parse(saved);
    }
    return {
      defaultTimeLimit: 30,
      defaultAttemptLimit: 1,
      requireStudentIdByDefault: true,
      requireStudentNameByDefault: true,
      enableNotifications: true,
      enableAuditLog: true
    };
  };

  const [settings, setSettings] = useState(loadSettings);

  const handleSave = () => {
    localStorage.setItem('quizwiz_settings', JSON.stringify(settings));
    toast({
      title: "Settings saved",
      description: "Your preferences have been updated."
    });
  };

  const updateSetting = (key: string, value: any) => {
    setSettings((prev: any) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center">
          <Palette className="w-6 h-6 text-muted-foreground" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground">Configure platform settings</p>
        </div>
      </div>

      {/* Profile Info */}
      <section className="bg-card rounded-2xl border border-border p-6 mb-6">
        <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-primary" />
          Profile
        </h2>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="w-8 h-8 text-primary" />
          </div>
          <div>
            <p className="font-semibold text-foreground text-lg">{user?.name}</p>
            <p className="text-muted-foreground">{user?.email}</p>
            <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary capitalize">
              {user?.role}
            </span>
          </div>
        </div>
      </section>

      {/* Default Quiz Settings */}
      <section className="bg-card rounded-2xl border border-border p-6 mb-6">
        <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          Default Quiz Settings
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Require Student ID by Default</Label>
              <p className="text-sm text-muted-foreground">New quizzes will require student ID</p>
            </div>
            <Switch 
              checked={settings.requireStudentIdByDefault} 
              onCheckedChange={(v) => updateSetting('requireStudentIdByDefault', v)} 
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label>Require Student Name by Default</Label>
              <p className="text-sm text-muted-foreground">New quizzes will require student name</p>
            </div>
            <Switch 
              checked={settings.requireStudentNameByDefault} 
              onCheckedChange={(v) => updateSetting('requireStudentNameByDefault', v)} 
            />
          </div>
        </div>
      </section>

      {/* Security & Audit */}
      <section className="bg-card rounded-2xl border border-border p-6 mb-6">
        <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          Security & Audit
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Enable Audit Logging</Label>
              <p className="text-sm text-muted-foreground">Track all quiz-related actions</p>
            </div>
            <Switch 
              checked={settings.enableAuditLog} 
              onCheckedChange={(v) => updateSetting('enableAuditLog', v)} 
            />
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section className="bg-card rounded-2xl border border-border p-6 mb-6">
        <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <Bell className="w-5 h-5 text-primary" />
          Notifications
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Enable Notifications</Label>
              <p className="text-sm text-muted-foreground">Show toast notifications for actions</p>
            </div>
            <Switch 
              checked={settings.enableNotifications} 
              onCheckedChange={(v) => updateSetting('enableNotifications', v)} 
            />
          </div>
        </div>
      </section>

      <Button onClick={handleSave} className="w-full gap-2" size="lg">
        <Save className="w-4 h-4" />
        Save Settings
      </Button>
    </div>
  );
};

export default Settings;
