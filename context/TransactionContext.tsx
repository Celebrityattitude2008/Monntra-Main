import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from './AuthContext';

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  createdAt?: unknown;
}

interface TransactionContextType {
  transactions: Transaction[];
  loading: boolean;
  addTransaction: (data: { title: string; amount: number; category: string }) => Promise<void>;
}

const TransactionContext = createContext<TransactionContextType | null>(null);

export function TransactionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      return;
    }
    setLoading(true);
    const q = query(
      collection(db, 'users', user.uid, 'transactions'),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setTransactions(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Transaction)));
        setLoading(false);
      },
      (err) => {
        console.error('Snapshot error:', err);
        setLoading(false);
      }
    );
    return unsub;
  }, [user]);

  async function addTransaction(data: { title: string; amount: number; category: string }): Promise<void> {
    if (!user) return;
    await addDoc(collection(db, 'users', user.uid, 'transactions'), {
      ...data,
      createdAt: serverTimestamp(),
      date: new Date().toLocaleDateString('en-NG', { day: 'numeric', month: 'short' }),
    });
  }

  return (
    <TransactionContext.Provider value={{ transactions, loading, addTransaction }}>
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransactions(): TransactionContextType {
  const ctx = useContext(TransactionContext);
  if (!ctx) throw new Error('useTransactions must be inside TransactionProvider');
  return ctx;
}
