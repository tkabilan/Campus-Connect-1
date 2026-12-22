import { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Award, Printer, GraduationCap, Trophy, BadgeCheck, FileCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS, WEEKLY_GROWTH_SERIES } from '../data/seedData';
import type { AchievementItem } from '../types';
import {
  BannerImage,
  Button,
  Card,
  Modal,
  SegmentedTabs,
  StatMetric,
} from '../components/ui/Primitives';

export function AchievementsPage() {
  const { currentUser, data } = useApp();
  const [filter, setFilter] = useState<'All' | AchievementItem['category']>('All');
  const [previewCert, setPreviewCert] = useState<AchievementItem | null>(null);

  const items = data.achievements.filter(
    (a) => filter === 'All' || a.category === filter
  );

  const countBy = (cat: AchievementItem['category']) =>
    data.achievements.filter((a) => a.category === cat).length;

  const iconFor = (cat: AchievementItem['category']) => {
    if (cat === 'Sports') return Trophy;
    if (cat === 'Academic') return GraduationCap;
    if (cat === 'Skill Badge') return BadgeCheck;
    if (cat === 'Certificate') return FileCheck;
    return Award;
  };

  return (
    <div className="space-y-6">
      <BannerImage
        src={ASSETS.loginHero}
        alt="Illuminated university courtyard at twilight symbolizing academic excellence"
        className="min-h-[195px] border border-slate-200/60 dark:border-slate-800"
      >
        <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 h-full">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-medium text-blue-300">
              Student Merit Portfolio · {currentUser?.name}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Achievements Center
            </h1>
            <p className="text-sm text-slate-200/90">
              Completed courses, sports honors, skill badges, academic milestones, and printable participation certificates in one archive.
            </p>
          </div>
          {data.achievements[0] && (
            <div className="rounded-xl bg-white/10 backdrop-blur-md border border-white/20 p-4 max-w-sm space-y-1.5 shrink-0">
              <p className="text-[11px] font-medium text-violet-200">Latest Recognition</p>
              <p className="text-sm font-semibold text-white">{data.achievements[0].title}</p>
              <p className="text-xs text-slate-200 font-mono tabular-nums">
                {data.achievements[0].issuer} · {data.achievements[0].date}
              </p>
            </div>
          )}
        </div>
      </BannerImage>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatMetric
          label="Total Achievements"
          value={String(data.achievements.length)}
          meta="Across 5 categories"
        />
        <StatMetric
          label="Completed Courses"
          value={String(countBy('Course'))}
          meta="Verified local completions"
        />
        <StatMetric
          label="Sports & Academic"
          value={String(countBy('Sports') + countBy('Academic'))}
          meta="Merit & fixture honors"
        />
        <StatMetric
          label="Certificates & Badges"
          value={String(countBy('Certificate') + countBy('Skill Badge'))}
          meta="Printable references ready"
        />
      </div>

      <Card className="p-6">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Student Growth Trajectory
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Cumulative milestone momentum across the current term
          </p>
        </div>
        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={WEEKLY_GROWTH_SERIES} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="gradAch" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={data.theme === 'dark' ? '#1E293B' : '#E2E8F0'}
                vertical={false}
              />
              <XAxis
                dataKey="week"
                stroke={data.theme === 'dark' ? '#94A3B8' : '#64748B'}
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke={data.theme === 'dark' ? '#94A3B8' : '#64748B'}
                fontSize={12}
                tickLine={false}
                axisLine={false}
                domain={[40, 100]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: data.theme === 'dark' ? '#0E1730' : '#FFFFFF',
                  borderColor: data.theme === 'dark' ? '#334155' : '#E2E8F0',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="academic"
                name="Academic Index"
                stroke="#7C3AED"
                strokeWidth={2.2}
                fill="url(#gradAch)"
              />
              <Area
                type="monotone"
                dataKey="skills"
                name="Skill Index"
                stroke="#2563EB"
                strokeWidth={2}
                fillOpacity={0}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <SegmentedTabs
        active={filter}
        onChange={setFilter}
        tabs={[
          { id: 'All', label: 'All', count: data.achievements.length },
          { id: 'Course', label: 'Courses' },
          { id: 'Sports', label: 'Sports' },
          { id: 'Skill Badge', label: 'Skill Badges' },
          { id: 'Academic', label: 'Academic' },
          { id: 'Certificate', label: 'Certificates' },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {items.map((item) => {
          const Icon = iconFor(item.category);
          return (
            <Card key={item.id} className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 text-white flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {item.date}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.category} · {item.issuer}
                  </p>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white mt-0.5">
                    {item.title}
                  </h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                  {item.credentialId}
                </span>
                <Button size="sm" variant="secondary" onClick={() => setPreviewCert(item)}>
                  View Certificate
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal
        open={Boolean(previewCert)}
        title="Participation & Merit Certificate"
        onClose={() => setPreviewCert(null)}
        maxWidth="max-w-2xl"
      >
        {previewCert && (
          <div className="space-y-5">
            <div className="printable-area p-8 rounded-xl bg-white text-slate-900 border-2 border-slate-900 text-center space-y-4">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-blue-700">
                Campus Connect · Student Recognition
              </p>
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Certificate of {previewCert.category === 'Sports' ? 'Achievement' : 'Completion'}
              </h3>
              <p className="text-sm text-slate-600">This certifies that</p>
              <p className="text-2xl font-bold text-slate-900 border-b border-slate-300 pb-2 inline-block px-6">
                {currentUser?.name}
              </p>
              <p className="text-sm text-slate-700 max-w-md mx-auto leading-relaxed">
                has earned recognition for <span className="font-semibold">{previewCert.title}</span>,
                issued by {previewCert.issuer}.
              </p>
              <div className="pt-6 flex items-center justify-between text-xs text-slate-500 font-mono">
                <span>Date: {previewCert.date}</span>
                <span>Credential: {previewCert.credentialId}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setPreviewCert(null)}>
                Close
              </Button>
              <Button onClick={() => window.print()}>
                <Printer className="w-4 h-4" />
                Print Certificate
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
