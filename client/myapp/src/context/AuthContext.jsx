import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../utils/firebase";
import { apiRequest } from "../utils/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // `user` is the Firebase login session. `profile` is the matching MongoDB document.
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  // Whenever the Firebase login changes, load (or clear) the MongoDB profile.
  useEffect(() => {
    if (!user) {
      setProfile(null);
      return;
    }

    async function loadProfile() {
      try {
        const data = await apiRequest("/profile/me", {}, true);
        setProfile(data);
      } catch {
        setProfile(null);
      }
    }

    loadProfile();
  }, [user]);

  // Pages call this after changing profile data so the app stays in sync.
  async function refreshProfile() {
    if (!user) return null;
    const data = await apiRequest("/profile/me", {}, true);
    setProfile(data);
    return data;
  }

  return (
    <AuthContext.Provider value={{ user, profile, authLoading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
