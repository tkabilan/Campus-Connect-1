import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck, BookOpen, Trophy, Code2, Bus, Briefcase } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/seedData';
import { Button, Field, Input, Select } from '../components/ui/Primitives';
import { BrandMark } from '../components/layout/AppShell';

export function AuthPage() {
  const { login, loginDemo, register } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [heroError, setHeroError] = useState(false);

  // Login state
  const [email, setEmail] = useState('student@campusconnect.edu');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');

  // Register state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regStudentId, setRegStudentId] = useState('');
  const [regDepartment, setRegDepartment] = useState('Computer Science & Engineering');
  const [regYear, setRegYear] = useState('First Year');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }
    const res = login(email, password);
    if (!res.ok) {
      setError(res.error ?? 'Unable to sign in.');
      return;
    }
    navigate('/dashboard');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!regName.trim() || !regEmail.trim() || !regPassword || !regStudentId.trim()) {
      setError('Please fill in all required registration fields.');
      return;
    }
    if (!regEmail.includes('@')) {
      setError('Please provide a valid college email address.');
      return;
    }
    if (regPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    const res = register({
      name: regName,
      email: regEmail,
      password: regPassword,
      studentId: regStudentId,
      department: regDepartment,
      year: regYear,
    });
    if (!res.ok) {
      setError(res.error ?? 'Registration failed.');
      return;
    }
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-white dark:bg-[#060B18]">
      {/* Visual Panel */}
      <div className="relative lg:col-span-6 xl:col-span-7 bg-[#0B132B] overflow-hidden flex flex-col justify-between p-8 sm:p-12 text-white min-h-[320px] lg:min-h-screen">
        {!heroError && (
          <img
            src={ASSETS.loginHero}
            alt="Modern university campus library courtyard at dusk"
            referrerPolicy="no-referrer"
            onError={() => setHeroError(true)}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#060B18]/95 via-[#0B132B]/70 to-[#0B132B]/65" />

        <div className="relative z-10">
          <BrandMark />
        </div>

        <div className="relative z-10 space-y-6 max-w-xl my-12 lg:my-0">
          <h1 className="text-3xl sm:text-4xl xl:text-5xl font-bold tracking-tight leading-[1.12] text-white">
            One Campus. Five Opportunities. Unlimited Growth.
          </h1>
          <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed max-w-lg">
            Unify academics, athletics, skill mastery, campus transportation, and career readiness
            in a single local-first student workspace.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-4 border-t border-white/15">
            {[
              { icon: BookOpen, label: 'Education' },
              { icon: Trophy, label: 'Sports' },
              { icon: Code2, label: 'Skills' },
              { icon: Bus, label: 'Transport' },
              { icon: Briefcase, label: 'Career' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-xs text-slate-200">
                <Icon className="w-4 h-4 text-blue-400 shrink-0" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          Campus Connect · Local Student Edition · No external API keys required
        </p>
      </div>

      {/* Form Panel */}
      <div className="lg:col-span-6 xl:col-span-5 flex items-center justify-center p-6 sm:p-10 lg:p-14 bg-[#F8FAFC] dark:bg-[#060B18]">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {mode === 'login' ? 'Sign in to your portal' : 'Create a student account'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {mode === 'login'
                ? 'Access your saved subjects, sports registrations, skills, and resume.'
                : 'Register locally in your browser to start tracking campus growth.'}
            </p>
          </div>

          {/* Demo auth disclosure */}
          <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-blue-50 dark:bg-blue-950/35 border border-blue-200/80 dark:border-blue-800/60 text-xs text-blue-900 dark:text-blue-200">
            <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <span className="font-semibold">Demo Local Authentication:</span> Accounts and edits
              are stored strictly in browser LocalStorage for project demonstration, not production
              security.
            </p>
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 p-1 rounded-lg bg-slate-200/70 dark:bg-[#0E1730] border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-white dark:bg-[#18264F] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-white dark:bg-[#18264F] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Register Student
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <Field label="College Email">
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@campusconnect.edu"
                  autoComplete="email"
                />
              </Field>
              <Field label="Password">
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter demo password"
                  autoComplete="current-password"
                />
              </Field>
              <Button type="submit" size="lg" className="w-full">
                Sign In
                <ArrowRight className="w-4 h-4" />
              </Button>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Quick demo access
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      loginDemo('student');
                      navigate('/dashboard');
                    }}
                  >
                    Student Demo Login
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      loginDemo('admin');
                      navigate('/dashboard');
                    }}
                  >
                    Admin Demo Login
                  </Button>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                  student@campusconnect.edu / password123 · admin@campusconnect.edu / admin123
                </p>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <Field label="Full Name">
                <Input
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g. Rohan Mehta"
                />
              </Field>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Field label="Student ID">
                  <Input
                    value={regStudentId}
                    onChange={(e) => setRegStudentId(e.target.value)}
                    placeholder="CC2026-CS-108"
                  />
                </Field>
                <Field label="Academic Year">
                  <Select value={regYear} onChange={(e) => setRegYear(e.target.value)}>
                    <option>First Year</option>
                    <option>Second Year</option>
                    <option>Third Year</option>
                    <option>Final Year</option>
                  </Select>
                </Field>
              </div>
              <Field label="Department">
                <Select value={regDepartment} onChange={(e) => setRegDepartment(e.target.value)}>
                  <option>Computer Science & Engineering</option>
                  <option>Information Technology</option>
                  <option>Electronics & Communication</option>
                  <option>Mechanical Engineering</option>
                  <option>Civil Engineering</option>
                  <option>Business Administration</option>
                </Select>
              </Field>
              <Field label="College Email">
                <Input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="name@campusconnect.edu"
                />
              </Field>
              <Field label="Create Demo Password" hint="Minimum 6 characters">
                <Input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Choose a password"
                />
              </Field>
              <Button type="submit" size="lg" className="w-full">
                Create Student Account
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
