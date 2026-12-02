import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  Transaction,
  Commitment,
  Goal,
  FinancialProfile,
  Achievement,
  UserAchievement,
  UserProfile,
  GoalMilestone,
  GoalNotification,
} from '../types';
import { DEFAULT_ACHIEVEMENTS } from '../lib/defaultAchievements';
import { db, auth, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  getGapiPrewarmStatus,
  isGisReady,
  markGapiFailed,
  signInWithGoogleGIS,
} from '../lib/googleAuth';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { isCEO } from '../config';

interface UserType {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface FinanceContextType {
  user: UserType | null;
  userProfile: UserProfile | null;
  isAuthenticating: boolean;
  signInWithGoogle: (method?: 'auto' | 'popup' | 'gis') => Promise<void>;
  signOut: () => Promise<void>;
  transactions: Transaction[];
  allTransactionsUnfiltered: Transaction[];
  commitments: Commitment[];
  goals: Goal[];
  addTransaction: (tx: Transaction) => Promise<void>;
  updateTransaction: (tx: Transaction) => Promise<void>;
  removeTransaction: (id: string) => Promise<void>;
  addCommitment: (commitment: Commitment) => Promise<void>;
  updateCommitment: (commitment: Commitment) => Promise<void>;
  removeCommitment: (id: string) => Promise<void>;
  addGoal: (goal: Goal) => Promise<void>;
  updateGoal: (goal: Goal) => Promise<void>;
  removeGoal: (id: string) => Promise<void>;
  setActiveMemberId: (id: string) => void;
  profile: FinancialProfile;
  updateUserProfile: (updates: Partial<UserProfile>) => Promise<void>;
  achievements: Achievement[];
  userAchievements: UserAchievement[];
  xp: number;
  level: number;
  levelTitle: string;
  checkAchievements: () => Promise<void>;
  recentUnlocks: Achievement[];
  dismissUnlockNotification: (id: string) => void;
  soundsEnabled: boolean;
  setSoundsEnabled: (enabled: boolean) => Promise<void>;
  triggerPositiveFeedback: (
    type: 'income' | 'received' | 'salary' | 'deposit' | 'investment' | 'goal_completed',
    details: { amount?: number; name?: string },
    skipSound?: boolean
  ) => void;
  activeFeedback: {
    type: 'income' | 'received' | 'salary' | 'deposit' | 'investment' | 'goal_completed';
    amount?: number;
    name?: string;
    id: string;
  } | null;
  dismissFeedback: () => void;
  goalNotifications: GoalNotification[];
  dismissGoalNotification: (id: string) => void;
  resetProductionData: () => Promise<void>;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

const safeGenerateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
};

const sanitizeId = (rawId: string): string => {
  const cleaned = (rawId || '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned || safeGenerateId();
};

const toIsoString = (val: unknown): string => {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (typeof (val as { toDate?: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
};

const playCashRegisterSound = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const startTime = ctx.currentTime;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, startTime);
    masterGain.gain.linearRampToValueAtTime(0.12, startTime + 0.015);
    masterGain.gain.setValueAtTime(0.12, startTime + 0.08);
    masterGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.75);
    masterGain.connect(ctx.destination);

    const rollStart = startTime;
    for (let i = 0; i < 4; i++) {
      const clickTime = rollStart + i * 0.015;
      const clickGain = ctx.createGain();
      clickGain.gain.setValueAtTime(0.04, clickTime);
      clickGain.gain.exponentialRampToValueAtTime(0.001, clickTime + 0.01);
      clickGain.connect(masterGain);

      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(4000 + i * 800, clickTime);
      osc.connect(clickGain);
      osc.start(clickTime);
      osc.stop(clickTime + 0.01);
    }

    const ringStart = startTime + 0.04;
    const freqs = [1046.5, 1318.51, 1567.98, 2093.0];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ringStart);

      const duration = 0.65 - idx * 0.05;
      gain.gain.setValueAtTime(0, ringStart);
      gain.gain.linearRampToValueAtTime(0.05, ringStart + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, ringStart + duration);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(ringStart);
      osc.stop(ringStart + duration);
    });

    const springOsc = ctx.createOscillator();
    const springGain = ctx.createGain();
    springOsc.type = 'triangle';
    springOsc.frequency.setValueAtTime(150, startTime + 0.02);
    springOsc.frequency.exponentialRampToValueAtTime(50, startTime + 0.12);
    springGain.gain.setValueAtTime(0, startTime + 0.02);
    springGain.gain.linearRampToValueAtTime(0.03, startTime + 0.04);
    springGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);
    springOsc.connect(springGain);
    springGain.connect(masterGain);
    springOsc.start(startTime + 0.02);
    springOsc.stop(startTime + 0.15);
  } catch (e) {
    console.warn('Web Audio playback failed:', e);
  }
};

function sanitizeTransactionPayload(tx: Transaction, userId: string, isCreate: boolean) {
  const id = sanitizeId(tx.id);
  const payload: Record<string, unknown> = {
    id,
    userId,
    type: tx.type === 'income' ? 'income' : 'expense',
    description: (tx.description || 'Movimentação').trim().slice(0, 300),
    category: (tx.category || 'Outros').trim().slice(0, 100),
    amount: Math.max(0, Number(tx.amount) || 0),
    date: (tx.date || new Date().toISOString().split('T')[0]).slice(0, 32),
    isRecurring: Boolean(tx.isRecurring),
    updatedAt: serverTimestamp(),
  };

  if (isCreate) {
    payload.createdAt = serverTimestamp();
    payload.createdBy = (tx.createdBy || userId).slice(0, 128);
  }
  if (tx.frequency) payload.frequency = tx.frequency;
  if (tx.status) payload.status = tx.status;
  if (tx.notes !== undefined) payload.notes = tx.notes ? tx.notes.slice(0, 1000) : null;
  if (tx.paymentMethod !== undefined) {
    payload.paymentMethod = tx.paymentMethod ? tx.paymentMethod.slice(0, 100) : null;
  }

  return payload;
}

function sanitizeCommitmentPayload(c: Commitment, userId: string, isCreate: boolean) {
  const id = sanitizeId(c.id);
  const payload: Record<string, unknown> = {
    id,
    userId,
    name: (c.name || 'Compromisso').trim().slice(0, 200),
    totalAmount: Math.max(0, Number(c.totalAmount) || 0),
    monthlyAmount: Math.max(0, Number(c.monthlyAmount) || 0),
    installments: Math.max(1, Number(c.installments) || 1),
    installmentsPaid: Math.max(0, Number(c.installmentsPaid) || 0),
    dueDate: (c.dueDate || new Date().toISOString().split('T')[0]).slice(0, 32),
    updatedAt: serverTimestamp(),
  };

  if (isCreate) {
    payload.createdAt = serverTimestamp();
  }
  if (c.status) payload.status = c.status;
  if (c.notes !== undefined) payload.notes = c.notes ? c.notes.slice(0, 1000) : null;
  if (c.paymentMethod !== undefined) {
    payload.paymentMethod = c.paymentMethod ? c.paymentMethod.slice(0, 100) : null;
  }

  return payload;
}

function sanitizeGoalPayload(g: Goal, userId: string, isCreate: boolean) {
  const id = sanitizeId(g.id);
  const payload: Record<string, unknown> = {
    id,
    userId,
    name: (g.name || 'Meta').trim().slice(0, 200),
    priority: g.priority || 'medium',
    updatedAt: serverTimestamp(),
  };

  if (isCreate) {
    payload.createdAt = serverTimestamp();
  }
  if (g.targetAmount !== undefined && g.targetAmount !== null) {
    payload.targetAmount = Math.max(0, Number(g.targetAmount) || 0);
  } else {
    payload.targetAmount = null;
  }
  if (g.originalTargetAmount !== undefined && g.originalTargetAmount !== null) {
    payload.originalTargetAmount = Math.max(0, Number(g.originalTargetAmount) || 0);
  } else {
    payload.originalTargetAmount = null;
  }
  if (g.targetDate !== undefined) {
    payload.targetDate = g.targetDate ? g.targetDate.slice(0, 32) : null;
  }
  if (g.method) payload.method = g.method;
  if (g.strategy) payload.strategy = g.strategy;
  if (Array.isArray(g.contributions)) {
    payload.contributions = g.contributions.slice(0, 200).map((c) => ({
      memberName: String(c.memberName || 'Membro').slice(0, 120),
      amount: Number(c.amount) || 0,
    }));
  }
  if (Array.isArray(g.deposits)) {
    payload.deposits = g.deposits.slice(0, 3000).map((d) => ({
      id: sanitizeId(String(d.id || safeGenerateId())),
      value: Number(d.value) || 0,
      deposited: Boolean(d.deposited),
    }));
  }
  if (g.imageUrl !== undefined) {
    payload.imageUrl = g.imageUrl && g.imageUrl.length <= 500000 ? g.imageUrl : null;
  }

  return payload;
}

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserType | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  const [soundsEnabled, setSoundsEnabledState] = useState<boolean>(() => {
    const cached = localStorage.getItem('finance_sounds_enabled');
    return cached !== 'false';
  });

  const [activeFeedback, setActiveFeedback] = useState<{
    type: 'income' | 'received' | 'salary' | 'deposit' | 'investment' | 'goal_completed';
    amount?: number;
    name?: string;
    id: string;
  } | null>(null);

  const [goalNotifications, setGoalNotifications] = useState<GoalNotification[]>([]);
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const [commitments, setCommitments] = useState<Commitment[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [activeDays, setActiveDays] = useState<string[]>([]);
  const [activeMemberId, setActiveMemberId] = useState<string>('');

  const [achievements] = useState<Achievement[]>(DEFAULT_ACHIEVEMENTS);
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>([]);
  const [recentUnlocks, setRecentUnlocks] = useState<Achievement[]>([]);

  // Refs to track latest state for achievement evaluation without race conditions
  const isCheckingAchievementsRef = useRef(false);

  const triggerPositiveFeedback = (
    type: 'income' | 'received' | 'salary' | 'deposit' | 'investment' | 'goal_completed',
    details: { amount?: number; name?: string },
    skipSound = false
  ) => {
    if (soundsEnabled && !skipSound) {
      playCashRegisterSound();
    }
    const id = safeGenerateId();
    setActiveFeedback({
      type,
      amount: details.amount,
      name: details.name,
      id,
    });
  };

  const dismissFeedback = () => {
    setActiveFeedback(null);
  };

  const dismissGoalNotification = (id: string) => {
    setGoalNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const triggerGoalNotification = (data: Omit<GoalNotification, 'id' | 'createdAt'>) => {
    const id = safeGenerateId();
    const notification: GoalNotification = {
      ...data,
      id,
      createdAt: Date.now(),
    };
    setGoalNotifications((prev) => [...prev, notification]);
    setTimeout(() => {
      setGoalNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 6000);
  };

  useEffect(() => {
    if (activeFeedback) {
      const timer = setTimeout(() => {
        dismissFeedback();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [activeFeedback?.id]);

  // Clear legacy localStorage finance keys so old browser test data does not overwrite clean Firestore state
  const clearLegacyLocalData = () => {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (
          key &&
          (key.startsWith('finance_transactions_') ||
            key.startsWith('finance_commitments_') ||
            key.startsWith('finance_goals_') ||
            key.startsWith('finance_user_achievements_') ||
            key.startsWith('finance_active_days_') ||
            key.startsWith('finance_migrated_to_firestore_') ||
            key === 'finance_profile' ||
            key === 'finance_goals')
        ) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    } catch {
      // ignore storage errors
    }
  };

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setUserProfile(null);
        setAllTransactions([]);
        setCommitments([]);
        setGoals([]);
        setUserAchievements([]);
        setActiveDays([]);
        setIsDataLoaded(false);
        setIsAuthenticating(false);
        return;
      }

      const uid = firebaseUser.uid;
      const email = (firebaseUser.email || '').toLowerCase();
      const displayName = (firebaseUser.displayName || email.split('@')[0] || 'Usuário').slice(0, 120);
      const todayStr = new Date().toISOString().split('T')[0];
      const userDocPath = `users/${uid}`;
      const userDocRef = doc(db, 'users', uid);

      try {
        const snap = await getDoc(userDocRef);
        let profileData: UserProfile;
        let currentActiveDays: string[] = [todayStr];
        let currentSounds = true;

        if (!snap.exists()) {
          const initialRole: 'admin' | 'user' = isCEO(email) ? 'admin' : 'user';
          currentActiveDays = [todayStr];

          await setDoc(userDocRef, {
            id: uid,
            email,
            name: displayName,
            active_plan: 'free',
            role: initialRole,
            plan_expires_at: null,
            subscription_status: 'expired',
            soundsEnabled: true,
            activeDays: currentActiveDays,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          profileData = {
            id: uid,
            email,
            name: displayName,
            active_plan: 'free',
            role: initialRole,
            plan_expires_at: null,
            subscription_status: 'expired',
          };
        } else {
          const raw = snap.data();
          const storedDays: string[] = Array.isArray(raw.activeDays) ? raw.activeDays : [];
          currentActiveDays = storedDays.includes(todayStr)
            ? storedDays
            : [...storedDays, todayStr].slice(-5000);

          if (!storedDays.includes(todayStr)) {
            await updateDoc(userDocRef, {
              activeDays: currentActiveDays,
              updatedAt: serverTimestamp(),
            });
          }

          currentSounds = raw.soundsEnabled !== false;
          profileData = {
            id: uid,
            email: raw.email || email,
            name: raw.name || displayName,
            active_plan: raw.active_plan === 'premium' ? 'premium' : 'free',
            role: raw.role === 'admin' || isCEO(email) ? 'admin' : 'user',
            plan_expires_at: raw.plan_expires_at || null,
            subscription_status: raw.subscription_status || 'expired',
          };
        }

        clearLegacyLocalData();

        setSoundsEnabledState(currentSounds);
        localStorage.setItem('finance_sounds_enabled', String(currentSounds));
        setActiveDays(currentActiveDays);
        setActiveMemberId(uid);
        setUserProfile(profileData);
        setUser({
          id: uid,
          email: profileData.email,
          name: profileData.name,
          role: profileData.role,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, userDocPath);
      } finally {
        setIsAuthenticating(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Subscribe to real-time Firestore collections once authenticated
  useEffect(() => {
    if (!user?.id || !auth.currentUser) {
      setIsDataLoaded(false);
      return;
    }

    const uid = user.id;
    let txReady = false;
    let cmReady = false;
    let glReady = false;
    let uaReady = false;

    const markReady = () => {
      if (txReady && cmReady && glReady && uaReady) {
        setIsDataLoaded(true);
      }
    };

    const txPath = `users/${uid}/transactions`;
    const unsubTx = onSnapshot(
      query(collection(db, 'users', uid, 'transactions'), where('userId', '==', uid)),
      (snapshot) => {
        const items: Transaction[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            type: data.type,
            description: data.description,
            category: data.category,
            amount: Number(data.amount) || 0,
            date: data.date,
            isRecurring: Boolean(data.isRecurring),
            createdAt: toIsoString(data.createdAt),
            frequency: data.frequency || undefined,
            status: data.status || undefined,
            notes: data.notes || undefined,
            paymentMethod: data.paymentMethod || undefined,
            createdBy: data.createdBy || uid,
          };
        });
        setAllTransactions(items);
        txReady = true;
        markReady();
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, txPath);
      }
    );

    const cmPath = `users/${uid}/commitments`;
    const unsubCm = onSnapshot(
      query(collection(db, 'users', uid, 'commitments'), where('userId', '==', uid)),
      (snapshot) => {
        const items: Commitment[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: data.name,
            totalAmount: Number(data.totalAmount) || 0,
            monthlyAmount: Number(data.monthlyAmount) || 0,
            installments: Number(data.installments) || 1,
            installmentsPaid: Number(data.installmentsPaid) || 0,
            dueDate: data.dueDate,
            createdAt: toIsoString(data.createdAt),
            status: data.status || undefined,
            notes: data.notes || undefined,
            paymentMethod: data.paymentMethod || undefined,
          };
        });
        setCommitments(items);
        cmReady = true;
        markReady();
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, cmPath);
      }
    );

    const glPath = `users/${uid}/goals`;
    const unsubGl = onSnapshot(
      query(collection(db, 'users', uid, 'goals'), where('userId', '==', uid)),
      (snapshot) => {
        const items: Goal[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: data.name,
            targetAmount: data.targetAmount !== null && data.targetAmount !== undefined ? Number(data.targetAmount) : undefined,
            originalTargetAmount:
              data.originalTargetAmount !== null && data.originalTargetAmount !== undefined
                ? Number(data.originalTargetAmount)
                : undefined,
            targetDate: data.targetDate || undefined,
            priority: data.priority || 'medium',
            createdAt: toIsoString(data.createdAt),
            contributions: Array.isArray(data.contributions) ? data.contributions : undefined,
            method: data.method || undefined,
            strategy: data.strategy || undefined,
            deposits: Array.isArray(data.deposits) ? data.deposits : undefined,
            imageUrl: data.imageUrl || undefined,
          };
        });
        setGoals(items);
        glReady = true;
        markReady();
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, glPath);
      }
    );

    const uaPath = `users/${uid}/userAchievements`;
    const unsubUa = onSnapshot(
      query(collection(db, 'users', uid, 'userAchievements'), where('userId', '==', uid)),
      (snapshot) => {
        const items: UserAchievement[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userId: data.userId,
            achievementId: data.achievementId,
            progress: Number(data.progress) || 0,
            unlockedAt: data.unlockedAt || null,
          };
        });
        setUserAchievements(items);
        uaReady = true;
        markReady();
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, uaPath);
      }
    );

    return () => {
      unsubTx();
      unsubCm();
      unsubGl();
      unsubUa();
    };
  }, [user?.id]);

  const updateUserProfile = async (updates: Partial<UserProfile>) => {
    if (!userProfile || !user) return;
    const updated = { ...userProfile, ...updates };
    setUserProfile(updated);

    const userDocPath = `users/${user.id}`;
    const userDocRef = doc(db, 'users', user.id);
    const firestoreUpdates: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (updates.name !== undefined) {
      firestoreUpdates.name = (updates.name || 'Usuário').trim().slice(0, 120);
    }
    if (updates.active_plan !== undefined && isCEO(user.email)) {
      firestoreUpdates.active_plan = updates.active_plan;
    }
    if (updates.subscription_status !== undefined && isCEO(user.email)) {
      firestoreUpdates.subscription_status = updates.subscription_status;
    }
    if (updates.plan_expires_at !== undefined && isCEO(user.email)) {
      firestoreUpdates.plan_expires_at = updates.plan_expires_at;
    }

    try {
      await updateDoc(userDocRef, firestoreUpdates);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, userDocPath);
    }
  };

  const setSoundsEnabled = async (enabled: boolean) => {
    setSoundsEnabledState(enabled);
    localStorage.setItem('finance_sounds_enabled', String(enabled));
    if (user) {
      const userDocPath = `users/${user.id}`;
      try {
        await updateDoc(doc(db, 'users', user.id), {
          soundsEnabled: Boolean(enabled),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, userDocPath);
      }
    }
  };

  const xp = userAchievements
    .filter((ua) => ua.unlockedAt)
    .reduce((sum, ua) => {
      const match = achievements.find((a) => a.id === ua.achievementId);
      return sum + (match?.xpReward || 0);
    }, 0);

  const level = Math.floor(xp / 500) + 1;

  const getLevelTitle = (lvl: number) => {
    if (lvl <= 3) return 'Bronze';
    if (lvl <= 6) return 'Prata';
    if (lvl <= 9) return 'Ouro';
    return 'Diamante';
  };

  const levelTier = getLevelTitle(level);
  const levelTitle = `Organizador Financeiro ${levelTier} (Nível ${level})`;

  const dismissUnlockNotification = (id: string) => {
    setRecentUnlocks((prev) => prev.filter((x) => x.id !== id));
  };

  const checkAchievements = async () => {
    if (!user || !isDataLoaded || isCheckingAchievementsRef.current) return;
    isCheckingAchievementsRef.current = true;

    try {
      const activeDaysCount = Math.max(1, activeDays.length);
      const incomeTxs = allTransactions.filter((t) => t.type === 'income');
      const expenseTxs = allTransactions.filter((t) => t.type === 'expense');
      const totalGoals = goals.length;
      const totalCms = commitments.length;

      const totalContributionsCount = goals.reduce((sum, g) => {
        const contribCount = g.contributions?.length || 0;
        const depositCount = g.deposits?.filter((d) => d.deposited).length || 0;
        return sum + contribCount + depositCount;
      }, 0);

      let maxGoalPercentage = 0;
      let completedGoalsCount = 0;
      goals.forEach((g) => {
        const target = g.targetAmount || 0;
        if (target > 0) {
          const contribSum = g.contributions?.reduce((sum, c) => sum + c.amount, 0) || 0;
          const depositSum =
            g.deposits?.filter((d) => d.deposited).reduce((sum, d) => sum + d.value, 0) || 0;
          const current = contribSum + depositSum;
          const pct = (current / target) * 100;
          if (pct > maxGoalPercentage) maxGoalPercentage = pct;
          if (pct >= 100) completedGoalsCount++;
        }
      });

      const installmentsPaidTotal = commitments.reduce(
        (sum, c) => sum + (c.installmentsPaid || 0),
        0
      );
      const fullyPaidCmsCount = commitments.filter(
        (c) => c.installmentsPaid >= c.installments
      ).length;
      const activeCommitmentsCount = commitments.filter(
        (c) => c.installmentsPaid < c.installments
      ).length;

      const monthlyBalances: { [key: string]: { income: number; expense: number } } = {};
      allTransactions.forEach((t) => {
        if (t.status === 'cancelled') return;
        const key = t.date.substring(0, 7);
        if (!monthlyBalances[key]) {
          monthlyBalances[key] = { income: 0, expense: 0 };
        }
        if (t.type === 'income') {
          monthlyBalances[key].income += t.amount;
        } else {
          monthlyBalances[key].expense += t.amount;
        }
      });
      const monthlyCommitmentValue = commitments
        .filter((c) => c.status !== 'cancelled')
        .reduce((sum, c) => sum + c.monthlyAmount, 0);

      Object.keys(monthlyBalances).forEach((key) => {
        monthlyBalances[key].expense += monthlyCommitmentValue;
      });

      const positiveMonthsCount = Object.values(monthlyBalances).filter(
        (b) => b.income > b.expense
      ).length;

      const evaluations: { [id: string]: { progress: number; isUnlocked: boolean } } = {
        first_login: { progress: 1, isUnlocked: true },
        first_income: { progress: incomeTxs.length, isUnlocked: incomeTxs.length >= 1 },
        first_expense: { progress: expenseTxs.length, isUnlocked: expenseTxs.length >= 1 },
        first_commitment: { progress: totalCms, isUnlocked: totalCms >= 1 },
        first_goal: { progress: totalGoals, isUnlocked: totalGoals >= 1 },

        active_7_days: { progress: activeDaysCount, isUnlocked: activeDaysCount >= 7 },
        active_30_days: { progress: activeDaysCount, isUnlocked: activeDaysCount >= 30 },
        active_90_days: { progress: activeDaysCount, isUnlocked: activeDaysCount >= 90 },
        active_180_days: { progress: activeDaysCount, isUnlocked: activeDaysCount >= 180 },
        active_365_days: { progress: activeDaysCount, isUnlocked: activeDaysCount >= 365 },

        pos_months_1: { progress: positiveMonthsCount, isUnlocked: positiveMonthsCount >= 1 },
        pos_months_3: { progress: positiveMonthsCount, isUnlocked: positiveMonthsCount >= 3 },
        pos_months_6: { progress: positiveMonthsCount, isUnlocked: positiveMonthsCount >= 6 },
        pos_months_12: { progress: positiveMonthsCount, isUnlocked: positiveMonthsCount >= 12 },

        first_contribution: {
          progress: totalContributionsCount,
          isUnlocked: totalContributionsCount >= 1,
        },
        goal_50_percent: {
          progress: Math.min(100, Math.round(maxGoalPercentage)),
          isUnlocked: maxGoalPercentage >= 50,
        },
        goal_completed_1: {
          progress: completedGoalsCount,
          isUnlocked: completedGoalsCount >= 1,
        },
        goal_completed_5: {
          progress: completedGoalsCount,
          isUnlocked: completedGoalsCount >= 5,
        },

        commitment_paid_1: {
          progress: installmentsPaidTotal,
          isUnlocked: installmentsPaidTotal >= 1,
        },
        commitment_completed_1: {
          progress: fullyPaidCmsCount,
          isUnlocked: fullyPaidCmsCount >= 1,
        },
        commitment_reduction_25: {
          progress: fullyPaidCmsCount >= 1 ? 25 : 0,
          isUnlocked: fullyPaidCmsCount >= 1,
        },
        commitment_reduction_50: {
          progress: fullyPaidCmsCount >= 2 ? 50 : 0,
          isUnlocked: fullyPaidCmsCount >= 2,
        },
        commitment_no_delays: {
          progress:
            commitments.length > 0 && commitments.every((c) => c.status !== 'pending') ? 1 : 0,
          isUnlocked:
            commitments.length > 0 && commitments.every((c) => c.status !== 'pending'),
        },
        commitment_zero_active: {
          progress: totalCms > 0 && activeCommitmentsCount === 0 ? 1 : 0,
          isUnlocked: totalCms > 0 && activeCommitmentsCount === 0,
        },
      };

      const existingMap = new Map<string, UserAchievement>();
      userAchievements.forEach((ua) => existingMap.set(ua.achievementId, ua));

      const newlyUnlockedAchievements: Achievement[] = [];
      const batch = writeBatch(db);
      let hasChanges = false;

      for (const ach of achievements) {
        const evalData = evaluations[ach.id] || { progress: 0, isUnlocked: false };
        const existingUa = existingMap.get(ach.id);
        const wasUnlockedBefore = Boolean(existingUa?.unlockedAt);
        const isNowUnlocked = evalData.isUnlocked;

        let unlockedAt: string | null = existingUa?.unlockedAt || null;
        if (!wasUnlockedBefore && isNowUnlocked) {
          unlockedAt = new Date().toISOString();
          newlyUnlockedAchievements.push(ach);
        }

        // Preserve highest progress / never regress an unlocked achievement
        const nextProgress = wasUnlockedBefore
          ? Math.max(existingUa?.progress || 0, evalData.progress)
          : evalData.progress;

        const needsWrite =
          !existingUa
            ? nextProgress > 0 || unlockedAt !== null
            : existingUa.progress !== nextProgress ||
              (!existingUa.unlockedAt && unlockedAt !== null);

        if (needsWrite) {
          const docId = sanitizeId(ach.id);
          const ref = doc(db, 'users', user.id, 'userAchievements', docId);
          if (!existingUa) {
            batch.set(ref, {
              id: docId,
              userId: user.id,
              achievementId: docId,
              progress: nextProgress,
              unlockedAt,
              updatedAt: serverTimestamp(),
            });
          } else {
            batch.update(ref, {
              progress: nextProgress,
              unlockedAt,
              updatedAt: serverTimestamp(),
            });
          }
          hasChanges = true;
        }
      }

      if (hasChanges) {
        await batch.commit();
      }

      if (newlyUnlockedAchievements.length > 0) {
        setRecentUnlocks((prev) => [...prev, ...newlyUnlockedAchievements]);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.id}/userAchievements`);
    } finally {
      isCheckingAchievementsRef.current = false;
    }
  };

  // Re-evaluate achievements whenever loaded Firestore data changes
  const totalGoalDepositsSignature = goals
    .map(
      (g) =>
        `${g.id}:${g.deposits?.filter((d) => d.deposited).length || 0}:${g.contributions?.length || 0}`
    )
    .join('|');
  const totalCommitmentsPaidSignature = commitments
    .map((c) => `${c.id}:${c.installmentsPaid}:${c.status || ''}`)
    .join('|');

  useEffect(() => {
    if (user?.id && isDataLoaded) {
      const timer = setTimeout(() => {
        checkAchievements();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [
    isDataLoaded,
    user?.id,
    allTransactions.length,
    commitments.length,
    goals.length,
    activeDays.length,
    totalGoalDepositsSignature,
    totalCommitmentsPaidSignature,
  ]);

  const signInWithGoogle = async (method: 'auto' | 'popup' | 'gis' = 'auto') => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      const offlineError = new Error(
        'Sem conexão com a internet. Verifique sua rede e tente novamente.'
      ) as Error & { code?: string };
      offlineError.code = 'auth/network-request-failed';
      throw offlineError;
    }

    if (method === 'gis' || (method === 'auto' && getGapiPrewarmStatus() === 'failed' && isGisReady())) {
      await signInWithGoogleGIS();
      return;
    }

    const startedAt = Date.now();
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      const code = err?.code || '';
      if (
        method === 'auto' &&
        (code === 'auth/network-request-failed' || code === 'auth/internal-error')
      ) {
        markGapiFailed();
        const elapsed = Date.now() - startedAt;
        if (elapsed < 1500 && isGisReady()) {
          await signInWithGoogleGIS();
          return;
        }
      }
      throw err;
    }
  };

  const signOut = async () => {
    // Only ends the active auth session; never deletes user records from Firestore!
    await firebaseSignOut(auth);
  };

  const transactions = allTransactions.filter((t) => {
    if (t.privacy === 'private') {
      const creator = t.createdBy || user?.id || '';
      return creator === activeMemberId;
    }
    return true;
  });

  const computeProfile = (): FinancialProfile => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthlyTransactions = transactions.filter((t) => {
      if (t.status === 'cancelled') return false;
      const d = new Date(t.date);
      return (d.getMonth() === currentMonth && d.getFullYear() === currentYear) || t.isRecurring;
    });

    const income = monthlyTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenseTransactions = monthlyTransactions.filter((t) => t.type === 'expense');

    const fixedExpensesTx = expenseTransactions
      .filter((t) => t.isRecurring)
      .reduce((sum, t) => sum + t.amount, 0);

    const variableExpensesTx = expenseTransactions
      .filter((t) => !t.isRecurring)
      .reduce((sum, t) => sum + t.amount, 0);

    const commitmentsMonthly = commitments
      .filter((c) => c.status !== 'cancelled')
      .reduce((sum, c) => sum + c.monthlyAmount, 0);

    return {
      income,
      fixedExpenses: fixedExpensesTx + commitmentsMonthly,
      variableExpenses: variableExpensesTx,
    };
  };

  const profile = computeProfile();

  const addTransaction = async (tx: Transaction) => {
    if (!user) return;
    const cleanId = sanitizeId(tx.id);
    const cleanTx: Transaction = {
      ...tx,
      id: cleanId,
      createdBy: tx.createdBy || user.id,
    };

    if (soundsEnabled) {
      playCashRegisterSound();
    }

    if (cleanTx.type === 'income') {
      const desc = cleanTx.description.toLowerCase();
      const cat = cleanTx.category.toLowerCase();
      if (
        cat === 'salário' ||
        cat === 'salario' ||
        desc.includes('salário') ||
        desc.includes('salario')
      ) {
        triggerPositiveFeedback('salary', { amount: cleanTx.amount, name: cleanTx.description }, true);
      } else if (
        cat === 'depósito' ||
        cat === 'deposito' ||
        desc.includes('depósito') ||
        desc.includes('deposito')
      ) {
        triggerPositiveFeedback('deposit', { amount: cleanTx.amount, name: cleanTx.description }, true);
      } else {
        triggerPositiveFeedback('income', { amount: cleanTx.amount, name: cleanTx.description }, true);
      }
    }

    const path = `users/${user.id}/transactions/${cleanId}`;
    try {
      await setDoc(doc(db, 'users', user.id, 'transactions', cleanId), sanitizeTransactionPayload(cleanTx, user.id, true));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const updateTransaction = async (tx: Transaction) => {
    if (!user) return;
    const cleanId = sanitizeId(tx.id);
    const path = `users/${user.id}/transactions/${cleanId}`;
    try {
      await updateDoc(
        doc(db, 'users', user.id, 'transactions', cleanId),
        sanitizeTransactionPayload({ ...tx, id: cleanId }, user.id, false)
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const removeTransaction = async (id: string) => {
    if (!user) return;
    const cleanId = sanitizeId(id);
    const path = `users/${user.id}/transactions/${cleanId}`;
    try {
      await deleteDoc(doc(db, 'users', user.id, 'transactions', cleanId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const addCommitment = async (c: Commitment) => {
    if (!user) return;
    const cleanId = sanitizeId(c.id);
    const path = `users/${user.id}/commitments/${cleanId}`;
    try {
      await setDoc(
        doc(db, 'users', user.id, 'commitments', cleanId),
        sanitizeCommitmentPayload({ ...c, id: cleanId }, user.id, true)
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const updateCommitment = async (c: Commitment) => {
    if (!user) return;
    const cleanId = sanitizeId(c.id);
    const path = `users/${user.id}/commitments/${cleanId}`;
    try {
      await updateDoc(
        doc(db, 'users', user.id, 'commitments', cleanId),
        sanitizeCommitmentPayload({ ...c, id: cleanId }, user.id, false)
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const removeCommitment = async (id: string) => {
    if (!user) return;
    const cleanId = sanitizeId(id);
    const path = `users/${user.id}/commitments/${cleanId}`;
    try {
      await deleteDoc(doc(db, 'users', user.id, 'commitments', cleanId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const addGoal = async (g: Goal) => {
    if (!user) return;
    const cleanId = sanitizeId(g.id);
    const path = `users/${user.id}/goals/${cleanId}`;
    try {
      await setDoc(
        doc(db, 'users', user.id, 'goals', cleanId),
        sanitizeGoalPayload({ ...g, id: cleanId }, user.id, true)
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const updateGoal = async (g: Goal) => {
    if (!user) return;
    const oldGoal = goals.find((item) => item.id === g.id);

    if (oldGoal) {
      const getGoalCurrentAmount = (goal: Goal) => {
        const contributionsSum = goal.contributions?.reduce((sum, c) => sum + c.amount, 0) || 0;
        const depositsSum =
          goal.deposits?.filter((d) => d.deposited).reduce((sum, d) => sum + d.value, 0) || 0;
        return contributionsSum + depositsSum;
      };

      const prevTotal = getGoalCurrentAmount(oldGoal);
      const nextTotal = getGoalCurrentAmount(g);
      const prevTarget = oldGoal.targetAmount || 0;
      const nextTarget = g.targetAmount || 0;

      const prevPercent = prevTarget > 0 ? (prevTotal / prevTarget) * 100 : 0;
      const nextPercent = nextTarget > 0 ? (nextTotal / nextTarget) * 100 : 0;

      const milestones: GoalMilestone[] = [100, 75, 50];
      const crossedMilestone = milestones.find((m) => prevPercent < m && nextPercent >= m);

      if (crossedMilestone && nextTarget > 0) {
        triggerGoalNotification({
          goalId: g.id,
          goalName: g.name,
          milestone: crossedMilestone,
          progressPercent: Math.min(100, Math.round(nextPercent)),
          currentAmount: nextTotal,
          targetAmount: nextTarget,
        });
      }

      if (nextPercent >= 100 && prevPercent < 100) {
        triggerPositiveFeedback('goal_completed', { name: g.name });
      } else if (nextTotal > prevTotal && !g.deposits?.length) {
        const lastContribution = g.contributions?.[g.contributions.length - 1];
        triggerPositiveFeedback('investment', {
          amount: lastContribution ? lastContribution.amount : nextTotal - prevTotal,
          name: g.name,
        });
      }
    }

    const cleanId = sanitizeId(g.id);
    const path = `users/${user.id}/goals/${cleanId}`;
    try {
      await updateDoc(
        doc(db, 'users', user.id, 'goals', cleanId),
        sanitizeGoalPayload({ ...g, id: cleanId }, user.id, false)
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const removeGoal = async (id: string) => {
    if (!user) return;
    const cleanId = sanitizeId(id);
    const path = `users/${user.id}/goals/${cleanId}`;
    try {
      await deleteDoc(doc(db, 'users', user.id, 'goals', cleanId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const resetProductionData = async () => {
    if (!user) return;
    const uid = user.id;

    try {
      const subcollections = ['transactions', 'commitments', 'goals', 'userAchievements'] as const;
      for (const sub of subcollections) {
        const snap = await getDocs(
          query(collection(db, 'users', uid, sub), where('userId', '==', uid))
        );
        if (!snap.empty) {
          const batch = writeBatch(db);
          snap.docs.forEach((d) => batch.delete(d.ref));
          await batch.commit();
        }
      }
      const todayStr = new Date().toISOString().split('T')[0];
      await updateDoc(doc(db, 'users', uid), {
        activeDays: [todayStr],
        updatedAt: serverTimestamp(),
      });
      clearLegacyLocalData();
      setActiveDays([todayStr]);
      setRecentUnlocks([]);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${uid}`);
    }
  };

  return (
    <FinanceContext.Provider
      value={{
        user,
        userProfile,
        isAuthenticating,
        signInWithGoogle,
        signOut,
        transactions,
        allTransactionsUnfiltered: allTransactions,
        commitments,
        goals,
        addTransaction,
        updateTransaction,
        removeTransaction,
        addCommitment,
        updateCommitment,
        removeCommitment,
        addGoal,
        updateGoal,
        removeGoal,
        setActiveMemberId,
        profile,
        updateUserProfile,
        achievements,
        userAchievements,
        xp,
        level,
        levelTitle,
        checkAchievements,
        recentUnlocks,
        dismissUnlockNotification,
        soundsEnabled,
        setSoundsEnabled,
        triggerPositiveFeedback,
        activeFeedback,
        dismissFeedback,
        goalNotifications,
        dismissGoalNotification,
        resetProductionData,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) throw new Error('useFinance must be used within FinanceProvider');
  return context;
};
