import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Profile } from "../types";
import {
  loadProfile,
  saveProfile,
  clearProfile,
} from "../services/profileStorage";
type ProfileState = {
  profile: Profile | null;
  loading: boolean;
  error: string | null;
  retry: () => Promise<void>;
  save: (profile: Profile) => Promise<void>;
  logout: () => Promise<void>;
};
const Context = createContext<ProfileState | null>(null);
export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const retry = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProfile(await loadProfile());
    } catch {
      setError(
        "We could not read your saved profile. Retry, or reset the profile on this device.",
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void retry();
  }, [retry]);
  const save = useCallback(async (next: Profile) => {
    const saved = await saveProfile(next);
    setProfile(saved);
  }, []);
  const logout = useCallback(async () => {
    await clearProfile();
    setProfile(null);
    setError(null);
  }, []);
  const value = useMemo(
    () => ({ profile, loading, error, retry, save, logout }),
    [profile, loading, error, retry, save, logout],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useProfile() {
  const value = useContext(Context);
  if (!value) throw new Error("ProfileProvider is missing.");
  return value;
}
