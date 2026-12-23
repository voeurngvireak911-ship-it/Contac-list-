import React, { useMemo, useState } from 'react';
import {
  Bell,
  BellRing,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Pencil,
  Phone,
  Plus,
  Search,
  Square,
  CheckSquare,
  Trash2,
  X,
} from 'lucide-react';
import { Language, Translations } from '../lib/i18n';
import {
  ContactRecord,
  ContactStatus,
  FOLLOW_UP_ALERT_DAYS,
  FOLLOW_UP_YELLOW_DAYS,
  getDaysSinceDate,
  getEffectiveContactStatus,
  getTodayIsoDate,
  isContactReady,
  toTelegramUrl,
} from '../lib/validation';

export type QuickContactPatch = Partial<
  Pick<ContactRecord, 'status' | 'readyForFollowUp' | 'lastContactedDate'>
>;

interface ContactDirectoryProps {
  t: Translations;
  lang: Language;
  contacts: ContactRecord[];
  loading: boolean;
  currentUserId: string | null;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  selectedLocation: string;
  onSelectLocation: (location: string) => void;
  selectedItem: string;
  onSelectItem: (item: string) => void;
  selectedStatus: string;
  onSelectStatus: (status: string) => void;
  onQuickUpdateContact: (contact: ContactRecord, patch: QuickContactPatch) => Promise<void>;
  onEdit: (contact: ContactRecord) => void;
  onDelete: (id: string) => Promise<void>;
  onFocusAdd: () => void;
  onExportExcel: () => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

type SortField = 'recent' | 'name' | 'location' | 'category' | 'item';

const STATUS_META: Record<
  ContactStatus,
  { dotClass: string; badgeClass: string }
> = {
  new: {
    dotClass: 'bg-emerald-500',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  },
  follow_up: {
    dotClass: 'bg-amber-400',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  },
  old_customer: {
    dotClass: 'bg-red-500',
    badgeClass: 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800',
  },
};

export function ContactDirectory({
  t,
  lang,
  contacts,
  loading,
  currentUserId,
  selectedCategory,
  onSelectCategory,
  selectedLocation,
  onSelectLocation,
  selectedItem,
  onSelectItem,
  selectedStatus,
  onSelectStatus,
  onQuickUpdateContact,
  onEdit,
  onDelete,
  onFocusAdd,
  onExportExcel,
  searchInputRef,
}: ContactDirectoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortField>('recent');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of contacts) {
      counts.set(c.category, (counts.get(c.category) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0], lang));
  }, [contacts, lang]);

  const locations = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of contacts) {
      const loc = c.location.trim();
      if (loc) {
        counts.set(loc, (counts.get(loc) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0], lang));
  }, [contacts, lang]);

  const itemKinds = useMemo(() => {
    const counts = new Map<string, number>();
    for (const preset of t.form.presetItems) {
      counts.set(preset, 0);
    }
    for (const c of contacts) {
      const it = c.item.trim();
      if (it) {
        counts.set(it, (counts.get(it) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries());
  }, [contacts, t.form.presetItems]);

  const statusCounts = useMemo(() => {
    let newCount = 0;
    let followUpCount = 0;
    let oldCustomerCount = 0;
    let alert14Count = 0;
    let readyCount = 0;
    for (const c of contacts) {
      const effStatus = getEffectiveContactStatus(c);
      if (effStatus === 'new') newCount += 1;
      else if (effStatus === 'follow_up') followUpCount += 1;
      else if (effStatus === 'old_customer') oldCustomerCount += 1;
      if (getDaysSinceDate(c.lastContactedDate) >= FOLLOW_UP_ALERT_DAYS) {
        alert14Count += 1;
      }
      if (isContactReady(c)) {
        readyCount += 1;
      }
    }
    return { newCount, followUpCount, oldCustomerCount, alert14Count, readyCount };
  }, [contacts]);

  const getStatusLabel = (status: ContactStatus) => {
    if (status === 'follow_up') return t.form.statusFollowUp;
    if (status === 'old_customer') return t.form.statusOldCustomer;
    return t.form.statusNew;
  };

  const filteredContacts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = contacts.filter((c) => {
      if (selectedCategory !== 'All' && c.category !== selectedCategory) {
        return false;
      }
      if (selectedLocation !== 'All' && c.location.trim() !== selectedLocation) {
        return false;
      }
      if (selectedItem !== 'All' && c.item.trim() !== selectedItem) {
        return false;
      }
      const effStatus = getEffectiveContactStatus(c);
      if (selectedStatus === 'new' && effStatus !== 'new') {
        return false;
      }
      if (selectedStatus === 'follow_up' && effStatus !== 'follow_up') {
        return false;
      }
      if (selectedStatus === 'old_customer' && effStatus !== 'old_customer') {
        return false;
      }
      if (
        selectedStatus === 'alert_14d' &&
        getDaysSinceDate(c.lastContactedDate) < FOLLOW_UP_ALERT_DAYS
      ) {
        return false;
      }
      if (selectedStatus === 'ready' && !isContactReady(c)) {
        return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phoneNumber.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.item.toLowerCase().includes(q) ||
        c.notes.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name, lang);
      if (sortBy === 'location') return a.location.localeCompare(b.location, lang);
      if (sortBy === 'category') return a.category.localeCompare(b.category, lang);
      if (sortBy === 'item') return a.item.localeCompare(b.item, lang);
      return b.createdAtMs - a.createdAtMs;
    });
  }, [
    contacts,
    searchQuery,
    selectedCategory,
    selectedLocation,
    selectedItem,
    selectedStatus,
    sortBy,
    lang,
  ]);

  const handleCopyPhone = async (id: string, phoneNumber: string) => {
    try {
      await navigator.clipboard.writeText(phoneNumber);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard blocked in restricted contexts
    }
  };

  const handleConfirmDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDelete(id);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  const handleQuickUpdate = async (contact: ContactRecord, patch: QuickContactPatch) => {
    if (updatingId === contact.id) return;
    setUpdatingId(contact.id);
    try {
      await onQuickUpdateContact(contact, patch);
    } finally {
      setUpdatingId((prev) => (prev === contact.id ? null : prev));
    }
  };

  const hasEditableContacts = useMemo(
    () => Boolean(currentUserId && filteredContacts.some((c) => c.ownerId === currentUserId)),
    [currentUserId, filteredContacts]
  );

  const canManageContact = (contact: ContactRecord) =>
    Boolean(currentUserId && contact.ownerId === currentUserId);

  const handleMarkGreenContact = (contact: ContactRecord) => {
    if (!canManageContact(contact)) return;
    void handleQuickUpdate(contact, {
      ...(contact.status !== 'old_customer' ? { status: 'new' } : {}),
      lastContactedDate: getTodayIsoDate(),
    });
  };

  const handleToggleGetReady = (contact: ContactRecord) => {
    if (!canManageContact(contact)) return;
    const effStatus = getEffectiveContactStatus(contact);
    const effReady = isContactReady(contact);
    if (!effReady || effStatus === 'follow_up') {
      void handleQuickUpdate(contact, {
        readyForFollowUp: true,
        ...(contact.status !== 'old_customer' ? { status: 'new' } : {}),
        lastContactedDate: getTodayIsoDate(),
      });
    } else {
      void handleQuickUpdate(contact, {
        readyForFollowUp: false,
      });
    }
  };

  return (
    <section aria-labelledby="directory-heading" className="space-y-5 sm:space-y-6">
      {/* 14-Day Follow-Up Notification Alert Banner */}
      {statusCounts.alert14Count > 0 && (
        <div
          role="region"
          aria-label={t.directory.alert14DaysTitle}
          className="bg-amber-50 border border-amber-200 dark:bg-amber-950/40 dark:border-amber-800 rounded-xl px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start sm:items-center gap-3">
            <span className="p-2 rounded-lg bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300 shrink-0 mt-0.5 sm:mt-0">
              <BellRing className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-amber-950 dark:text-amber-200">
                {t.directory.alert14DaysTitle}
              </p>
              <p className="text-xs text-amber-800 dark:text-amber-300/90 mt-0.5">
                {t.directory.alert14DaysDesc(statusCounts.alert14Count)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onSelectStatus(selectedStatus === 'alert_14d' ? 'All' : 'alert_14d')
            }
            className={`w-full sm:w-auto px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 ${
              selectedStatus === 'alert_14d'
                ? 'bg-amber-900 text-white border-amber-900 dark:bg-amber-600 dark:border-amber-600'
                : 'bg-white text-amber-900 border-amber-300 hover:bg-amber-100 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-700 dark:hover:bg-amber-900/70'
            }`}
          >
            {selectedStatus === 'alert_14d'
              ? t.directory.clearFilters
              : t.directory.view14DaysAlert}
          </button>
        </div>
      )}

      {/* Summary Strip */}
      <div className="bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
        <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-4 sm:gap-8 w-full sm:w-auto">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.directory.savedContacts}</p>
            <p className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white font-mono tabular-nums mt-0.5">
              {contacts.length}
            </p>
          </div>
          <div className="h-9 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" aria-hidden="true" />
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.directory.categories}</p>
            <p className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white font-mono tabular-nums mt-0.5">
              {categories.length}
            </p>
          </div>
          <div className="h-9 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" aria-hidden="true" />
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.directory.locations}</p>
            <p className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white font-mono tabular-nums mt-0.5">
              {locations.length}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onExportExcel}
          disabled={contacts.length === 0}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 text-sm font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 dark:text-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          {t.directory.exportExcel}
        </button>
      </div>

      {/* Directory Container */}
      <div className="bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl overflow-hidden">
        {/* Search + Location Select + Sort Toolbar */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <h2
              id="directory-heading"
              className="text-base font-semibold text-slate-900 dark:text-white tracking-tight"
            >
              {t.directory.heading}
            </h2>

            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 w-full lg:w-auto">
              {/* Location Select Filter */}
              <div className="flex items-center justify-between sm:justify-start gap-2">
                <label
                  htmlFor="filter-location"
                  className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0"
                >
                  {t.directory.locationFilterLabel}
                </label>
                <select
                  id="filter-location"
                  value={selectedLocation}
                  onChange={(e) => onSelectLocation(e.target.value)}
                  className="flex-1 sm:flex-initial h-9 px-2.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 dark:text-slate-200 dark:bg-slate-800 dark:border-slate-700 rounded-lg sm:max-w-[180px] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
                >
                  <option value="All">{t.directory.allLocations}</option>
                  {locations.map(([loc, count]) => (
                    <option key={loc} value={loc}>
                      {loc} ({count})
                    </option>
                  ))}
                </select>
              </div>

              {/* Item Select Filter */}
              <div className="flex items-center justify-between sm:justify-start gap-2">
                <label
                  htmlFor="filter-item"
                  className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0"
                >
                  {t.directory.itemFilterLabel}
                </label>
                <select
                  id="filter-item"
                  value={selectedItem}
                  onChange={(e) => onSelectItem(e.target.value)}
                  className="flex-1 sm:flex-initial h-9 px-2.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 dark:text-slate-200 dark:bg-slate-800 dark:border-slate-700 rounded-lg sm:max-w-[210px] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
                >
                  <option value="All">{t.directory.allItems}</option>
                  {itemKinds.map(([itemName, count]) => (
                    <option key={itemName} value={itemName}>
                      {itemName} ({count})
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort Select */}
              <div className="flex items-center justify-between sm:justify-start gap-2">
                <label
                  htmlFor="sort-contacts"
                  className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0"
                >
                  {t.directory.sortBy}
                </label>
                <select
                  id="sort-contacts"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortField)}
                  className="flex-1 sm:flex-initial h-9 px-2.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 dark:text-slate-200 dark:bg-slate-800 dark:border-slate-700 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
                >
                  <option value="recent">{t.directory.sortRecent}</option>
                  <option value="name">{t.directory.sortName}</option>
                  <option value="location">{t.directory.sortLocation}</option>
                  <option value="category">{t.directory.sortCategory}</option>
                  <option value="item">{t.directory.sortItem}</option>
                </select>
              </div>
            </div>
          </div>

          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.directory.searchPlaceholder}
              aria-label={t.directory.searchAria}
              className="w-full h-10 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50 border border-slate-200 focus:bg-white dark:text-slate-100 dark:placeholder:text-slate-500 dark:bg-slate-800 dark:border-slate-700 dark:focus:bg-slate-800 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t.directory.clearSearchAria}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Status Points, 14-Day Alert & Get Ready Filter Buttons */}
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label={t.directory.statusFilterGroupAria}
          >
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1 whitespace-nowrap">
              {t.directory.statusFilterLabel}:
            </span>
            <button
              type="button"
              onClick={() => onSelectStatus('All')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                selectedStatus === 'All'
                  ? 'bg-slate-900 text-white dark:bg-blue-600'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-700'
              }`}
            >
              {t.directory.filterStatusAll}{' '}
              <span className="font-mono tabular-nums ml-1">{contacts.length}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectStatus('new')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                selectedStatus === 'new'
                  ? 'bg-emerald-700 text-white'
                  : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800 dark:hover:bg-emerald-900/60'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  selectedStatus === 'new' ? 'bg-white' : 'bg-emerald-500'
                }`}
                aria-hidden="true"
              />
              <span>{t.directory.filterNew}</span>
              <span className="font-mono tabular-nums ml-0.5">{statusCounts.newCount}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectStatus('follow_up')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                selectedStatus === 'follow_up'
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800 dark:hover:bg-amber-900/60'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  selectedStatus === 'follow_up' ? 'bg-white' : 'bg-amber-400'
                }`}
                aria-hidden="true"
              />
              <span>{t.directory.filterFollowUp}</span>
              <span className="font-mono tabular-nums ml-0.5">{statusCounts.followUpCount}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectStatus('old_customer')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                selectedStatus === 'old_customer'
                  ? 'bg-red-700 text-white'
                  : 'bg-red-50 text-red-900 hover:bg-red-100 border border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800 dark:hover:bg-red-900/60'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  selectedStatus === 'old_customer' ? 'bg-white' : 'bg-red-500'
                }`}
                aria-hidden="true"
              />
              <span>{t.directory.filterOldCustomer}</span>
              <span className="font-mono tabular-nums ml-0.5">{statusCounts.oldCustomerCount}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectStatus('alert_14d')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                selectedStatus === 'alert_14d'
                  ? 'bg-rose-700 text-white'
                  : statusCounts.alert14Count > 0
                    ? 'bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800 dark:hover:bg-rose-900/60'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-700'
              }`}
            >
              <Bell className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.directory.filter14DaysAlert}</span>
              <span className="font-mono tabular-nums ml-0.5">{statusCounts.alert14Count}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectStatus('ready')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                selectedStatus === 'ready'
                  ? 'bg-teal-700 text-white'
                  : 'bg-teal-50 text-teal-900 hover:bg-teal-100 border border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800 dark:hover:bg-teal-900/60'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.directory.filterGetReady}</span>
              <span className="font-mono tabular-nums ml-0.5">{statusCounts.readyCount}</span>
            </button>
          </div>

          {/* Interactive Item Filter Buttons */}
          {itemKinds.length > 0 && (
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label={t.directory.itemFilterGroupAria}
            >
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1 whitespace-nowrap">
                {t.directory.itemFilterLabel}:
              </span>
              <button
                type="button"
                onClick={() => onSelectItem('All')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                  selectedItem === 'All'
                    ? 'bg-blue-700 text-white dark:bg-blue-600'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-700'
                }`}
              >
                {t.directory.all}{' '}
                <span className="font-mono tabular-nums ml-1">{contacts.length}</span>
              </button>
              {itemKinds.map(([itemName, count]) => (
                <button
                  key={itemName}
                  type="button"
                  onClick={() => onSelectItem(itemName)}
                  className={`max-w-full text-left px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-normal sm:whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                    selectedItem === itemName
                      ? 'bg-blue-700 text-white dark:bg-blue-600'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-700'
                  }`}
                >
                  {itemName} <span className="font-mono tabular-nums ml-1">{count}</span>
                </button>
              ))}
            </div>
          )}

          {/* Interactive Category Filter Buttons */}
          {categories.length > 1 && (
            <div
              className="flex items-center gap-1.5 overflow-x-auto pb-1"
              role="group"
              aria-label={t.directory.filterGroupAria}
            >
              <button
                type="button"
                onClick={() => onSelectCategory('All')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                  selectedCategory === 'All'
                    ? 'bg-slate-900 text-white dark:bg-blue-600'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-700'
                }`}
              >
                {t.directory.all}{' '}
                <span className="font-mono tabular-nums ml-1">{contacts.length}</span>
              </button>
              {categories.map(([cat, count]) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                    selectedCategory === cat
                      ? 'bg-slate-900 text-white dark:bg-blue-600'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-700'
                  }`}
                >
                  {cat} <span className="font-mono tabular-nums ml-1">{count}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="divide-y divide-slate-100 dark:divide-slate-800" aria-busy="true" aria-label={t.directory.loadingAria}>
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="px-5 py-4 flex items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-40 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                  <div className="h-3 w-64 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                </div>
                <div className="h-4 w-28 bg-slate-100 dark:bg-slate-800 rounded animate-pulse hidden sm:block" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && contacts.length === 0 && (
          <div className="px-6 py-16 text-center max-w-md mx-auto">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              {t.directory.emptyTitle}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              {t.directory.emptyDesc}
            </p>
            {currentUserId && (
              <button
                type="button"
                onClick={onFocusAdd}
                className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                {t.directory.addFirstButton}
              </button>
            )}
          </div>
        )}

        {/* Filtered Empty State */}
        {!loading && contacts.length > 0 && filteredContacts.length === 0 && (
          <div className="px-6 py-14 text-center max-w-md mx-auto">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              {t.directory.filteredEmptyTitle}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
              {t.directory.filteredEmptyDesc}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onSelectCategory('All');
                onSelectLocation('All');
                onSelectItem('All');
                onSelectStatus('All');
              }}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 dark:text-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {t.directory.clearFilters}
            </button>
          </div>
        )}

        {/* Populated Data: Mobile Card List + Desktop Table */}
        {!loading && filteredContacts.length > 0 && (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-800">
              {filteredContacts.map((contact) => {
                const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  contact.location
                )}`;
                const isOwner = canManageContact(contact);
                const isConfirming = isOwner && confirmDeleteId === contact.id;
                const isDeleting = deletingId === contact.id;
                const isUpdating = updatingId === contact.id;
                const daysSince = getDaysSinceDate(contact.lastContactedDate);
                const isDue14 = daysSince >= FOLLOW_UP_ALERT_DAYS;
                const effectiveStatus = getEffectiveContactStatus(contact);
                const effectiveReady = isContactReady(contact);
                const isYellowDue5 =
                  daysSince >= FOLLOW_UP_YELLOW_DAYS &&
                  !isDue14 &&
                  effectiveStatus === 'follow_up';
                const meta = STATUS_META[effectiveStatus];

                return (
                  <div key={contact.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-2.5 h-2.5 rounded-full shrink-0 ${meta.dotClass}`}
                            title={getStatusLabel(effectiveStatus)}
                            aria-hidden="true"
                          />
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {contact.name}
                          </h3>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          <span>{contact.category}</span>
                          {contact.item ? (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span className="text-slate-700 dark:text-slate-300 font-medium">{contact.item}</span>
                            </>
                          ) : null}
                        </p>
                      </div>

                      {isOwner && (isConfirming ? (
                        <div className="inline-flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => handleConfirmDelete(contact.id)}
                            className="px-2.5 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-md"
                          >
                            {isDeleting ? t.directory.deleting : t.directory.confirmDelete}
                          </button>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 dark:text-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-md"
                          >
                            {t.directory.cancelDelete}
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onEdit(contact)}
                            aria-label={t.directory.editAria(contact.name)}
                            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 rounded-lg"
                          >
                            <Pencil className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(contact.id)}
                            aria-label={t.directory.deleteAria(contact.name)}
                            className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-red-950/60 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Get Ready Check */}
                    <div className="flex flex-wrap items-center justify-end gap-2 pt-0.5">
                      {isOwner ? (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleToggleGetReady(contact)}
                          aria-pressed={effectiveReady}
                          aria-label={t.directory.toggleGetReadyAria(contact.name)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors ${
                            effectiveReady
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700'
                          }`}
                        >
                          {effectiveReady ? (
                            <CheckSquare className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                          ) : (
                            <Square className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                          )}
                          <span>
                            {effectiveReady
                              ? t.directory.getReadyCheckedLabel
                              : t.directory.getReadyUncheckedLabel}
                          </span>
                        </button>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border ${
                            effectiveReady
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700'
                              : 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-800/70 dark:text-slate-400 dark:border-slate-700'
                          }`}
                        >
                          {effectiveReady ? (
                            <CheckSquare className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                          ) : (
                            <Square className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                          )}
                          <span>
                            {effectiveReady
                              ? t.directory.getReadyCheckedLabel
                              : t.directory.getReadyUncheckedLabel}
                          </span>
                        </span>
                      )}
                    </div>

                    {/* 5-day / 14-day Follow-Up Alert & Last Contact Date */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                        <span>{t.directory.lastContactPrefix}</span>
                        <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {contact.lastContactedDate}
                        </span>
                        <span className="text-slate-400 dark:text-slate-500">
                          ({daysSince === 0 ? t.directory.todayWord : t.directory.daysAgo(daysSince)})
                        </span>
                        {isYellowDue5 && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 dark:text-amber-300 dark:bg-amber-950/60 dark:border-amber-800 rounded">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" aria-hidden="true" />
                            <span>{t.directory.due5DaysBadge(daysSince)}</span>
                          </span>
                        )}
                      </div>
                      {isDue14 && (
                        <div className="flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-rose-800 bg-rose-50 border border-rose-200 dark:text-rose-300 dark:bg-rose-950/60 dark:border-rose-800 rounded">
                            <BellRing className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>{t.directory.dueAlertBadge(daysSince)}</span>
                          </span>
                          {isOwner && (
                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() => handleMarkGreenContact(contact)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 dark:text-blue-300 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 dark:border-blue-800 rounded"
                            >
                              <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span>{t.directory.markContactedButton}</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="inline-flex items-center gap-1.5">
                        <span className="font-mono tabular-nums text-sm font-medium text-slate-900 dark:text-slate-100">
                          {contact.phoneNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyPhone(contact.id, contact.phoneNumber)}
                          aria-label={t.directory.copyPhoneAria(contact.name)}
                          className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 rounded"
                        >
                          {copiedId === contact.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>

                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-slate-600 hover:text-blue-700 dark:text-slate-300 dark:hover:text-blue-400"
                      >
                        <span className="truncate max-w-[160px]">{contact.location}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                      </a>
                    </div>

                    {contact.notes && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">{contact.notes}</p>
                    )}

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <a
                        href={`tel:${contact.phoneNumber.replace(/\s+/g, '')}`}
                        onClick={() => handleMarkGreenContact(contact)}
                        className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 dark:border-emerald-800 rounded-lg transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{t.directory.callButton}</span>
                      </a>
                      <a
                        href={toTelegramUrl(contact.phoneNumber)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => handleMarkGreenContact(contact)}
                        className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium border rounded-lg transition-colors ${
                          contact.hasTelegram
                            ? 'text-white bg-sky-600 hover:bg-sky-700 border-sky-600'
                            : 'text-sky-800 bg-sky-50 hover:bg-sky-100 border-sky-200 dark:text-sky-300 dark:bg-sky-950/60 dark:hover:bg-sky-900/60 dark:border-sky-800'
                        }`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="w-3.5 h-3.5 shrink-0"
                          aria-hidden="true"
                        >
                          <path d="M21.94 4.66a1.5 1.5 0 0 0-1.6-.25L2.9 11.4a1.25 1.25 0 0 0 .06 2.34l4.47 1.46 1.72 5.44a1.1 1.1 0 0 0 1.85.44l2.58-2.66 4.74 3.48a1.4 1.4 0 0 0 2.19-.85l3-15a1.5 1.5 0 0 0-.57-1.39ZM9.53 14.95l-.95 3.16-.92-2.92 9.48-6.48-7.61 6.24Z" />
                        </svg>
                        <span>{t.directory.telegramButton}</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/60 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th scope="col" className="py-3 pl-5 pr-4">
                    {t.directory.colName}
                  </th>
                  <th scope="col" className="py-3 px-4">
                    {t.directory.colGetReady}
                  </th>
                  <th scope="col" className="py-3 px-4">
                    {t.directory.colPhone}
                  </th>
                  <th scope="col" className="py-3 px-4">
                    {t.directory.colLocation}
                  </th>
                  <th scope="col" className="py-3 px-4">
                    {t.directory.colCategory}
                  </th>
                  <th scope="col" className="py-3 px-4">
                    {t.directory.colItem}
                  </th>
                  {hasEditableContacts && (
                    <th scope="col" className="py-3 pl-4 pr-5 text-right">
                      {t.directory.colActions}
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filteredContacts.map((contact) => {
                  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    contact.location
                  )}`;
                  const isOwner = canManageContact(contact);
                  const isConfirming = isOwner && confirmDeleteId === contact.id;
                  const isDeleting = deletingId === contact.id;
                  const isUpdating = updatingId === contact.id;
                  const daysSince = getDaysSinceDate(contact.lastContactedDate);
                  const isDue14 = daysSince >= FOLLOW_UP_ALERT_DAYS;
                  const effectiveStatus = getEffectiveContactStatus(contact);
                  const effectiveReady = isContactReady(contact);
                  const isYellowDue5 =
                    daysSince >= FOLLOW_UP_YELLOW_DAYS &&
                    !isDue14 &&
                    effectiveStatus === 'follow_up';
                  const meta = STATUS_META[effectiveStatus];

                  return (
                    <tr
                      key={contact.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors align-middle"
                    >
                      {/* Contact Name + dot + 5d/14d follow-up alert */}
                      <td className="py-3.5 pl-5 pr-4 min-w-[190px]">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2.5 h-2.5 rounded-full shrink-0 ${meta.dotClass}`}
                            title={getStatusLabel(effectiveStatus)}
                            aria-hidden="true"
                          />
                          <span className="font-medium text-slate-900 dark:text-white">{contact.name}</span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="font-mono tabular-nums">
                            {contact.lastContactedDate}
                          </span>
                          <span className="text-slate-400 dark:text-slate-500">
                            ({daysSince === 0 ? t.directory.todayWord : t.directory.daysAgo(daysSince)})
                          </span>
                          {isYellowDue5 && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 font-medium text-amber-800 bg-amber-50 border border-amber-200 dark:text-amber-300 dark:bg-amber-950/60 dark:border-amber-800 rounded">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" aria-hidden="true" />
                              <span>{t.directory.due5DaysBadge(daysSince)}</span>
                            </span>
                          )}
                          {isDue14 && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 font-medium text-rose-800 bg-rose-50 border border-rose-200 dark:text-rose-300 dark:bg-rose-950/60 dark:border-rose-800 rounded">
                              <BellRing className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span>{t.directory.dueAlertBadge(daysSince)}</span>
                            </span>
                          )}
                        </div>
                        {isDue14 && isOwner && (
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => handleMarkGreenContact(contact)}
                            className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 dark:text-blue-300 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 dark:border-blue-800 rounded transition-colors"
                          >
                            <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>{t.directory.markContactedButton}</span>
                          </button>
                        )}
                        {contact.notes && (
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                            {contact.notes}
                          </div>
                        )}
                      </td>

                      {/* Get Ready Check Toggle */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {isOwner ? (
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => handleToggleGetReady(contact)}
                            aria-pressed={effectiveReady}
                            aria-label={t.directory.toggleGetReadyAria(contact.name)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                              effectiveReady
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700'
                            }`}
                          >
                            {effectiveReady ? (
                              <CheckSquare className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                            ) : (
                              <Square className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                            )}
                            <span>
                              {effectiveReady
                                ? t.directory.getReadyCheckedLabel
                                : t.directory.getReadyUncheckedLabel}
                            </span>
                          </button>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 ${
                              effectiveReady
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700'
                                : 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-800/70 dark:text-slate-400 dark:border-slate-700'
                            }`}
                          >
                            {effectiveReady ? (
                              <CheckSquare className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                            ) : (
                              <Square className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                            )}
                            <span>
                              {effectiveReady
                                ? t.directory.getReadyCheckedLabel
                                : t.directory.getReadyUncheckedLabel}
                            </span>
                          </span>
                        )}
                      </td>

                      {/* Phone Number + Call & Telegram Buttons */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="inline-flex items-center gap-1">
                            <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100 font-medium">
                              {contact.phoneNumber}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyPhone(contact.id, contact.phoneNumber)}
                              aria-label={t.directory.copyPhoneAria(contact.name)}
                              title={t.directory.copyPhoneTitle}
                              className="p-1 text-slate-400 hover:text-slate-800 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 rounded transition-colors"
                            >
                              {copiedId === contact.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                            </button>
                          </div>

                          <div className="inline-flex items-center gap-1.5">
                            <a
                              href={`tel:${contact.phoneNumber.replace(/\s+/g, '')}`}
                              onClick={() => handleMarkGreenContact(contact)}
                              title={t.directory.callTitle}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 dark:border-emerald-800 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700"
                            >
                              <Phone className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span>{t.directory.callButton}</span>
                            </a>

                            <a
                              href={toTelegramUrl(contact.phoneNumber)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => handleMarkGreenContact(contact)}
                              aria-label={t.directory.openTelegramAria(contact.name)}
                              title={t.directory.openTelegramTitle}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-600 ${
                                contact.hasTelegram
                                  ? 'text-white bg-sky-600 hover:bg-sky-700 border-sky-600'
                                  : 'text-sky-800 bg-sky-50 hover:bg-sky-100 border-sky-200 dark:text-sky-300 dark:bg-sky-950/60 dark:hover:bg-sky-900/60 dark:border-sky-800'
                              }`}
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                className="w-3 h-3 shrink-0"
                                aria-hidden="true"
                              >
                                <path d="M21.94 4.66a1.5 1.5 0 0 0-1.6-.25L2.9 11.4a1.25 1.25 0 0 0 .06 2.34l4.47 1.46 1.72 5.44a1.1 1.1 0 0 0 1.85.44l2.58-2.66 4.74 3.48a1.4 1.4 0 0 0 2.19-.85l3-15a1.5 1.5 0 0 0-.57-1.39ZM9.53 14.95l-.95 3.16-.92-2.92 9.48-6.48-7.61 6.24Z" />
                              </svg>
                              <span>{t.directory.telegramButton}</span>
                            </a>
                          </div>
                        </div>
                      </td>

                      {/* Location */}
                      <td className="py-3.5 px-4 min-w-[140px] max-w-[220px]">
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-slate-700 hover:text-blue-700 dark:text-slate-300 dark:hover:text-blue-400 group"
                          title={t.directory.openMapsTitle(contact.location)}
                        >
                          <span className="truncate max-w-[180px]">{contact.location}</span>
                          <ExternalLink
                            className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-700 dark:group-hover:text-blue-400 shrink-0"
                            aria-hidden="true"
                          />
                        </a>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-700 dark:text-slate-300 font-medium">
                        {contact.category}
                      </td>

                      {/* Item */}
                      <td className="py-3.5 px-4 min-w-[120px] max-w-[200px] text-slate-700 dark:text-slate-300">
                        {contact.item ? (
                          <span className="truncate block max-w-[180px]" title={contact.item}>
                            {contact.item}
                          </span>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-600">—</span>
                        )}
                      </td>

                      {/* Actions */}
                      {hasEditableContacts && (
                        <td className="py-3.5 pl-4 pr-5 text-right whitespace-nowrap">
                          {!isOwner ? (
                            <span className="text-slate-400 dark:text-slate-600">—</span>
                          ) : isConfirming ? (
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => handleConfirmDelete(contact.id)}
                                className="px-2.5 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap shrink-0"
                              >
                                {isDeleting ? t.directory.deleting : t.directory.confirmDelete}
                              </button>
                              <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 dark:text-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0"
                              >
                                {t.directory.cancelDelete}
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => onEdit(contact)}
                                aria-label={t.directory.editAria(contact.name)}
                                title={t.directory.editTitle}
                                className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 rounded-lg transition-colors"
                              >
                                <Pencil className="w-4 h-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(contact.id)}
                                aria-label={t.directory.deleteAria(contact.name)}
                                title={t.directory.deleteTitle}
                                className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-red-950/60 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
