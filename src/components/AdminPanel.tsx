import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Check,
  Copy,
  Database,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { APPS as DEFAULT_APPS, CATEGORIES, formatPriceK } from '../data.js';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { AppLogo } from './AppLogo';
import type { AppItem, PlanOption } from '../types';

interface AdminPanelProps {
  open: boolean;
  onClose: () => void;
  allMergedApps: AppItem[];
  firestoreProductsCount: number;
}

const DEFAULT_CATEGORIES = CATEGORIES.filter((c) => c !== 'Semua');

function slugifyId(raw: string): string {
  return (
    raw
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || `app-${Date.now()}`
  );
}

function emptyDraft(): {
  id: string;
  isNew: boolean;
  name: string;
  category: string;
  subtitle: string;
  note: string;
  requiresEmail: boolean;
  specialNotesTitle: string;
  specialNotesText: string;
  isHidden: boolean;
  plans: PlanOption[];
} {
  return {
    id: '',
    isNew: true,
    name: '',
    category: DEFAULT_CATEGORIES[0] || 'Streaming',
    subtitle: '',
    note: '',
    requiresEmail: false,
    specialNotesTitle: '',
    specialNotesText: '',
    isHidden: false,
    plans: [
      {
        name: 'Sharing',
        durations: [{ label: '1 bln', price: 20 }],
      },
    ],
  };
}

function translateAuthError(codeOrMsg: string): string {
  if (codeOrMsg.includes('auth/invalid-credential') || codeOrMsg.includes('auth/wrong-password') || codeOrMsg.includes('auth/user-not-found')) {
    return 'Email atau password salah. Pastikan akun sudah dibuat di Firebase Authentication.';
  }
  if (codeOrMsg.includes('auth/operation-not-allowed')) {
    return 'Login Email/Password belum diaktifkan di Firebase Console (Authentication → Sign-in method → Email/Password).';
  }
  if (codeOrMsg.includes('auth/invalid-email')) {
    return 'Format email tidak valid.';
  }
  if (codeOrMsg.includes('auth/too-many-requests')) {
    return 'Terlalu banyak percobaan login. Tunggu sebentar lalu coba lagi.';
  }
  return 'Gagal login. Periksa koneksi dan pastikan Email/Password sudah aktif di Firebase Console.';
}

export function AdminPanel({
  open,
  onClose,
  allMergedApps,
  firestoreProductsCount,
}: AdminPanelProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [copiedUid, setCopiedUid] = useState(false);

  const [adminSearch, setAdminSearch] = useState('');
  const [editing, setEditing] = useState<ReturnType<typeof emptyDraft> | null>(null);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const verifyAdminDoc = async (uid: string) => {
    setCheckingAdmin(true);
    try {
      const snap = await getDoc(doc(db, 'admins', uid));
      setIsAdmin(snap.exists());
    } catch {
      setIsAdmin(false);
    } finally {
      setCheckingAdmin(false);
    }
  };

  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      return;
    }
    void verifyAdminDoc(user.uid);
  }, [user]);

  const filteredApps = useMemo(() => {
    const q = adminSearch.trim().toLowerCase();
    if (!q) return allMergedApps;
    return allMergedApps.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q),
    );
  }, [allMergedApps, adminSearch]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!email.trim() || !password) {
      setLoginError('Masukkan email dan password admin.');
      return;
    }
    setLoginLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setLoginError(translateAuthError(msg));
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    setEditing(null);
    setFeedback(null);
    await signOut(auth);
  };

  const handleCopyUid = async () => {
    if (!user) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      window.setTimeout(() => setCopiedUid(false), 1800);
    } catch {
      // ignore
    }
  };

  const openEditApp = (app: AppItem) => {
    setFeedback(null);
    setEditing({
      id: app.id,
      isNew: false,
      name: app.name,
      category: app.category,
      subtitle: app.subtitle || '',
      note: app.note || '',
      requiresEmail: Boolean(app.requiresEmail),
      specialNotesTitle: app.specialNotesTitle || '',
      specialNotesText: (app.specialNotes || []).join('\n'),
      isHidden: Boolean(app.isHidden),
      plans: app.plans.map((p) => ({
        name: p.name,
        durations: p.durations.map((d) => ({ label: d.label, price: Number(d.price) })),
      })),
    });
  };

  const openNewApp = () => {
    setFeedback(null);
    setEditing(emptyDraft());
  };

  const updatePlanName = (planIdx: number, value: string) => {
    setEditing((prev) => {
      if (!prev) return prev;
      const plans = prev.plans.map((p, idx) => (idx === planIdx ? { ...p, name: value } : p));
      return { ...prev, plans };
    });
  };

  const addPlan = () => {
    setEditing((prev) => {
      if (!prev || prev.plans.length >= 10) return prev;
      return {
        ...prev,
        plans: [...prev.plans, { name: 'Private', durations: [{ label: '1 bln', price: 30 }] }],
      };
    });
  };

  const removePlan = (planIdx: number) => {
    setEditing((prev) => {
      if (!prev || prev.plans.length <= 1) return prev;
      return { ...prev, plans: prev.plans.filter((_, idx) => idx !== planIdx) };
    });
  };

  const updateDuration = (planIdx: number, durIdx: number, field: 'label' | 'price', raw: string) => {
    setEditing((prev) => {
      if (!prev) return prev;
      const plans = prev.plans.map((p, pIdx) => {
        if (pIdx !== planIdx) return p;
        const durations = p.durations.map((d, dIdx) => {
          if (dIdx !== durIdx) return d;
          if (field === 'label') return { ...d, label: raw };
          const num = Number(raw);
          return { ...d, price: Number.isFinite(num) && num >= 0 ? Math.round(num) : 0 };
        });
        return { ...p, durations };
      });
      return { ...prev, plans };
    });
  };

  const addDuration = (planIdx: number) => {
    setEditing((prev) => {
      if (!prev) return prev;
      const plans = prev.plans.map((p, idx) => {
        if (idx !== planIdx || p.durations.length >= 12) return p;
        return { ...p, durations: [...p.durations, { label: '1 bln', price: 25 }] };
      });
      return { ...prev, plans };
    });
  };

  const removeDuration = (planIdx: number, durIdx: number) => {
    setEditing((prev) => {
      if (!prev) return prev;
      const plans = prev.plans.map((p, idx) => {
        if (idx !== planIdx || p.durations.length <= 1) return p;
        return { ...p, durations: p.durations.filter((_, dIdx) => dIdx !== durIdx) };
      });
      return { ...prev, plans };
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing || !user || !isAdmin) return;
    setFeedback(null);

    const cleanName = editing.name.trim();
    const cleanCategory = editing.category.trim();
    const cleanSubtitle = editing.subtitle.trim();
    const cleanNote = editing.note.trim();
    const cleanTitle = editing.specialNotesTitle.trim();
    const cleanNotes = editing.specialNotesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);

    if (!cleanName) {
      setFeedback({ type: 'err', text: 'Nama aplikasi wajib diisi.' });
      return;
    }
    if (!cleanCategory) {
      setFeedback({ type: 'err', text: 'Kategori wajib diisi.' });
      return;
    }

    const cleanPlans: PlanOption[] = editing.plans
      .map((p) => ({
        name: p.name.trim(),
        durations: p.durations
          .map((d) => ({
            label: d.label.trim(),
            price: Math.max(0, Math.round(Number(d.price) || 0)),
          }))
          .filter((d) => d.label.length > 0),
      }))
      .filter((p) => p.name.length > 0 && p.durations.length > 0);

    if (cleanPlans.length === 0) {
      setFeedback({ type: 'err', text: 'Minimal harus ada 1 paket dengan 1 durasi & harga valid.' });
      return;
    }

    const docId = editing.isNew
      ? slugifyId(editing.id.trim() || cleanName)
      : editing.id;

    const payload: Record<string, unknown> = {
      name: cleanName.slice(0, 60),
      category: cleanCategory.slice(0, 40),
      subtitle: cleanSubtitle.slice(0, 140),
      requiresEmail: Boolean(editing.requiresEmail),
      isHidden: Boolean(editing.isHidden),
      plans: cleanPlans.slice(0, 10),
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    };

    if (cleanNote) payload.note = cleanNote.slice(0, 300);
    if (cleanTitle) payload.specialNotesTitle = cleanTitle.slice(0, 60);
    if (cleanNotes.length > 0) payload.specialNotes = cleanNotes;

    setSaving(true);
    try {
      await setDoc(doc(db, 'products', docId), payload);
      setFeedback({
        type: 'ok',
        text: `"${cleanName}" berhasil disimpan & langsung tampil di website!`,
      });
      setEditing(null);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: 'Gagal menyimpan ke Firestore. Pastikan UID kamu ada di koleksi admins.',
      });
      try {
        handleFirestoreError(err, OperationType.WRITE, `products/${docId}`);
      } catch {
        // already logged
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggleHidden = async (app: AppItem) => {
    if (!user || !isAdmin) return;
    setFeedback(null);
    try {
      const payload: Record<string, unknown> = {
        name: app.name.slice(0, 60),
        category: app.category.slice(0, 40),
        subtitle: (app.subtitle || '').slice(0, 140),
        requiresEmail: Boolean(app.requiresEmail),
        isHidden: !app.isHidden,
        plans: app.plans.slice(0, 10),
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      };
      if (app.note) payload.note = app.note.slice(0, 300);
      if (app.specialNotesTitle) payload.specialNotesTitle = app.specialNotesTitle.slice(0, 60);
      if (app.specialNotes && app.specialNotes.length > 0) payload.specialNotes = app.specialNotes.slice(0, 20);

      await setDoc(doc(db, 'products', app.id), payload);
      setFeedback({
        type: 'ok',
        text: !app.isHidden
          ? `"${app.name}" disembunyikan dari pricelist.`
          : `"${app.name}" ditampilkan kembali di pricelist.`,
      });
    } catch (err) {
      setFeedback({ type: 'err', text: 'Gagal mengubah status tampil aplikasi.' });
      try {
        handleFirestoreError(err, OperationType.WRITE, `products/${app.id}`);
      } catch {
        // logged
      }
    }
  };

  const handleDeleteFirestoreDoc = async (app: AppItem) => {
    if (!user || !isAdmin) return;
    setFeedback(null);
    try {
      await deleteDoc(doc(db, 'products', app.id));
      const isDefault = (DEFAULT_APPS as AppItem[]).some((d) => d.id === app.id);
      setFeedback({
        type: 'ok',
        text: isDefault
          ? `"${app.name}" dikembalikan ke data bawaan data.js.`
          : `"${app.name}" berhasil dihapus dari website.`,
      });
    } catch (err) {
      setFeedback({ type: 'err', text: 'Gagal menghapus data dari Firestore.' });
      try {
        handleFirestoreError(err, OperationType.DELETE, `products/${app.id}`);
      } catch {
        // logged
      }
    }
  };

  const handleImportDefaults = async () => {
    if (!user || !isAdmin || importing) return;
    setImporting(true);
    setFeedback(null);
    try {
      const batch = writeBatch(db);
      (DEFAULT_APPS as AppItem[]).forEach((app, idx) => {
        const ref = doc(db, 'products', app.id);
        const payload: Record<string, unknown> = {
          name: app.name.slice(0, 60),
          category: app.category.slice(0, 40),
          subtitle: (app.subtitle || '').slice(0, 140),
          requiresEmail: Boolean(app.requiresEmail),
          isHidden: false,
          sortOrder: idx,
          plans: app.plans.slice(0, 10),
          updatedAt: serverTimestamp(),
          updatedBy: user.uid,
        };
        if (app.note) payload.note = app.note.slice(0, 300);
        if (app.specialNotesTitle) payload.specialNotesTitle = app.specialNotesTitle.slice(0, 60);
        if (app.specialNotes && app.specialNotes.length > 0) payload.specialNotes = app.specialNotes.slice(0, 20);
        batch.set(ref, payload);
      });
      await batch.commit();
      setFeedback({
        type: 'ok',
        text: `Berhasil mengimpor ${(DEFAULT_APPS as AppItem[]).length} aplikasi bawaan ke Firebase Firestore!`,
      });
    } catch (err) {
      setFeedback({ type: 'err', text: 'Gagal mengimpor katalog awal ke Firestore.' });
      try {
        handleFirestoreError(err, OperationType.WRITE, 'products');
      } catch {
        // logged
      }
    } finally {
      setImporting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Panel Admin Piwwa•Hyustore"
    >
      <button
        type="button"
        onClick={onClose}
        className="fixed inset-0 bg-[#2E1A35]/55 backdrop-blur-xs cursor-pointer"
        aria-label="Tutup panel admin"
      />

      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] bg-[#FFFBFD] rounded-3xl shadow-2xl border-2 border-[#F4C6DF] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#F6CEE2] flex items-center justify-between gap-3 shrink-0 bg-gradient-to-r from-[#FFF0F7] to-[#EFF6FF]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-2xl bg-[#2E1A35] text-white flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-[#2E1A35] leading-tight truncate">
                Panel Admin Pricelist
              </h2>
              <p className="text-[11px] text-[#634C6B] truncate">
                {user
                  ? `${user.email || 'Admin'} · ${isAdmin ? 'Akses Admin Aktif' : 'Menunggu Verifikasi UID'}`
                  : 'Login Firebase Email & Password'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="min-h-[38px] px-3 rounded-xl bg-white hover:bg-red-50 border border-[#F5CEE3] text-[#B5266A] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel admin"
              className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center text-[#634C6B] hover:bg-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {!authReady ? (
            <div className="py-12 flex flex-col items-center gap-2 text-sm text-[#634C6B]">
              <Loader2 className="w-6 h-6 animate-spin text-[#D63C85]" />
              <span>Memeriksa sesi admin...</span>
            </div>
          ) : !user ? (
            /* State 1: Login Form */
            <div className="max-w-md mx-auto space-y-5 py-2">
              <form onSubmit={handleLogin} className="space-y-3.5">
                <div>
                  <label htmlFor="admin-email" className="block text-xs font-semibold text-[#4A2545] mb-1">
                    Email Admin
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@emailkamu.com"
                    className="w-full min-h-[44px] px-3.5 rounded-2xl bg-white border border-[#EFC7DD] text-sm text-[#2E1A35] focus:outline-none focus:ring-2 focus:ring-[#F472B6]"
                  />
                </div>
                <div>
                  <label htmlFor="admin-password" className="block text-xs font-semibold text-[#4A2545] mb-1">
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[44px] px-3.5 rounded-2xl bg-white border border-[#EFC7DD] text-sm text-[#2E1A35] focus:outline-none focus:ring-2 focus:ring-[#F472B6]"
                  />
                </div>

                {loginError && (
                  <div className="rounded-2xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-800">
                    {loginError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full min-h-[46px] rounded-2xl bg-[#D63C85] hover:bg-[#B5266A] disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {loginLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Masuk...
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      Masuk ke Panel Admin
                    </>
                  )}
                </button>
              </form>

              <div className="rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] p-4 space-y-2 text-xs text-[#1E3A8A]">
                <p className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#0284C7]" />
                  Panduan Setup Akun Admin (Sekali Saja)
                </p>
                <ol className="list-decimal pl-4 space-y-1 leading-relaxed">
                  <li>Buka <strong>Firebase Console</strong> → <strong>Authentication</strong> → <strong>Sign-in method</strong> → aktifkan <strong>Email/Password</strong>.</li>
                  <li>Di tab <strong>Users</strong>, klik <strong>Add user</strong> lalu buat email &amp; password admin.</li>
                  <li>Salin <strong>User UID</strong> akun tersebut.</li>
                  <li>Buka <strong>Firestore Database</strong> → buat koleksi <code className="bg-white px-1 rounded">admins</code> → tambah dokumen dengan <strong>Document ID = UID</strong> kamu (field misal: <code className="bg-white px-1 rounded">role: &quot;admin&quot;</code>).</li>
                  <li>Kembali ke sini dan login!</li>
                </ol>
              </div>
            </div>
          ) : checkingAdmin ? (
            <div className="py-12 flex flex-col items-center gap-2 text-sm text-[#634C6B]">
              <Loader2 className="w-6 h-6 animate-spin text-[#2563EB]" />
              <span>Memverifikasi UID admin di Firestore...</span>
            </div>
          ) : !isAdmin ? (
            /* State 2: Signed in, UID not yet listed in /admins/{uid} */
            <div className="max-w-md mx-auto space-y-4 py-3 text-center">
              <div className="mx-auto h-14 w-14 rounded-3xl bg-[#FEF3C7] border border-[#FDE68A] text-[#B45309] flex items-center justify-center">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-[#2E1A35]">
                  UID Belum Terdaftar sebagai Admin
                </h3>
                <p className="text-xs text-[#634C6B] mt-1 leading-relaxed">
                  Login berhasil sebagai <strong>{user.email}</strong>. Tambahkan UID di bawah ini sebagai Document ID di koleksi Firestore <strong>admins</strong> agar bisa mengedit pricelist.
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-[#EFC7DD] p-3 flex items-center justify-between gap-2">
                <code className="text-xs font-mono text-[#2E1A35] break-all text-left">
                  {user.uid}
                </code>
                <button
                  type="button"
                  onClick={handleCopyUid}
                  className="shrink-0 min-h-[36px] px-3 rounded-xl bg-[#FDF2F8] hover:bg-[#FCE7F3] text-[#9D174D] text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  {copiedUid ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Salin UID
                    </>
                  )}
                </button>
              </div>

              <div className="rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] p-3.5 text-xs text-left text-[#1E3A8A] space-y-1">
                <p className="font-bold">Langkah menambahkan UID:</p>
                <p>1. Buka Firebase Console → Firestore Database.</p>
                <p>2. Buat koleksi bernama <strong>admins</strong>.</p>
                <p>3. Add document → tempel UID di atas sebagai <strong>Document ID</strong>.</p>
                <p>4. Tambahkan field <code className="bg-white px-1 rounded">role</code> = <code className="bg-white px-1 rounded">admin</code>, lalu Save.</p>
              </div>

              <button
                type="button"
                onClick={() => void verifyAdminDoc(user.uid)}
                className="min-h-[44px] px-5 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Cek Ulang Status Admin
              </button>
            </div>
          ) : editing ? (
            /* State 3A: Add / Edit Product Form */
            <form onSubmit={handleSave} className="space-y-4">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#F6CEE2]">
                <h3 className="font-display text-lg font-bold text-[#2E1A35]">
                  {editing.isNew ? 'Tambah Aplikasi Baru' : `Edit: ${editing.name}`}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-3 py-1.5 rounded-xl bg-[#FDF2F8] text-[#9D174D] text-xs font-bold cursor-pointer"
                >
                  Kembali ke Daftar
                </button>
              </div>

              {feedback && (
                <div
                  className={`rounded-2xl px-3.5 py-2.5 text-xs font-semibold ${
                    feedback.type === 'ok'
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border border-red-200 text-red-800'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4A2545] mb-1">
                    Nama Aplikasi *
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    placeholder="Contoh: Spotify Premium"
                    className="w-full min-h-[42px] px-3 rounded-2xl bg-white border border-[#EFC7DD] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A2545] mb-1">
                    Kategori *
                  </label>
                  <select
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-2xl bg-white border border-[#EFC7DD] text-sm"
                  >
                    {DEFAULT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {editing.isNew && (
                <div>
                  <label className="block text-xs font-semibold text-[#4A2545] mb-1">
                    ID Dokumen (opsional, otomatis dari nama)
                  </label>
                  <input
                    type="text"
                    value={editing.id}
                    onChange={(e) => setEditing({ ...editing, id: e.target.value })}
                    placeholder={slugifyId(editing.name || 'spotify-premium')}
                    className="w-full min-h-[40px] px-3 rounded-2xl bg-white border border-[#EFC7DD] text-xs font-mono"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#4A2545] mb-1">
                  Deskripsi Singkat
                </label>
                <input
                  type="text"
                  maxLength={140}
                  value={editing.subtitle}
                  onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                  placeholder="Contoh: Musik tanpa iklan & download offline"
                  className="w-full min-h-[42px] px-3 rounded-2xl bg-white border border-[#EFC7DD] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4A2545] mb-1">
                  Catatan Kecil (opsional, tampil di atas paket)
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={editing.note}
                  onChange={(e) => setEditing({ ...editing, note: e.target.value })}
                  placeholder="Contoh: Plan Standar bisa login di TV"
                  className="w-full min-h-[42px] px-3 rounded-2xl bg-white border border-[#EFC7DD] text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-4">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4A2545] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.requiresEmail}
                    onChange={(e) => setEditing({ ...editing, requiresEmail: e.target.checked })}
                    className="h-4 w-4 accent-[#D63C85]"
                  />
                  Wajib email customer saat checkout
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4A2545] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.isHidden}
                    onChange={(e) => setEditing({ ...editing, isHidden: e.target.checked })}
                    className="h-4 w-4 accent-[#D63C85]"
                  />
                  Sembunyikan sementara dari pembeli
                </label>
              </div>

              {/* Plans & Durations Builder */}
              <div className="space-y-3 pt-2 border-t border-[#F6CEE2]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-base font-bold text-[#2E1A35]">
                    Paket &amp; Harga (dalam ribuan, contoh: 25 = 25k)
                  </span>
                  <button
                    type="button"
                    onClick={addPlan}
                    className="px-3 py-1.5 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#1E40AF] text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Tambah Paket
                  </button>
                </div>

                {editing.plans.map((plan, pIdx) => (
                  <div
                    key={pIdx}
                    className="rounded-2xl bg-white border border-[#F2CCE0] p-3 space-y-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={plan.name}
                        onChange={(e) => updatePlanName(pIdx, e.target.value)}
                        placeholder="Nama Paket (misal: Sharing)"
                        className="flex-1 min-h-[38px] px-3 rounded-xl bg-[#FFF8FC] border border-[#F2CCE0] text-xs font-bold text-[#2E1A35]"
                      />
                      {editing.plans.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removePlan(pIdx)}
                          aria-label="Hapus paket"
                          className="h-9 w-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      {plan.durations.map((dur, dIdx) => (
                        <div key={dIdx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={dur.label}
                            onChange={(e) => updateDuration(pIdx, dIdx, 'label', e.target.value)}
                            placeholder="Durasi (misal: 1 bln)"
                            className="flex-1 min-h-[36px] px-3 rounded-xl border border-[#DCEBF7] text-xs"
                          />
                          <div className="relative w-28 shrink-0">
                            <input
                              type="number"
                              min={0}
                              value={dur.price}
                              onChange={(e) => updateDuration(pIdx, dIdx, 'price', e.target.value)}
                              className="w-full min-h-[36px] pl-3 pr-7 rounded-xl border border-[#DCEBF7] text-xs font-bold tabular-nums"
                            />
                            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#634C6B]">
                              k
                            </span>
                          </div>
                          {plan.durations.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeDuration(pIdx, dIdx)}
                              aria-label="Hapus durasi"
                              className="h-8 w-8 rounded-lg text-red-500 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => addDuration(pIdx)}
                      className="text-xs font-bold text-[#2563EB] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Tambah Durasi / Varian
                    </button>
                  </div>
                ))}
              </div>

              {/* Optional expandable special notes */}
              <div className="space-y-2 pt-2 border-t border-[#F6CEE2]">
                <label className="block text-xs font-semibold text-[#4A2545]">
                  Judul Catatan Khusus (opsional, contoh: Catatan ChatGPT)
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={editing.specialNotesTitle}
                  onChange={(e) => setEditing({ ...editing, specialNotesTitle: e.target.value })}
                  placeholder="Contoh: Catatan Penting"
                  className="w-full min-h-[40px] px-3 rounded-2xl bg-white border border-[#EFC7DD] text-xs"
                />
                <label className="block text-xs font-semibold text-[#4A2545]">
                  Daftar Poin Catatan Khusus (1 baris = 1 poin, opsional)
                </label>
                <textarea
                  rows={3}
                  value={editing.specialNotesText}
                  onChange={(e) => setEditing({ ...editing, specialNotesText: e.target.value })}
                  placeholder="Tulis catatan di sini, pisahkan tiap poin dengan Enter..."
                  className="w-full px-3 py-2 rounded-2xl bg-white border border-[#EFC7DD] text-xs resize-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 min-h-[46px] rounded-2xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Simpan ke Website
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="min-h-[46px] px-4 rounded-2xl bg-[#FDF2F8] text-[#9D174D] text-xs font-bold cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </form>
          ) : (
            /* State 3B: Verified Admin Product List */
            <div className="space-y-4">
              {feedback && (
                <div
                  className={`rounded-2xl px-3.5 py-2.5 text-xs font-semibold ${
                    feedback.type === 'ok'
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border border-red-200 text-red-800'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={openNewApp}
                  className="min-h-[42px] px-4 rounded-2xl bg-[#D63C85] hover:bg-[#B5266A] text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Aplikasi Baru
                </button>

                {firestoreProductsCount === 0 && (
                  <button
                    type="button"
                    disabled={importing}
                    onClick={handleImportDefaults}
                    className="min-h-[42px] px-3.5 rounded-2xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1E40AF] text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {importing ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Database className="w-4 h-4" />
                    )}
                    Simpan Semua Bawaan ke Firebase
                  </button>
                )}
              </div>

              <input
                type="search"
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
                placeholder="Cari aplikasi untuk diedit..."
                className="w-full min-h-[40px] px-3.5 rounded-2xl bg-white border border-[#EFC7DD] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#F472B6]"
              />

              <div className="space-y-2">
                {filteredApps.map((app) => {
                  const minPrice = Math.min(
                    ...app.plans.flatMap((p) => p.durations.map((d) => d.price)),
                  );
                  return (
                    <div
                      key={app.id}
                      className={`rounded-2xl border p-3 flex items-center gap-3 ${
                        app.isHidden
                          ? 'bg-slate-50 border-slate-200 opacity-75'
                          : 'bg-white border-[#F5D6E6]'
                      }`}
                    >
                      <AppLogo appId={app.id} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-display text-sm sm:text-base font-bold text-[#2E1A35] truncate">
                            {app.name}
                          </h4>
                          <span className="text-[10.5px] font-semibold text-[#634C6B]">
                            {app.category} · mulai {formatPriceK(minPrice)}
                          </span>
                        </div>
                        <div className="text-[10.5px] font-medium text-[#2563EB]">
                          {app.isHidden
                            ? 'Disembunyikan'
                            : app.source === 'firestore'
                            ? 'Tersimpan di Firebase'
                            : 'Data bawaan (data.js)'}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditApp(app)}
                          aria-label={`Edit ${app.name}`}
                          className="h-9 px-2.5 rounded-xl bg-[#FDF2F8] hover:bg-[#FCE7F3] text-[#9D174D] text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleHidden(app)}
                          aria-label={app.isHidden ? `Tampilkan ${app.name}` : `Sembunyikan ${app.name}`}
                          className="h-9 w-9 rounded-xl bg-[#F0F9FF] hover:bg-[#E0F2FE] text-[#1E40AF] flex items-center justify-center cursor-pointer"
                        >
                          {app.isHidden ? (
                            <Eye className="w-3.5 h-3.5" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" />
                          )}
                        </button>
                        {app.source === 'firestore' && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteFirestoreDoc(app)}
                            aria-label={`Hapus ${app.name}`}
                            className="h-9 w-9 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Helper hook to subscribe to live Firestore /products catalog and merge cleanly with data.js defaults.
 */
export function useLiveProducts() {
  const [firestoreApps, setFirestoreApps] = useState<AppItem[]>([]);

  useEffect(() => {
    const path = 'products';
    const q = query(collection(db, path), limit(100));
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const items: AppItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name ?? ''),
            category: String(data.category ?? 'Streaming'),
            subtitle: String(data.subtitle ?? ''),
            note: data.note ? String(data.note) : undefined,
            requiresEmail: Boolean(data.requiresEmail),
            specialNotesTitle: data.specialNotesTitle ? String(data.specialNotesTitle) : undefined,
            specialNotes: Array.isArray(data.specialNotes)
              ? data.specialNotes.map((s) => String(s))
              : undefined,
            plans: Array.isArray(data.plans) ? (data.plans as PlanOption[]) : [],
            isHidden: Boolean(data.isHidden),
            sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : undefined,
            source: 'firestore',
          };
        });
        setFirestoreApps(items);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, path);
        } catch {
          // Keep default apps visible smoothly even if Firestore read fails
        }
      },
    );
    return unsubscribe;
  }, []);

  const allMergedApps = useMemo(() => {
    const byId = new Map<string, AppItem>();
    for (const defApp of DEFAULT_APPS as AppItem[]) {
      byId.set(defApp.id, { ...defApp, source: 'default', isHidden: false });
    }
    for (const fsApp of firestoreApps) {
      const existed = byId.has(fsApp.id);
      byId.set(fsApp.id, { ...fsApp, source: 'firestore', isOverridden: existed });
    }
    const list = Array.from(byId.values());
    list.sort((a, b) => {
      const ao = a.sortOrder ?? 999;
      const bo = b.sortOrder ?? 999;
      if (ao !== bo) return ao - bo;
      return 0;
    });
    return list;
  }, [firestoreApps]);

  const visibleApps = useMemo(
    () => allMergedApps.filter((a) => !a.isHidden),
    [allMergedApps],
  );

  return {
    allMergedApps,
    visibleApps,
    firestoreProductsCount: firestoreApps.length,
  };
}
