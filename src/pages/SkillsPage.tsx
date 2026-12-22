import { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Award,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SKILL_QUIZ_QUESTIONS } from '../data/seedData';
import type { PortfolioProject } from '../types';
import {
  Button,
  Card,
  Field,
  Input,
  Modal,
  ProgressBar,
  SegmentedTabs,
  Select,
  Textarea,
} from '../components/ui/Primitives';
import { QuizWidget } from '../components/shared/QuizWidget';

type SkillsTab = 'tracks' | 'challenges' | 'assessment' | 'portfolio' | 'badges';

export function SkillsPage() {
  const { data, updateData, showToast, logActivity, requestConfirm } = useApp();
  const [tab, setTab] = useState<SkillsTab>('tracks');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [projModalOpen, setProjModalOpen] = useState(false);
  const [projForm, setProjForm] = useState({
    title: '',
    skill: 'Web Development',
    summary: '',
    techStack: '',
    link: '',
  });

  const toggleMilestone = (skillId: string, milestoneId: string) => {
    updateData((prev) => ({
      ...prev,
      skills: prev.skills.map((skill) => {
        if (skill.id !== skillId) return skill;
        const milestones = skill.milestones.map((m) =>
          m.id === milestoneId ? { ...m, done: !m.done } : m
        );
        const doneCount = milestones.filter((m) => m.done).length;
        const progress = Math.round((doneCount / Math.max(1, milestones.length)) * 100);
        return { ...skill, milestones, progress };
      }),
    }));
  };

  const logSkillHour = (skillId: string) => {
    updateData((prev) => ({
      ...prev,
      skills: prev.skills.map((skill) => {
        if (skill.id !== skillId) return skill;
        const hoursLogged = skill.hoursLogged + 1;
        const bonusProgress = Math.min(100, Math.round((hoursLogged / skill.targetHours) * 100));
        return { ...skill, hoursLogged, progress: Math.max(skill.progress, bonusProgress) };
      }),
    }));
    showToast('Logged +1 practice hour');
  };

  const toggleChallenge = (id: string) => {
    const ch = data.dailyChallenges.find((c) => c.id === id);
    if (!ch) return;
    const nextDone = !ch.completed;
    updateData((prev) => ({
      ...prev,
      dailyChallenges: prev.dailyChallenges.map((c) =>
        c.id === id ? { ...c, completed: nextDone } : c
      ),
    }));
    showToast(
      nextDone ? `Completed challenge (+${ch.points} pts)` : 'Challenge marked incomplete',
      nextDone ? 'success' : 'info'
    );
    if (nextDone) logActivity(`Completed skill challenge: ${ch.title}`, 'Skills');
  };

  const addProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projForm.title.trim() || !projForm.summary.trim()) {
      showToast('Project title and summary are required.', 'error');
      return;
    }
    const item: PortfolioProject = {
      id: `pf-${Date.now()}`,
      title: projForm.title.trim(),
      skill: projForm.skill,
      summary: projForm.summary.trim(),
      techStack: projForm.techStack.trim() || 'HTML, CSS, JavaScript',
      link: projForm.link.trim(),
      completedDate: new Date().toISOString().slice(0, 7),
    };
    updateData((prev) => ({ ...prev, portfolio: [item, ...prev.portfolio] }));
    setProjForm({ title: '', skill: 'Web Development', summary: '', techStack: '', link: '' });
    setProjModalOpen(false);
    showToast('Project added to portfolio');
    logActivity(`Added portfolio project: ${item.title}`, 'Skills');
  };

  const filteredSkills = data.skills.filter(
    (s) => categoryFilter === 'All' || s.category === categoryFilter
  );

  const earnedPoints = data.dailyChallenges
    .filter((c) => c.completed)
    .reduce((sum, c) => sum + c.points, 0);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B132B] via-[#172554] to-[#4C1D95] text-white p-6 sm:p-8 border border-slate-800">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-72 h-72 rounded-full bg-violet-500/25 blur-3xl"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-medium text-violet-300">
              Personal Growth Studio · {data.skills.length} skill tracks
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Skill Development
            </h1>
            <p className="text-sm text-slate-200/90 leading-relaxed">
              Build technical, creative, and leadership capabilities with interactive learning roadmaps, daily challenges, and a curated project portfolio.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 shrink-0">
            <div>
              <p className="text-[11px] text-slate-300">Hours Logged</p>
              <p className="text-2xl font-bold font-mono tabular-nums">
                {data.skills.reduce((s, k) => s + k.hoursLogged, 0)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-300">Challenge Pts</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-violet-200">
                {earnedPoints}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-300">Badges Earned</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-blue-200">
                {data.skills.filter((s) => s.progress >= 70).length} / {data.skills.length}
              </p>
            </div>
            {tab === 'portfolio' && (
              <Button onClick={() => setProjModalOpen(true)}>
                <Plus className="w-4 h-4" />
                Add Project
              </Button>
            )}
          </div>
        </div>
      </div>

      <SegmentedTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'tracks', label: 'Skill Tracks & Roadmaps', count: data.skills.length },
          { id: 'challenges', label: 'Daily Challenges', count: data.dailyChallenges.length },
          { id: 'assessment', label: 'Self-Assessment' },
          { id: 'portfolio', label: 'Project Portfolio', count: data.portfolio.length },
          { id: 'badges', label: 'Completion Badges' },
        ]}
      />

      {tab === 'tracks' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {['All', 'Technical', 'Design', 'Soft Skills', 'Analytics', 'Leadership'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-slate-900 dark:bg-blue-600 text-white border-transparent'
                    : 'bg-white dark:bg-[#0E1730] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredSkills.map((skill) => (
              <Card key={skill.id} className="p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {skill.category} · {skill.level}
                      </p>
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
                        {skill.name}
                      </h3>
                    </div>
                    <span className="text-lg font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                      {skill.progress}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {skill.description}
                  </p>
                  <ProgressBar value={skill.progress} color="violet" />
                </div>

                {/* Roadmap checklist */}
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Learning roadmap
                  </p>
                  {skill.milestones.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleMilestone(skill.id, m.id)}
                      className="w-full flex items-center gap-2.5 text-left text-xs py-1 hover:opacity-80 cursor-pointer"
                    >
                      {m.done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <span
                        className={
                          m.done
                            ? 'line-through text-slate-400'
                            : 'text-slate-700 dark:text-slate-200'
                        }
                      >
                        {m.title}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {skill.hoursLogged} / {skill.targetHours} hrs logged
                  </span>
                  <Button size="sm" variant="secondary" onClick={() => logSkillHour(skill.id)}>
                    +1 Practice Hour
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'challenges' && (
        <div className="space-y-4">
          <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Today’s Practice Progress
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {data.dailyChallenges.filter((c) => c.completed).length} of{' '}
                {data.dailyChallenges.length} challenges completed
              </p>
            </div>
            <p className="text-xl font-bold font-mono text-violet-600 dark:text-violet-400 tabular-nums">
              {earnedPoints} pts earned
            </p>
          </Card>

          <div className="space-y-3">
            {data.dailyChallenges.map((ch) => (
              <Card key={ch.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => toggleChallenge(ch.id)}
                  className="flex items-start gap-3 text-left cursor-pointer flex-1"
                >
                  {ch.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <p
                      className={`text-sm font-medium ${
                        ch.completed
                          ? 'line-through text-slate-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {ch.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {ch.skill} · {ch.difficulty} · {ch.duration}
                    </p>
                  </div>
                </button>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                    {ch.points} pts
                  </span>
                  <Button
                    size="sm"
                    variant={ch.completed ? 'secondary' : 'primary'}
                    onClick={() => toggleChallenge(ch.id)}
                  >
                    {ch.completed ? 'Completed' : 'Mark Done'}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'assessment' && (
        <QuizWidget
          title="Cross-Skill Self-Assessment"
          subtitle="Benchmark your fluency across web development, accessibility, analytics, and leadership."
          questions={SKILL_QUIZ_QUESTIONS}
          onComplete={(score, total) => {
            updateData((prev) => ({
              ...prev,
              quizHistory: [
                {
                  id: `qh-${Date.now()}`,
                  category: 'Skills',
                  score,
                  total,
                  date: new Date().toISOString().slice(0, 10),
                },
                ...prev.quizHistory,
              ],
            }));
            showToast(`Self-assessment saved: ${score}/${total}`);
          }}
        />
      )}

      {tab === 'portfolio' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {data.portfolio.map((proj) => (
            <Card key={proj.id} className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {proj.skill} · {proj.completedDate}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      requestConfirm({
                        title: 'Delete portfolio project?',
                        message: `Remove "${proj.title}" from your portfolio showcase?`,
                        confirmLabel: 'Delete',
                        destructive: true,
                        onConfirm: () => {
                          updateData((prev) => ({
                            ...prev,
                            portfolio: prev.portfolio.filter((p) => p.id !== proj.id),
                          }));
                          showToast('Project removed', 'info');
                        },
                      })
                    }
                    aria-label={`Delete ${proj.title}`}
                    className="p-1.5 rounded-md text-slate-400 hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  {proj.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {proj.summary}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {proj.techStack}
                </p>
                {proj.link && (
                  <a
                    href={proj.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Project Reference
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'badges' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.skills.map((skill) => {
            const unlocked = skill.progress >= 70;
            return (
              <Card
                key={skill.id}
                className={`p-6 flex items-start gap-4 ${
                  unlocked ? '' : 'opacity-65'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    unlocked
                      ? 'bg-gradient-to-br from-blue-600 to-violet-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  <Award className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {skill.name} Practitioner
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {unlocked
                      ? `Unlocked · ${skill.progress}% track mastery`
                      : `Locked · Reach 70% (${skill.progress}% now)`}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={projModalOpen}
        title="Add Portfolio Project"
        onClose={() => setProjModalOpen(false)}
      >
        <form onSubmit={addProject} className="space-y-4">
          <Field label="Project Title">
            <Input
              value={projForm.title}
              onChange={(e) => setProjForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Hostel Mess Feedback Tracker"
            />
          </Field>
          <Field label="Primary Skill Track">
            <Select
              value={projForm.skill}
              onChange={(e) => setProjForm((p) => ({ ...p, skill: e.target.value }))}
            >
              {data.skills.map((s) => (
                <option key={s.id}>{s.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="Summary">
            <Textarea
              rows={3}
              value={projForm.summary}
              onChange={(e) => setProjForm((p) => ({ ...p, summary: e.target.value }))}
              placeholder="Describe the problem solved and outcomes..."
            />
          </Field>
          <Field label="Tech Stack / Tools">
            <Input
              value={projForm.techStack}
              onChange={(e) => setProjForm((p) => ({ ...p, techStack: e.target.value }))}
              placeholder="React, SQL, Figma"
            />
          </Field>
          <Field label="Repository or Demo Link (optional)">
            <Input
              value={projForm.link}
              onChange={(e) => setProjForm((p) => ({ ...p, link: e.target.value }))}
              placeholder="https://github.com/..."
            />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setProjModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add to Portfolio</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
