export type UserRole = 'student' | 'admin';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password: string; // Stored locally for demo authentication only
  role: UserRole;
  studentId: string;
  department: string;
  year: string;
  semester: string;
  gpa: number;
  phone: string;
  location: string;
  bio: string;
  avatarUrl: string;
  joinedDate: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  instructor: string;
  credits: number;
  attendedClasses: number;
  totalClasses: number;
  gradePoints: number;
  progress: number;
  nextClass: string;
  room: string;
}

export interface TimetableSlot {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  time: string;
  subjectCode: string;
  subjectName: string;
  room: string;
  instructor: string;
  type: 'Lecture' | 'Lab' | 'Seminar';
}

export interface StudyNote {
  id: string;
  subjectCode: string;
  title: string;
  content: string;
  updatedAt: string;
  category: 'Lecture Notes' | 'Summary' | 'Formula Sheet' | 'Revision';
}

export interface Assignment {
  id: string;
  title: string;
  subjectCode: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'In Progress' | 'Completed';
  notes: string;
}

export interface QuizQuestion {
  id: string;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ExamTopic {
  id: string;
  subjectCode: string;
  topic: string;
  examDate: string;
  prepared: boolean;
  confidence: 'Low' | 'Medium' | 'High';
}

export interface SportCategory {
  id: string;
  name: string;
  coach: string;
  schedule: string;
  venue: string;
  membersCount: number;
  maxMembers: number;
  registered: boolean;
  description: string;
  level: string;
}

export interface Tournament {
  id: string;
  title: string;
  sport: string;
  date: string;
  venue: string;
  format: string;
  prize: string;
  deadline: string;
  registered: boolean;
  teamName?: string;
}

export interface MatchSchedule {
  id: string;
  sport: string;
  matchup: string;
  date: string;
  time: string;
  venue: string;
  stage: string;
  status: 'Upcoming' | 'Completed';
  result?: string;
}

export interface FitnessRecord {
  id: string;
  date: string;
  activity: string;
  durationMin: number;
  distanceKm: number;
  calories: number;
  notes: string;
}

export interface SkillTrack {
  id: string;
  name: string;
  category: 'Technical' | 'Design' | 'Soft Skills' | 'Analytics' | 'Leadership';
  description: string;
  progress: number;
  hoursLogged: number;
  targetHours: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  milestones: { id: string; title: string; done: boolean }[];
}

export interface DailyChallenge {
  id: string;
  skill: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  duration: string;
  points: number;
  completed: boolean;
}

export interface PortfolioProject {
  id: string;
  title: string;
  skill: string;
  summary: string;
  techStack: string;
  link: string;
  completedDate: string;
}

export interface BusRoute {
  id: string;
  routeCode: string;
  name: string;
  driver: string;
  busNumber: string;
  capacity: number;
  occupied: number;
  morningStart: string;
  eveningReturn: string;
  feePerSem: number;
  stops: { name: string; morningTime: string; eveningTime: string; landmark: string }[];
}

export interface BusRegistration {
  id: string;
  routeId: string;
  routeCode: string;
  stopName: string;
  studentName: string;
  studentId: string;
  passType: 'Semester' | 'Annual';
  registeredDate: string;
  passNumber: string;
}

export interface TransportAnnouncement {
  id: string;
  title: string;
  message: string;
  date: string;
  severity: 'Info' | 'Schedule Change' | 'Important';
}

export interface Opportunity {
  id: string;
  title: string;
  company: string;
  type: 'Internship' | 'Full-Time' | 'Part-Time' | 'Fellowship';
  category: string;
  location: string;
  stipend: string;
  deadline: string;
  description: string;
  requirements: string;
}

export interface JobApplication {
  id: string;
  opportunityId?: string;
  company: string;
  role: string;
  type: 'Internship' | 'Full-Time' | 'Part-Time' | 'Fellowship';
  appliedDate: string;
  status: 'Applied' | 'Shortlisted' | 'Interview' | 'Offer' | 'Archived';
  notes: string;
}

export interface ResumeData {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  summary: string;
  education: { id: string; degree: string; institution: string; period: string; score: string }[];
  experience: { id: string; role: string; company: string; period: string; highlights: string }[];
  projects: { id: string; name: string; tech: string; description: string }[];
  skills: string;
  certifications: string;
}

export interface InterviewQuestion {
  id: string;
  category: 'Behavioral' | 'Technical' | 'System Design' | 'HR';
  question: string;
  tip: string;
  sampleAnswer: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  category: 'Course' | 'Sports' | 'Skill Badge' | 'Academic' | 'Certificate';
  issuer: string;
  date: string;
  credentialId: string;
  description: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  module: string;
  read: boolean;
}

export interface ActivityLogItem {
  id: string;
  action: string;
  module: string;
  timestamp: string;
}

export interface NotificationPrefs {
  academicAlerts: boolean;
  sportsUpdates: boolean;
  skillReminders: boolean;
  transportNotices: boolean;
  careerDeadlines: boolean;
  weeklyDigest: boolean;
}

export interface AppDataState {
  subjects: Subject[];
  timetable: TimetableSlot[];
  notes: StudyNote[];
  assignments: Assignment[];
  examTopics: ExamTopic[];
  sports: SportCategory[];
  tournaments: Tournament[];
  matches: MatchSchedule[];
  fitnessRecords: FitnessRecord[];
  skills: SkillTrack[];
  dailyChallenges: DailyChallenge[];
  portfolio: PortfolioProject[];
  busRoutes: BusRoute[];
  busRegistration: BusRegistration | null;
  transportAnnouncements: TransportAnnouncement[];
  opportunities: Opportunity[];
  applications: JobApplication[];
  resume: ResumeData;
  achievements: AchievementItem[];
  notifications: AppNotification[];
  activities: ActivityLogItem[];
  notificationPrefs: NotificationPrefs;
  theme: 'light' | 'dark';
  quizHistory: { id: string; category: string; score: number; total: number; date: string }[];
  careerMilestones: { id: string; phase: string; title: string; done: boolean }[];
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
