import { useState } from 'react';
import { Sun, Moon, Download, RotateCcw, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { NotificationPrefs } from '../types';
import {
  Avatar,
  Button,
  Card,
  Field,
  Input,
  PageHeader,
  Select,
  Textarea,
} from '../components/ui/Primitives';

export function SettingsPage() {
  const {
    currentUser,
    data,
    updateProfile,
    setTheme,
    updateData,
    changeDemoPassword,
    resetDemoData,
    requestConfirm,
    showToast,
  } = useApp();

  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name ?? '',
    email: currentUser?.email ?? '',
    studentId: currentUser?.studentId ?? '',
    department: currentUser?.department ?? '',
    year: currentUser?.year ?? 'Third Year',
    semester: currentUser?.semester ?? 'Semester 6',
    phone: currentUser?.phone ?? '',
    location: currentUser?.location ?? '',
    bio: currentUser?.bio ?? '',
  });

  const [pwdForm, setPwdForm] = useState({ current: '', next: '', confirm: '' });

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      showToast('Name and email are required.', 'error');
      return;
    }
    updateProfile({
      name: profileForm.name.trim(),
      email: profileForm.email.trim(),
      studentId: profileForm.studentId.trim(),
      department: profileForm.department.trim(),
      year: profileForm.year,
      semester: profileForm.semester,
      phone: profileForm.phone.trim(),
      location: profileForm.location.trim(),
      bio: profileForm.bio.trim(),
    });
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (pwdForm.next !== pwdForm.confirm) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    const res = changeDemoPassword(pwdForm.current, pwdForm.next);
    if (!res.ok) {
      showToast(res.error ?? 'Could not update password.', 'error');
      return;
    }
    setPwdForm({ current: '', next: '', confirm: '' });
  };

  const togglePref = (key: keyof NotificationPrefs) => {
    updateData((prev) => ({
      ...prev,
      notificationPrefs: {
        ...prev.notificationPrefs,
        [key]: !prev.notificationPrefs[key],
      },
    }));
    showToast('Notification preference updated', 'info');
  };

  const exportBackup = () => {
    const payload = JSON.stringify({ user: currentUser, data }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campus-connect-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported LocalStorage backup file');
  };

  const prefItems: { key: keyof NotificationPrefs; label: string; desc: string }[] = [
    { key: 'academicAlerts', label: 'Academic & assignment reminders', desc: 'Deadlines, attendance warnings, and exam dates.' },
    { key: 'sportsUpdates', label: 'Sports fixtures & results', desc: 'Match updates, squad registrations, and tournaments.' },
    { key: 'skillReminders', label: 'Daily skill challenges', desc: 'Gentle nudges for active roadmap milestones.' },
    { key: 'transportNotices', label: 'Transportation advisories', desc: 'Route stop changes and evening shuttle announcements.' },
    { key: 'careerDeadlines', label: 'Career & internship deadlines', desc: 'Application closing reminders and interview notes.' },
    { key: 'weeklyDigest', label: 'Weekly progress summary', desc: 'Local summary view of your weekly activity counts.' },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        title="Settings"
        subtitle="Manage your student profile, appearance theme, notification preferences, and local browser data."
      />

      {/* Profile Editor */}
      <Card className="p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <Avatar src={currentUser?.avatarUrl} name={currentUser?.name ?? 'Student'} size="xl" />
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {currentUser?.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {currentUser?.role === 'admin' ? 'Admin Demo Account' : 'Student Account'} · Joined{' '}
              {currentUser?.joinedDate}
            </p>
          </div>
        </div>

        <form onSubmit={saveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Full Name">
              <Input
                value={profileForm.name}
                onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
              />
            </Field>
            <Field label="Email Address">
              <Input
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
              />
            </Field>
            <Field label="Student / Staff ID">
              <Input
                value={profileForm.studentId}
                onChange={(e) => setProfileForm((p) => ({ ...p, studentId: e.target.value }))}
              />
            </Field>
            <Field label="Department">
              <Input
                value={profileForm.department}
                onChange={(e) => setProfileForm((p) => ({ ...p, department: e.target.value }))}
              />
            </Field>
            <Field label="Year">
              <Select
                value={profileForm.year}
                onChange={(e) => setProfileForm((p) => ({ ...p, year: e.target.value }))}
              >
                <option>First Year</option>
                <option>Second Year</option>
                <option>Third Year</option>
                <option>Final Year</option>
                <option>Administrator</option>
              </Select>
            </Field>
            <Field label="Semester">
              <Input
                value={profileForm.semester}
                onChange={(e) => setProfileForm((p) => ({ ...p, semester: e.target.value }))}
              />
            </Field>
            <Field label="Phone">
              <Input
                value={profileForm.phone}
                onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
              />
            </Field>
            <Field label="Location">
              <Input
                value={profileForm.location}
                onChange={(e) => setProfileForm((p) => ({ ...p, location: e.target.value }))}
              />
            </Field>
          </div>
          <Field label="Short Bio">
            <Textarea
              rows={3}
              value={profileForm.bio}
              onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
            />
          </Field>
          <div className="flex justify-end">
            <Button type="submit">
              <Save className="w-4 h-4" />
              Save Profile Changes
            </Button>
          </div>
        </form>
      </Card>

      {/* Appearance Theme */}
      <Card className="p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Interface Theme
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Switch between crisp white workspace with navy sidebar and full deep navy dark mode.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
              data.theme === 'light'
                ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/30 ring-1 ring-blue-500'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
            }`}
          >
            <Sun className="w-5 h-5 text-blue-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Navy & Crisp White
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                High-contrast daylight workspace
              </p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
              data.theme === 'dark'
                ? 'border-blue-500 bg-blue-950/30 ring-1 ring-blue-500'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
            }`}
          >
            <Moon className="w-5 h-5 text-violet-400 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Deep Navy Dark Mode
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Reduced glare for evening study
              </p>
            </div>
          </button>
        </div>
      </Card>

      {/* Notification Preferences */}
      <Card className="p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Notification Preferences
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Preferences are stored locally in your browser.
          </p>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {prefItems.map((item) => {
            const enabled = data.notificationPrefs[item.key];
            return (
              <div
                key={item.key}
                className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{item.label}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => togglePref(item.key)}
                  className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                    enabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Account & Data Management */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Change Demo Password
          </h2>
          <form onSubmit={handlePasswordChange} className="space-y-3">
            <Field label="Current Password">
              <Input
                type="password"
                value={pwdForm.current}
                onChange={(e) => setPwdForm((p) => ({ ...p, current: e.target.value }))}
              />
            </Field>
            <Field label="New Password">
              <Input
                type="password"
                value={pwdForm.next}
                onChange={(e) => setPwdForm((p) => ({ ...p, next: e.target.value }))}
              />
            </Field>
            <Field label="Confirm New Password">
              <Input
                type="password"
                value={pwdForm.confirm}
                onChange={(e) => setPwdForm((p) => ({ ...p, confirm: e.target.value }))}
              />
            </Field>
            <Button type="submit" variant="secondary">
              Update Demo Password
            </Button>
          </form>
        </Card>

        <Card className="p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Local Storage Management
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Export your complete Campus Connect records as a JSON backup or restore the initial
              demonstration dataset.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="secondary" onClick={exportBackup}>
              <Download className="w-4 h-4" />
              Export Backup
            </Button>
            <Button
              variant="danger"
              onClick={() =>
                requestConfirm({
                  title: 'Reset all demonstration data?',
                  message:
                    'This replaces your local subjects, notes, fitness logs, applications, and resume edits with the original demo dataset.',
                  confirmLabel: 'Reset Data',
                  destructive: true,
                  onConfirm: resetDemoData,
                })
              }
            >
              <RotateCcw className="w-4 h-4" />
              Reset Demo Data
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
