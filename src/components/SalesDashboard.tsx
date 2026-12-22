import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Calendar,
  Check,
  DollarSign,
  Download,
  FileText,
  MapPin,
  Package,
  Pencil,
  Tag,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { Language, Translations } from '../lib/i18n';
import { exportSalesPdf } from '../lib/salesReportExport';
import {
  ContactRecord,
  SALE_LIMITS,
  SaleInput,
  SaleRecord,
  SaleValidationErrors,
  sanitizeSaleInput,
  validateSaleInput,
} from '../lib/validation';
import { SalesDonutChart } from './SalesDonutChart';

interface SalesDashboardProps {
  t: Translations;
  lang: Language;
  sales: SaleRecord[];
  contacts: ContactRecord[];
  loading: boolean;
  existingCategories: string[];
  existingLocations: string[];
  defaultLocation?: string;
  businessName?: string;
  syncedDisplayCurrency?: 'KHR' | 'USD';
  syncedExchangeRate?: number;
  onSaveSale: (input: SaleInput & { totalAmount: number }, editingId?: string) => Promise<void>;
  onDeleteSale: (id: string) => Promise<void>;
  onExportSalesExcel: (rows: SaleRecord[], exchangeRate?: number) => void;
}

type DateFilter = 'all' | 'month' | 'today';
type PriceCurrency = 'USD' | 'KHR';

const KHR_RATE_STORAGE_KEY = 'fieldbook_khr_rate';
const DISPLAY_CURRENCY_STORAGE_KEY = 'fieldbook_display_currency';
const DEFAULT_KHR_RATE = 4100;

function getInitialDisplayCurrency(): PriceCurrency {
  try {
    const saved = localStorage.getItem(DISPLAY_CURRENCY_STORAGE_KEY);
    if (saved === 'USD' || saved === 'KHR') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'KHR';
}

function getInitialExchangeRate(): number {
  try {
    const raw = localStorage.getItem(KHR_RATE_STORAGE_KEY);
    if (raw) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed >= 100 && parsed <= 100000) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_KHR_RATE;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatKhr(usd: number, rate: number): string {
  return `${Math.round(usd * rate).toLocaleString('en-US')} ៛`;
}

export function SalesDashboard({
  t,
  lang,
  sales,
  contacts,
  loading,
  existingCategories,
  existingLocations,
  defaultLocation = '',
  businessName = '',
  syncedDisplayCurrency,
  syncedExchangeRate,
  onSaveSale,
  onDeleteSale,
  onExportSalesExcel,
}: SalesDashboardProps) {
  const todayIso = getTodayIso();
  const monthPrefix = todayIso.slice(0, 7);

  const [editingSale, setEditingSale] = useState<SaleRecord | null>(null);
  const [selectedContactId, setSelectedContactId] = useState<string>('');
  const [productName, setProductName] = useState('');
  const [quantity, setQuantity] = useState<string>('1');
  const [unitPrice, setUnitPrice] = useState<string>('0');
  const [priceCurrency, setPriceCurrency] = useState<PriceCurrency>('KHR');
  const [displayCurrency, setDisplayCurrency] = useState<PriceCurrency>(
    () => syncedDisplayCurrency ?? getInitialDisplayCurrency()
  );
  const [exchangeRate, setExchangeRate] = useState<number>(
    () => syncedExchangeRate ?? getInitialExchangeRate()
  );
  const [exchangeRateInput, setExchangeRateInput] = useState<string>(() =>
    String(syncedExchangeRate ?? getInitialExchangeRate())
  );
  const [customerName, setCustomerName] = useState('');
  const [location, setLocation] = useState(defaultLocation);
  const [category, setCategory] = useState<string>(t.form.presetCategories[0]);
  const [saleDate, setSaleDate] = useState<string>(todayIso);
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState<SaleValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedMode, setSavedMode] = useState<'new' | 'edit' | null>(null);

  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [locationFilter, setLocationFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  useEffect(() => {
    if (syncedDisplayCurrency) {
      setDisplayCurrency(syncedDisplayCurrency);
    }
  }, [syncedDisplayCurrency]);

  useEffect(() => {
    if (
      typeof syncedExchangeRate === 'number' &&
      Number.isFinite(syncedExchangeRate) &&
      syncedExchangeRate >= 100 &&
      syncedExchangeRate <= 100000
    ) {
      setExchangeRate(syncedExchangeRate);
      setExchangeRateInput(String(syncedExchangeRate));
    }
  }, [syncedExchangeRate]);

  useEffect(() => {
    if (!editingSale && defaultLocation && !location) {
      setLocation(defaultLocation);
    }
  }, [defaultLocation, editingSale, location]);

  const locationOptions = useMemo(() => {
    const base = [
      ...t.form.presetLocations,
      ...existingLocations,
      ...sales.map((s) => s.location.trim()).filter(Boolean),
    ];
    return Array.from(new Set(base)).sort((a, b) => a.localeCompare(b, lang));
  }, [t.form.presetLocations, existingLocations, sales, lang]);

  const categorySuggestions = useMemo(() => {
    const base = [
      ...t.form.presetCategories,
      ...sales.map((s) => s.category.trim()).filter(Boolean),
    ];
    return Array.from(new Set(base));
  }, [t.form.presetCategories, sales]);

  const productSuggestions = useMemo(() => {
    const fromContacts = contacts.map((c) => c.item.trim()).filter(Boolean);
    const fromSales = sales.map((s) => s.productName.trim()).filter(Boolean);
    return Array.from(new Set([...t.form.presetItems, ...fromContacts, ...fromSales])).slice(0, 14);
  }, [t.form.presetItems, contacts, sales]);

  const computedPreview = useMemo(() => {
    const q = Math.max(0, Number(quantity) || 0);
    const rawPrice = Math.max(0, Number(unitPrice) || 0);
    const unitUsd = priceCurrency === 'KHR' ? rawPrice / exchangeRate : rawPrice;
    const usdTotal = q * unitUsd;
    const khrTotal = Math.round(usdTotal * exchangeRate);
    return { unitUsd, usdTotal, khrTotal };
  }, [quantity, unitPrice, priceCurrency, exchangeRate]);

  const handleExchangeRateChange = (val: string) => {
    setExchangeRateInput(val);
    const parsed = Number(val);
    if (Number.isFinite(parsed) && parsed >= 100 && parsed <= 100000) {
      setExchangeRate(parsed);
      try {
        localStorage.setItem(KHR_RATE_STORAGE_KEY, String(parsed));
      } catch {
        // Ignore storage errors
      }
    }
  };

  const handleSwitchCurrency = (nextCurrency: PriceCurrency) => {
    if (nextCurrency === priceCurrency) return;
    const current = Number(unitPrice);
    if (Number.isFinite(current) && current > 0) {
      if (nextCurrency === 'KHR') {
        setUnitPrice(String(Math.round(current * exchangeRate)));
      } else {
        setUnitPrice((current / exchangeRate).toFixed(2));
      }
    }
    setPriceCurrency(nextCurrency);
    if (errors.unitPrice) setErrors((p) => ({ ...p, unitPrice: undefined }));
  };

  const handleDisplayCurrencyChange = (nextCurrency: PriceCurrency) => {
    setDisplayCurrency(nextCurrency);
    try {
      localStorage.setItem(DISPLAY_CURRENCY_STORAGE_KEY, nextCurrency);
    } catch {
      // Ignore storage errors
    }
  };

  const formatPrimary = (usd: number) =>
    displayCurrency === 'KHR' ? formatKhr(usd, exchangeRate) : formatUsd(usd);
  const formatSecondary = (usd: number) =>
    displayCurrency === 'KHR' ? formatUsd(usd) : formatKhr(usd, exchangeRate);

  const handleDownloadPdf = async () => {
    if (filteredSales.length === 0 || isExportingPdf) return;
    setIsExportingPdf(true);
    try {
      const dateLabel =
        dateFilter === 'today'
          ? t.sales.filterToday
          : dateFilter === 'month'
            ? t.sales.filterThisMonth
            : t.sales.filterAllTime;
      const locLabel =
        locationFilter === 'All' ? t.sales.allLocations : locationFilter;
      const catLabel =
        categoryFilter === 'All' ? t.sales.allCategories : categoryFilter;
      await exportSalesPdf(
        filteredSales,
        exchangeRate,
        `${dateLabel} · ${locLabel} · ${catLabel}`,
        businessName
      );
    } finally {
      setIsExportingPdf(false);
    }
  };

  const resetForm = () => {
    setEditingSale(null);
    setSelectedContactId('');
    setProductName('');
    setQuantity('1');
    setUnitPrice('0');
    setCustomerName('');
    setLocation(defaultLocation);
    setCategory(t.form.presetCategories[0]);
    setSaleDate(todayIso);
    setNotes('');
    setErrors({});
    setSubmitError(null);
  };

  const handlePrefillContact = (contactId: string) => {
    setSelectedContactId(contactId);
    if (!contactId) return;
    const found = contacts.find((c) => c.id === contactId);
    if (!found) return;
    setCustomerName(found.name);
    setLocation(found.location);
    setCategory(found.category);
    if (found.item.trim()) {
      setProductName(found.item.trim());
    }
    setErrors({});
  };

  const handleStartEdit = (sale: SaleRecord) => {
    setEditingSale(sale);
    setSelectedContactId('');
    setProductName(sale.productName);
    setQuantity(String(sale.quantity));
    setUnitPrice(
      priceCurrency === 'KHR'
        ? String(Math.round(sale.unitPrice * exchangeRate))
        : String(sale.unitPrice)
    );
    setCustomerName(sale.customerName);
    setLocation(sale.location);
    setCategory(sale.category);
    setSaleDate(sale.saleDate);
    setNotes(sale.notes);
    setErrors({});
    setSubmitError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawUnitPrice = Number(unitPrice);
    const convertedUnitPrice =
      priceCurrency === 'KHR' && Number.isFinite(rawUnitPrice)
        ? Math.round((rawUnitPrice / exchangeRate) * 100) / 100
        : rawUnitPrice;

    const rawInput: SaleInput = {
      productName,
      quantity: Number(quantity),
      unitPrice: convertedUnitPrice,
      customerName,
      location,
      category,
      saleDate,
      notes,
    };

    const validationErrors = validateSaleInput(rawInput, t.saleValidation);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const sanitized = sanitizeSaleInput(rawInput);
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await onSaveSale(sanitized, editingSale?.id);
      const wasEditing = Boolean(editingSale);
      resetForm();
      setSavedMode(wasEditing ? 'edit' : 'new');
      setTimeout(() => setSavedMode(null), 2400);
    } catch (err) {
      let msg = t.sales.genericSaveError;
      if (err instanceof Error && err.message) {
        try {
          const parsed = JSON.parse(err.message);
          msg = parsed?.error || err.message;
        } catch {
          msg = err.message;
        }
      }
      setSubmitError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteSale(id);
      setConfirmDeleteId(null);
      if (editingSale?.id === id) {
        resetForm();
      }
    } finally {
      setDeletingId(null);
    }
  };

  const filteredSales = useMemo(() => {
    return sales.filter((s) => {
      if (dateFilter === 'today' && s.saleDate !== todayIso) return false;
      if (dateFilter === 'month' && !s.saleDate.startsWith(monthPrefix)) return false;
      if (locationFilter !== 'All' && s.location.trim() !== locationFilter) return false;
      if (categoryFilter !== 'All' && s.category.trim() !== categoryFilter) return false;
      return true;
    });
  }, [sales, dateFilter, locationFilter, categoryFilter, todayIso, monthPrefix]);

  const kpis = useMemo(() => {
    const totalRevenue = filteredSales.reduce((sum, s) => sum + s.totalAmount, 0);
    const totalUnits = filteredSales.reduce((sum, s) => sum + s.quantity, 0);
    const orders = filteredSales.length;
    const avgOrder = orders > 0 ? totalRevenue / orders : 0;
    return { totalRevenue, totalUnits, orders, avgOrder };
  }, [filteredSales]);

  const productBreakdown = useMemo(() => {
    const map = new Map<
      string,
      { productName: string; orders: number; units: number; revenue: number }
    >();
    for (const s of filteredSales) {
      const key = s.productName.trim();
      const prev = map.get(key) ?? {
        productName: key,
        orders: 0,
        units: 0,
        revenue: 0,
      };
      prev.orders += 1;
      prev.units += s.quantity;
      prev.revenue += s.totalAmount;
      map.set(key, prev);
    }
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue || b.units - a.units);
  }, [filteredSales]);

  const distinctSaleLocations = useMemo(() => {
    return Array.from(new Set(sales.map((s) => s.location.trim()).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b, lang)
    );
  }, [sales, lang]);

  const distinctSaleCategories = useMemo(() => {
    return Array.from(new Set(sales.map((s) => s.category.trim()).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b, lang)
    );
  }, [sales, lang]);

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip */}
      <section
        aria-label="Sales key metrics"
        className="bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl px-4 sm:px-6 py-4 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5 lg:gap-6"
      >
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-start sm:items-center gap-4 sm:gap-8 flex-1">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.sales.kpiRevenue} ({displayCurrency === 'KHR' ? '៛' : '$'})
            </p>
            <p className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white font-mono tabular-nums mt-0.5">
              {formatPrimary(kpis.totalRevenue)}
            </p>
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400 font-mono tabular-nums">
              ≈ {formatSecondary(kpis.totalRevenue)}
            </p>
          </div>
          <div className="h-9 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" aria-hidden="true" />
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.sales.kpiUnits}</p>
            <p className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white font-mono tabular-nums mt-0.5">
              {kpis.totalUnits.toLocaleString()}
            </p>
          </div>
          <div className="h-9 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" aria-hidden="true" />
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.sales.kpiOrders}</p>
            <p className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white font-mono tabular-nums mt-0.5">
              {kpis.orders.toLocaleString()}
            </p>
          </div>
          <div className="h-9 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" aria-hidden="true" />
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.sales.kpiAverage}</p>
            <p className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white font-mono tabular-nums mt-0.5">
              {formatPrimary(kpis.avgOrder)}
            </p>
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400 font-mono tabular-nums">
              ≈ {formatSecondary(kpis.avgOrder)}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
          <div
            role="group"
            aria-label={t.sales.displayCurrencyLabel}
            className="grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 rounded-lg"
          >
            <button
              type="button"
              onClick={() => handleDisplayCurrencyChange('KHR')}
              aria-pressed={displayCurrency === 'KHR'}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                displayCurrency === 'KHR'
                  ? 'bg-blue-700 text-white shadow-xs dark:bg-blue-600'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {t.sales.currencyKhr}
            </button>
            <button
              type="button"
              onClick={() => handleDisplayCurrencyChange('USD')}
              aria-pressed={displayCurrency === 'USD'}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                displayCurrency === 'USD'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {t.sales.currencyUsd}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:inline-flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={filteredSales.length === 0 || isExportingPdf}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 sm:py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isExportingPdf ? t.sales.exportingPdf : t.sales.exportPdf}</span>
            </button>

            <button
              type="button"
              onClick={() => onExportSalesExcel(filteredSales, exchangeRate)}
              disabled={filteredSales.length === 0}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 sm:py-2 text-sm font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 dark:text-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.sales.exportExcel}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Shared Filter Bar */}
      <div className="bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3 sm:gap-4">
        <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-full sm:w-auto">
          {(
            [
              ['all', t.sales.filterAllTime],
              ['month', t.sales.filterThisMonth],
              ['today', t.sales.filterToday],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setDateFilter(key)}
              className={`px-2 sm:px-3 py-1.5 text-xs font-medium rounded-md transition-colors text-center whitespace-nowrap shrink-0 ${
                dateFilter === key
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            aria-label={t.sales.locationLabel}
            className="w-full sm:w-auto h-9 px-2.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 dark:text-slate-200 dark:bg-slate-800 dark:border-slate-700 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
          >
            <option value="All">{t.sales.allLocations}</option>
            {distinctSaleLocations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label={t.sales.categoryLabel}
            className="w-full sm:w-auto h-9 px-2.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 dark:text-slate-200 dark:bg-slate-800 dark:border-slate-700 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
          >
            <option value="All">{t.sales.allCategories}</option>
            {distinctSaleCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Circle % Donut Chart Breakdown */}
      {!loading && filteredSales.length > 0 && (
        <SalesDonutChart
          sales={filteredSales}
          t={t}
          exchangeRate={exchangeRate}
          displayCurrency={displayCurrency}
        />
      )}

      {/* Main 2-Column Split: Record Sale Form + Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Column: Record Product Sale Form */}
        <section
          aria-labelledby="sale-form-heading"
          className="lg:col-span-4 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl p-4 sm:p-6"
        >
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2
                id="sale-form-heading"
                className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight"
              >
                {editingSale ? t.sales.formTitleEdit : t.sales.formTitleNew}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.sales.formSubtitle}</p>
            </div>
            {editingSale && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 dark:text-slate-200 dark:hover:text-white dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                {t.form.cancel}
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {/* Quick-fill from Contact */}
            {contacts.length > 0 && !editingSale && (
              <div>
                <label
                  htmlFor="sale-prefill-contact"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  {t.sales.prefillLabel}
                </label>
                <select
                  id="sale-prefill-contact"
                  value={selectedContactId}
                  onChange={(e) => handlePrefillContact(e.target.value)}
                  className="w-full h-10 px-3 text-sm text-slate-900 bg-slate-50 border border-slate-200 focus:bg-white dark:text-slate-100 dark:bg-slate-800 dark:border-slate-700 dark:focus:bg-slate-800 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
                >
                  <option value="">{t.sales.prefillPlaceholder}</option>
                  {contacts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                      {c.item ? ` — ${c.item}` : ''} ({c.location})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Product Name */}
            <div>
              <label
                htmlFor="sale-product"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
              >
                {t.sales.productLabel} <span className="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
              </label>
              <div className="relative">
                <Package
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="sale-product"
                  type="text"
                  value={productName}
                  maxLength={SALE_LIMITS.PRODUCT_MAX}
                  onChange={(e) => {
                    setProductName(e.target.value);
                    if (errors.productName) setErrors((p) => ({ ...p, productName: undefined }));
                  }}
                  placeholder={t.sales.productPlaceholder}
                  aria-invalid={Boolean(errors.productName)}
                  aria-describedby={errors.productName ? 'sale-product-error' : undefined}
                  className={`w-full h-11 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 border rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                    errors.productName
                      ? 'border-red-500'
                      : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
                  }`}
                />
              </div>
              {productSuggestions.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {productSuggestions.map((prod) => (
                    <button
                      key={prod}
                      type="button"
                      onClick={() => {
                        setProductName(prod);
                        if (errors.productName) {
                          setErrors((p) => ({ ...p, productName: undefined }));
                        }
                      }}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                        productName.trim().toLowerCase() === prod.toLowerCase()
                          ? 'bg-blue-700 text-white border-blue-700 dark:bg-blue-600 dark:border-blue-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700'
                      }`}
                    >
                      {prod}
                    </button>
                  ))}
                </div>
              )}
              {errors.productName && (
                <p id="sale-product-error" role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 dark:text-red-400">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.productName}</span>
                </p>
              )}
            </div>

            {/* Quantity + Unit Price */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-3">
              <div>
                <label
                  htmlFor="sale-quantity"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  {t.sales.quantityLabel} <span className="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
                </label>
                <input
                  id="sale-quantity"
                  type="number"
                  min={1}
                  max={SALE_LIMITS.QUANTITY_MAX}
                  step={1}
                  value={quantity}
                  onChange={(e) => {
                    setQuantity(e.target.value);
                    if (errors.quantity) setErrors((p) => ({ ...p, quantity: undefined }));
                  }}
                  aria-invalid={Boolean(errors.quantity)}
                  aria-describedby={errors.quantity ? 'sale-quantity-error' : undefined}
                  className={`w-full h-11 px-3.5 text-sm font-mono tabular-nums text-slate-900 bg-white dark:bg-slate-800 dark:text-slate-100 border rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                    errors.quantity
                      ? 'border-red-500'
                      : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
                  }`}
                />
                {errors.quantity && (
                  <p id="sale-quantity-error" role="alert" className="mt-1 text-xs text-red-700 dark:text-red-400">
                    {errors.quantity}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="sale-unit-price"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    {priceCurrency === 'KHR' ? t.sales.unitPriceLabelKhr : t.sales.unitPriceLabel}{' '}
                    <span className="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
                  </label>
                  <div
                    role="group"
                    aria-label={t.sales.exchangeRateLabel}
                    className="inline-flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700"
                  >
                    <button
                      type="button"
                      onClick={() => handleSwitchCurrency('USD')}
                      aria-pressed={priceCurrency === 'USD'}
                      className={`px-2 py-0.5 text-[11px] font-semibold rounded transition-colors whitespace-nowrap ${
                        priceCurrency === 'USD'
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                          : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      $
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwitchCurrency('KHR')}
                      aria-pressed={priceCurrency === 'KHR'}
                      className={`px-2 py-0.5 text-[11px] font-semibold rounded transition-colors whitespace-nowrap ${
                        priceCurrency === 'KHR'
                          ? 'bg-blue-700 text-white shadow-xs dark:bg-blue-600'
                          : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      ៛
                    </button>
                  </div>
                </div>
                <div className="relative">
                  {priceCurrency === 'USD' ? (
                    <DollarSign
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                  ) : (
                    <span
                      className="text-sm font-semibold text-blue-700 dark:text-blue-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    >
                      ៛
                    </span>
                  )}
                  <input
                    id="sale-unit-price"
                    type="number"
                    min={0}
                    max={
                      priceCurrency === 'KHR'
                        ? SALE_LIMITS.PRICE_MAX * exchangeRate
                        : SALE_LIMITS.PRICE_MAX
                    }
                    step={priceCurrency === 'KHR' ? '100' : '0.01'}
                    value={unitPrice}
                    onChange={(e) => {
                      setUnitPrice(e.target.value);
                      if (errors.unitPrice) setErrors((p) => ({ ...p, unitPrice: undefined }));
                    }}
                    aria-invalid={Boolean(errors.unitPrice)}
                    aria-describedby={errors.unitPrice ? 'sale-unit-price-error' : undefined}
                    className={`w-full h-11 pl-9 pr-3 text-sm font-mono tabular-nums text-slate-900 bg-white dark:bg-slate-800 dark:text-slate-100 border rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                      errors.unitPrice
                        ? 'border-red-500'
                        : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
                    }`}
                  />
                </div>
                <p className="mt-1 text-[11px] font-mono tabular-nums text-blue-600 dark:text-blue-400">
                  {priceCurrency === 'USD'
                    ? `≈ ${formatKhr(computedPreview.unitUsd, exchangeRate)}`
                    : `≈ ${formatUsd(computedPreview.unitUsd)}`}
                </p>
                {errors.unitPrice && (
                  <p id="sale-unit-price-error" role="alert" className="mt-1 text-xs text-red-700 dark:text-red-400">
                    {errors.unitPrice}
                  </p>
                )}
              </div>
            </div>

            {/* Exchange Rate & Live Computed Total ($ + ៛) */}
            <div className="bg-slate-50 border border-slate-200 dark:bg-slate-800/70 dark:border-slate-700 rounded-lg divide-y divide-slate-200 dark:divide-slate-700">
              <div className="px-4 py-2.5 flex items-center justify-between gap-3">
                <label
                  htmlFor="sale-exchange-rate"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                  <span>{t.sales.exchangeRateLabel}</span>
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id="sale-exchange-rate"
                    type="number"
                    min={100}
                    max={100000}
                    step={50}
                    value={exchangeRateInput}
                    onChange={(e) => handleExchangeRateChange(e.target.value)}
                    onBlur={() => {
                      const parsed = Number(exchangeRateInput);
                      if (!Number.isFinite(parsed) || parsed < 100 || parsed > 100000) {
                        setExchangeRateInput(String(exchangeRate));
                      }
                    }}
                    className="w-24 h-7 px-2 text-right text-xs font-mono tabular-nums text-slate-900 bg-white border border-slate-300 dark:text-slate-100 dark:bg-slate-900 dark:border-slate-600 rounded-md focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
                  />
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">៛</span>
                </div>
              </div>

              <div className="px-4 py-3 flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {t.sales.computedTotalLabel}
                </span>
                <div className="text-right">
                  <div className="text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
                    {displayCurrency === 'KHR'
                      ? `${computedPreview.khrTotal.toLocaleString('en-US')} ៛`
                      : formatUsd(computedPreview.usdTotal)}
                  </div>
                  <div className="text-xs font-medium font-mono tabular-nums text-blue-600 dark:text-blue-400">
                    ≈{' '}
                    {displayCurrency === 'KHR'
                      ? formatUsd(computedPreview.usdTotal)
                      : `${computedPreview.khrTotal.toLocaleString('en-US')} ៛`}
                  </div>
                </div>
              </div>
            </div>

            {/* Location Select */}
            <div>
              <label
                htmlFor="sale-location"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
              >
                {t.sales.locationLabel} <span className="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
              </label>
              <div className="relative">
                <MapPin
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <select
                  id="sale-location"
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    if (errors.location) setErrors((p) => ({ ...p, location: undefined }));
                  }}
                  aria-invalid={Boolean(errors.location)}
                  aria-describedby={errors.location ? 'sale-location-error' : undefined}
                  className={`w-full h-11 pl-10 pr-3.5 text-sm text-slate-900 bg-white dark:bg-slate-800 dark:text-slate-100 border rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                    errors.location
                      ? 'border-red-500'
                      : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
                  }`}
                >
                  <option value="">{t.form.locationSelectPlaceholder}</option>
                  {locationOptions.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
              {errors.location && (
                <p id="sale-location-error" role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 dark:text-red-400">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.location}</span>
                </p>
              )}
            </div>

            {/* Category */}
            <div>
              <label
                htmlFor="sale-category"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
              >
                {t.sales.categoryLabel} <span className="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
              </label>
              <div className="relative">
                <Tag
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="sale-category"
                  type="text"
                  value={category}
                  maxLength={SALE_LIMITS.CATEGORY_MAX}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    if (errors.category) setErrors((p) => ({ ...p, category: undefined }));
                  }}
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={errors.category ? 'sale-category-error' : undefined}
                  className={`w-full h-11 pl-10 pr-3.5 text-sm text-slate-900 bg-white dark:bg-slate-800 dark:text-slate-100 border rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                    errors.category
                      ? 'border-red-500'
                      : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
                  }`}
                />
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {categorySuggestions.slice(0, 20).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      if (errors.category) setErrors((p) => ({ ...p, category: undefined }));
                    }}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                      category.trim().toLowerCase() === cat.toLowerCase()
                        ? 'bg-blue-700 text-white border-blue-700 dark:bg-blue-600 dark:border-blue-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              {errors.category && (
                <p id="sale-category-error" role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 dark:text-red-400">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.category}</span>
                </p>
              )}
            </div>

            {/* Customer Name + Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="sale-customer"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  {t.sales.customerLabel}
                </label>
                <div className="relative">
                  <User
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="sale-customer"
                    type="text"
                    value={customerName}
                    maxLength={SALE_LIMITS.CUSTOMER_MAX}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={t.sales.customerPlaceholder}
                    className="w-full h-11 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-300 hover:border-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500 dark:bg-slate-800 dark:border-slate-700 dark:hover:border-slate-600 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="sale-date"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  {t.sales.dateLabel} <span className="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
                </label>
                <div className="relative">
                  <Calendar
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="sale-date"
                    type="date"
                    value={saleDate}
                    onChange={(e) => {
                      setSaleDate(e.target.value);
                      if (errors.saleDate) setErrors((p) => ({ ...p, saleDate: undefined }));
                    }}
                    aria-invalid={Boolean(errors.saleDate)}
                    aria-describedby={errors.saleDate ? 'sale-date-error' : undefined}
                    className={`w-full h-11 pl-9 pr-3 text-sm font-mono tabular-nums text-slate-900 bg-white dark:bg-slate-800 dark:text-slate-100 border rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                      errors.saleDate
                        ? 'border-red-500'
                        : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
                    }`}
                  />
                </div>
                {errors.saleDate && (
                  <p id="sale-date-error" role="alert" className="mt-1 text-xs text-red-700 dark:text-red-400">
                    {errors.saleDate}
                  </p>
                )}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label
                htmlFor="sale-notes"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
              >
                {t.sales.notesLabel}{' '}
                <span className="text-slate-400 dark:text-slate-500 font-normal">{t.form.optionalTag}</span>
              </label>
              <input
                id="sale-notes"
                type="text"
                value={notes}
                maxLength={SALE_LIMITS.NOTES_MAX}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t.sales.notesPlaceholder}
                className="w-full h-11 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-300 hover:border-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500 dark:bg-slate-800 dark:border-slate-700 dark:hover:border-slate-600 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
              />
            </div>

            {submitError && (
              <div
                role="alert"
                className="p-3 bg-red-50 border border-red-200 dark:bg-red-950/60 dark:border-red-900 rounded-lg flex items-start gap-2 text-xs text-red-800 dark:text-red-300"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 px-4 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-60 rounded-lg transition-colors inline-flex items-center justify-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              {isSubmitting
                ? editingSale
                  ? t.sales.submittingEdit
                  : t.sales.submittingNew
                : editingSale
                  ? t.sales.submitEdit
                  : t.sales.submitNew}
            </button>

            {savedMode && (
              <p
                role="status"
                className="flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{savedMode === 'edit' ? t.sales.updatedMessage : t.sales.savedMessage}</span>
              </p>
            )}
          </form>
        </section>

        {/* Right Column: Analytics & Transactions */}
        <div className="lg:col-span-8 space-y-6">
          {loading ? (
            <div className="bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl p-6 space-y-4">
              {[1, 2, 3].map((row) => (
                <div key={row} className="h-8 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
              ))}
            </div>
          ) : sales.length === 0 ? (
            <div className="bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl px-6 py-16 text-center">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">{t.sales.emptyTitle}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-md mx-auto leading-relaxed">
                {t.sales.emptyDesc}
              </p>
            </div>
          ) : filteredSales.length === 0 ? (
            <div className="bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl px-6 py-14 text-center">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {t.sales.filteredEmptyTitle}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">{t.sales.filteredEmptyDesc}</p>
              <button
                type="button"
                onClick={() => {
                  setDateFilter('all');
                  setLocationFilter('All');
                  setCategoryFilter('All');
                }}
                className="mt-4 inline-flex items-center px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 dark:text-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors"
              >
                {t.sales.clearFilters}
              </button>
            </div>
          ) : (
            <>
              {/* Top Sold Products Table / Mobile Cards */}
              <div className="bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="px-4 sm:px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    {t.sales.productBreakdownTitle}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {t.sales.productBreakdownSubtitle}
                  </p>
                </div>

                {/* Mobile Product Cards */}
                <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-800">
                  {productBreakdown.map((item) => {
                    const sharePct =
                      kpis.totalRevenue > 0
                        ? (item.revenue / kpis.totalRevenue) * 100
                        : (item.units / Math.max(kpis.totalUnits, 1)) * 100;
                    return (
                      <div key={item.productName} className="p-4 space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {item.productName}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                              {item.orders} {t.sales.ordersWord} · {item.units.toLocaleString()}{' '}
                              {t.sales.unitsWord}
                            </p>
                          </div>
                          <div className="text-right shrink-0 font-mono tabular-nums">
                            <div className="text-sm font-semibold text-slate-900 dark:text-white">
                              {formatPrimary(item.revenue)}
                            </div>
                            <div className="text-[11px] text-blue-600 dark:text-blue-400">
                              ≈ {formatSecondary(item.revenue)}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-700 dark:bg-blue-500 rounded-full"
                              style={{ width: `${Math.max(4, Math.min(100, sharePct))}%` }}
                            />
                          </div>
                          <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400 w-10 text-right">
                            {sharePct.toFixed(0)}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/60 text-xs font-medium text-slate-500 dark:text-slate-400">
                        <th scope="col" className="py-3 pl-5 pr-4">
                          {t.sales.colProduct}
                        </th>
                        <th scope="col" className="py-3 px-4 text-right">
                          {t.sales.colOrders}
                        </th>
                        <th scope="col" className="py-3 px-4 text-right">
                          {t.sales.colUnits}
                        </th>
                        <th scope="col" className="py-3 px-4 min-w-[140px]">
                          {t.sales.colShare}
                        </th>
                        <th scope="col" className="py-3 pl-4 pr-5 text-right">
                          {t.sales.colRevenue}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                      {productBreakdown.map((item) => {
                        const sharePct =
                          kpis.totalRevenue > 0
                            ? (item.revenue / kpis.totalRevenue) * 100
                            : (item.units / Math.max(kpis.totalUnits, 1)) * 100;
                        return (
                          <tr key={item.productName} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                            <td className="py-3 pl-5 pr-4 font-medium text-slate-900 dark:text-white">
                              {item.productName}
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                              {item.orders}
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-white font-medium">
                              {item.units.toLocaleString()}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-blue-700 dark:bg-blue-500 rounded-full"
                                    style={{ width: `${Math.max(4, Math.min(100, sharePct))}%` }}
                                  />
                                </div>
                                <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400 w-11 text-right">
                                  {sharePct.toFixed(0)}%
                                </span>
                              </div>
                            </td>
                            <td className="py-3 pl-4 pr-5 text-right font-mono tabular-nums">
                              <div className="font-semibold text-slate-900 dark:text-white">
                                {formatPrimary(item.revenue)}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                ≈ {formatSecondary(item.revenue)}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recent Sale Transactions Table / Mobile Cards */}
              <div className="bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="px-4 sm:px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    {t.sales.transactionsTitle}
                  </h3>
                </div>

                {/* Mobile Transaction Cards */}
                <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredSales.map((sale) => {
                    const isConfirming = confirmDeleteId === sale.id;
                    const isDeleting = deletingId === sale.id;
                    return (
                      <div key={sale.id} className="p-4 space-y-2.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {sale.productName}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              <span className="font-mono tabular-nums">{sale.saleDate}</span>
                              <span aria-hidden="true"> · </span>
                              <span>{sale.location}</span>
                              {sale.customerName ? (
                                <>
                                  <span aria-hidden="true"> · </span>
                                  <span>{sale.customerName}</span>
                                </>
                              ) : null}
                            </p>
                          </div>

                          <div className="text-right shrink-0 font-mono tabular-nums">
                            <div className="text-sm font-semibold text-slate-900 dark:text-white">
                              {formatPrimary(sale.totalAmount)}
                            </div>
                            <div className="text-[11px] text-blue-600 dark:text-blue-400">
                              ≈ {formatSecondary(sale.totalAmount)}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 pt-1">
                          <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                            {sale.quantity} × {formatPrimary(sale.unitPrice)} ({sale.category})
                          </span>

                          {isConfirming ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => handleConfirmDelete(sale.id)}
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
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleStartEdit(sale)}
                                aria-label={t.directory.editAria(sale.productName)}
                                className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 rounded-lg"
                              >
                                <Pencil className="w-4 h-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(sale.id)}
                                aria-label={t.directory.deleteAria(sale.productName)}
                                className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-red-950/60 rounded-lg"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/60 text-xs font-medium text-slate-500 dark:text-slate-400">
                        <th scope="col" className="py-3 pl-5 pr-4">
                          {t.sales.colDate}
                        </th>
                        <th scope="col" className="py-3 px-4">
                          {t.sales.colProduct}
                        </th>
                        <th scope="col" className="py-3 px-4">
                          {t.sales.colCustomer}
                        </th>
                        <th scope="col" className="py-3 px-4">
                          {t.sales.locationLabel}
                        </th>
                        <th scope="col" className="py-3 px-4 text-right">
                          {t.sales.colQty}
                        </th>
                        <th scope="col" className="py-3 px-4 text-right">
                          {t.sales.colUnitPrice}
                        </th>
                        <th scope="col" className="py-3 px-4 text-right">
                          {t.sales.colTotal}
                        </th>
                        <th scope="col" className="py-3 pl-4 pr-5 text-right">
                          {t.sales.colActions}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                      {filteredSales.map((sale) => {
                        const isConfirming = confirmDeleteId === sale.id;
                        const isDeleting = deletingId === sale.id;
                        return (
                          <tr key={sale.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 align-middle">
                            <td className="py-3 pl-5 pr-4 font-mono tabular-nums text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                              {sale.saleDate}
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-medium text-slate-900 dark:text-white">{sale.productName}</div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                {sale.category}
                                {sale.notes ? ` · ${sale.notes}` : ''}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                              {sale.customerName || <span className="text-slate-400 dark:text-slate-600">—</span>}
                            </td>
                            <td className="py-3 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                              {sale.location}
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                              {sale.quantity}
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                              <div>{formatPrimary(sale.unitPrice)}</div>
                              <div className="text-[11px] text-slate-400 dark:text-slate-500">
                                ≈ {formatSecondary(sale.unitPrice)}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums">
                              <div className="font-semibold text-slate-900 dark:text-white">
                                {formatPrimary(sale.totalAmount)}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                ≈ {formatSecondary(sale.totalAmount)}
                              </div>
                            </td>
                            <td className="py-3 pl-4 pr-5 text-right whitespace-nowrap">
                              {isConfirming ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={isDeleting}
                                    onClick={() => handleConfirmDelete(sale.id)}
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
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleStartEdit(sale)}
                                    aria-label={t.directory.editAria(sale.productName)}
                                    className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 rounded-lg transition-colors"
                                  >
                                    <Pencil className="w-4 h-4" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(sale.id)}
                                    aria-label={t.directory.deleteAria(sale.productName)}
                                    className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-red-950/60 rounded-lg transition-colors"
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
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
