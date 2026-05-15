import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

export interface UserProfile {
  name: string;
  email: string;
  university: string;
  budget: number;
  photoURL: string;
  theme: string;
  notificationsEnabled: boolean;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  firebaseReady: boolean;
  refreshProfile: (uid?: string) => Promise<UserProfile | undefined>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [firebaseReady, setFirebaseReady] = useState(false);

  useEffect(() => {
    if (!auth || typeof (auth as any)._getProvider === 'undefined') {
      console.warn('Firebase Auth not ready — add your FIREBASE_* secrets.');
      setLoading(false);
      return;
    }
    setFirebaseReady(true);
    let unsub: () => void;
    try {
      unsub = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          setUser(firebaseUser);
          try {
            const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
            if (snap.exists()) setProfile(snap.data() as UserProfile);
          } catch (e) {
            console.warn('Profile load error:', e);
          }
        } else {
          setUser(null);
          setProfile(null);
        }
        setLoading(false);
      });
    } catch (e) {
      console.warn('onAuthStateChanged setup failed:', e);
      setLoading(false);
    }
    return () => unsub?.();
  }, []);

  async function refreshProfile(uid?: string): Promise<UserProfile | undefined> {
    const id = uid || user?.uid;
    if (!id || !firebaseReady) return;
    try {
      const snap = await getDoc(doc(db, 'users', id));
      if (snap.exists()) {
        const data = snap.data() as UserProfile;
        setProfile(data);
        return data;
      }
    } catch (e) {
      console.warn('refreshProfile error:', e);
    }
  }

  async function updateProfile(data: Partial<UserProfile>): Promise<void> {
    if (!user || !firebaseReady) return;
    await setDoc(doc(db, 'users', user.uid), data, { merge: true });
    setProfile((prev) => (prev ? { ...prev, ...data } : null));
  }

  async function signOut(): Promise<void> {
    if (!firebaseReady) return;
    await firebaseSignOut(auth);
    setUser(null);
    setProfile(null);
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, firebaseReady, refreshProfile, updateProfile, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
