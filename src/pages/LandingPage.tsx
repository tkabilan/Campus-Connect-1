import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  BookOpen,
  Trophy,
  Code2,
  Bus,
  Briefcase,
  Award,
  TrendingUp,
  Calendar,
  MapPin,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/seedData';
import { BrandMark } from '../components/layout/AppShell';
import { MediaFrame, ProgressBar } from '../components/ui/Primitives';

export function LandingPage() {
  const { currentUser, data, loginDemo } = useApp();
  const navigate = useNavigate();

  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const openPortal = () => {
    if (currentUser) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  const launchDemo = () => {
    if (!currentUser) {
      loginDemo('student');
    }
    navigate('/dashboard');
  };

  const avgAttendance = (() => {
    const att = data.subjects.reduce((s, i) => s + i.attendedClasses, 0);
    const tot = data.subjects.reduce((s, i) => s + i.totalClasses, 0);
    return tot > 0 ? Math.round((att / tot) * 100) : 89;
  })();

  const avgSkill = Math.round(
    data.skills.reduce((s, k) => s + k.progress, 0) / Math.max(1, data.skills.length)
  );

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-[#060B18] dark:text-slate-100">
      {/* Sticky Top Bar — Strict 3-Zone Contract */}
      <header className="sticky top-0 z-40 h-16 bg-[#0B132B]/92 backdrop-blur-md border-b border-white/10">
        <div className="max-w-[1360px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          <a href="#/" className="whitespace-nowrap shrink-0">
            <BrandMark />
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-200/85">
            <a href="#platform" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Platform
            </a>
            <a href="#opportunities" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Opportunities
            </a>
            <a href="#analytics" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Analytics
            </a>
            <a href="#impact" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Impact
            </a>
            <button
              type="button"
              onClick={openPortal}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          </nav>

          <button
            type="button"
            onClick={launchDemo}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 shadow-sm shadow-blue-600/30 cursor-pointer"
          >
            {currentUser ? 'Open Dashboard' : 'Explore Demo'}
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#060B18] via-[#0B132B] to-[#111C3D] text-white">
        {/* Atmospheric gradient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full bg-gradient-to-r from-blue-600/30 via-violet-600/25 to-blue-500/20 blur-3xl"
        />

        <div className="relative max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-medium tracking-wide text-blue-300">
                University Student Technology Platform
              </p>
              <h1 className="text-4xl sm:text-5xl xl:text-[56px] font-extrabold tracking-tight leading-[1.08] text-white">
                One Campus. Five Opportunities. Unlimited Growth.
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Campus Connect brings academics, collegiate athletics, skill roadmaps, campus
                transportation, and career preparation into one calm, unified workspace designed for
                modern university students.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={launchDemo}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white text-sm font-semibold shadow-lg shadow-blue-600/25 transition-all cursor-pointer whitespace-nowrap"
                >
                  Launch Student Portal
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#opportunities"
                  className="text-sm font-medium text-slate-200 hover:text-white underline underline-offset-4 decoration-white/30 hover:decoration-white transition-colors whitespace-nowrap"
                >
                  Explore five modules
                </a>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-8 border-t border-white/10 max-w-lg">
                <div>
                  <p className="text-2xl font-bold font-mono tabular-nums text-white">05</p>
                  <p className="text-xs text-slate-400 mt-0.5">Core modules</p>
                </div>
                <div>
                  <p className="text-2xl font-bold font-mono tabular-nums text-white">07</p>
                  <p className="text-xs text-slate-400 mt-0.5">Skill tracks</p>
                </div>
                <div>
                  <p className="text-2xl font-bold font-mono tabular-nums text-white">100%</p>
                  <p className="text-xs text-slate-400 mt-0.5">Responsive UI</p>
                </div>
              </div>
            </div>

            {/* Hero Visual with Floating UI Preview Cards */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-2xl overflow-hidden border border-white/15 shadow-2xl shadow-black/40 aspect-[16/11] bg-gradient-to-br from-[#0F1B3F] to-[#1E1B4B]">
                {!heroImgFailed && (
                  <img
                    src={ASSETS.landingAerial}
                    alt="Aerial view of modern glass university campus at dusk"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#060B18]/80 via-[#060B18]/20 to-transparent" />
              </div>

              {/* Floating Card 1: Attendance & Growth */}
              <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:-left-6 w-full sm:w-64 rounded-xl bg-white/95 dark:bg-[#0E1730]/95 backdrop-blur-md text-slate-900 dark:text-white border border-slate-200/80 dark:border-white/15 shadow-xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Academic Attendance
                  </span>
                  <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
                <p className="text-2xl font-bold font-mono tabular-nums">{avgAttendance}%</p>
                <ProgressBar value={avgAttendance} color="blue" />
                <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {data.subjects.length} active subjects · Semester 6
                </p>
              </div>

              {/* Floating Card 2: Next Event */}
              <div className="mt-3 sm:mt-0 sm:absolute sm:top-6 sm:-right-4 w-full sm:w-60 rounded-xl bg-[#0B132B]/90 backdrop-blur-md text-white border border-white/15 shadow-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs text-blue-300">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Upcoming Milestone</span>
                </div>
                <p className="text-sm font-semibold leading-snug">
                  Northstar Systems Interview
                </p>
                <p className="text-[11px] text-slate-300 tabular-nums">
                  Jan 6 · 11:00 AM · Frontend Intern
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Introduction */}
      <section id="platform" className="py-20 lg:py-24 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-semibold tracking-wide text-blue-600 dark:text-blue-400">
              Platform Architecture
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              Built to replace scattered campus spreadsheets and portals.
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-6">
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Students normally check five disconnected places for attendance, match fixtures, skill
              courses, bus schedules, and job applications. Campus Connect consolidates every daily
              workflow inside a single consistent interface—built cleanly in React and TypeScript
              with a service layer prepared for future Supabase storage and optional study
              assistance.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-slate-200 dark:border-slate-800">
              {[
                { title: 'Unified Workspace', desc: 'One navigation shell connecting every aspect of student life.' },
                { title: 'Interactive Analytics', desc: 'Live attendance, growth curves, fitness volume, and milestone charts.' },
                { title: 'Backend-Ready Structure', desc: 'Modular service adapters ready for cloud database integration.' },
              ].map((item) => (
                <div key={item.title} className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Five Distinct Feature Sections */}
      <section id="opportunities" className="py-20 lg:py-28 space-y-24 lg:space-y-32">
        {/* 01. Education */}
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              01. Education & Academics
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Subjects, attendance, notes, assignments, and revision in one place.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Add semester courses, log attendance with single-click counters, organize lecture
              notes, sort assignment deadlines, and check comprehension with built-in revision
              quizzes.
            </p>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 pt-1">
              {[
                'Weekly timetable grouped clearly by weekday',
                'Instant syllabus vs. attendance bar comparisons',
                'Searchable lecture notes and exam readiness checklists',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                if (!currentUser) loginDemo('student');
                navigate('/education');
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline pt-2 cursor-pointer"
            >
              Explore Education Module
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="lg:col-span-6 relative">
            <MediaFrame
              src={ASSETS.eduLectureHall}
              alt="Modern university lecture hall classroom"
              aspect="aspect-[16/10]"
              className="rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg"
            />
            <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:right-6 z-20 bg-white dark:bg-[#0E1730] border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg p-4 w-full sm:w-64 space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                <BookOpen className="w-4 h-4 text-blue-600" />
                <span>CS305 · Web Engineering</span>
              </div>
              <div className="flex justify-between text-xs tabular-nums">
                <span className="text-slate-500">Syllabus complete</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">91%</span>
              </div>
              <ProgressBar value={91} color="blue" />
            </div>
          </div>
        </div>

        {/* 02. Sports */}
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 lg:order-2 space-y-5">
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              02. Sports & Athletics
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Balance academics with varsity squads, tournaments, and fitness logs.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Discover six campus sports categories from football to athletics, register your team
              for inter-department cups, track fixtures, and visualize weekly training volume.
            </p>
            <button
              type="button"
              onClick={() => {
                if (!currentUser) loginDemo('student');
                navigate('/sports');
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:underline pt-1 cursor-pointer"
            >
              Explore Sports Module
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="lg:col-span-6 lg:order-1 space-y-3 relative">
            <MediaFrame
              src={ASSETS.sportsBanner}
              alt="University athletic stadium under twilight floodlights"
              aspect="aspect-[16/10]"
              className="rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg"
            />
            <div className="grid grid-cols-3 gap-3">
              <MediaFrame
                src={ASSETS.sportsFootball}
                alt="Collegiate football match"
                aspect="aspect-[4/3]"
                className="rounded-xl border border-slate-200 dark:border-slate-800"
              />
              <MediaFrame
                src={ASSETS.sportsCricket}
                alt="University cricket match"
                aspect="aspect-[4/3]"
                className="rounded-xl border border-slate-200 dark:border-slate-800"
              />
              <MediaFrame
                src={ASSETS.sportsBasketball}
                alt="Collegiate indoor basketball game"
                aspect="aspect-[4/3]"
                className="rounded-xl border border-slate-200 dark:border-slate-800"
              />
            </div>
            <div className="hidden sm:block sm:absolute sm:top-5 sm:left-5 z-20 bg-[#0B132B]/90 backdrop-blur-md text-white border border-white/15 rounded-xl shadow-lg p-3.5 w-60 space-y-1">
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-300">
                <Trophy className="w-4 h-4" />
                <span>Next Fixture</span>
              </div>
              <p className="text-sm font-semibold text-white">
                CSE Dept vs Mechanical
              </p>
              <p className="text-xs text-slate-300 tabular-nums">
                Dec 28 · 04:30 PM · Main Turf
              </p>
            </div>
          </div>
        </div>

        {/* 03. Skill Development (Full-width Dark Navy Band for visual rhythm) */}
        <div id="analytics" className="bg-gradient-to-br from-[#0B132B] via-[#111C3D] to-[#1E1B4B] text-white py-20 lg:py-24">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-semibold text-violet-300">
                03. Skill Development
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Structured roadmaps across seven career-critical capabilities.
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Track programming, web engineering, communication, UI/UX design, data analytics,
                leadership, and problem solving with practice hour logging, daily challenges, and a
                personal project portfolio.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!currentUser) loginDemo('student');
                    navigate('/skills');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  Open Skill Studio
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <MediaFrame
                src={ASSETS.skillsWorkspace}
                alt="University software engineering and UI/UX collaboration workspace"
                aspect="aspect-[16/9]"
                className="rounded-2xl border border-white/15 shadow-2xl"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {data.skills.slice(0, 4).map((skill) => (
                  <div
                    key={skill.id}
                    className="p-5 rounded-xl bg-white/6 backdrop-blur-sm border border-white/12 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-300">{skill.category}</span>
                      <Code2 className="w-4 h-4 text-violet-300" />
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-base font-semibold text-white">{skill.name}</h3>
                      <span className="text-sm font-mono font-semibold text-blue-300 tabular-nums">
                        {skill.progress}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500"
                        style={{ width: `${skill.progress}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-400 tabular-nums">
                      {skill.hoursLogged} / {skill.targetHours} hours logged
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 04. Transportation */}
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              04. Campus Transportation
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Clear route directories, stop schedules, and digital pass requests.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Browse morning pickup and evening drop schedules across campus corridors, register a
              semester bus pass, read route advisories, and keep emergency transport numbers handy.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Note: Transportation schedules use demonstration data stored locally.
            </p>
            <button
              type="button"
              onClick={() => {
                if (!currentUser) loginDemo('student');
                navigate('/transportation');
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              View Routes & Timetable
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="lg:col-span-6 relative">
            <MediaFrame
              src={ASSETS.transitShuttle}
              alt="Electric campus shuttle at a glass transit pavilion"
              aspect="aspect-[16/10]"
              className="rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg"
            />
            <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:right-6 z-20 bg-white dark:bg-[#0E1730] border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg p-4 w-full sm:w-64 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-medium text-blue-600 dark:text-blue-400">
                <Bus className="w-4 h-4" />
                <span>Route R-01 · Central Express</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5 tabular-nums">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                Morning 07:10 AM · Return 04:45 PM
              </p>
            </div>
          </div>
        </div>

        {/* 05. Career */}
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 lg:order-2 space-y-5">
            <p className="text-xs font-semibold text-violet-600 dark:text-violet-400">
              05. Career Readiness
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              From internships to a print-ready resume and interview practice.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Filter internship and graduate opportunities, assemble a polished formatted resume with
              live preview and PDF printing, drill aptitude questions, and track every application
              stage from Applied to Offer.
            </p>
            <button
              type="button"
              onClick={() => {
                if (!currentUser) loginDemo('student');
                navigate('/career');
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
            >
              Open Career Center
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="lg:col-span-6 lg:order-1 relative">
            <MediaFrame
              src={ASSETS.careerInterview}
              alt="University graduate in a confident career interview discussion"
              aspect="aspect-[16/10]"
              className="rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg"
            />
            <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:left-6 z-20 bg-white dark:bg-[#0E1730] border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg p-4 w-full sm:w-64 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-medium text-violet-600 dark:text-violet-400">
                <Briefcase className="w-4 h-4" />
                <span>Resume Builder Ready</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                {data.opportunities.length} curated listings · Live print preview
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics & Achievements Band */}
      <section
        id="impact"
        className="py-20 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B132B]/60"
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              Platform Snapshot
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Designed for clarity across every semester.
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {[
              { value: '09', label: 'Complete Pages', meta: 'Landing, dashboard, modules & settings' },
              { value: `${avgSkill}%`, label: 'Avg Skill Mastery', meta: 'Across 7 tracked demo learning paths' },
              { value: `${data.achievements.length}`, label: 'Verified Badges', meta: 'Printable completion certificates' },
              { value: '0', label: 'Required API Keys', meta: 'Runs instantly on localhost' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="pt-5 border-t-2 border-slate-300 dark:border-slate-700 space-y-1.5"
              >
                <p className="text-3xl sm:text-4xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {stat.value}
                </p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {stat.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{stat.meta}</p>
              </div>
            ))}
          </div>

          {/* Closing Conversion Card */}
          <div className="rounded-2xl bg-gradient-to-r from-[#0B132B] via-[#13224A] to-[#2E1065] text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-xl">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs text-blue-300">
                <Award className="w-4 h-4" />
                <span>Ready to explore</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Step inside the Campus Connect student workspace.
              </h3>
              <p className="text-sm text-slate-300">
                Use the interactive demo dashboard immediately or register a local student profile
                in seconds.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={launchDemo}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white text-slate-900 hover:bg-slate-100 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Launch Student Demo
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="px-5 py-3 rounded-lg border border-white/25 text-white hover:bg-white/10 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                Sign In / Register
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#060B18] text-slate-400 py-12 border-t border-white/10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <BrandMark />
            <p className="text-xs text-slate-400">
              One Campus. Five Opportunities. Unlimited Growth.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs">
            <a href="#platform" className="hover:text-white transition-colors">Platform</a>
            <a href="#opportunities" className="hover:text-white transition-colors">Modules</a>
            <a href="#analytics" className="hover:text-white transition-colors">Skills</a>
            <a href="#impact" className="hover:text-white transition-colors">Impact</a>
            <button
              type="button"
              onClick={openPortal}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Student Portal
            </button>
          </div>

          <p className="text-[11px] text-slate-500">
            Campus Connect · Exhibition Demonstration Edition
          </p>
        </div>
      </footer>
    </div>
  );
}
