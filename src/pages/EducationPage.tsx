import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  Circle,
  Minus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS, EDUCATION_QUIZ_QUESTIONS } from '../data/seedData';
import type { Assignment, StudyNote, Subject } from '../types';
import {
  BannerImage,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Modal,
  ProgressBar,
  SegmentedTabs,
  Select,
  Textarea,
} from '../components/ui/Primitives';
import { QuizWidget } from '../components/shared/QuizWidget';

type EduTab = 'subjects' | 'timetable' | 'notes' | 'assignments' | 'quiz' | 'exams';

export function EducationPage() {
  const { data, updateData, showToast, requestConfirm, logActivity } = useApp();
  const [tab, setTab] = useState<EduTab>('subjects');

  // Search / filters
  const [noteQuery, setNoteQuery] = useState('');
  const [assignmentFilter, setAssignmentFilter] = useState<'All' | Assignment['status']>('All');
  const [assignmentSort, setAssignmentSort] = useState<'due' | 'priority'>('due');

  // Subject Modal
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [subForm, setSubForm] = useState({
    code: '',
    name: '',
    instructor: '',
    credits: '3',
    room: '',
    nextClass: '',
    progress: '50',
  });

  // Note Modal
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<StudyNote | null>(null);
  const [noteForm, setNoteForm] = useState({
    subjectCode: data.subjects[0]?.code ?? 'CS301',
    title: '',
    category: 'Lecture Notes' as StudyNote['category'],
    content: '',
  });

  // Assignment Modal
  const [asgModalOpen, setAsgModalOpen] = useState(false);
  const [editingAsg, setEditingAsg] = useState<Assignment | null>(null);
  const [asgForm, setAsgForm] = useState({
    title: '',
    subjectCode: data.subjects[0]?.code ?? 'CS301',
    dueDate: '2027-01-05',
    priority: 'Medium' as Assignment['priority'],
    status: 'Pending' as Assignment['status'],
    notes: '',
  });

  // Exam Topic Form
  const [examForm, setExamForm] = useState({
    subjectCode: data.subjects[0]?.code ?? 'CS301',
    topic: '',
    examDate: '2027-01-20',
  });

  const openNewSubject = () => {
    setEditingSubject(null);
    setSubForm({
      code: '',
      name: '',
      instructor: '',
      credits: '3',
      room: '',
      nextClass: 'Mon · 10:00 AM',
      progress: '40',
    });
    setSubjectModalOpen(true);
  };

  const openEditSubject = (sub: Subject) => {
    setEditingSubject(sub);
    setSubForm({
      code: sub.code,
      name: sub.name,
      instructor: sub.instructor,
      credits: String(sub.credits),
      room: sub.room,
      nextClass: sub.nextClass,
      progress: String(sub.progress),
    });
    setSubjectModalOpen(true);
  };

  const saveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subForm.code.trim() || !subForm.name.trim()) {
      showToast('Subject code and name are required.', 'error');
      return;
    }
    if (editingSubject) {
      updateData((prev) => ({
        ...prev,
        subjects: prev.subjects.map((s) =>
          s.id === editingSubject.id
            ? {
                ...s,
                code: subForm.code.trim().toUpperCase(),
                name: subForm.name.trim(),
                instructor: subForm.instructor.trim() || 'TBA',
                credits: Math.max(1, Number(subForm.credits) || 3),
                room: subForm.room.trim() || 'TBA',
                nextClass: subForm.nextClass.trim() || 'TBA',
                progress: Math.max(0, Math.min(100, Number(subForm.progress) || 0)),
              }
            : s
        ),
      }));
      showToast(`Updated ${subForm.code.toUpperCase()}`);
    } else {
      const next: Subject = {
        id: `sub-${Date.now()}`,
        code: subForm.code.trim().toUpperCase(),
        name: subForm.name.trim(),
        instructor: subForm.instructor.trim() || 'TBA',
        credits: Math.max(1, Number(subForm.credits) || 3),
        attendedClasses: 0,
        totalClasses: 0,
        gradePoints: 8.5,
        progress: Math.max(0, Math.min(100, Number(subForm.progress) || 0)),
        nextClass: subForm.nextClass.trim() || 'TBA',
        room: subForm.room.trim() || 'TBA',
      };
      updateData((prev) => ({ ...prev, subjects: [...prev.subjects, next] }));
      showToast(`Added subject ${next.code}`);
      logActivity(`Added subject ${next.code} (${next.name})`, 'Education');
    }
    setSubjectModalOpen(false);
  };

  const adjustAttendance = (id: string, attendedDelta: number, totalDelta: number) => {
    updateData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => {
        if (s.id !== id) return s;
        const totalClasses = Math.max(0, s.totalClasses + totalDelta);
        const attendedClasses = Math.max(0, Math.min(totalClasses, s.attendedClasses + attendedDelta));
        return { ...s, attendedClasses, totalClasses };
      }),
    }));
  };

  const deleteSubject = (sub: Subject) => {
    requestConfirm({
      title: 'Delete subject?',
      message: `Remove ${sub.code} (${sub.name}) and its attendance counters from your local records?`,
      confirmLabel: 'Delete',
      destructive: true,
      onConfirm: () => {
        updateData((prev) => ({
          ...prev,
          subjects: prev.subjects.filter((s) => s.id !== sub.id),
        }));
        showToast(`Deleted ${sub.code}`, 'info');
      },
    });
  };

  const saveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteForm.title.trim() || !noteForm.content.trim()) {
      showToast('Please provide a note title and content.', 'error');
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    if (editingNote) {
      updateData((prev) => ({
        ...prev,
        notes: prev.notes.map((n) =>
          n.id === editingNote.id ? { ...n, ...noteForm, updatedAt: today } : n
        ),
      }));
      showToast('Study note updated');
    } else {
      updateData((prev) => ({
        ...prev,
        notes: [
          {
            id: `note-${Date.now()}`,
            ...noteForm,
            updatedAt: today,
          },
          ...prev.notes,
        ],
      }));
      showToast('Study note saved');
      logActivity(`Created note: ${noteForm.title}`, 'Education');
    }
    setNoteModalOpen(false);
  };

  const saveAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!asgForm.title.trim()) {
      showToast('Assignment title is required.', 'error');
      return;
    }
    if (editingAsg) {
      updateData((prev) => ({
        ...prev,
        assignments: prev.assignments.map((a) =>
          a.id === editingAsg.id ? { ...a, ...asgForm } : a
        ),
      }));
      showToast('Assignment updated');
    } else {
      updateData((prev) => ({
        ...prev,
        assignments: [{ id: `asg-${Date.now()}`, ...asgForm }, ...prev.assignments],
      }));
      showToast('Assignment added');
      logActivity(`Added assignment: ${asgForm.title}`, 'Education');
    }
    setAsgModalOpen(false);
  };

  const toggleAssignmentStatus = (asg: Assignment) => {
    const nextStatus: Assignment['status'] =
      asg.status === 'Completed' ? 'Pending' : 'Completed';
    updateData((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.id === asg.id ? { ...a, status: nextStatus } : a
      ),
    }));
    showToast(
      nextStatus === 'Completed' ? 'Assignment marked complete' : 'Assignment reopened'
    );
  };

  const addExamTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examForm.topic.trim()) {
      showToast('Enter a revision topic to add.', 'error');
      return;
    }
    updateData((prev) => ({
      ...prev,
      examTopics: [
        ...prev.examTopics,
        {
          id: `ex-${Date.now()}`,
          subjectCode: examForm.subjectCode,
          topic: examForm.topic.trim(),
          examDate: examForm.examDate,
          prepared: false,
          confidence: 'Medium',
        },
      ],
    }));
    setExamForm((prev) => ({ ...prev, topic: '' }));
    showToast('Revision topic added');
  };

  const filteredNotes = useMemo(() => {
    const q = noteQuery.trim().toLowerCase();
    return data.notes.filter(
      (n) =>
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.subjectCode.toLowerCase().includes(q)
    );
  }, [data.notes, noteQuery]);

  const filteredAssignments = useMemo(() => {
    const priorityRank = { High: 0, Medium: 1, Low: 2 };
    return data.assignments
      .filter((a) => assignmentFilter === 'All' || a.status === assignmentFilter)
      .sort((a, b) =>
        assignmentSort === 'due'
          ? a.dueDate.localeCompare(b.dueDate)
          : priorityRank[a.priority] - priorityRank[b.priority]
      );
  }, [data.assignments, assignmentFilter, assignmentSort]);

  const chartData = data.subjects.map((s) => ({
    code: s.code,
    progress: s.progress,
    attendance: s.totalClasses > 0 ? Math.round((s.attendedClasses / s.totalClasses) * 100) : 0,
  }));

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const;

  return (
    <div className="space-y-6">
      <BannerImage
        src={ASSETS.eduLectureHall}
        alt="Modern university lecture hall with tiered oak desks and skylights"
        className="min-h-[195px] border border-slate-200/60 dark:border-slate-800"
      >
        <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6 h-full">
          <div className="space-y-1.5 max-w-xl">
            <p className="text-xs font-medium text-blue-300">
              Academic Workspace · Semester 6
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Education Hub
            </h1>
            <p className="text-sm text-slate-200/90">
              Manage subjects, track attendance, organize lecture notes and assignments, and prepare for exams.
            </p>
          </div>
          <div className="shrink-0">
            {tab === 'subjects' ? (
              <Button onClick={openNewSubject}>
                <Plus className="w-4 h-4" />
                Add Subject
              </Button>
            ) : tab === 'notes' ? (
              <Button
                onClick={() => {
                  setEditingNote(null);
                  setNoteForm({
                    subjectCode: data.subjects[0]?.code ?? 'CS301',
                    title: '',
                    category: 'Lecture Notes',
                    content: '',
                  });
                  setNoteModalOpen(true);
                }}
              >
                <Plus className="w-4 h-4" />
                New Note
              </Button>
            ) : tab === 'assignments' ? (
              <Button
                onClick={() => {
                  setEditingAsg(null);
                  setAsgForm({
                    title: '',
                    subjectCode: data.subjects[0]?.code ?? 'CS301',
                    dueDate: '2027-01-05',
                    priority: 'Medium',
                    status: 'Pending',
                    notes: '',
                  });
                  setAsgModalOpen(true);
                }}
              >
                <Plus className="w-4 h-4" />
                Add Assignment
              </Button>
            ) : null}
          </div>
        </div>
      </BannerImage>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Active Subjects</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {data.subjects.length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Avg Attendance</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-blue-600 dark:text-blue-400">
            {(() => {
              const a = data.subjects.reduce((s, x) => s + x.attendedClasses, 0);
              const t = data.subjects.reduce((s, x) => s + x.totalClasses, 0);
              return t > 0 ? `${Math.round((a / t) * 100)}%` : '0%';
            })()}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Open Assignments</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {data.assignments.filter((a) => a.status !== 'Completed').length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Exam Topics Ready</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
            {data.examTopics.filter((t) => t.prepared).length}/{data.examTopics.length}
          </p>
        </Card>
      </div>

      <SegmentedTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'subjects', label: 'Subjects & Attendance', count: data.subjects.length },
          { id: 'timetable', label: 'Timetable' },
          { id: 'notes', label: 'Notes', count: data.notes.length },
          { id: 'assignments', label: 'Assignments', count: data.assignments.length },
          { id: 'quiz', label: 'Practice Quiz' },
          { id: 'exams', label: 'Exam Prep' },
        ]}
      />

      {tab === 'subjects' && (
        <div className="space-y-6">
          {data.subjects.length === 0 ? (
            <EmptyState
              title="No subjects added yet"
              description="Add your current semester courses to start tracking syllabus completion and attendance."
              action={<Button onClick={openNewSubject}>Add First Subject</Button>}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {data.subjects.map((sub) => {
                const attPct =
                  sub.totalClasses > 0
                    ? Math.round((sub.attendedClasses / sub.totalClasses) * 100)
                    : 0;
                return (
                  <Card key={sub.id} className="p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                          {sub.code} · {sub.credits} credits
                        </p>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditSubject(sub)}
                            aria-label={`Edit ${sub.name}`}
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteSubject(sub)}
                            aria-label={`Delete ${sub.name}`}
                            className="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white leading-snug">
                        {sub.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {sub.instructor} · {sub.room}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500 dark:text-slate-400">Syllabus progress</span>
                          <span className="font-mono font-medium text-slate-900 dark:text-white tabular-nums">
                            {sub.progress}%
                          </span>
                        </div>
                        <ProgressBar value={sub.progress} color="blue" />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500 dark:text-slate-400">
                            Attendance ({sub.attendedClasses}/{sub.totalClasses})
                          </span>
                          <span
                            className={`font-mono font-medium tabular-nums ${
                              attPct >= 75
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {attPct}%
                          </span>
                        </div>
                        <ProgressBar
                          value={attPct}
                          color={attPct >= 75 ? 'emerald' : 'amber'}
                        />
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {sub.nextClass}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => adjustAttendance(sub.id, 1, 1)}
                        >
                          Present +1
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => adjustAttendance(sub.id, 0, 1)}
                        >
                          <Minus className="w-3 h-3" />
                          Absent
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Academic Progress Chart */}
          <Card className="p-6">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Academic Progress vs. Attendance
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Compare course syllabus completion alongside logged attendance rates
              </p>
            </div>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={data.theme === 'dark' ? '#1E293B' : '#E2E8F0'}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="code"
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
                    domain={[0, 100]}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: data.theme === 'dark' ? '#0E1730' : '#FFFFFF',
                      borderColor: data.theme === 'dark' ? '#334155' : '#E2E8F0',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="progress" name="Syllabus %" fill="#2563EB" radius={[5, 5, 0, 0]} maxBarSize={32} />
                  <Bar dataKey="attendance" name="Attendance %" fill="#7C3AED" radius={[5, 5, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {tab === 'timetable' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {days.map((day) => {
            const slots = data.timetable.filter((t) => t.day === day);
            return (
              <Card key={day} className="p-4 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800">
                  {day}
                </h3>
                <div className="space-y-2.5">
                  {slots.map((slot) => (
                    <div
                      key={slot.id}
                      className="p-3 rounded-lg bg-slate-50 dark:bg-[#0B132B] border border-slate-200/70 dark:border-slate-800 space-y-1"
                    >
                      <p className="text-[11px] font-mono text-blue-600 dark:text-blue-400 tabular-nums">
                        {slot.time}
                      </p>
                      <p className="text-xs font-semibold text-slate-900 dark:text-white leading-snug">
                        {slot.subjectName}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {slot.subjectCode} · {slot.type} · {slot.room}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tab === 'notes' && (
        <div className="space-y-4">
          <div className="max-w-sm">
            <Input
              type="search"
              value={noteQuery}
              onChange={(e) => setNoteQuery(e.target.value)}
              placeholder="Search notes by title, keyword, or code..."
            />
          </div>
          {filteredNotes.length === 0 ? (
            <EmptyState
              title="No matching notes"
              description="Try another search query or create a new lecture note."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredNotes.map((note) => (
                <Card key={note.id} className="p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {note.subjectCode} · {note.category}
                      </p>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNote(note);
                            setNoteForm({
                              subjectCode: note.subjectCode,
                              title: note.title,
                              category: note.category,
                              content: note.content,
                            });
                            setNoteModalOpen(true);
                          }}
                          aria-label={`Edit ${note.title}`}
                          className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            requestConfirm({
                              title: 'Delete study note?',
                              message: `Permanently remove "${note.title}"?`,
                              confirmLabel: 'Delete',
                              destructive: true,
                              onConfirm: () => {
                                updateData((prev) => ({
                                  ...prev,
                                  notes: prev.notes.filter((n) => n.id !== note.id),
                                }));
                                showToast('Note deleted', 'info');
                              },
                            })
                          }
                          aria-label={`Delete ${note.title}`}
                          className="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                      {note.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                      {note.content}
                    </p>
                  </div>
                  <p className="text-[11px] font-mono text-slate-400 tabular-nums">
                    Updated {note.updatedAt}
                  </p>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'assignments' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SegmentedTabs
              active={assignmentFilter}
              onChange={setAssignmentFilter}
              tabs={[
                { id: 'All', label: 'All' },
                { id: 'Pending', label: 'Pending' },
                { id: 'In Progress', label: 'In Progress' },
                { id: 'Completed', label: 'Completed' },
              ]}
            />
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">Sort by</span>
              <Select
                className="!w-auto !min-h-[36px] !text-xs"
                value={assignmentSort}
                onChange={(e) => setAssignmentSort(e.target.value as 'due' | 'priority')}
              >
                <option value="due">Due Date</option>
                <option value="priority">Priority</option>
              </Select>
            </div>
          </div>

          <Card className="overflow-hidden">
            {filteredAssignments.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No assignments match this filter"
                  description="Switch status filters or add a new assignment task."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <th className="px-5 py-3">Task</th>
                      <th className="px-5 py-3">Subject</th>
                      <th className="px-5 py-3">Priority</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Due Date</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                    {filteredAssignments.map((asg) => (
                      <tr
                        key={asg.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="px-5 py-3.5">
                          <button
                            type="button"
                            onClick={() => toggleAssignmentStatus(asg)}
                            className="flex items-start gap-2.5 text-left cursor-pointer"
                          >
                            {asg.status === 'Completed' ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                            )}
                            <div>
                              <p
                                className={`font-medium ${
                                  asg.status === 'Completed'
                                    ? 'line-through text-slate-400 dark:text-slate-500'
                                    : 'text-slate-900 dark:text-white'
                                }`}
                              >
                                {asg.title}
                              </p>
                              {asg.notes && (
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                  {asg.notes}
                                </p>
                              )}
                            </div>
                          </button>
                        </td>
                        <td className="px-5 py-3.5 text-xs font-mono text-slate-600 dark:text-slate-300">
                          {asg.subjectCode}
                        </td>
                        <td className="px-5 py-3.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                          {asg.priority}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                          {asg.status}
                        </td>
                        <td className="px-5 py-3.5 text-right text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                          {asg.dueDate}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingAsg(asg);
                                setAsgForm({
                                  title: asg.title,
                                  subjectCode: asg.subjectCode,
                                  dueDate: asg.dueDate,
                                  priority: asg.priority,
                                  status: asg.status,
                                  notes: asg.notes,
                                });
                                setAsgModalOpen(true);
                              }}
                              aria-label="Edit assignment"
                              className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                requestConfirm({
                                  title: 'Delete assignment?',
                                  message: `Remove "${asg.title}" from your task list?`,
                                  confirmLabel: 'Delete',
                                  destructive: true,
                                  onConfirm: () => {
                                    updateData((prev) => ({
                                      ...prev,
                                      assignments: prev.assignments.filter((a) => a.id !== asg.id),
                                    }));
                                    showToast('Assignment removed', 'info');
                                  },
                                })
                              }
                              aria-label="Delete assignment"
                              className="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === 'quiz' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8">
            <QuizWidget
              title="Core CS Revision Quiz"
              subtitle="Five rapid concept checks across DBMS, OS, Networks, and Algorithms."
              questions={EDUCATION_QUIZ_QUESTIONS}
              onComplete={(score, total) => {
                updateData((prev) => ({
                  ...prev,
                  quizHistory: [
                    {
                      id: `qh-${Date.now()}`,
                      category: 'Education',
                      score,
                      total,
                      date: new Date().toISOString().slice(0, 10),
                    },
                    ...prev.quizHistory,
                  ],
                }));
                logActivity(`Scored ${score}/${total} on Education Revision Quiz`, 'Education');
                showToast(`Quiz saved: ${score}/${total}`);
              }}
            />
          </div>
          <Card className="xl:col-span-4 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Recent Quiz Attempts
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.quizHistory.slice(0, 6).map((q) => (
                <div key={q.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-medium text-slate-800 dark:text-slate-100">{q.category}</p>
                    <p className="text-slate-500 dark:text-slate-400 tabular-nums">{q.date}</p>
                  </div>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                    {q.score}/{q.total}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === 'exams' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <Card className="lg:col-span-8 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Exam Preparation Checklist
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {data.examTopics.filter((t) => t.prepared).length} / {data.examTopics.length} ready
              </span>
            </div>
            <ProgressBar
              value={
                data.examTopics.length > 0
                  ? Math.round(
                      (data.examTopics.filter((t) => t.prepared).length / data.examTopics.length) *
                        100
                    )
                  : 0
              }
              color="emerald"
            />
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.examTopics.map((topic) => (
                <div
                  key={topic.id}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <button
                    type="button"
                    onClick={() =>
                      updateData((prev) => ({
                        ...prev,
                        examTopics: prev.examTopics.map((t) =>
                          t.id === topic.id ? { ...t, prepared: !t.prepared } : t
                        ),
                      }))
                    }
                    className="flex items-start gap-3 text-left cursor-pointer"
                  >
                    {topic.prepared ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    )}
                    <div>
                      <p
                        className={`text-sm font-medium ${
                          topic.prepared
                            ? 'line-through text-slate-400'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {topic.topic}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {topic.subjectCode} · Confidence: {topic.confidence} · Exam {topic.examDate}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateData((prev) => ({
                        ...prev,
                        examTopics: prev.examTopics.filter((t) => t.id !== topic.id),
                      }))
                    }
                    aria-label="Remove exam topic"
                    className="p-1.5 rounded-md text-slate-400 hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-4 p-6">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
              Add Revision Topic
            </h3>
            <form onSubmit={addExamTopic} className="space-y-3.5">
              <Field label="Subject">
                <Select
                  value={examForm.subjectCode}
                  onChange={(e) => setExamForm((p) => ({ ...p, subjectCode: e.target.value }))}
                >
                  {data.subjects.map((s) => (
                    <option key={s.id} value={s.code}>
                      {s.code} — {s.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Topic">
                <Input
                  value={examForm.topic}
                  onChange={(e) => setExamForm((p) => ({ ...p, topic: e.target.value }))}
                  placeholder="e.g. Dijkstra Shortest Path"
                />
              </Field>
              <Field label="Exam Date">
                <Input
                  type="date"
                  value={examForm.examDate}
                  onChange={(e) => setExamForm((p) => ({ ...p, examDate: e.target.value }))}
                />
              </Field>
              <Button type="submit" className="w-full">
                <Plus className="w-4 h-4" />
                Add Topic
              </Button>
            </form>
          </Card>
        </div>
      )}

      {/* Modals */}
      <Modal
        open={subjectModalOpen}
        title={editingSubject ? 'Edit Subject' : 'Add New Subject'}
        onClose={() => setSubjectModalOpen(false)}
      >
        <form onSubmit={saveSubject} className="space-y-4">
          <div className="grid grid-cols-2 gap-3.5">
            <Field label="Subject Code">
              <Input
                value={subForm.code}
                onChange={(e) => setSubForm((p) => ({ ...p, code: e.target.value }))}
                placeholder="CS306"
              />
            </Field>
            <Field label="Credits">
              <Input
                type="number"
                min={1}
                max={6}
                value={subForm.credits}
                onChange={(e) => setSubForm((p) => ({ ...p, credits: e.target.value }))}
              />
            </Field>
          </div>
          <Field label="Subject Name">
            <Input
              value={subForm.name}
              onChange={(e) => setSubForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Compiler Design"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3.5">
            <Field label="Instructor">
              <Input
                value={subForm.instructor}
                onChange={(e) => setSubForm((p) => ({ ...p, instructor: e.target.value }))}
                placeholder="Dr. A. Menon"
              />
            </Field>
            <Field label="Room">
              <Input
                value={subForm.room}
                onChange={(e) => setSubForm((p) => ({ ...p, room: e.target.value }))}
                placeholder="Block B-105"
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <Field label="Next Class Slot">
              <Input
                value={subForm.nextClass}
                onChange={(e) => setSubForm((p) => ({ ...p, nextClass: e.target.value }))}
              />
            </Field>
            <Field label="Syllabus Progress (%)">
              <Input
                type="number"
                min={0}
                max={100}
                value={subForm.progress}
                onChange={(e) => setSubForm((p) => ({ ...p, progress: e.target.value }))}
              />
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setSubjectModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingSubject ? 'Save Changes' : 'Create Subject'}</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={noteModalOpen}
        title={editingNote ? 'Edit Study Note' : 'New Study Note'}
        onClose={() => setNoteModalOpen(false)}
      >
        <form onSubmit={saveNote} className="space-y-4">
          <div className="grid grid-cols-2 gap-3.5">
            <Field label="Subject">
              <Select
                value={noteForm.subjectCode}
                onChange={(e) => setNoteForm((p) => ({ ...p, subjectCode: e.target.value }))}
              >
                {data.subjects.map((s) => (
                  <option key={s.id} value={s.code}>
                    {s.code}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Category">
              <Select
                value={noteForm.category}
                onChange={(e) =>
                  setNoteForm((p) => ({ ...p, category: e.target.value as StudyNote['category'] }))
                }
              >
                <option>Lecture Notes</option>
                <option>Summary</option>
                <option>Formula Sheet</option>
                <option>Revision</option>
              </Select>
            </Field>
          </div>
          <Field label="Note Title">
            <Input
              value={noteForm.title}
              onChange={(e) => setNoteForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. CAP Theorem Summary"
            />
          </Field>
          <Field label="Content">
            <Textarea
              rows={5}
              value={noteForm.content}
              onChange={(e) => setNoteForm((p) => ({ ...p, content: e.target.value }))}
              placeholder="Write concise revision notes..."
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setNoteModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Note</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={asgModalOpen}
        title={editingAsg ? 'Edit Assignment' : 'Add Assignment'}
        onClose={() => setAsgModalOpen(false)}
      >
        <form onSubmit={saveAssignment} className="space-y-4">
          <Field label="Assignment Title">
            <Input
              value={asgForm.title}
              onChange={(e) => setAsgForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Socket Programming Lab"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3.5">
            <Field label="Subject">
              <Select
                value={asgForm.subjectCode}
                onChange={(e) => setAsgForm((p) => ({ ...p, subjectCode: e.target.value }))}
              >
                {data.subjects.map((s) => (
                  <option key={s.id} value={s.code}>
                    {s.code}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Due Date">
              <Input
                type="date"
                value={asgForm.dueDate}
                onChange={(e) => setAsgForm((p) => ({ ...p, dueDate: e.target.value }))}
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <Field label="Priority">
              <Select
                value={asgForm.priority}
                onChange={(e) =>
                  setAsgForm((p) => ({ ...p, priority: e.target.value as Assignment['priority'] }))
                }
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </Select>
            </Field>
            <Field label="Status">
              <Select
                value={asgForm.status}
                onChange={(e) =>
                  setAsgForm((p) => ({ ...p, status: e.target.value as Assignment['status'] }))
                }
              >
                <option>Pending</option>
                <option>In Progress</option>
                <option>Completed</option>
              </Select>
            </Field>
          </div>
          <Field label="Notes (optional)">
            <Textarea
              rows={3}
              value={asgForm.notes}
              onChange={(e) => setAsgForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Submission instructions or checklist..."
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setAsgModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingAsg ? 'Save Changes' : 'Add Assignment'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
