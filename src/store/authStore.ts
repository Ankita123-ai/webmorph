import { create } from 'zustand';
import type { UserRole } from '../engine/types';
import {
  clearActiveUserMemory,
  deleteUserMemory,
  restoreUserMemory,
} from './userMemoryStore';

const USERS_STORAGE_KEY = 'webmorph_users_v1';
const SESSION_STORAGE_KEY = 'webmorph_session_v1';

export interface StoredUserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

export interface AuthSession {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  isGuest: boolean;
  rememberMe: boolean;
  signedInAt: string;
}

export interface DemoAccountSeed {
  id: string;
  role: UserRole;
  label: string;
  name: string;
  email: string;
  password: string;
}

export const DEMO_ACCOUNT_SEEDS: DemoAccountSeed[] = [
  {
    id: 'demo-ops',
    role: 'ops-engineer',
    label: 'Ops Engineer',
    name: 'Aarav Nair',
    email: 'ops@webmorph.demo',
    password: 'demo-ops-pass',
  },
  {
    id: 'demo-exec',
    role: 'executive',
    label: 'Executive',
    name: 'Meera Kapoor',
    email: 'exec@webmorph.demo',
    password: 'demo-exec-pass',
  },
  {
    id: 'demo-support',
    role: 'support-agent',
    label: 'Support Agent',
    name: 'Rohan Das',
    email: 'support@webmorph.demo',
    password: 'demo-support-pass',
  },
];

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateSaltHex(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < byteLength; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return bytesToHex(bytes);
}

async function hashPasswordWithSalt(password: string, salt: string): Promise<string> {
  const payload = `${salt}:${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(payload);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return bytesToHex(new Uint8Array(digest));
  }
  // Safe fallback only when Web Crypto subtle is unavailable in insecure contexts
  let hash = 2166136261;
  for (let i = 0; i < payload.length; i += 1) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function loadUsers(): StoredUserRecord[] {
  try {
    const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StoredUserRecord =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as StoredUserRecord).id === 'string' &&
        typeof (item as StoredUserRecord).email === 'string' &&
        typeof (item as StoredUserRecord).salt === 'string' &&
        typeof (item as StoredUserRecord).passwordHash === 'string',
    );
  } catch {
    return [];
  }
}

function saveUsers(users: StoredUserRecord[]): void {
  try {
    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota / sandbox errors
  }
}

function loadSession(): AuthSession | null {
  try {
    const localRaw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (localRaw) {
      const parsed = JSON.parse(localRaw) as Partial<AuthSession>;
      if (parsed && typeof parsed.userId === 'string' && typeof parsed.name === 'string') {
        return {
          userId: parsed.userId,
          name: parsed.name,
          email: parsed.email ?? '',
          role: parsed.role ?? 'ops-engineer',
          isGuest: Boolean(parsed.isGuest),
          rememberMe: true,
          signedInAt: parsed.signedInAt ?? new Date().toISOString(),
        };
      }
    }
  } catch {
    // Ignore storage read error
  }

  try {
    const sessionRaw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (sessionRaw) {
      const parsed = JSON.parse(sessionRaw) as Partial<AuthSession>;
      if (parsed && typeof parsed.userId === 'string' && typeof parsed.name === 'string') {
        return {
          userId: parsed.userId,
          name: parsed.name,
          email: parsed.email ?? '',
          role: parsed.role ?? 'ops-engineer',
          isGuest: Boolean(parsed.isGuest),
          rememberMe: false,
          signedInAt: parsed.signedInAt ?? new Date().toISOString(),
        };
      }
    }
  } catch {
    // Ignore storage read error
  }

  return null;
}

function persistSession(session: AuthSession | null): void {
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore
  }
  try {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore
  }

  if (!session) return;

  const serialized = JSON.stringify(session);
  if (session.rememberMe && !session.isGuest) {
    try {
      window.localStorage.setItem(SESSION_STORAGE_KEY, serialized);
    } catch {
      // Ignore
    }
  } else {
    try {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, serialized);
    } catch {
      // Ignore
    }
  }
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthState {
  session: AuthSession | null;
  redirectAfterLogin: string | null;
  setRedirectAfterLogin: (path: string | null) => void;
  signIn: (email: string, password: string, rememberMe: boolean) => Promise<AuthResult>;
  signUp: (payload: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    rememberMe: boolean;
  }) => Promise<AuthResult>;
  signOut: () => void;
  continueAsGuest: (role?: UserRole) => void;
  deleteAccount: (userId?: string) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: loadSession(),
  redirectAfterLogin: null,
  setRedirectAfterLogin: (path) => set({ redirectAfterLogin: path }),

  signIn: async (email, password, rememberMe) => {
    const normalizedEmail = email.trim().toLowerCase();
    const users = loadUsers();
    let user = users.find((u) => u.email.toLowerCase() === normalizedEmail);

    // Lazily provision demo user with salted SHA-256 hash when signing in with demo preset
    if (!user) {
      const demoSeed = DEMO_ACCOUNT_SEEDS.find(
        (d) => d.email.toLowerCase() === normalizedEmail,
      );
      if (demoSeed && password === demoSeed.password) {
        const salt = generateSaltHex();
        const passwordHash = await hashPasswordWithSalt(demoSeed.password, salt);
        user = {
          id: demoSeed.id,
          name: demoSeed.name,
          email: demoSeed.email,
          role: demoSeed.role,
          salt,
          passwordHash,
          createdAt: new Date().toISOString(),
        };
        saveUsers([...users, user]);
      }
    }

    if (!user) {
      return { ok: false, error: 'No account found for that email on this device.' };
    }

    const candidateHash = await hashPasswordWithSalt(password, user.salt);
    if (candidateHash !== user.passwordHash) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }

    const session: AuthSession = {
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isGuest: false,
      rememberMe,
      signedInAt: new Date().toISOString(),
    };
    persistSession(session);
    restoreUserMemory(session, { freshSignIn: true });
    set({ session });
    return { ok: true };
  },

  signUp: async ({ name, email, password, role, rememberMe }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const users = loadUsers();

    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: 'An account with this email already exists on this device.' };
    }

    const salt = generateSaltHex();
    const passwordHash = await hashPasswordWithSalt(password, salt);
    const newUser: StoredUserRecord = {
      id: `user-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim(),
      email: normalizedEmail,
      role,
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    saveUsers([...users, newUser]);

    const session: AuthSession = {
      userId: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      isGuest: false,
      rememberMe,
      signedInAt: new Date().toISOString(),
    };
    persistSession(session);
    restoreUserMemory(session, { freshSignIn: true });
    set({ session });
    return { ok: true };
  },

  signOut: () => {
    persistSession(null);
    clearActiveUserMemory();
    set({ session: null });
  },

  continueAsGuest: (role = 'ops-engineer') => {
    const session: AuthSession = {
      userId: 'guest',
      name: 'Guest Operator',
      email: 'guest@webmorph.local',
      role,
      isGuest: true,
      rememberMe: false,
      signedInAt: new Date().toISOString(),
    };
    persistSession(session);
    restoreUserMemory(session, { freshSignIn: true });
    set({ session });
  },

  deleteAccount: (targetUserId) => {
    const current = get().session;
    const idToDelete = targetUserId ?? current?.userId;
    if (!idToDelete || idToDelete === 'guest') {
      persistSession(null);
      clearActiveUserMemory();
      set({ session: null });
      return;
    }

    const remaining = loadUsers().filter((u) => u.id !== idToDelete);
    saveUsers(remaining);
    deleteUserMemory(idToDelete);

    if (current?.userId === idToDelete) {
      persistSession(null);
      clearActiveUserMemory();
      set({ session: null });
    }
  },
}));

const initialSession = useAuthStore.getState().session;
if (initialSession) {
  restoreUserMemory(initialSession, { freshSignIn: false });
}
