import { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Plus, Trash2, Check, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/seedData';
import type { Tournament } from '../types';
import {
  BannerImage,
  Button,
  Card,
  Field,
  Input,
  MediaFrame,
  Modal,
  ProgressBar,
  SegmentedTabs,
  Textarea,
} from '../components/ui/Primitives';

const SPORT_PHOTOS: Record<string, string> = {
  Football: ASSETS.sportsFootball,
  Cricket: ASSETS.sportsCricket,
  Basketball: ASSETS.sportsBasketball,
  Athletics: ASSETS.sportsBanner,
  Volleyball: ASSETS.landingAerial,
  Badminton: ASSETS.loginHero,
};

type SportsTab = 'categories' | 'tournaments' | 'schedules' | 'fitness';

export function SportsPage() {
  const { data, updateData, showToast, logActivity, requestConfirm } = useApp();
  const [tab, setTab] = useState<SportsTab>('categories');

  // Tournament registration modal
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [teamName, setTeamName] = useState('');

  // Fitness modal
  const [fitModalOpen, setFitModalOpen] = useState(false);
  const [fitForm, setFitForm] = useState({
    activity: 'Track Running',
    date: new Date().toISOString().slice(0, 10),
    durationMin: '45',
    distanceKm: '5.0',
    calories: '420',
    notes: '',
  });

  const toggleSportRegistration = (sportId: string) => {
    const sport = data.sports.find((s) => s.id === sportId);
    if (!sport) return;
    const nextReg = !sport.registered;
    updateData((prev) => ({
      ...prev,
      sports: prev.sports.map((s) =>
        s.id === sportId
          ? {
              ...s,
              registered: nextReg,
              membersCount: nextReg ? s.membersCount + 1 : Math.max(0, s.membersCount - 1),
            }
          : s
      ),
    }));
    showToast(
      nextReg ? `Registered for ${sport.name} squad` : `Withdrew from ${sport.name} squad`,
      nextReg ? 'success' : 'info'
    );
    logActivity(`${nextReg ? 'Joined' : 'Left'} ${sport.name}`, 'Sports');
  };

  const confirmTeamRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTournament) return;
    if (!teamName.trim()) {
      showToast('Please enter a team or participant name.', 'error');
      return;
    }
    updateData((prev) => ({
      ...prev,
      tournaments: prev.tournaments.map((t) =>
        t.id === selectedTournament.id
          ? { ...t, registered: true, teamName: teamName.trim() }
          : t
      ),
    }));
    showToast(`Registered "${teamName.trim()}" for ${selectedTournament.title}`);
    logActivity(`Registered team for ${selectedTournament.title}`, 'Sports');
    setSelectedTournament(null);
    setTeamName('');
  };

  const addFitnessRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fitForm.activity.trim()) {
      showToast('Activity name is required.', 'error');
      return;
    }
    updateData((prev) => ({
      ...prev,
      fitnessRecords: [
        {
          id: `fit-${Date.now()}`,
          date: fitForm.date,
          activity: fitForm.activity.trim(),
          durationMin: Math.max(1, Number(fitForm.durationMin) || 30),
          distanceKm: Math.max(0, Number(fitForm.distanceKm) || 0),
          calories: Math.max(0, Number(fitForm.calories) || 0),
          notes: fitForm.notes.trim(),
        },
        ...prev.fitnessRecords,
      ],
    }));
    setFitModalOpen(false);
    showToast('Fitness session logged');
    logActivity(`Logged ${fitForm.durationMin} min ${fitForm.activity}`, 'Sports');
  };

  const totalMinutes = data.fitnessRecords.reduce((s, r) => s + r.durationMin, 0);
  const totalCalories = data.fitnessRecords.reduce((s, r) => s + r.calories, 0);
  const fitnessChartData = [...data.fitnessRecords]
    .slice(0, 7)
    .reverse()
    .map((r) => ({
      label: r.date.slice(5),
      minutes: r.durationMin,
      calories: r.calories,
    }));

  const sportsAchievements = data.achievements.filter((a) => a.category === 'Sports');

  return (
    <div className="space-y-6">
      <BannerImage
        src={ASSETS.sportsBanner}
        alt="Collegiate athletic stadium and track under twilight floodlights"
        className="min-h-[190px] border border-slate-200/50 dark:border-slate-800"
      >
        <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 h-full">
          <div className="space-y-1.5 max-w-xl">
            <p className="text-xs font-medium text-blue-300">
              Campus Athletics · {data.sports.filter((s) => s.registered).length} active squads
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Sports & Fitness
            </h1>
            <p className="text-sm text-slate-200/90">
              Join varsity categories, register teams for upcoming tournaments, follow fixtures, and log workouts.
            </p>
          </div>
          <Button onClick={() => setFitModalOpen(true)}>
            <Plus className="w-4 h-4" />
            Log Workout
          </Button>
        </div>
      </BannerImage>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <SegmentedTabs
          active={tab}
          onChange={setTab}
          tabs={[
            { id: 'categories', label: 'Sports Categories', count: data.sports.length },
            { id: 'tournaments', label: 'Tournaments', count: data.tournaments.length },
            { id: 'schedules', label: 'Matches & Awards' },
            { id: 'fitness', label: 'Fitness Records', count: data.fitnessRecords.length },
          ]}
        />
        <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          Total logged: {totalMinutes} min · {totalCalories.toLocaleString()} kcal
        </p>
      </div>

      {tab === 'categories' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {data.sports.map((sport) => {
            const pct = Math.round((sport.membersCount / sport.maxMembers) * 100);
            const photo = SPORT_PHOTOS[sport.name] ?? ASSETS.sportsBanner;
            return (
              <Card key={sport.id} className="overflow-hidden flex flex-col justify-between">
                <div>
                  <MediaFrame
                    src={photo}
                    alt={`${sport.name} collegiate sports at Campus Connect`}
                    aspect="aspect-[16/10]"
                  >
                    <div className="h-full p-4 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-medium text-white/90">
                          {sport.level}
                        </span>
                        {sport.registered && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
                            <Check className="w-3.5 h-3.5" />
                            Registered
                          </span>
                        )}
                      </div>
                      <h3 className="text-xl font-bold text-white tracking-tight">
                        {sport.name}
                      </h3>
                    </div>
                  </MediaFrame>

                  <div className="p-5 space-y-3">
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {sport.description}
                    </p>
                    <div className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <p>Coach: {sport.coach}</p>
                      <p>{sport.schedule} · {sport.venue}</p>
                    </div>
                    <div className="space-y-1 pt-1">
                      <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>Squad capacity</span>
                        <span className="font-mono tabular-nums">
                          {sport.membersCount} / {sport.maxMembers}
                        </span>
                      </div>
                      <ProgressBar value={pct} color={sport.registered ? 'emerald' : 'blue'} />
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <Button
                    variant={sport.registered ? 'secondary' : 'primary'}
                    onClick={() => toggleSportRegistration(sport.id)}
                    className="w-full"
                  >
                    {sport.registered ? 'Leave Squad' : `Register for ${sport.name}`}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tab === 'tournaments' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.tournaments.map((t) => (
            <Card key={t.id} className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.sport} · {t.format}
                </p>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{t.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Venue: {t.venue} · Match Day: {t.date}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Prize: {t.prize} · Entry deadline {t.deadline}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                {t.registered ? (
                  <>
                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      Registered · {t.teamName}
                    </span>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        updateData((prev) => ({
                          ...prev,
                          tournaments: prev.tournaments.map((item) =>
                            item.id === t.id ? { ...item, registered: false, teamName: undefined } : item
                          ),
                        }));
                        showToast(`Withdrew team from ${t.title}`, 'info');
                      }}
                    >
                      Withdraw Team
                    </Button>
                  </>
                ) : (
                  <>
                    <span className="text-xs text-slate-500 dark:text-slate-400">Open for team entries</span>
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelectedTournament(t);
                        setTeamName('');
                      }}
                    >
                      Register Team
                    </Button>
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'schedules' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <Card className="lg:col-span-8 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Match Schedules & Results
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="px-6 py-3">Matchup</th>
                    <th className="px-6 py-3">Sport</th>
                    <th className="px-6 py-3">Stage</th>
                    <th className="px-6 py-3">Venue</th>
                    <th className="px-6 py-3 text-right">Date / Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {data.matches.map((m) => (
                    <tr key={m.id}>
                      <td className="px-6 py-3.5 font-medium text-slate-900 dark:text-white">
                        {m.matchup}
                      </td>
                      <td className="px-6 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                        {m.sport}
                      </td>
                      <td className="px-6 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                        {m.stage}
                      </td>
                      <td className="px-6 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                        {m.venue}
                      </td>
                      <td className="px-6 py-3.5 text-right text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200">
                        {m.status === 'Completed' ? m.result : `${m.date} · ${m.time}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="lg:col-span-4 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Player Achievements
              </h2>
            </div>
            <div className="space-y-3">
              {sportsAchievements.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No sports citations recorded yet.
                </p>
              ) : (
                sportsAchievements.map((ach) => (
                  <div
                    key={ach.id}
                    className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#0B132B] border border-slate-200/70 dark:border-slate-800 space-y-1"
                  >
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{ach.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {ach.issuer} · {ach.date}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {ach.description}
                    </p>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      )}

      {tab === 'fitness' && (
        <div className="space-y-5">
          <Card className="p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
              Recent Activity Duration (minutes)
            </h2>
            <div className="h-[230px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fitnessChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={data.theme === 'dark' ? '#1E293B' : '#E2E8F0'}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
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
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: data.theme === 'dark' ? '#0E1730' : '#FFFFFF',
                      borderColor: data.theme === 'dark' ? '#334155' : '#E2E8F0',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="minutes" name="Minutes" fill="#10B981" radius={[6, 6, 0, 0]} maxBarSize={42} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Fitness Activity Log
              </h2>
              <Button size="sm" onClick={() => setFitModalOpen(true)}>
                <Plus className="w-3.5 h-3.5" />
                Add Session
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Activity</th>
                    <th className="px-6 py-3 text-right">Duration</th>
                    <th className="px-6 py-3 text-right">Distance</th>
                    <th className="px-6 py-3 text-right">Calories</th>
                    <th className="px-6 py-3">Notes</th>
                    <th className="px-6 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {data.fitnessRecords.map((rec) => (
                    <tr key={rec.id}>
                      <td className="px-6 py-3 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {rec.date}
                      </td>
                      <td className="px-6 py-3 font-medium text-slate-900 dark:text-white">
                        {rec.activity}
                      </td>
                      <td className="px-6 py-3 text-right text-xs font-mono tabular-nums">
                        {rec.durationMin} min
                      </td>
                      <td className="px-6 py-3 text-right text-xs font-mono tabular-nums">
                        {rec.distanceKm > 0 ? `${rec.distanceKm.toFixed(1)} km` : '—'}
                      </td>
                      <td className="px-6 py-3 text-right text-xs font-mono tabular-nums">
                        {rec.calories} kcal
                      </td>
                      <td className="px-6 py-3 text-xs text-slate-500 dark:text-slate-400 max-w-xs truncate">
                        {rec.notes || '—'}
                      </td>
                      <td className="px-6 py-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            requestConfirm({
                              title: 'Remove fitness entry?',
                              message: `Delete "${rec.activity}" on ${rec.date}?`,
                              confirmLabel: 'Delete',
                              destructive: true,
                              onConfirm: () => {
                                updateData((prev) => ({
                                  ...prev,
                                  fitnessRecords: prev.fitnessRecords.filter((f) => f.id !== rec.id),
                                }));
                                showToast('Fitness record removed', 'info');
                              },
                            })
                          }
                          aria-label="Delete fitness record"
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Team Registration Modal */}
      <Modal
        open={Boolean(selectedTournament)}
        title="Register Team for Tournament"
        description={selectedTournament?.title}
        onClose={() => setSelectedTournament(null)}
      >
        <form onSubmit={confirmTeamRegistration} className="space-y-4">
          <Field label="Team or Squad Name" hint="You can update or withdraw registration at any time.">
            <Input
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="e.g. CS Thunderbolts"
            />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setSelectedTournament(null)}>
              Cancel
            </Button>
            <Button type="submit">Confirm Registration</Button>
          </div>
        </form>
      </Modal>

      {/* Fitness Log Modal */}
      <Modal
        open={fitModalOpen}
        title="Log Fitness Activity"
        onClose={() => setFitModalOpen(false)}
      >
        <form onSubmit={addFitnessRecord} className="space-y-4">
          <Field label="Activity Name">
            <Input
              value={fitForm.activity}
              onChange={(e) => setFitForm((p) => ({ ...p, activity: e.target.value }))}
              placeholder="e.g. Swimming, Track Sprints"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3.5">
            <Field label="Date">
              <Input
                type="date"
                value={fitForm.date}
                onChange={(e) => setFitForm((p) => ({ ...p, date: e.target.value }))}
              />
            </Field>
            <Field label="Duration (min)">
              <Input
                type="number"
                min={1}
                value={fitForm.durationMin}
                onChange={(e) => setFitForm((p) => ({ ...p, durationMin: e.target.value }))}
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <Field label="Distance (km)">
              <Input
                type="number"
                step="0.1"
                min={0}
                value={fitForm.distanceKm}
                onChange={(e) => setFitForm((p) => ({ ...p, distanceKm: e.target.value }))}
              />
            </Field>
            <Field label="Estimated Calories">
              <Input
                type="number"
                min={0}
                value={fitForm.calories}
                onChange={(e) => setFitForm((p) => ({ ...p, calories: e.target.value }))}
              />
            </Field>
          </div>
          <Field label="Session Notes">
            <Textarea
              rows={2}
              value={fitForm.notes}
              onChange={(e) => setFitForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="How did the session feel?"
            />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setFitModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Activity</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
