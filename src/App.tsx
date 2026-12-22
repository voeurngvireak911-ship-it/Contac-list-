import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import * as XLSX from 'xlsx';
import {
  ArrowRight,
  Globe,
  LogOut,
  MapPin,
  Phone,
  Plus,
  Settings,
  Tag,
  UserCheck,
} from 'lucide-react';
import { AccountSettings } from './components/AccountSettings';
import { ContactDirectory } from './components/ContactDirectory';
import { ContactForm } from './components/ContactForm';
import { SalesDashboard } from './components/SalesDashboard';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './lib/firebase';
import { Language, TRANSLATIONS } from './lib/i18n';
import { exportSalesExcel } from './lib/salesReportExport';
import {
  ContactInput,
  ContactRecord,
  SaleInput,
  SaleRecord,
  UserSettingInput,
  UserSettingRecord,
} from './lib/validation';

const LANG_STORAGE_KEY = 'fieldbook_lang';
const KHR_RATE_STORAGE_KEY = 'fieldbook_khr_rate';
const DISPLAY_CURRENCY_STORAGE_KEY = 'fieldbook_display_currency';
type ActivePage = 'add' | 'directory' | 'dashboard' | 'settings';

function getInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'km' || saved === 'en') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

function getPageFromHash(): ActivePage {
  if (typeof window === 'undefined') return 'add';
  if (window.location.hash === '#/directory') return 'directory';
  if (window.location.hash === '#/dashboard') return 'dashboard';
  if (window.location.hash === '#/settings') return 'settings';
  return 'add';
}

function timestampToMs(value: unknown): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  return Date.now();
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const t = TRANSLATIONS[lang];

  const [activePage, setActivePage] = useState<ActivePage>(getPageFromHash);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const [contacts, setContacts] = useState<ContactRecord[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [loadingSales, setLoadingSales] = useState(false);
  const [userSettings, setUserSettings] = useState<UserSettingRecord | null>(null);
  const [loadingSettings, setLoadingSettings] = useState(false);

  const [editingContact, setEditingContact] = useState<ContactRecord | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLocation, setSelectedLocation] = useState<string>('All');
  const [selectedItem, setSelectedItem] = useState<string>('All');

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const navigateTo = (page: ActivePage) => {
    setActivePage(page);
    const targetHash =
      page === 'directory'
        ? '#/directory'
        : page === 'dashboard'
          ? '#/dashboard'
          : page === 'settings'
            ? '#/settings'
            : '#/add';
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(getPageFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setContacts([]);
        setSales([]);
        setUserSettings(null);
        setEditingContact(null);
        setSelectedCategory('All');
        setSelectedLocation('All');
        setSelectedItem('All');
      }
    });
    return unsubscribe;
  }, []);

  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) return;

    setLoadingContacts(true);
    const path = 'contacts';
    const contactsQuery = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(100)
    );

    const unsubscribe = onSnapshot(
      contactsQuery,
      (snapshot) => {
        const rows: ContactRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            name: String(data.name ?? ''),
            phoneNumber: String(data.phoneNumber ?? ''),
            hasTelegram: Boolean(data.hasTelegram ?? false),
            location: String(data.location ?? ''),
            category: String(data.category ?? ''),
            item: String(data.item ?? ''),
            notes: String(data.notes ?? ''),
            ownerId: String(data.ownerId ?? ''),
            createdAtMs: timestampToMs(data.createdAt),
            updatedAtMs: timestampToMs(data.updatedAt),
          };
        });
        rows.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setContacts(rows);
        setLoadingContacts(false);
      },
      (error) => {
        setLoadingContacts(false);
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );

    return unsubscribe;
  }, [authReady, uid]);

  useEffect(() => {
    if (!authReady || !uid) return;

    setLoadingSales(true);
    const path = 'sales';
    const salesQuery = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(100)
    );

    const unsubscribe = onSnapshot(
      salesQuery,
      (snapshot) => {
        const rows: SaleRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            productName: String(data.productName ?? ''),
            quantity: Number(data.quantity ?? 0),
            unitPrice: Number(data.unitPrice ?? 0),
            totalAmount: Number(data.totalAmount ?? 0),
            customerName: String(data.customerName ?? ''),
            location: String(data.location ?? ''),
            category: String(data.category ?? ''),
            saleDate: String(data.saleDate ?? ''),
            notes: String(data.notes ?? ''),
            ownerId: String(data.ownerId ?? ''),
            createdAtMs: timestampToMs(data.createdAt),
            updatedAtMs: timestampToMs(data.updatedAt),
          };
        });
        rows.sort((a, b) => b.saleDate.localeCompare(a.saleDate) || b.createdAtMs - a.createdAtMs);
        setSales(rows);
        setLoadingSales(false);
      },
      (error) => {
        setLoadingSales(false);
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );

    return unsubscribe;
  }, [authReady, uid]);

  useEffect(() => {
    if (!authReady || !uid) return;

    setLoadingSettings(true);
    const path = `userSettings/${uid}`;
    const settingsRef = doc(db, 'userSettings', uid);

    const unsubscribe = onSnapshot(
      settingsRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          const nextSettings: UserSettingRecord = {
            displayName: String(data.displayName ?? ''),
            businessPhone: String(data.businessPhone ?? ''),
            defaultLocation: String(data.defaultLocation ?? ''),
            language: data.language === 'km' ? 'km' : 'en',
            displayCurrency: data.displayCurrency === 'USD' ? 'USD' : 'KHR',
            exchangeRate: Number(data.exchangeRate ?? 4100),
            ownerId: String(data.ownerId ?? uid),
            createdAtMs: timestampToMs(data.createdAt),
            updatedAtMs: timestampToMs(data.updatedAt),
          };
          setUserSettings(nextSettings);
          setLang(nextSettings.language);
          try {
            localStorage.setItem(LANG_STORAGE_KEY, nextSettings.language);
            localStorage.setItem(DISPLAY_CURRENCY_STORAGE_KEY, nextSettings.displayCurrency);
            localStorage.setItem(KHR_RATE_STORAGE_KEY, String(nextSettings.exchangeRate));
          } catch {
            // Ignore storage errors
          }
        } else {
          setUserSettings(null);
        }
        setLoadingSettings(false);
      },
      (error) => {
        setLoadingSettings(false);
        handleFirestoreError(error, OperationType.GET, path);
      }
    );

    return unsubscribe;
  }, [authReady, uid]);

  const existingCategories = useMemo(() => {
    return Array.from(new Set(contacts.map((c) => c.category))).sort((a, b) =>
      a.localeCompare(b, lang)
    );
  }, [contacts, lang]);

  const existingLocations = useMemo(() => {
    return Array.from(
      new Set(contacts.map((c) => c.location.trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b, lang));
  }, [contacts, lang]);

  const existingItems = useMemo(() => {
    return Array.from(
      new Set(contacts.map((c) => c.item.trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b, lang));
  }, [contacts, lang]);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Sign-in was canceled or blocked.';
      setAuthError(msg);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSwitchAccount = async () => {
    setAuthError(null);
    try {
      googleProvider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, googleProvider);
    } catch {
      // User closed popup
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleSaveUserSettings = async (input: UserSettingInput) => {
    if (!user) return;
    const docPath = `userSettings/${user.uid}`;
    const settingsRef = doc(db, 'userSettings', user.uid);

    setLang(input.language);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, input.language);
      localStorage.setItem(DISPLAY_CURRENCY_STORAGE_KEY, input.displayCurrency);
      localStorage.setItem(KHR_RATE_STORAGE_KEY, String(input.exchangeRate));
    } catch {
      // Ignore storage errors
    }

    try {
      if (userSettings) {
        await updateDoc(settingsRef, {
          displayName: input.displayName,
          businessPhone: input.businessPhone,
          defaultLocation: input.defaultLocation,
          language: input.language,
          displayCurrency: input.displayCurrency,
          exchangeRate: input.exchangeRate,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(settingsRef, {
          displayName: input.displayName,
          businessPhone: input.businessPhone,
          defaultLocation: input.defaultLocation,
          language: input.language,
          displayCurrency: input.displayCurrency,
          exchangeRate: input.exchangeRate,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(
        error,
        userSettings ? OperationType.UPDATE : OperationType.CREATE,
        docPath
      );
    }
  };

  const handleSaveContact = async (input: ContactInput, editingId?: string) => {
    if (!user) return;
    const collectionPath = 'contacts';

    if (editingId) {
      const docPath = `${collectionPath}/${editingId}`;
      try {
        await updateDoc(doc(db, collectionPath, editingId), {
          name: input.name,
          phoneNumber: input.phoneNumber,
          hasTelegram: input.hasTelegram,
          location: input.location,
          category: input.category,
          item: input.item,
          notes: input.notes,
          updatedAt: serverTimestamp(),
        });
        setEditingContact(null);
        navigateTo('directory');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, docPath);
      }
      return;
    }

    try {
      await addDoc(collection(db, collectionPath), {
        name: input.name,
        phoneNumber: input.phoneNumber,
        hasTelegram: input.hasTelegram,
        location: input.location,
        category: input.category,
        item: input.item,
        notes: input.notes,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, collectionPath);
    }
  };

  const handleDeleteContact = async (id: string) => {
    if (!user) return;
    const docPath = `contacts/${id}`;
    try {
      await deleteDoc(doc(db, 'contacts', id));
      if (editingContact?.id === id) {
        setEditingContact(null);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  };

  const handleSaveSale = async (
    input: SaleInput & { totalAmount: number },
    editingId?: string
  ) => {
    if (!user) return;
    const collectionPath = 'sales';

    if (editingId) {
      const docPath = `${collectionPath}/${editingId}`;
      try {
        await updateDoc(doc(db, collectionPath, editingId), {
          productName: input.productName,
          quantity: input.quantity,
          unitPrice: input.unitPrice,
          totalAmount: input.totalAmount,
          customerName: input.customerName,
          location: input.location,
          category: input.category,
          saleDate: input.saleDate,
          notes: input.notes,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, docPath);
      }
      return;
    }

    try {
      await addDoc(collection(db, collectionPath), {
        productName: input.productName,
        quantity: input.quantity,
        unitPrice: input.unitPrice,
        totalAmount: input.totalAmount,
        customerName: input.customerName,
        location: input.location,
        category: input.category,
        saleDate: input.saleDate,
        notes: input.notes,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, collectionPath);
    }
  };

  const handleDeleteSale = async (id: string) => {
    if (!user) return;
    const docPath = `sales/${id}`;
    try {
      await deleteDoc(doc(db, 'sales', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  };

  const handleEditContact = (contact: ContactRecord) => {
    setEditingContact(contact);
    navigateTo('add');
    setTimeout(() => nameInputRef.current?.focus(), 60);
  };

  const handleCancelEdit = () => {
    setEditingContact(null);
    navigateTo('directory');
  };

  const handleFocusAdd = () => {
    setEditingContact(null);
    navigateTo('add');
    setTimeout(() => nameInputRef.current?.focus(), 60);
  };

  const handleFocusDirectory = () => {
    navigateTo('directory');
    setTimeout(() => searchInputRef.current?.focus(), 60);
  };

  const handleExportExcel = () => {
    if (contacts.length === 0) return;
    const header = t.directory.excelHeaders;
    const rows = contacts.map((c) => [
      c.name,
      c.phoneNumber,
      c.location,
      c.category,
      c.item,
      c.notes,
    ]);
    const sheetData = [header, ...rows];
    const worksheet = XLSX.utils.aoa_to_sheet(sheetData);
    worksheet['!cols'] = header.map((colTitle, colIndex) => {
      const maxLen = sheetData.reduce((acc, row) => {
        const val = String(row[colIndex] ?? '');
        return Math.max(acc, val.length);
      }, colTitle.length);
      return { wch: Math.min(Math.max(maxLen + 4, 14), 45) };
    });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, t.directory.excelSheetName);
    XLSX.writeFile(
      workbook,
      `fieldbook-contacts-${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  };

  const handleExportSalesExcel = (rowsToExport: SaleRecord[], rate = 4100) => {
    exportSalesExcel(rowsToExport, rate, t);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col overflow-x-hidden">
      {/* 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-[1320px] mx-auto px-3.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#/add"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('add');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Fieldbook
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={handleFocusDirectory}
              className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                user && activePage === 'directory' ? 'text-slate-900 underline' : ''
              }`}
            >
              {t.nav.directory}
            </button>
            <button
              type="button"
              onClick={handleFocusAdd}
              className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                user && activePage === 'add' ? 'text-slate-900 underline' : ''
              }`}
            >
              {t.nav.addContact}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('dashboard')}
              className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                user && activePage === 'dashboard' ? 'text-slate-900 underline' : ''
              }`}
            >
              {t.nav.dashboard}
            </button>
            <button
              type="button"
              onClick={handleExportExcel}
              disabled={!user || contacts.length === 0}
              className="hover:text-slate-900 hover:underline underline-offset-4 disabled:opacity-40 disabled:no-underline transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.exportExcel}
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => navigateTo('settings')}
                  aria-label={t.nav.settings}
                  title={t.nav.settings}
                  className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                    activePage === 'settings'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Settings className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline max-w-[120px] truncate">
                    {userSettings?.displayName || user.displayName || t.nav.settings}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleFocusAdd}
                  className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  {t.nav.newContact}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                disabled={!authReady || isSigningIn}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                {isSigningIn ? t.nav.signingIn : t.nav.signIn}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main id="top" className="flex-1 max-w-[1320px] w-full mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-5 sm:space-y-6">
        {/* Workspace Toolbar: Page Switcher + Language Switcher */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3 sm:gap-4">
          {user ? (
            <div
              role="tablist"
              aria-label="Workspace pages"
              className="grid grid-cols-2 sm:inline-flex sm:flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg w-full sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activePage === 'add'}
                onClick={() => navigateTo('add')}
                className={`px-2 sm:px-3.5 py-2 sm:py-1.5 text-xs font-medium rounded-md transition-colors text-center truncate sm:whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                  activePage === 'add'
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {t.pages.addTab}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activePage === 'directory'}
                onClick={() => navigateTo('directory')}
                className={`px-2 sm:px-3.5 py-2 sm:py-1.5 text-xs font-medium rounded-md transition-colors text-center truncate sm:whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                  activePage === 'directory'
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {t.pages.directoryTab}{' '}
                <span className="font-mono tabular-nums ml-0.5 sm:ml-1">({contacts.length})</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activePage === 'dashboard'}
                onClick={() => navigateTo('dashboard')}
                className={`px-2 sm:px-3.5 py-2 sm:py-1.5 text-xs font-medium rounded-md transition-colors text-center truncate sm:whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                  activePage === 'dashboard'
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {t.pages.dashboardTab}{' '}
                <span className="font-mono tabular-nums ml-0.5 sm:ml-1">({sales.length})</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activePage === 'settings'}
                onClick={() => navigateTo('settings')}
                className={`px-2 sm:px-3.5 py-2 sm:py-1.5 text-xs font-medium rounded-md transition-colors text-center truncate sm:whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                  activePage === 'settings'
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {t.pages.settingsTab}
              </button>
            </div>
          ) : (
            <div className="hidden sm:block" />
          )}

          <div
            role="group"
            aria-label={t.language.label}
            className="flex sm:inline-flex items-center justify-between sm:justify-start gap-1 p-1 bg-white border border-slate-200 rounded-lg w-full sm:w-auto"
          >
            <span className="inline-flex items-center gap-1.5 px-2.5 text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              {t.language.label}
            </span>
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                  lang === 'en'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {t.language.english}
              </button>
              <button
                type="button"
                onClick={() => setLang('km')}
                aria-pressed={lang === 'km'}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                  lang === 'km'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {t.language.khmer}
              </button>
            </div>
          </div>
        </div>

        {!authReady ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <p className="text-sm text-slate-500">{t.auth.initializing}</p>
          </div>
        ) : !user ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-stretch">
            {/* Left Sign-In Hero */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 sm:p-10 flex flex-col justify-between">
              <div className="space-y-4">
                <p className="text-xs font-medium text-blue-700 tracking-wide">
                  {t.auth.eyebrow}
                </p>
                <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance leading-tight">
                  {t.auth.heroTitle}
                </h1>
                <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                  {t.auth.heroDescription}
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 space-y-3">
                <button
                  type="button"
                  onClick={handleSignIn}
                  disabled={isSigningIn}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  {isSigningIn ? t.auth.connectingGoogle : t.auth.continueGoogle}
                </button>
                {authError && (
                  <p role="alert" className="text-xs text-red-700">
                    {authError}
                  </p>
                )}
              </div>
            </div>

            {/* Right Structured Schema Overview */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 sm:p-10 flex flex-col justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  {t.auth.schemaTitle}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  {t.auth.schemaSubtitle}
                </p>

                <dl className="mt-6 divide-y divide-slate-100 border-t border-b border-slate-100">
                  <div className="py-4 flex items-start gap-3.5">
                    <UserCheck className="w-4 h-4 text-blue-700 mt-1 shrink-0" aria-hidden="true" />
                    <div>
                      <dt className="text-sm font-medium text-slate-900">
                        {t.auth.fieldNameTitle}
                      </dt>
                      <dd className="text-sm text-slate-500 mt-0.5">
                        {t.auth.fieldNameDesc}
                      </dd>
                    </div>
                  </div>
                  <div className="py-4 flex items-start gap-3.5">
                    <Phone className="w-4 h-4 text-blue-700 mt-1 shrink-0" aria-hidden="true" />
                    <div>
                      <dt className="text-sm font-medium text-slate-900">
                        {t.auth.fieldPhoneTitle}
                      </dt>
                      <dd className="text-sm text-slate-500 mt-0.5">
                        {t.auth.fieldPhoneDesc}
                      </dd>
                    </div>
                  </div>
                  <div className="py-4 flex items-start gap-3.5">
                    <MapPin className="w-4 h-4 text-blue-700 mt-1 shrink-0" aria-hidden="true" />
                    <div>
                      <dt className="text-sm font-medium text-slate-900">
                        {t.auth.fieldLocationTitle}
                      </dt>
                      <dd className="text-sm text-slate-500 mt-0.5">
                        {t.auth.fieldLocationDesc}
                      </dd>
                    </div>
                  </div>
                  <div className="py-4 flex items-start gap-3.5">
                    <Tag className="w-4 h-4 text-blue-700 mt-1 shrink-0" aria-hidden="true" />
                    <div>
                      <dt className="text-sm font-medium text-slate-900">
                        {t.auth.fieldCategoryTitle}
                      </dt>
                      <dd className="text-sm text-slate-500 mt-0.5">
                        {t.auth.fieldCategoryDesc}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        ) : activePage === 'add' ? (
          /* Page 1: Dedicated Add / Edit Contact Page */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
            <div className="lg:col-span-7">
              <ContactForm
                t={t}
                editingContact={editingContact}
                existingCategories={existingCategories}
                existingLocations={existingLocations}
                existingItems={existingItems}
                defaultLocation={userSettings?.defaultLocation ?? ''}
                onSave={handleSaveContact}
                onCancelEdit={handleCancelEdit}
                nameInputRef={nameInputRef}
              />
            </div>

            <aside className="lg:col-span-5 space-y-4">
              {/* Directory Overview & Link to Dedicated Directory Page */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-5">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    {t.pages.overviewTitle}
                  </h2>
                  <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                    {t.pages.overviewSubtitle}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4 py-4 border-t border-b border-slate-100">
                  <div>
                    <p className="text-xs text-slate-500">{t.directory.savedContacts}</p>
                    <p className="text-xl font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
                      {contacts.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">{t.directory.categories}</p>
                    <p className="text-xl font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
                      {existingCategories.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">{t.directory.locations}</p>
                    <p className="text-xl font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
                      {existingLocations.length}
                    </p>
                  </div>
                </div>

                {contacts.length > 0 && (
                  <div className="space-y-2.5">
                    <p className="text-xs font-medium text-slate-500">
                      {t.pages.recentTitle}
                    </p>
                    <ul className="divide-y divide-slate-100">
                      {contacts.slice(0, 3).map((c) => (
                        <li key={c.id} className="py-2.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">
                              {c.name}
                            </p>
                            <p className="text-xs text-slate-500 truncate mt-0.5">
                              <span className="font-mono tabular-nums">{c.phoneNumber}</span>
                              <span aria-hidden="true"> · </span>
                              <span>{c.location}</span>
                              <span aria-hidden="true"> · </span>
                              <span>{c.category}</span>
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => navigateTo('directory')}
                  className="w-full h-10 px-4 inline-flex items-center justify-center gap-2 text-sm font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  <span>{t.pages.openDirectoryButton}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Account Card */}
              <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-900 truncate">
                    {userSettings?.displayName || user.displayName || t.auth.signedInFallback}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{user.email}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigateTo('settings')}
                    aria-label={t.nav.settings}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    {t.auth.signOut}
                  </button>
                </div>
              </div>
            </aside>
          </div>
        ) : activePage === 'directory' ? (
          /* Page 2: Dedicated Full-Width Contact Directory Page */
          <ContactDirectory
            t={t}
            lang={lang}
            contacts={contacts}
            loading={loadingContacts}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            selectedLocation={selectedLocation}
            onSelectLocation={setSelectedLocation}
            selectedItem={selectedItem}
            onSelectItem={setSelectedItem}
            onEdit={handleEditContact}
            onDelete={handleDeleteContact}
            onFocusAdd={handleFocusAdd}
            onExportExcel={handleExportExcel}
            searchInputRef={searchInputRef}
          />
        ) : activePage === 'dashboard' ? (
          /* Page 3: Total Product Sales Dashboard */
          <SalesDashboard
            t={t}
            lang={lang}
            sales={sales}
            contacts={contacts}
            loading={loadingSales}
            existingCategories={existingCategories}
            existingLocations={existingLocations}
            defaultLocation={userSettings?.defaultLocation ?? ''}
            businessName={userSettings?.displayName || user.displayName || ''}
            syncedDisplayCurrency={userSettings?.displayCurrency}
            syncedExchangeRate={userSettings?.exchangeRate}
            onSaveSale={handleSaveSale}
            onDeleteSale={handleDeleteSale}
            onExportSalesExcel={handleExportSalesExcel}
          />
        ) : (
          /* Page 4: User Account Settings */
          <AccountSettings
            user={user}
            t={t}
            lang={lang}
            settings={userSettings}
            loading={loadingSettings}
            contactsCount={contacts.length}
            salesCount={sales.length}
            existingLocations={existingLocations}
            currentDisplayCurrency={userSettings?.displayCurrency ?? 'KHR'}
            currentExchangeRate={userSettings?.exchangeRate ?? 4100}
            onSaveSettings={handleSaveUserSettings}
            onSwitchAccount={handleSwitchAccount}
            onSignOut={handleSignOut}
          />
        )}
      </main>
    </div>
  );
}
