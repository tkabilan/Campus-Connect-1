import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from 'recharts';
import {
  ArrowUpRight,
  BookOpen,
  Trophy,
  Code2,
  Bus,
  Briefcase,
  FileText,
  Calendar,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS, WEEKLY_GROWTH_SERIES } from '../data/seedData';
import {
  Avatar,
  BannerImage,
  Button,
  Card,
  MediaFrame,
  ProgressBar,
  StatMetric,
} from '../components/ui/Primitives';

export function OverviewPage() {
  const { currentUser, data } = useApp();
  const navigate = useNavigate();

  const metrics = useMemo(() => {
    const totalAttended = data.subjects.reduce((sum, s) => sum + s.attendedClasses, 0);
    const totalClasses = data.subjects.reduce((sum, s) => sum + s.totalClasses, 0);
    const attendancePct = totalClasses > 0 ? Math.round((totalAttended / totalClasses) * 100) : 0;

    const avgSubjectProgress =
      data.subjects.length > 0
        ? Math.round(data.subjects.reduce((sum, s) => sum + s.progress, 0) / data.subjects.length)
        : 0;

    const avgSkillProgress =
      data.skills.length > 0
        ? Math.round(data.skills.reduce((sum, s) => sum + s.progress, 0) / data.skills.length)
        : 0;

    const registeredSports = data.sports.filter((s) => s.registered).length;
    const sportsPct = Math.min(
      100,
      Math.round((registeredSports / Math.max(1, data.sports.length)) * 100 + data.fitnessRecords.length * 7)
    );

    const milestonesDone = data.careerMilestones.filter((m) => m.done).length;
    const careerPct = Math.min(
      100,
      Math.round((milestonesDone / Math.max(1, data.careerMilestones.length)) * 60 + data.applications.length * 12)
    );

    const overallGrowth = Math.round(
      (avgSubjectProgress + avgSkillProgress + sportsPct + careerPct) / 4
    );

    return {
      attendancePct,
      avgSubjectProgress,
      avgSkillProgress,
      registeredSports,
      sportsPct,
      careerPct,
      overallGrowth,
      pendingAssignments: data.assignments.filter((a) => a.status !== 'Completed').length,
    };
  }, [data]);

  const radarData = [
    { domain: 'Academics', score: metrics.avgSubjectProgress },
    { domain: 'Skills', score: metrics.avgSkillProgress },
    { domain: 'Sports', score: metrics.sportsPct },
    { domain: 'Career', score: metrics.careerPct },
    { domain: 'Attendance', score: metrics.attendancePct },
  ];

  const attendanceChartData = data.subjects.map((s) => ({
    code: s.code,
    attendance: s.totalClasses > 0 ? Math.round((s.attendedClasses / s.totalClasses) * 100) : 0,
  }));

  const upcomingEvents = [
    ...data.assignments
      .filter((a) => a.status !== 'Completed')
      .slice(0, 2)
      .map((a) => ({
        title: a.title,
        meta: `Education · ${a.subjectCode}`,
        date: a.dueDate,
        to: '/education',
      })),
    ...data.matches
      .filter((m) => m.status === 'Upcoming')
      .slice(0, 2)
      .map((m) => ({
        title: m.matchup,
        meta: `Sports · ${m.sport}`,
        date: `${m.date} · ${m.time}`,
        to: '/sports',
      })),
    ...data.opportunities.slice(0, 1).map((o) => ({
      title: `${o.title} deadline`,
      meta: `Career · ${o.company}`,
      date: o.deadline,
      to: '/career',
    })),
  ];

  const tooltipStyle = {
    backgroundColor: data.theme === 'dark' ? '#0E1730' : '#FFFFFF',
    borderColor: data.theme === 'dark' ? '#334155' : '#E2E8F0',
    borderRadius: '8px',
    fontSize: '12px',
    color: data.theme === 'dark' ? '#F8FAFC' : '#0F172A',
  };

  const axisColor = data.theme === 'dark' ? '#94A3B8' : '#64748B';
  const gridColor = data.theme === 'dark' ? '#1E293B' : '#E2E8F0';

  return (
    <div className="space-y-6">
      {/* Welcome Banner + Profile Card */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <BannerImage
          src={ASSETS.libraryBanner}
          alt="University innovation hub study space"
          className="xl:col-span-8 min-h-[210px] border border-slate-200/50 dark:border-slate-800"
        >
          <div className="p-6 sm:p-8 flex flex-col justify-between h-full gap-6">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-medium text-blue-300">
                {currentUser?.role === 'admin' ? 'Administrator Workspace' : 'Student Overview'} · {currentUser?.semester}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Welcome back, {currentUser?.name.split(' ')[0] ?? 'Student'}
              </h1>
              <p className="text-sm text-slate-200/90 leading-relaxed">
                One Campus. Five Opportunities. Unlimited Growth. You have{' '}
                <span className="font-semibold text-white tabular-nums">
                  {metrics.pendingAssignments} active assignments
                </span>{' '}
                and{' '}
                <span className="font-semibold text-white tabular-nums">
                  {data.applications.length} career applications
                </span>{' '}
                in motion.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button onClick={() => navigate('/education')}>
                Open Academics
                <ArrowUpRight className="w-4 h-4" />
              </Button>
              <Button
                variant="secondary"
                className="!bg-white/10 !text-white !border-white/20 hover:!bg-white/20"
                onClick={() => navigate('/career')}
              >
                <FileText className="w-4 h-4" />
                Resume Builder
              </Button>
            </div>
          </div>
        </BannerImage>

        {/* Student Profile Summary */}
        <Card className="xl:col-span-4 p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start gap-4">
            <Avatar src={currentUser?.avatarUrl} name={currentUser?.name ?? 'Student'} size="lg" />
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white truncate">
                {currentUser?.name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {currentUser?.department}
              </p>
              <p className="mt-1 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {currentUser?.studentId} · {currentUser?.year}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Overall</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                {metrics.overallGrowth}%
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">CGPA</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                {currentUser?.role === 'admin' ? '—' : currentUser?.gpa.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Badges</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                {data.achievements.length}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              Bus Pass: {data.busRegistration ? data.busRegistration.routeCode : 'Not registered'}
            </span>
            <button
              type="button"
              onClick={() => navigate('/settings')}
              className="font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Edit Profile
            </button>
          </div>
        </Card>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatMetric
          label="Overall Growth"
          value={`${metrics.overallGrowth}%`}
          meta="Combined 4-pillar score"
          progress={metrics.overallGrowth}
          accent="blue"
        />
        <StatMetric
          label="Academic Progress"
          value={`${metrics.avgSubjectProgress}%`}
          meta={`${metrics.attendancePct}% avg attendance`}
          progress={metrics.avgSubjectProgress}
          accent="blue"
        />
        <StatMetric
          label="Skills Progress"
          value={`${metrics.avgSkillProgress}%`}
          meta={`${data.skills.length} active tracks`}
          progress={metrics.avgSkillProgress}
          accent="violet"
        />
        <StatMetric
          label="Sports Participation"
          value={`${metrics.registeredSports} / ${data.sports.length}`}
          meta={`${data.fitnessRecords.length} workouts logged`}
          progress={metrics.sportsPct}
          accent="emerald"
        />
        <StatMetric
          label="Career Readiness"
          value={`${metrics.careerPct}%`}
          meta={`${data.applications.length} applications tracked`}
          progress={metrics.careerPct}
          accent="amber"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Six-Week Student Growth Trend
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Progress across academics, skills, sports, and career readiness
              </p>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Demo series
            </span>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_GROWTH_SERIES} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradAcademic" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradSkills" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.24} />
                    <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="week" stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} domain={[40, 100]} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="academic" name="Academic %" stroke="#2563EB" strokeWidth={2.2} fill="url(#gradAcademic)" />
                <Area type="monotone" dataKey="skills" name="Skills %" stroke="#7C3AED" strokeWidth={2.2} fill="url(#gradSkills)" />
                <Area type="monotone" dataKey="career" name="Career %" stroke="#10B981" strokeWidth={1.8} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 p-6">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Balance Across Pillars
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Calculated live from your LocalStorage records
            </p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} outerRadius="72%">
                <PolarGrid stroke={gridColor} />
                <PolarAngleAxis dataKey="domain" tick={{ fill: axisColor, fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Radar name="Score %" dataKey="score" stroke="#3B82F6" fill="#7C3AED" fillOpacity={0.28} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Middle Row: Attendance Chart + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Subject Attendance Overview
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Minimum 75% required for semester eligibility
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/education')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer"
            >
              Manage subjects
            </button>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceChartData} margin={{ top: 4, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="code" stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="attendance" name="Attendance %" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Quick Actions
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Jump directly to key student workflows
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[
              { label: 'Track Attendance', icon: BookOpen, to: '/education' },
              { label: 'Log Workout', icon: Trophy, to: '/sports' },
              { label: 'Daily Challenge', icon: Code2, to: '/skills' },
              { label: 'Bus Timetable', icon: Bus, to: '/transportation' },
              { label: 'Browse Internships', icon: Briefcase, to: '/career' },
              { label: 'View Certificates', icon: Calendar, to: '/achievements' },
            ].map(({ label, icon: Icon, to }) => (
              <button
                key={label}
                type="button"
                onClick={() => navigate(to)}
                className="flex items-center gap-2.5 px-3.5 py-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-slate-50 dark:hover:bg-[#131F42] text-left transition-colors cursor-pointer"
              >
                <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                <span className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
                  {label}
                </span>
              </button>
            ))}
          </div>
        </Card>
      </div>

      {/* Visual Module Gallery */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Explore Your Campus Pillars
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            5 connected experiences
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: 'Education', meta: `${data.subjects.length} subjects`, img: ASSETS.eduLectureHall, to: '/education' },
            { label: 'Sports', meta: `${metrics.registeredSports} active squads`, img: ASSETS.sportsFootball, to: '/sports' },
            { label: 'Skill Development', meta: `${data.skills.length} tracks`, img: ASSETS.skillsWorkspace, to: '/skills' },
            { label: 'Transportation', meta: `${data.busRoutes.length} corridors`, img: ASSETS.transitShuttle, to: '/transportation' },
            { label: 'Career Center', meta: `${data.opportunities.length} listings`, img: ASSETS.careerInterview, to: '/career' },
          ].map((tile) => (
            <button
              key={tile.label}
              type="button"
              onClick={() => navigate(tile.to)}
              className="text-left rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 hover:border-blue-500/70 transition-colors cursor-pointer"
            >
              <MediaFrame src={tile.img} alt={tile.label} aspect="aspect-[4/3]">
                <div className="h-full p-3.5 flex flex-col justify-end">
                  <p className="text-sm font-semibold text-white leading-tight">{tile.label}</p>
                  <p className="text-[11px] text-slate-200/90 mt-0.5">{tile.meta}</p>
                </div>
              </MediaFrame>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Row: Upcoming Events, Recent Activity, Recommended Opportunities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Upcoming Events & Deadlines
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {upcomingEvents.map((ev, i) => (
              <button
                key={i}
                type="button"
                onClick={() => navigate(ev.to)}
                className="w-full py-3 first:pt-0 last:pb-0 text-left flex items-start justify-between gap-3 hover:opacity-80 transition-opacity cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                    {ev.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{ev.meta}</p>
                </div>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                  {ev.date}
                </span>
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Recent Activity
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.activities.slice(0, 5).map((item) => (
              <div key={item.id} className="py-3 first:pt-0 last:pb-0 space-y-0.5">
                <p className="text-sm text-slate-800 dark:text-slate-100 leading-snug">
                  {item.action}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.module} · {item.timestamp}
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recommended Opportunities
            </h2>
            <button
              type="button"
              onClick={() => navigate('/career')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.opportunities.slice(0, 3).map((op) => (
              <button
                key={op.id}
                type="button"
                onClick={() => navigate('/career')}
                className="w-full py-3 first:pt-0 last:pb-0 text-left space-y-1 hover:opacity-80 transition-opacity cursor-pointer"
              >
                <p className="text-sm font-medium text-slate-900 dark:text-white">{op.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {op.company} · {op.type} · {op.stipend}
                </p>
                <ProgressBar value={op.type === 'Internship' ? 78 : 65} color="violet" className="mt-1.5 h-1.5" />
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
