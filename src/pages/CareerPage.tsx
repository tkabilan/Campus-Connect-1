import { useMemo, useState } from 'react';
import {
  Printer,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { APTITUDE_QUIZ_QUESTIONS, ASSETS, INTERVIEW_QUESTIONS } from '../data/seedData';
import type { JobApplication, Opportunity } from '../types';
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
  Select,
  Textarea,
} from '../components/ui/Primitives';
import { QuizWidget } from '../components/shared/QuizWidget';

type CareerTab = 'opportunities' | 'resume' | 'interview' | 'aptitude' | 'roadmap' | 'applications';

export function CareerPage() {
  const { data, updateData, showToast, logActivity, requestConfirm } = useApp();
  const [tab, setTab] = useState<CareerTab>('opportunities');
  const [typeFilter, setTypeFilter] = useState<'All' | Opportunity['type']>('All');
  const [search, setSearch] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string>(INTERVIEW_QUESTIONS[0].id);

  // Add application modal
  const [appModalOpen, setAppModalOpen] = useState(false);
  const [appForm, setAppForm] = useState({
    company: '',
    role: '',
    type: 'Internship' as JobApplication['type'],
    status: 'Applied' as JobApplication['status'],
    notes: '',
  });

  const filteredOps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.opportunities.filter(
      (o) =>
        (typeFilter === 'All' || o.type === typeFilter) &&
        (!q ||
          o.title.toLowerCase().includes(q) ||
          o.company.toLowerCase().includes(q) ||
          o.category.toLowerCase().includes(q))
    );
  }, [data.opportunities, typeFilter, search]);

  const applyToOpportunity = (op: Opportunity) => {
    if (data.applications.some((a) => a.opportunityId === op.id)) {
      showToast('Already tracked in your Applications tab.', 'info');
      return;
    }
    const next: JobApplication = {
      id: `app-${Date.now()}`,
      opportunityId: op.id,
      company: op.company,
      role: op.title,
      type: op.type,
      appliedDate: new Date().toISOString().slice(0, 10),
      status: 'Applied',
      notes: `Applied via Campus Connect (${op.stipend}).`,
    };
    updateData((prev) => ({ ...prev, applications: [next, ...prev.applications] }));
    showToast(`Tracked application for ${op.company}`);
    logActivity(`Applied to ${op.title} at ${op.company}`, 'Career');
  };

  const addManualApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appForm.company.trim() || !appForm.role.trim()) {
      showToast('Company and role are required.', 'error');
      return;
    }
    updateData((prev) => ({
      ...prev,
      applications: [
        {
          id: `app-${Date.now()}`,
          company: appForm.company.trim(),
          role: appForm.role.trim(),
          type: appForm.type,
          appliedDate: new Date().toISOString().slice(0, 10),
          status: appForm.status,
          notes: appForm.notes.trim(),
        },
        ...prev.applications,
      ],
    }));
    setAppForm({ company: '', role: '', type: 'Internship', status: 'Applied', notes: '' });
    setAppModalOpen(false);
    showToast('Application added to tracker');
  };

  const updateResumeField = (key: keyof typeof data.resume, value: string) => {
    updateData((prev) => ({
      ...prev,
      resume: { ...prev.resume, [key]: value },
    }));
  };

  const addResumeExperience = () => {
    updateData((prev) => ({
      ...prev,
      resume: {
        ...prev.resume,
        experience: [
          ...prev.resume.experience,
          {
            id: `rex-${Date.now()}`,
            role: 'New Role',
            company: 'Organization',
            period: '2026 – Present',
            highlights: 'Summarize key achievements and measurable outcomes.',
          },
        ],
      },
    }));
  };

  const addResumeProject = () => {
    updateData((prev) => ({
      ...prev,
      resume: {
        ...prev.resume,
        projects: [
          ...prev.resume.projects,
          {
            id: `rpr-${Date.now()}`,
            name: 'New Project',
            tech: 'React, SQL',
            description: 'Concise description of what you built and learned.',
          },
        ],
      },
    }));
  };

  return (
    <div className="space-y-6">
      <BannerImage
        src={ASSETS.careerStudio}
        alt="University career collaboration studio"
        className="min-h-[195px] border border-slate-200/60 dark:border-slate-800"
      >
        <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6 h-full">
          <div className="space-y-1.5 max-w-xl">
            <p className="text-xs font-medium text-violet-300">
              Placement & Growth · {data.opportunities.length} curated opportunities
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Career Center
            </h1>
            <p className="text-sm text-slate-200/90">
              Explore internships and graduate roles, build a print-ready resume, drill aptitude and interview prompts, and manage every application.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {tab === 'resume' ? (
              <Button onClick={() => window.print()}>
                <Printer className="w-4 h-4" />
                Print / Save PDF
              </Button>
            ) : tab === 'applications' ? (
              <Button onClick={() => setAppModalOpen(true)}>
                <Plus className="w-4 h-4" />
                Add Application
              </Button>
            ) : (
              <Button onClick={() => setTab('resume')}>
                Open Resume Builder
              </Button>
            )}
          </div>
        </div>
      </BannerImage>

      <SegmentedTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'opportunities', label: 'Opportunities', count: data.opportunities.length },
          { id: 'resume', label: 'Resume Builder' },
          { id: 'interview', label: 'Interview Prep' },
          { id: 'aptitude', label: 'Aptitude Quiz' },
          { id: 'roadmap', label: 'Career Roadmap' },
          { id: 'applications', label: 'Applications', count: data.applications.length },
        ]}
      />

      {tab === 'opportunities' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(['All', 'Internship', 'Full-Time', 'Fellowship'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    typeFilter === t
                      ? 'bg-slate-900 dark:bg-blue-600 text-white border-transparent'
                      : 'bg-white dark:bg-[#0E1730] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="w-full sm:w-64">
              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search roles or companies..."
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredOps.map((op) => {
              const applied = data.applications.some((a) => a.opportunityId === op.id);
              return (
                <Card key={op.id} className="p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {op.type} · {op.category} · {op.location}
                    </p>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {op.title}
                    </h3>
                    <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                      {op.company}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {op.description}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Requirements: {op.requirements}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs">
                      <p className="font-semibold text-slate-900 dark:text-white tabular-nums">
                        {op.stipend}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400 tabular-nums">
                        Deadline: {op.deadline}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant={applied ? 'secondary' : 'primary'}
                      disabled={applied}
                      onClick={() => applyToOpportunity(op)}
                    >
                      {applied ? 'Tracked in Applications' : 'Track Application'}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'resume' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Builder Form */}
          <Card className="xl:col-span-5 p-6 space-y-5">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Resume Details
            </h2>
            <div className="space-y-3.5">
              <Field label="Full Name">
                <Input
                  value={data.resume.fullName}
                  onChange={(e) => updateResumeField('fullName', e.target.value)}
                />
              </Field>
              <Field label="Professional Headline">
                <Input
                  value={data.resume.headline}
                  onChange={(e) => updateResumeField('headline', e.target.value)}
                />
              </Field>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Email">
                  <Input
                    value={data.resume.email}
                    onChange={(e) => updateResumeField('email', e.target.value)}
                  />
                </Field>
                <Field label="Phone">
                  <Input
                    value={data.resume.phone}
                    onChange={(e) => updateResumeField('phone', e.target.value)}
                  />
                </Field>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Location">
                  <Input
                    value={data.resume.location}
                    onChange={(e) => updateResumeField('location', e.target.value)}
                  />
                </Field>
                <Field label="Portfolio / GitHub">
                  <Input
                    value={data.resume.website}
                    onChange={(e) => updateResumeField('website', e.target.value)}
                  />
                </Field>
              </div>
              <Field label="Professional Summary">
                <Textarea
                  rows={3}
                  value={data.resume.summary}
                  onChange={(e) => updateResumeField('summary', e.target.value)}
                />
              </Field>
              <Field label="Core Skills (comma-separated)">
                <Textarea
                  rows={2}
                  value={data.resume.skills}
                  onChange={(e) => updateResumeField('skills', e.target.value)}
                />
              </Field>
              <Field label="Certifications">
                <Textarea
                  rows={2}
                  value={data.resume.certifications}
                  onChange={(e) => updateResumeField('certifications', e.target.value)}
                />
              </Field>
            </div>

            {/* Experience editor */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Experience</h3>
                <Button size="sm" variant="secondary" onClick={addResumeExperience}>
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </Button>
              </div>
              {data.resume.experience.map((exp) => (
                <div
                  key={exp.id}
                  className="p-3 rounded-lg bg-slate-50 dark:bg-[#0B132B] border border-slate-200 dark:border-slate-800 space-y-2"
                >
                  <div className="flex gap-2">
                    <Input
                      value={exp.role}
                      placeholder="Role"
                      onChange={(e) =>
                        updateData((prev) => ({
                          ...prev,
                          resume: {
                            ...prev.resume,
                            experience: prev.resume.experience.map((x) =>
                              x.id === exp.id ? { ...x, role: e.target.value } : x
                            ),
                          },
                        }))
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateData((prev) => ({
                          ...prev,
                          resume: {
                            ...prev.resume,
                            experience: prev.resume.experience.filter((x) => x.id !== exp.id),
                          },
                        }))
                      }
                      aria-label="Remove experience"
                      className="p-2 text-slate-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      value={exp.company}
                      placeholder="Company"
                      onChange={(e) =>
                        updateData((prev) => ({
                          ...prev,
                          resume: {
                            ...prev.resume,
                            experience: prev.resume.experience.map((x) =>
                              x.id === exp.id ? { ...x, company: e.target.value } : x
                            ),
                          },
                        }))
                      }
                    />
                    <Input
                      value={exp.period}
                      placeholder="Period"
                      onChange={(e) =>
                        updateData((prev) => ({
                          ...prev,
                          resume: {
                            ...prev.resume,
                            experience: prev.resume.experience.map((x) =>
                              x.id === exp.id ? { ...x, period: e.target.value } : x
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                  <Textarea
                    rows={2}
                    value={exp.highlights}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        resume: {
                          ...prev.resume,
                          experience: prev.resume.experience.map((x) =>
                            x.id === exp.id ? { ...x, highlights: e.target.value } : x
                          ),
                        },
                      }))
                    }
                  />
                </div>
              ))}
            </div>

            {/* Projects editor */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Projects</h3>
                <Button size="sm" variant="secondary" onClick={addResumeProject}>
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </Button>
              </div>
              {data.resume.projects.map((pr) => (
                <div
                  key={pr.id}
                  className="p-3 rounded-lg bg-slate-50 dark:bg-[#0B132B] border border-slate-200 dark:border-slate-800 space-y-2"
                >
                  <div className="flex gap-2">
                    <Input
                      value={pr.name}
                      placeholder="Project name"
                      onChange={(e) =>
                        updateData((prev) => ({
                          ...prev,
                          resume: {
                            ...prev.resume,
                            projects: prev.resume.projects.map((x) =>
                              x.id === pr.id ? { ...x, name: e.target.value } : x
                            ),
                          },
                        }))
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateData((prev) => ({
                          ...prev,
                          resume: {
                            ...prev.resume,
                            projects: prev.resume.projects.filter((x) => x.id !== pr.id),
                          },
                        }))
                      }
                      aria-label="Remove project"
                      className="p-2 text-slate-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <Input
                    value={pr.tech}
                    placeholder="Technologies"
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        resume: {
                          ...prev.resume,
                          projects: prev.resume.projects.map((x) =>
                            x.id === pr.id ? { ...x, tech: e.target.value } : x
                          ),
                        },
                      }))
                    }
                  />
                  <Textarea
                    rows={2}
                    value={pr.description}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        resume: {
                          ...prev.resume,
                          projects: prev.resume.projects.map((x) =>
                            x.id === pr.id ? { ...x, description: e.target.value } : x
                          ),
                        },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </Card>

          {/* Live Formatted Preview */}
          <div className="xl:col-span-7">
            <div className="printable-area bg-white text-slate-900 rounded-xl border border-slate-200 shadow-sm p-8 sm:p-10 space-y-6">
              <div className="pb-5 border-b border-slate-200">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  {data.resume.fullName || 'Your Name'}
                </h2>
                <p className="text-sm font-medium text-blue-700 mt-1">
                  {data.resume.headline}
                </p>
                <p className="text-xs text-slate-600 mt-2">
                  {[
                    data.resume.email,
                    data.resume.phone,
                    data.resume.location,
                    data.resume.website,
                  ]
                    .filter(Boolean)
                    .join('  ·  ')}
                </p>
              </div>

              {data.resume.summary && (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold tracking-wider uppercase text-slate-500">
                    Summary
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">{data.resume.summary}</p>
                </div>
              )}

              <div className="space-y-3">
                <h3 className="text-xs font-bold tracking-wider uppercase text-slate-500">
                  Education
                </h3>
                {data.resume.education.map((edu) => (
                  <div key={edu.id} className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{edu.degree}</p>
                      <p className="text-xs text-slate-600">{edu.institution}</p>
                    </div>
                    <div className="text-right text-xs text-slate-600 shrink-0 tabular-nums">
                      <p>{edu.period}</p>
                      <p className="font-medium text-slate-800">{edu.score}</p>
                    </div>
                  </div>
                ))}
              </div>

              {data.resume.experience.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold tracking-wider uppercase text-slate-500">
                    Experience & Leadership
                  </h3>
                  {data.resume.experience.map((exp) => (
                    <div key={exp.id} className="space-y-1">
                      <div className="flex items-baseline justify-between gap-4">
                        <p className="text-sm font-semibold text-slate-900">
                          {exp.role} <span className="font-normal text-slate-600">— {exp.company}</span>
                        </p>
                        <span className="text-xs text-slate-500 shrink-0 tabular-nums">{exp.period}</span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">{exp.highlights}</p>
                    </div>
                  ))}
                </div>
              )}

              {data.resume.projects.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold tracking-wider uppercase text-slate-500">
                    Key Projects
                  </h3>
                  {data.resume.projects.map((pr) => (
                    <div key={pr.id} className="space-y-0.5">
                      <p className="text-sm font-semibold text-slate-900">
                        {pr.name}{' '}
                        <span className="text-xs font-normal text-slate-500">({pr.tech})</span>
                      </p>
                      <p className="text-xs text-slate-700 leading-relaxed">{pr.description}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200">
                <div>
                  <h3 className="text-xs font-bold tracking-wider uppercase text-slate-500 mb-1">
                    Technical & Core Skills
                  </h3>
                  <p className="text-xs text-slate-700 leading-relaxed">{data.resume.skills}</p>
                </div>
                <div>
                  <h3 className="text-xs font-bold tracking-wider uppercase text-slate-500 mb-1">
                    Certifications
                  </h3>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {data.resume.certifications}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'interview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            {INTERVIEW_QUESTIONS.map((item) => {
              const open = openFaqId === item.id;
              return (
                <Card key={item.id} className="overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(open ? '' : item.id)}
                    className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/30 cursor-pointer"
                  >
                    <div>
                      <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                        {item.category}
                      </p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                        {item.question}
                      </p>
                    </div>
                    {open ? (
                      <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>
                  {open && (
                    <div className="px-6 pb-5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-xs leading-relaxed">
                      <p className="text-slate-600 dark:text-slate-300">
                        <span className="font-semibold text-slate-900 dark:text-white">Tip: </span>
                        {item.tip}
                      </p>
                      <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#0B132B] text-slate-700 dark:text-slate-200">
                        <span className="font-semibold">Sample response: </span>
                        {item.sampleAnswer}
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>

          <Card className="lg:col-span-5 overflow-hidden">
            <MediaFrame
              src={ASSETS.careerInterview}
              alt="Graduate student in a confident career mentorship interview"
              aspect="aspect-[16/10]"
            >
              <div className="h-full p-5 flex flex-col justify-end">
                <p className="text-xs font-medium text-blue-200">Interview Readiness</p>
                <p className="text-base font-bold text-white mt-0.5">
                  Structure clear answers with the STAR method
                </p>
              </div>
            </MediaFrame>
            <div className="p-5 space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <p className="font-semibold text-slate-900 dark:text-white">
                Before your next panel screen
              </p>
              <p>
                Review your projects tab, prepare two concrete trade-offs you solved, and keep
                concise metrics ready for every team contribution listed on your resume.
              </p>
            </div>
          </Card>
        </div>
      )}

      {tab === 'aptitude' && (
        <QuizWidget
          title="Placement Aptitude Drill"
          subtitle="Four quantitative, logical, percentage, and probability problems."
          questions={APTITUDE_QUIZ_QUESTIONS}
          onComplete={(score, total) => {
            updateData((prev) => ({
              ...prev,
              quizHistory: [
                {
                  id: `qh-${Date.now()}`,
                  category: 'Aptitude',
                  score,
                  total,
                  date: new Date().toISOString().slice(0, 10),
                },
                ...prev.quizHistory,
              ],
            }));
            showToast(`Aptitude score saved: ${score}/${total}`);
          }}
        />
      )}

      {tab === 'roadmap' && (
        <Card className="p-6 max-w-3xl space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Placement Readiness Roadmap
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {data.careerMilestones.filter((m) => m.done).length} of {data.careerMilestones.length} milestones complete
              </p>
            </div>
          </div>
          <ProgressBar
            value={Math.round(
              (data.careerMilestones.filter((m) => m.done).length /
                Math.max(1, data.careerMilestones.length)) *
                100
            )}
            color="blue"
          />
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.careerMilestones.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() =>
                  updateData((prev) => ({
                    ...prev,
                    careerMilestones: prev.careerMilestones.map((item) =>
                      item.id === m.id ? { ...item, done: !item.done } : item
                    ),
                  }))
                }
                className="w-full py-3.5 flex items-start gap-3 text-left cursor-pointer hover:opacity-80"
              >
                {m.done ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                )}
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{m.phase}</p>
                  <p
                    className={`text-sm font-medium ${
                      m.done ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {m.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </Card>
      )}

      {tab === 'applications' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="px-6 py-3">Role & Company</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Applied Date</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Notes</th>
                  <th className="px-6 py-3 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {data.applications.map((app) => (
                  <tr key={app.id}>
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-slate-900 dark:text-white">{app.role}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{app.company}</p>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                      {app.type}
                    </td>
                    <td className="px-6 py-3.5 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {app.appliedDate}
                    </td>
                    <td className="px-6 py-3.5">
                      <Select
                        className="!min-h-[34px] !text-xs !py-1 !w-36"
                        value={app.status}
                        onChange={(e) => {
                          const nextStatus = e.target.value as JobApplication['status'];
                          updateData((prev) => ({
                            ...prev,
                            applications: prev.applications.map((a) =>
                              a.id === app.id ? { ...a, status: nextStatus } : a
                            ),
                          }));
                          showToast(`Status updated to ${nextStatus}`);
                        }}
                      >
                        <option>Applied</option>
                        <option>Shortlisted</option>
                        <option>Interview</option>
                        <option>Offer</option>
                        <option>Archived</option>
                      </Select>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-500 dark:text-slate-400 max-w-xs truncate">
                      {app.notes || '—'}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          requestConfirm({
                            title: 'Delete application?',
                            message: `Remove ${app.role} at ${app.company} from your tracker?`,
                            confirmLabel: 'Delete',
                            destructive: true,
                            onConfirm: () => {
                              updateData((prev) => ({
                                ...prev,
                                applications: prev.applications.filter((a) => a.id !== app.id),
                              }));
                              showToast('Application removed', 'info');
                            },
                          })
                        }
                        aria-label="Remove application"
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
      )}

      <Modal
        open={appModalOpen}
        title="Track New Application"
        onClose={() => setAppModalOpen(false)}
      >
        <form onSubmit={addManualApplication} className="space-y-4">
          <Field label="Company">
            <Input
              value={appForm.company}
              onChange={(e) => setAppForm((p) => ({ ...p, company: e.target.value }))}
              placeholder="e.g. Acme Tech"
            />
          </Field>
          <Field label="Role Title">
            <Input
              value={appForm.role}
              onChange={(e) => setAppForm((p) => ({ ...p, role: e.target.value }))}
              placeholder="e.g. Software Intern"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3.5">
            <Field label="Type">
              <Select
                value={appForm.type}
                onChange={(e) =>
                  setAppForm((p) => ({ ...p, type: e.target.value as JobApplication['type'] }))
                }
              >
                <option>Internship</option>
                <option>Full-Time</option>
                <option>Part-Time</option>
                <option>Fellowship</option>
              </Select>
            </Field>
            <Field label="Status">
              <Select
                value={appForm.status}
                onChange={(e) =>
                  setAppForm((p) => ({ ...p, status: e.target.value as JobApplication['status'] }))
                }
              >
                <option>Applied</option>
                <option>Shortlisted</option>
                <option>Interview</option>
                <option>Offer</option>
              </Select>
            </Field>
          </div>
          <Field label="Notes">
            <Textarea
              rows={2}
              value={appForm.notes}
              onChange={(e) => setAppForm((p) => ({ ...p, notes: e.target.value }))}
            />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setAppModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Application</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
