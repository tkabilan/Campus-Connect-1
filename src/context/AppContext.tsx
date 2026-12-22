import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type {
  AppDataState,
  ToastMessage,
  UserAccount,
} from '../types';
import { DEMO_USERS, INITIAL_APP_DATA } from '../data/seedData';

const STORAGE_KEYS = {
  users: 'campus_connect_users_v1',
  session: 'campus_connect_session_v1',
  data: 'campus_connect_data_v1',
};

interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
}

interface AppContextValue {
  users: UserAccount[];
  currentUser: UserAccount | null;
  data: AppDataState;
  toasts: ToastMessage[];
  confirmState: ConfirmOptions | null;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  loginDemo: (role: 'student' | 'admin') => void;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    studentId: string;
    department: string;
    year: string;
  }) => { ok: boolean; error?: string };
  logout: () => void;
  updateProfile: (updates: Partial<UserAccount>) => void;
  changeDemoPassword: (currentPwd: string, nextPwd: string) => { ok: boolean; error?: string };
  updateData: (updater: (prev: AppDataState) => AppDataState) => void;
  logActivity: (action: string, module: string) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  requestConfirm: (options: ConfirmOptions) => void;
  closeConfirm: () => void;
  resetDemoData: () => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function safeLoad<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSave<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<UserAccount[]>(() => {
    const loaded = safeLoad<UserAccount[]>(STORAGE_KEYS.users, []);
    return loaded.length > 0 ? loaded : DEMO_USERS;
  });

  const [sessionId, setSessionId] = useState<string | null>(() => {
    return safeLoad<string | null>(STORAGE_KEYS.session, null);
  });

  const [data, setData] = useState<AppDataState>(() => {
    const saved = safeLoad<Partial<AppDataState> | null>(STORAGE_KEYS.data, null);
    if (!saved) return INITIAL_APP_DATA;
    return {
      ...INITIAL_APP_DATA,
      ...saved,
      notificationPrefs: {
        ...INITIAL_APP_DATA.notificationPrefs,
        ...(saved.notificationPrefs ?? {}),
      },
      resume: {
        ...INITIAL_APP_DATA.resume,
        ...(saved.resume ?? {}),
      },
    };
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmOptions | null>(null);

  const currentUser = users.find((u) => u.id === sessionId) ?? null;

  useEffect(() => {
    safeSave(STORAGE_KEYS.users, users);
  }, [users]);

  useEffect(() => {
    safeSave(STORAGE_KEYS.session, sessionId);
  }, [sessionId]);

  useEffect(() => {
    safeSave(STORAGE_KEYS.data, data);
  }, [data]);

  useEffect(() => {
    const root = document.documentElement;
    if (data.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [data.theme]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const updateData = useCallback((updater: (prev: AppDataState) => AppDataState) => {
    setData((prev) => updater(prev));
  }, []);

  const logActivity = useCallback((action: string, module: string) => {
    const now = new Date();
    const formatted = now.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    setData((prev) => ({
      ...prev,
      activities: [
        { id: `act-${Date.now()}`, action, module, timestamp: formatted },
        ...prev.activities.slice(0, 11),
      ],
    }));
  }, []);

  const login = useCallback(
    (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      const found = users.find((u) => u.email.toLowerCase() === normalized);
      if (!found) {
        return { ok: false, error: 'No local demo account found for that email address.' };
      }
      if (found.password !== password) {
        return { ok: false, error: 'Incorrect password. Try the demo credentials shown below.' };
      }
      setSessionId(found.id);
      showToast(`Signed in as ${found.name}`);
      return { ok: true };
    },
    [users, showToast]
  );

  const loginDemo = useCallback(
    (role: 'student' | 'admin') => {
      const target = users.find((u) => u.role === role) ?? DEMO_USERS[role === 'admin' ? 1 : 0];
      setSessionId(target.id);
      showToast(`Signed in to ${role === 'admin' ? 'Admin Demo' : 'Student Demo'} account`);
    },
    [users, showToast]
  );

  const register = useCallback(
    (payload: {
      name: string;
      email: string;
      password: string;
      studentId: string;
      department: string;
      year: string;
    }) => {
      const normalized = payload.email.trim().toLowerCase();
      if (users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'An account with this email already exists locally.' };
      }
      const newUser: UserAccount = {
        id: `usr-${Date.now()}`,
        name: payload.name.trim(),
        email: normalized,
        password: payload.password,
        role: 'student',
        studentId: payload.studentId.trim().toUpperCase(),
        department: payload.department.trim(),
        year: payload.year,
        semester: 'Semester 1',
        gpa: 8.4,
        phone: '+91 90000 00000',
        location: 'Campus Hostel Block',
        bio: 'New Campus Connect member building academic momentum, skills, and campus participation.',
        avatarUrl: '',
        joinedDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      };
      setUsers((prev) => [...prev, newUser]);
      setSessionId(newUser.id);
      setData((prev) => ({
        ...prev,
        resume: {
          ...prev.resume,
          fullName: newUser.name,
          email: newUser.email,
        },
        busRegistration: prev.busRegistration
          ? {
              ...prev.busRegistration,
              studentName: newUser.name,
              studentId: newUser.studentId,
            }
          : null,
      }));
      showToast(`Welcome to Campus Connect, ${newUser.name}`);
      return { ok: true };
    },
    [users, showToast]
  );

  const logout = useCallback(() => {
    setSessionId(null);
    showToast('Signed out of demo session', 'info');
  }, [showToast]);

  const updateProfile = useCallback(
    (updates: Partial<UserAccount>) => {
      if (!sessionId) return;
      setUsers((prev) => prev.map((u) => (u.id === sessionId ? { ...u, ...updates } : u)));
      showToast('Profile details saved locally');
      logActivity('Updated student profile details', 'Settings');
    },
    [sessionId, showToast, logActivity]
  );

  const changeDemoPassword = useCallback(
    (currentPwd: string, nextPwd: string) => {
      if (!currentUser) return { ok: false, error: 'Not signed in.' };
      if (currentUser.password !== currentPwd) {
        return { ok: false, error: 'Current demo password does not match.' };
      }
      if (nextPwd.length < 6) {
        return { ok: false, error: 'New password must be at least 6 characters.' };
      }
      setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? { ...u, password: nextPwd } : u)));
      showToast('Demo password updated locally');
      return { ok: true };
    },
    [currentUser, showToast]
  );

  const setTheme = useCallback((theme: 'light' | 'dark') => {
    setData((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setData((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const requestConfirm = useCallback((options: ConfirmOptions) => {
    setConfirmState(options);
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmState(null);
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All notifications marked as read', 'info');
  }, [showToast]);

  const resetDemoData = useCallback(() => {
    setUsers(DEMO_USERS);
    setData((prev) => ({
      ...INITIAL_APP_DATA,
      theme: prev.theme,
    }));
    setSessionId(DEMO_USERS[0].id);
    showToast('Demonstration dataset restored to defaults');
  }, [showToast]);

  return (
    <AppContext.Provider
      value={{
        users,
        currentUser,
        data,
        toasts,
        confirmState,
        login,
        loginDemo,
        register,
        logout,
        updateProfile,
        changeDemoPassword,
        updateData,
        logActivity,
        setTheme,
        toggleTheme,
        showToast,
        dismissToast,
        requestConfirm,
        closeConfirm,
        resetDemoData,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
