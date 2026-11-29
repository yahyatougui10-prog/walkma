"use client";

import * as React from "react";

export interface User {
  email: string;
  name: string;
  createdAt: string;
}

export interface CompletedWalk {
  routeId: string;
  cityId: string;
  stopsVisited: number;
  totalStops: number;
  steps: number;
  completedAt: string;
}

interface AuthContextValue {
  user: User | null;
  ready: boolean;
  signIn: (email: string, password: string) => Promise<User>;
  signUp: (email: string, password: string) => Promise<User>;
  signOut: () => void;
  completedWalks: CompletedWalk[];
  completeWalk: (walk: Omit<CompletedWalk, "completedAt">) => CompletedWalk;
}

const USER_KEY = "walkma:user";
const WALKS_KEY = "walkma:completed-walks";

const AuthContext = React.createContext<AuthContextValue | null>(null);

function readUser(): User | null {
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

function readWalks(): CompletedWalk[] {
  try {
    const raw = window.localStorage.getItem(WALKS_KEY);
    return raw ? (JSON.parse(raw) as CompletedWalk[]) : [];
  } catch {
    return [];
  }
}

function writeUser(user: User | null) {
  try {
    if (user) window.localStorage.setItem(USER_KEY, JSON.stringify(user));
    else window.localStorage.removeItem(USER_KEY);
  } catch {
    // Storage can be unavailable in private browsing or sandboxed contexts.
  }
}

function writeWalks(walks: CompletedWalk[]) {
  try {
    window.localStorage.setItem(WALKS_KEY, JSON.stringify(walks));
  } catch {
    // Keep in-memory state usable even when persistence fails.
  }
}

function nameFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "wanderer";
  return local
    .split(/[._-]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null);
  const [completedWalks, setCompletedWalks] = React.useState<CompletedWalk[]>(
    [],
  );
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate persisted user state once on mount
    setUser(readUser());
     
    setCompletedWalks(readWalks());
     
    setReady(true);
  }, []);

  const persistWalks = React.useCallback((walks: CompletedWalk[]) => {
    writeWalks(walks);
    setCompletedWalks(walks);
  }, []);

  const signIn = React.useCallback(async (email: string, password: string) => {
    void password;
    const existing = readUser();
    const nextUser: User = {
      email,
      name: nameFromEmail(email),
      createdAt:
        existing?.email === email
          ? existing.createdAt
          : new Date().toISOString(),
    };
    writeUser(nextUser);
    setUser(nextUser);
    return nextUser;
  }, []);

  const signUp = React.useCallback(async (email: string, password: string) => {
    void password;
    const existing = readUser();
    const nextUser: User = {
      email,
      name: nameFromEmail(email),
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    writeUser(nextUser);
    setUser(nextUser);
    return nextUser;
  }, []);

  const signOut = React.useCallback(() => {
    writeUser(null);
    setUser(null);
  }, []);

  const completeWalk = React.useCallback(
    (walk: Omit<CompletedWalk, "completedAt">) => {
      const record: CompletedWalk = {
        ...walk,
        completedAt: new Date().toISOString(),
      };
      persistWalks([record, ...readWalks().filter((w) => w.routeId !== walk.routeId)]);
      return record;
    },
    [persistWalks],
  );

  const value = React.useMemo(
    () => ({
      user,
      ready,
      signIn,
      signUp,
      signOut,
      completedWalks,
      completeWalk,
    }),
    [user, ready, signIn, signUp, signOut, completedWalks, completeWalk],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
