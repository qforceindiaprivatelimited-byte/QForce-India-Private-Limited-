import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  SUPER_ADMIN_EMAIL,
} from '../lib/firebase';
import {
  DEFAULT_PLANS,
  generateDocId,
  sanitizeId,
  type BillingCycle,
  type PlanId,
  type SubscriptionPlan,
  type TenantInvite,
  type TenantRecord,
  type UserProfile,
} from '../types/erp';

interface RegisterCompanyPayload {
  companyName: string;
  phone: string;
  city: string;
  state: string;
  address: string;
  psaraLicense: string;
  gstNumber: string;
  planId: PlanId;
  billingCycle: BillingCycle;
}

interface ERPAuthContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  profile: UserProfile | null;
  tenant: TenantRecord | null;
  plans: SubscriptionPlan[];
  pendingInvites: TenantInvite[];
  isSuperAdmin: boolean;
  loadingData: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  registerCompany: (payload: RegisterCompanyPayload) => Promise<void>;
  acceptInvite: (invite: TenantInvite) => Promise<void>;
  setActiveTenant: (tenant: TenantRecord | null) => void;
}

const ERPAuthContext = createContext<ERPAuthContextValue | null>(null);

export function ERPAuthProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [tenant, setTenant] = useState<TenantRecord | null>(null);
  const [plans, setPlans] = useState<SubscriptionPlan[]>(DEFAULT_PLANS);
  const [pendingInvites, setPendingInvites] = useState<TenantInvite[]>([]);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadUserContext = useCallback(async (user: User | null) => {
    if (!user) {
      setProfile(null);
      setTenant(null);
      setPendingInvites([]);
      setIsSuperAdmin(false);
      setPlans(DEFAULT_PLANS);
      return;
    }

    setLoadingData(true);
    setAuthError(null);

    try {
      const verifiedEmail = Boolean(user.emailVerified);
      const emailSuperAdmin =
        verifiedEmail && user.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();

      let superFlag = emailSuperAdmin;
      if (!superFlag && verifiedEmail) {
        try {
          const superSnap = await getDoc(doc(db, 'superAdmins', user.uid));
          if (superSnap.exists()) {
            superFlag = true;
          }
        } catch {
          // Not a super admin
        }
      }
      setIsSuperAdmin(superFlag);

      // Load active plans catalog if available
      try {
        const plansSnap = await getDocs(
          query(collection(db, 'plans'), where('active', '==', true), limit(10))
        );
        if (!plansSnap.empty) {
          const loaded = plansSnap.docs
            .map((d) => d.data() as SubscriptionPlan)
            .sort((a, b) => a.monthlyPrice - b.monthlyPrice);
          setPlans(loaded);
        } else {
          setPlans(DEFAULT_PLANS);
        }
      } catch {
        setPlans(DEFAULT_PLANS);
      }

      // Load user profile
      const profilePath = `users/${user.uid}`;
      let loadedProfile: UserProfile | null = null;
      try {
        const profileSnap = await getDoc(doc(db, 'users', user.uid));
        if (profileSnap.exists()) {
          loadedProfile = profileSnap.data() as UserProfile;
          setProfile(loadedProfile);
        } else {
          setProfile(null);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, profilePath);
      }

      if (loadedProfile?.tenantId) {
        const tenantPath = `tenants/${loadedProfile.tenantId}`;
        try {
          const tenantSnap = await getDoc(doc(db, 'tenants', loadedProfile.tenantId));
          setTenant(tenantSnap.exists() ? (tenantSnap.data() as TenantRecord) : null);
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, tenantPath);
        }
        setPendingInvites([]);
      } else {
        setTenant(null);
        // Look up pending invites by verified email
        if (verifiedEmail && user.email) {
          try {
            const invitesQ = query(
              collectionGroup(db, 'invites'),
              where('email', '==', user.email.toLowerCase()),
              limit(20)
            );
            const invitesSnap = await getDocs(invitesQ);
            const matches = invitesSnap.docs
              .map((d) => d.data() as TenantInvite)
              .filter((inv) => inv.status === 'pending');
            setPendingInvites(matches);
          } catch (err) {
            console.warn('Could not load pending invites:', err);
            setPendingInvites([]);
          }
        }
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to load workspace profile.'
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        setFirebaseUser(user);
        setAuthReady(true);
        void loadUserContext(user);
      },
      (err) => {
        console.error('Firebase auth state error:', err);
        setAuthError(err.message || 'Authentication service is unavailable.');
        setAuthReady(true);
      }
    );
    return unsubscribe;
  }, [loadUserContext]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code !== 'auth/popup-closed-by-user') {
        setAuthError(
          err instanceof Error ? err.message : 'Google Sign-In failed. Please try again.'
        );
      }
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const refreshSession = useCallback(async () => {
    await loadUserContext(auth.currentUser);
  }, [loadUserContext]);

  const registerCompany = useCallback(
    async (payload: RegisterCompanyPayload) => {
      const user = auth.currentUser;
      if (!user || !user.email) {
        throw new Error('Please sign in first.');
      }

      const plan = plans.find((p) => p.planId === payload.planId) || DEFAULT_PLANS[0];
      const tenantId = `${sanitizeId(payload.companyName, 'co')}_${Date.now().toString(36)}`;
      const batch = writeBatch(db);

      const trialEnd = new Date();
      trialEnd.setDate(trialEnd.getDate() + 14);

      const tenantRef = doc(db, 'tenants', tenantId);
      const userRef = doc(db, 'users', user.uid);

      const tenantDoc: Record<string, unknown> = {
        tenantId,
        companyName: payload.companyName.trim().slice(0, 120),
        ownerUid: user.uid,
        ownerEmail: user.email,
        phone: payload.phone.trim().slice(0, 24),
        city: payload.city.trim().slice(0, 80),
        state: payload.state.trim().slice(0, 80),
        address: payload.address.trim().slice(0, 260),
        psaraLicense: payload.psaraLicense.trim().slice(0, 80),
        gstNumber: payload.gstNumber.trim().slice(0, 24),
        employeeLimit: plan.employeeLimit,
        planId: plan.planId,
        billingCycle: payload.billingCycle,
        status: 'trial',
        subscriptionEnd: trialEnd.toISOString().slice(0, 10),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const userDoc: Record<string, unknown> = {
        uid: user.uid,
        email: user.email,
        displayName: (user.displayName || payload.companyName).trim().slice(0, 100),
        phone: payload.phone.trim().slice(0, 24),
        tenantId,
        role: 'admin',
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      batch.set(tenantRef, tenantDoc);
      batch.set(userRef, userDoc);

      // Also create an initial pending invoice if plan is selected
      const invoiceId = generateDocId('inv');
      const amount =
        payload.billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;
      const periodEnd = new Date();
      if (payload.billingCycle === 'annual') {
        periodEnd.setFullYear(periodEnd.getFullYear() + 1);
      } else {
        periodEnd.setMonth(periodEnd.getMonth() + 1);
      }

      // Note: Invoice requires tenant to exist in rules; user commits tenant + user first
      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `tenants/${tenantId}`);
      }

      // Now create initial pending invoice for the newly registered tenant
      try {
        const invBatch = writeBatch(db);
        invBatch.set(doc(db, 'tenants', tenantId, 'invoices', invoiceId), {
          invoiceId,
          tenantId,
          companyName: payload.companyName.trim().slice(0, 120),
          planId: plan.planId,
          billingCycle: payload.billingCycle,
          amount,
          currency: 'INR',
          status: 'pending',
          periodStart: new Date().toISOString().slice(0, 10),
          periodEnd: periodEnd.toISOString().slice(0, 10),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await invBatch.commit();
      } catch (err) {
        console.warn('Initial invoice could not be created yet:', err);
      }

      await loadUserContext(user);
    },
    [loadUserContext, plans]
  );

  const acceptInvite = useCallback(
    async (invite: TenantInvite) => {
      const user = auth.currentUser;
      if (!user || !user.email) {
        throw new Error('Please sign in first.');
      }

      const batch = writeBatch(db);
      const userRef = doc(db, 'users', user.uid);
      const inviteRef = doc(db, 'tenants', invite.tenantId, 'invites', invite.inviteId);

      const profilePayload: Record<string, unknown> = {
        uid: user.uid,
        email: user.email,
        displayName: (user.displayName || user.email.split('@')[0]).trim().slice(0, 100),
        tenantId: invite.tenantId,
        role: invite.role,
        inviteId: invite.inviteId,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (invite.employeeId) {
        profilePayload.employeeId = invite.employeeId;
      }

      batch.set(userRef, profilePayload);
      batch.update(inviteRef, {
        status: 'accepted',
        acceptedByUid: user.uid,
        updatedAt: serverTimestamp(),
      });

      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.WRITE,
          `tenants/${invite.tenantId}/invites/${invite.inviteId}`
        );
      }

      await loadUserContext(user);
    },
    [loadUserContext]
  );

  return (
    <ERPAuthContext.Provider
      value={{
        authReady,
        firebaseUser,
        profile,
        tenant,
        plans,
        pendingInvites,
        isSuperAdmin,
        loadingData,
        authError,
        signInWithGoogle,
        logout,
        refreshSession,
        registerCompany,
        acceptInvite,
        setActiveTenant: setTenant,
      }}
    >
      {children}
    </ERPAuthContext.Provider>
  );
}

export function useERPAuth() {
  const ctx = useContext(ERPAuthContext);
  if (!ctx) {
    throw new Error('useERPAuth must be used inside ERPAuthProvider');
  }
  return ctx;
}
