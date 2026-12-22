import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Language, Translations } from '../lib/i18n';
import { ContactRecord, toTelegramUrl } from '../lib/validation';

interface ContactDirectoryProps {
  t: Translations;
  lang: Language;
  contacts: ContactRecord[];
  loading: boolean;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  selectedLocation: string;
  onSelectLocation: (location: string) => void;
  selectedItem: string;
  onSelectItem: (item: string) => void;
  onEdit: (contact: ContactRecord) => void;
  onDelete: (id: string) => Promise<void>;
  onFocusAdd: () => void;
  onExportExcel: () => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

type SortField = 'recent' | 'name' | 'location' | 'category' | 'item';

export function ContactDirectory({
  t,
  lang,
  contacts,
  loading,
  selectedCategory,
  onSelectCategory,
  selectedLocation,
  onSelectLocation,
  selectedItem,
  onSelectItem,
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
  }, [contacts, searchQuery, selectedCategory, selectedLocation, selectedItem, sortBy, lang]);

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

  return (
    <section aria-labelledby="directory-heading" className="space-y-6">
      {/* Summary Strip */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
        <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-4 sm:gap-8 w-full sm:w-auto">
          <div>
            <p className="text-xs font-medium text-slate-500">{t.directory.savedContacts}</p>
            <p className="text-xl sm:text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
              {contacts.length}
            </p>
          </div>
          <div className="h-9 w-px bg-slate-200 hidden sm:block" aria-hidden="true" />
          <div>
            <p className="text-xs font-medium text-slate-500">{t.directory.categories}</p>
            <p className="text-xl sm:text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
              {categories.length}
            </p>
          </div>
          <div className="h-9 w-px bg-slate-200 hidden sm:block" aria-hidden="true" />
          <div>
            <p className="text-xs font-medium text-slate-500">{t.directory.locations}</p>
            <p className="text-xl sm:text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
              {locations.length}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onExportExcel}
          disabled={contacts.length === 0}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 text-sm font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          {t.directory.exportExcel}
        </button>
      </div>

      {/* Directory Container */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {/* Search + Location Select + Sort Toolbar */}
        <div className="p-4 sm:p-5 border-b border-slate-200 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <h2
              id="directory-heading"
              className="text-base font-semibold text-slate-900 tracking-tight"
            >
              {t.directory.heading}
            </h2>

            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 w-full lg:w-auto">
              {/* Location Select Filter */}
              <div className="flex items-center justify-between sm:justify-start gap-2">
                <label
                  htmlFor="filter-location"
                  className="text-xs text-slate-500 whitespace-nowrap shrink-0"
                >
                  {t.directory.locationFilterLabel}
                </label>
                <select
                  id="filter-location"
                  value={selectedLocation}
                  onChange={(e) => onSelectLocation(e.target.value)}
                  className="flex-1 sm:flex-initial h-9 px-2.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg sm:max-w-[180px] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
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
                  className="text-xs text-slate-500 whitespace-nowrap shrink-0"
                >
                  {t.directory.itemFilterLabel}
                </label>
                <select
                  id="filter-item"
                  value={selectedItem}
                  onChange={(e) => onSelectItem(e.target.value)}
                  className="flex-1 sm:flex-initial h-9 px-2.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg sm:max-w-[210px] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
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
                  className="text-xs text-slate-500 whitespace-nowrap shrink-0"
                >
                  {t.directory.sortBy}
                </label>
                <select
                  id="sort-contacts"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortField)}
                  className="flex-1 sm:flex-initial h-9 px-2.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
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
              className="w-full h-10 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t.directory.clearSearchAria}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Interactive Item Filter Buttons */}
          {itemKinds.length > 0 && (
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label={t.directory.itemFilterGroupAria}
            >
              <span className="text-xs font-medium text-slate-500 mr-1 whitespace-nowrap">
                {t.directory.itemFilterLabel}:
              </span>
              <button
                type="button"
                onClick={() => onSelectItem('All')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                  selectedItem === 'All'
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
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
                      ? 'bg-blue-700 text-white'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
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
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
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
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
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
          <div className="divide-y divide-slate-100" aria-busy="true" aria-label={t.directory.loadingAria}>
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="px-5 py-4 flex items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-40 bg-slate-100 rounded animate-pulse" />
                  <div className="h-3 w-64 bg-slate-100 rounded animate-pulse" />
                </div>
                <div className="h-4 w-28 bg-slate-100 rounded animate-pulse hidden sm:block" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && contacts.length === 0 && (
          <div className="px-6 py-16 text-center max-w-md mx-auto">
            <h3 className="text-base font-semibold text-slate-900">
              {t.directory.emptyTitle}
            </h3>
            <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
              {t.directory.emptyDesc}
            </p>
            <button
              type="button"
              onClick={onFocusAdd}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              {t.directory.addFirstButton}
            </button>
          </div>
        )}

        {/* Filtered Empty State */}
        {!loading && contacts.length > 0 && filteredContacts.length === 0 && (
          <div className="px-6 py-14 text-center max-w-md mx-auto">
            <h3 className="text-base font-semibold text-slate-900">
              {t.directory.filteredEmptyTitle}
            </h3>
            <p className="text-sm text-slate-500 mt-1.5">
              {t.directory.filteredEmptyDesc}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onSelectCategory('All');
                onSelectLocation('All');
                onSelectItem('All');
              }}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {t.directory.clearFilters}
            </button>
          </div>
        )}

        {/* Populated Data: Mobile Card List + Desktop Table */}
        {!loading && filteredContacts.length > 0 && (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-slate-200">
              {filteredContacts.map((contact) => {
                const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  contact.location
                )}`;
                const isConfirming = confirmDeleteId === contact.id;
                const isDeleting = deletingId === contact.id;

                return (
                  <div key={contact.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-slate-900 truncate">
                          {contact.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          <span>{contact.category}</span>
                          {contact.item ? (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span className="text-slate-700 font-medium">{contact.item}</span>
                            </>
                          ) : null}
                        </p>
                      </div>

                      {isConfirming ? (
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
                            className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md"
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
                            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
                          >
                            <Pencil className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(contact.id)}
                            aria-label={t.directory.deleteAria(contact.name)}
                            className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="inline-flex items-center gap-1.5">
                        <span className="font-mono tabular-nums text-sm font-medium text-slate-900">
                          {contact.phoneNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyPhone(contact.id, contact.phoneNumber)}
                          aria-label={t.directory.copyPhoneAria(contact.name)}
                          className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded"
                        >
                          {copiedId === contact.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>

                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-slate-600 hover:text-blue-700"
                      >
                        <span className="truncate max-w-[160px]">{contact.location}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                      </a>
                    </div>

                    {contact.notes && (
                      <p className="text-xs text-slate-500">{contact.notes}</p>
                    )}

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <a
                        href={`tel:${contact.phoneNumber.replace(/\s+/g, '')}`}
                        className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{t.directory.callButton}</span>
                      </a>
                      <a
                        href={toTelegramUrl(contact.phoneNumber)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium border rounded-lg transition-colors ${
                          contact.hasTelegram
                            ? 'text-white bg-sky-600 hover:bg-sky-700 border-sky-600'
                            : 'text-sky-800 bg-sky-50 hover:bg-sky-100 border-sky-200'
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
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th scope="col" className="py-3 pl-5 pr-4">
                    {t.directory.colName}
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
                  <th scope="col" className="py-3 pl-4 pr-5 text-right">
                    {t.directory.colActions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredContacts.map((contact) => {
                  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    contact.location
                  )}`;
                  const isConfirming = confirmDeleteId === contact.id;
                  const isDeleting = deletingId === contact.id;

                  return (
                    <tr
                      key={contact.id}
                      className="hover:bg-slate-50/80 transition-colors align-middle"
                    >
                      {/* Contact Name + optional note */}
                      <td className="py-3.5 pl-5 pr-4 min-w-[160px]">
                        <div className="font-medium text-slate-900">
                          {contact.name}
                        </div>
                        {contact.notes && (
                          <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                            {contact.notes}
                          </div>
                        )}
                      </td>

                      {/* Phone Number + Call & Telegram Buttons */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="inline-flex items-center gap-1">
                            <span className="font-mono tabular-nums text-slate-900 font-medium">
                              {contact.phoneNumber}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyPhone(contact.id, contact.phoneNumber)}
                              aria-label={t.directory.copyPhoneAria(contact.name)}
                              title={t.directory.copyPhoneTitle}
                              className="p-1 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded transition-colors"
                            >
                              {copiedId === contact.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                            </button>
                          </div>

                          <div className="inline-flex items-center gap-1.5">
                            <a
                              href={`tel:${contact.phoneNumber.replace(/\s+/g, '')}`}
                              title={t.directory.callTitle}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700"
                            >
                              <Phone className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span>{t.directory.callButton}</span>
                            </a>

                            <a
                              href={toTelegramUrl(contact.phoneNumber)}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={t.directory.openTelegramAria(contact.name)}
                              title={t.directory.openTelegramTitle}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-600 ${
                                contact.hasTelegram
                                  ? 'text-white bg-sky-600 hover:bg-sky-700 border-sky-600'
                                  : 'text-sky-800 bg-sky-50 hover:bg-sky-100 border-sky-200'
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
                          className="inline-flex items-center gap-1.5 text-slate-700 hover:text-blue-700 group"
                          title={t.directory.openMapsTitle(contact.location)}
                        >
                          <span className="truncate max-w-[180px]">{contact.location}</span>
                          <ExternalLink
                            className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-700 shrink-0"
                            aria-hidden="true"
                          />
                        </a>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-700 font-medium">
                        {contact.category}
                      </td>

                      {/* Item */}
                      <td className="py-3.5 px-4 min-w-[120px] max-w-[200px] text-slate-700">
                        {contact.item ? (
                          <span className="truncate block max-w-[180px]" title={contact.item}>
                            {contact.item}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 pl-4 pr-5 text-right whitespace-nowrap">
                        {isConfirming ? (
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
                              className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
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
                              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                              <Pencil className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(contact.id)}
                              aria-label={t.directory.deleteAria(contact.name)}
                              title={t.directory.deleteTitle}
                              className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </td>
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
