import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeftRight,
  Check,
  Globe,
  LogOut,
  MapPin,
  Moon,
  Phone,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import { Language, Translations } from '../lib/i18n';
import {
  USER_SETTING_LIMITS,
  UserSettingInput,
  UserSettingRecord,
  UserSettingValidationErrors,
  sanitizeUserSettingInput,
  validateUserSettingInput,
} from '../lib/validation';

interface AccountSettingsProps {
  user: User;
  t: Translations;
  lang: Language;
  theme: 'light' | 'dark';
  onChangeTheme: (next: 'light' | 'dark') => void;
  settings: UserSettingRecord | null;
  loading: boolean;
  contactsCount: number;
  salesCount: number;
  existingLocations: string[];
  currentDisplayCurrency: 'KHR' | 'USD';
  currentExchangeRate: number;
  onSaveSettings: (input: UserSettingInput) => Promise<void>;
  onSwitchAccount: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export function AccountSettings({
  user,
  t,
  lang,
  theme,
  onChangeTheme,
  settings,
  loading,
  contactsCount,
  salesCount,
  existingLocations,
  currentDisplayCurrency,
  currentExchangeRate,
  onSaveSettings,
  onSwitchAccount,
  onSignOut,
}: AccountSettingsProps) {
  const [displayName, setDisplayName] = useState(
    settings?.displayName || user.displayName || user.email?.split('@')[0] || 'Fieldbook User'
  );
  const [businessPhone, setBusinessPhone] = useState(settings?.businessPhone || '');
  const [defaultLocation, setDefaultLocation] = useState(settings?.defaultLocation || '');
  const [languagePref, setLanguagePref] = useState<'en' | 'km'>(settings?.language || lang);
  const [currencyPref, setCurrencyPref] = useState<'KHR' | 'USD'>(
    settings?.displayCurrency || currentDisplayCurrency
  );
  const [exchangeRateInput, setExchangeRateInput] = useState(
    String(settings?.exchangeRate ?? currentExchangeRate)
  );

  const [errors, setErrors] = useState<UserSettingValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);

  useEffect(() => {
    setDisplayName(
      settings?.displayName || user.displayName || user.email?.split('@')[0] || 'Fieldbook User'
    );
    setBusinessPhone(settings?.businessPhone || '');
    setDefaultLocation(settings?.defaultLocation || '');
    setLanguagePref(settings?.language || lang);
    setCurrencyPref(settings?.displayCurrency || currentDisplayCurrency);
    setExchangeRateInput(String(settings?.exchangeRate ?? currentExchangeRate));
    setErrors({});
    setSubmitError(null);
  }, [settings, user.displayName, user.email, lang, currentDisplayCurrency, currentExchangeRate]);

  const locationOptions = useMemo(() => {
    return Array.from(new Set([...t.form.presetLocations, ...existingLocations])).sort((a, b) =>
      a.localeCompare(b, lang)
    );
  }, [t.form.presetLocations, existingLocations, lang]);

  const initials = useMemo(() => {
    const src = (displayName || user.email || 'F').trim();
    const parts = src.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return src.slice(0, 2).toUpperCase();
  }, [displayName, user.email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setJustSaved(false);
    setSubmitError(null);

    const rawInput: UserSettingInput = {
      displayName,
      businessPhone,
      defaultLocation,
      language: languagePref,
      displayCurrency: currencyPref,
      exchangeRate: Number(exchangeRateInput),
    };

    const validationErrors = validateUserSettingInput(rawInput, t.settingsValidation);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const clean = sanitizeUserSettingInput(rawInput);
    setIsSaving(true);
    try {
      await onSaveSettings(clean);
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 3000);
    } catch (err) {
      let msg = t.settings.genericSaveError;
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
      setIsSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setDisplayName(user.displayName || user.email?.split('@')[0] || 'Fieldbook User');
    setBusinessPhone('');
    setDefaultLocation('');
    setLanguagePref('en');
    setCurrencyPref('KHR');
    setExchangeRateInput('4100');
    setErrors({});
    setSubmitError(null);
    setJustSaved(false);
  };

  const handleSwitchClick = async () => {
    setIsSwitching(true);
    try {
      await onSwitchAccount();
    } finally {
      setIsSwitching(false);
    }
  };

  return (
    <section aria-labelledby="settings-heading" className="space-y-6">
      {/* Page Title */}
      <div className="bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl p-4 sm:p-6">
        <h1
          id="settings-heading"
          className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white tracking-tight"
        >
          {t.settings.title}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.settings.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
        {/* Left Column: Account Card & Overview */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl p-4 sm:p-6 space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {t.settings.accountSectionTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.settings.accountSectionSubtitle}</p>
            </div>

            <div className="flex items-center gap-3.5 p-3.5 bg-slate-50 border border-slate-200 dark:bg-slate-800/70 dark:border-slate-700 rounded-xl">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-blue-700 dark:bg-blue-600 text-white font-semibold text-sm flex items-center justify-center shrink-0">
                  {initials}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {displayName || user.displayName || t.auth.signedInFallback}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                {user.emailVerified && (
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.settings.verifiedBadge}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 py-3 border-t border-b border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.settings.summaryContactsLabel}</p>
                <p className="text-xl font-semibold text-slate-900 dark:text-white font-mono tabular-nums mt-0.5">
                  {contactsCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.settings.summarySalesLabel}</p>
                <p className="text-xl font-semibold text-slate-900 dark:text-white font-mono tabular-nums mt-0.5">
                  {salesCount}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleSwitchClick}
                disabled={isSwitching}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 dark:text-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 shrink-0 ${isSwitching ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>
                  {isSwitching ? t.settings.switchingAccount : t.settings.switchAccountButton}
                </span>
              </button>

              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 dark:text-red-300 dark:bg-red-950/60 dark:hover:bg-red-900/60 dark:border-red-900 rounded-lg transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.settings.signOutButton}</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Right Column: Editable Account Settings Form */}
        <div className="lg:col-span-7 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl p-4 sm:p-6">
          {loading ? (
            <div className="space-y-4 py-4">
              {[1, 2, 3, 4].map((row) => (
                <div key={row} className="h-11 bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {/* Profile & Defaults */}
              <div className="space-y-4">
                <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    {t.settings.profileSectionTitle}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {t.settings.profileSectionSubtitle}
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="settings-display-name"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
                  >
                    {t.settings.displayNameLabel}{' '}
                    <span className="text-red-600 dark:text-red-400" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <div className="relative">
                    <UserIcon
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="settings-display-name"
                      type="text"
                      value={displayName}
                      maxLength={USER_SETTING_LIMITS.DISPLAY_NAME_MAX}
                      onChange={(e) => {
                        setDisplayName(e.target.value);
                        if (errors.displayName) {
                          setErrors((p) => ({ ...p, displayName: undefined }));
                        }
                        if (justSaved) setJustSaved(false);
                      }}
                      placeholder={t.settings.displayNamePlaceholder}
                      aria-invalid={Boolean(errors.displayName)}
                      aria-describedby={errors.displayName ? 'settings-name-error' : undefined}
                      className={`w-full h-11 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 border rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                        errors.displayName
                          ? 'border-red-500'
                          : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
                      }`}
                    />
                  </div>
                  {errors.displayName && (
                    <p
                      id="settings-name-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 dark:text-red-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.displayName}</span>
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="settings-business-phone"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
                    >
                      {t.settings.businessPhoneLabel}{' '}
                      <span className="text-slate-400 dark:text-slate-500 font-normal">{t.form.optionalTag}</span>
                    </label>
                    <div className="relative">
                      <Phone
                        className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="settings-business-phone"
                        type="tel"
                        value={businessPhone}
                        maxLength={USER_SETTING_LIMITS.PHONE_MAX}
                        onChange={(e) => {
                          setBusinessPhone(e.target.value);
                          if (errors.businessPhone) {
                            setErrors((p) => ({ ...p, businessPhone: undefined }));
                          }
                          if (justSaved) setJustSaved(false);
                        }}
                        placeholder={t.settings.businessPhonePlaceholder}
                        aria-invalid={Boolean(errors.businessPhone)}
                        aria-describedby={
                          errors.businessPhone ? 'settings-phone-error' : undefined
                        }
                        className={`w-full h-11 pl-10 pr-3.5 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 bg-white dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 border rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                          errors.businessPhone
                            ? 'border-red-500'
                            : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
                        }`}
                      />
                    </div>
                    {errors.businessPhone && (
                      <p
                        id="settings-phone-error"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 dark:text-red-400"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.businessPhone}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="settings-default-location"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
                    >
                      {t.settings.defaultLocationLabel}{' '}
                      <span className="text-slate-400 dark:text-slate-500 font-normal">{t.form.optionalTag}</span>
                    </label>
                    <div className="relative">
                      <MapPin
                        className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <select
                        id="settings-default-location"
                        value={defaultLocation}
                        onChange={(e) => {
                          setDefaultLocation(e.target.value);
                          if (justSaved) setJustSaved(false);
                        }}
                        className="w-full h-11 pl-10 pr-3.5 text-sm text-slate-900 bg-white border border-slate-300 hover:border-slate-400 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:border-slate-600 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
                      >
                        <option value="">{t.settings.noDefaultLocation}</option>
                        {locationOptions.map((loc) => (
                          <option key={loc} value={loc}>
                            {loc}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Language, Appearance & Money Exchange Preferences */}
              <div className="space-y-4">
                <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    {t.settings.preferencesSectionTitle}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {t.settings.preferencesSectionSubtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                      {t.settings.languageLabel}
                    </span>
                    <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 rounded-lg">
                      <button
                        type="button"
                        onClick={() => {
                          setLanguagePref('en');
                          if (justSaved) setJustSaved(false);
                        }}
                        className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md transition-colors ${
                          languagePref === 'en'
                            ? 'bg-slate-900 text-white dark:bg-blue-600'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                        }`}
                      >
                        <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{t.language.english}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLanguagePref('km');
                          if (justSaved) setJustSaved(false);
                        }}
                        className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md transition-colors ${
                          languagePref === 'km'
                            ? 'bg-slate-900 text-white dark:bg-blue-600'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                        }`}
                      >
                        <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{t.language.khmer}</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                      {t.settings.currencyLabel}
                    </span>
                    <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 rounded-lg">
                      <button
                        type="button"
                        onClick={() => {
                          setCurrencyPref('KHR');
                          if (justSaved) setJustSaved(false);
                        }}
                        className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                          currencyPref === 'KHR'
                            ? 'bg-blue-700 text-white dark:bg-blue-600'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                        }`}
                      >
                        {t.sales.currencyKhr}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCurrencyPref('USD');
                          if (justSaved) setJustSaved(false);
                        }}
                        className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                          currencyPref === 'USD'
                            ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                        }`}
                      >
                        {t.sales.currencyUsd}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                  <div>
                    <label
                      htmlFor="settings-exchange-rate"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
                    >
                      {t.settings.exchangeRateLabel}
                    </label>
                    <div className="relative">
                      <ArrowLeftRight
                        className="w-4 h-4 text-blue-700 dark:text-blue-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="settings-exchange-rate"
                        type="number"
                        min={USER_SETTING_LIMITS.EXCHANGE_RATE_MIN}
                        max={USER_SETTING_LIMITS.EXCHANGE_RATE_MAX}
                        step={50}
                        value={exchangeRateInput}
                        onChange={(e) => {
                          setExchangeRateInput(e.target.value);
                          if (errors.exchangeRate) {
                            setErrors((p) => ({ ...p, exchangeRate: undefined }));
                          }
                          if (justSaved) setJustSaved(false);
                        }}
                        aria-invalid={Boolean(errors.exchangeRate)}
                        aria-describedby={errors.exchangeRate ? 'settings-rate-error' : undefined}
                        className={`w-full h-11 pl-10 pr-10 text-sm font-mono tabular-nums text-slate-900 bg-white dark:bg-slate-800 dark:text-slate-100 border rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                          errors.exchangeRate
                            ? 'border-red-500'
                            : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
                        }`}
                      />
                      <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                        ៛
                      </span>
                    </div>
                    {errors.exchangeRate && (
                      <p
                        id="settings-rate-error"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 dark:text-red-400"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.exchangeRate}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                      {t.settings.themeLabel}
                    </span>
                    <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 rounded-lg">
                      <button
                        type="button"
                        onClick={() => onChangeTheme('light')}
                        aria-pressed={theme === 'light'}
                        className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md transition-colors ${
                          theme === 'light'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                        }`}
                      >
                        <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{t.settings.themeLight}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeTheme('dark')}
                        aria-pressed={theme === 'dark'}
                        className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md transition-colors ${
                          theme === 'dark'
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                        }`}
                      >
                        <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{t.settings.themeDark}</span>
                      </button>
                    </div>
                  </div>
                </div>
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

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="h-11 px-5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-60 rounded-lg transition-colors inline-flex items-center justify-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                  >
                    {isSaving ? t.settings.savingButton : t.settings.saveButton}
                  </button>

                  <button
                    type="button"
                    onClick={handleResetDefaults}
                    className="h-11 px-4 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 dark:text-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.settings.resetDefaultsButton}</span>
                  </button>
                </div>

                {justSaved && (
                  <p
                    role="status"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400"
                  >
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t.settings.savedMessage}</span>
                  </p>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
