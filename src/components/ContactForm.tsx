import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Calendar, Check, MapPin, Package, Phone, Tag, User, X } from 'lucide-react';
import { Translations } from '../lib/i18n';
import {
  CONTACT_LIMITS,
  ContactInput,
  ContactRecord,
  ContactStatus,
  ContactValidationErrors,
  getTodayIsoDate,
  normalizeContactStatus,
  sanitizeContactInput,
  validateContactInput,
} from '../lib/validation';

interface ContactFormProps {
  t: Translations;
  editingContact: ContactRecord | null;
  existingCategories: string[];
  existingLocations: string[];
  existingItems: string[];
  defaultLocation?: string;
  onSave: (input: ContactInput, editingId?: string) => Promise<void>;
  onCancelEdit: () => void;
  nameInputRef: React.RefObject<HTMLInputElement | null>;
}

export function ContactForm({
  t,
  editingContact,
  existingCategories,
  existingLocations,
  existingItems,
  defaultLocation = '',
  onSave,
  onCancelEdit,
  nameInputRef,
}: ContactFormProps) {
  const defaultCategory = t.form.presetCategories[0];

  const [form, setForm] = useState<ContactInput>({
    name: '',
    phoneNumber: '',
    hasTelegram: false,
    location: defaultLocation,
    category: defaultCategory,
    item: '',
    notes: '',
    status: 'new',
    readyForFollowUp: false,
    lastContactedDate: getTodayIsoDate(),
  });
  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (editingContact) {
      setForm({
        name: editingContact.name,
        phoneNumber: editingContact.phoneNumber,
        hasTelegram: Boolean(editingContact.hasTelegram),
        location: editingContact.location,
        category: editingContact.category,
        item: editingContact.item || '',
        notes: editingContact.notes || '',
        status: normalizeContactStatus(editingContact.status),
        readyForFollowUp: Boolean(editingContact.readyForFollowUp),
        lastContactedDate: editingContact.lastContactedDate || getTodayIsoDate(),
      });
      setErrors({});
      setSubmitError(null);
    } else {
      setForm({
        name: '',
        phoneNumber: '',
        hasTelegram: false,
        location: defaultLocation,
        category: defaultCategory,
        item: '',
        notes: '',
        status: 'new',
        readyForFollowUp: false,
        lastContactedDate: getTodayIsoDate(),
      });
      setErrors({});
    }
  }, [editingContact, defaultCategory, defaultLocation]);

  const categorySuggestions = Array.from(new Set(t.form.presetCategories));

  const itemSuggestions = Array.from(
    new Set([...t.form.presetItems, ...existingItems])
  );

  const locationOptions = useMemo(() => {
    const base = [...t.form.presetLocations, ...existingLocations];
    if (editingContact?.location && !base.includes(editingContact.location)) {
      base.push(editingContact.location);
    }
    return Array.from(new Set(base));
  }, [t.form.presetLocations, existingLocations, editingContact]);

  const handleChange = (field: keyof ContactValidationErrors, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) setSubmitError(null);
    if (justSaved) setJustSaved(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateContactInput(form, t.validation);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const sanitized = sanitizeContactInput(form);
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await onSave(sanitized, editingContact?.id);
      if (!editingContact) {
        setForm({
          name: '',
          phoneNumber: '',
          hasTelegram: false,
          location: defaultLocation,
          category: sanitized.category,
          item: '',
          notes: '',
          status: 'new',
          readyForFollowUp: false,
          lastContactedDate: getTodayIsoDate(),
        });
      }
      setErrors({});
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2400);
    } catch (err) {
      let msg = t.form.genericSaveError;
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

  return (
    <section
      aria-labelledby="contact-form-heading"
      className="bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl p-4 sm:p-6"
    >
      <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2
            id="contact-form-heading"
            className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight"
          >
            {editingContact ? t.form.editHeading : t.form.newHeading}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {editingContact
              ? `${t.form.editSubtitlePrefix} ${editingContact.name}`
              : t.form.newSubtitle}
          </p>
        </div>
        {editingContact && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 dark:text-slate-200 dark:hover:text-white dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            {t.form.cancel}
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        {/* Contact Name */}
        <div>
          <label
            htmlFor="contact-name"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
          >
            {t.form.nameLabel} <span className="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
          </label>
          <div className="relative">
            <User
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={nameInputRef}
              id="contact-name"
              type="text"
              value={form.name}
              maxLength={CONTACT_LIMITS.NAME_MAX}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder={t.form.namePlaceholder}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'contact-name-error' : undefined}
              className={`w-full h-11 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 border rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                errors.name
                  ? 'border-red-500'
                  : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
              }`}
            />
          </div>
          {errors.name && (
            <p
              id="contact-name-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 dark:text-red-400"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.name}</span>
            </p>
          )}
        </div>

        {/* Phone Number */}
        <div>
          <label
            htmlFor="contact-phone"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
          >
            {t.form.phoneLabel} <span className="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
          </label>
          <div className="relative">
            <Phone
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="contact-phone"
              type="tel"
              value={form.phoneNumber}
              maxLength={CONTACT_LIMITS.PHONE_MAX}
              onChange={(e) => handleChange('phoneNumber', e.target.value)}
              placeholder={t.form.phonePlaceholder}
              aria-invalid={Boolean(errors.phoneNumber)}
              aria-describedby={errors.phoneNumber ? 'contact-phone-error' : undefined}
              className={`w-full h-11 pl-10 pr-3.5 text-sm font-mono tabular-nums text-slate-900 placeholder:font-sans placeholder:text-slate-400 bg-white dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 border rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                errors.phoneNumber
                  ? 'border-red-500'
                  : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
              }`}
            />
          </div>
          {errors.phoneNumber && (
            <p
              id="contact-phone-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 dark:text-red-400"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.phoneNumber}</span>
            </p>
          )}
          <label
            htmlFor="contact-has-telegram"
            className="mt-2.5 inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none"
          >
            <input
              id="contact-has-telegram"
              type="checkbox"
              checked={form.hasTelegram}
              onChange={(e) => {
                const checked = e.target.checked;
                setForm((prev) => ({ ...prev, hasTelegram: checked }));
                if (submitError) setSubmitError(null);
                if (justSaved) setJustSaved(false);
              }}
              className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-sky-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
            />
            <span>{t.form.hasTelegramLabel}</span>
          </label>
        </div>

        {/* Location Select */}
        <div>
          <label
            htmlFor="contact-location-select"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
          >
            {t.form.locationLabel} <span className="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
          </label>
          <div className="relative">
            <MapPin
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <select
              id="contact-location-select"
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
              aria-invalid={Boolean(errors.location)}
              aria-describedby={errors.location ? 'contact-location-error' : undefined}
              className={`w-full h-11 pl-10 pr-3.5 text-sm text-slate-900 bg-white dark:bg-slate-800 dark:text-slate-100 border rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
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
            <p
              id="contact-location-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 dark:text-red-400"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.location}</span>
            </p>
          )}
        </div>

        {/* Category */}
        <div>
          <label
            htmlFor="contact-category"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
          >
            {t.form.categoryLabel} <span className="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
          </label>
          <div className="relative">
            <Tag
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="contact-category"
              type="text"
              value={form.category}
              maxLength={CONTACT_LIMITS.CATEGORY_MAX}
              onChange={(e) => handleChange('category', e.target.value)}
              placeholder={t.form.categoryPlaceholder}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? 'contact-category-error' : undefined}
              className={`w-full h-11 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 border rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                errors.category
                  ? 'border-red-500'
                  : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
              }`}
            />
          </div>

          <div
            className="mt-2 flex flex-wrap gap-1.5"
            role="group"
            aria-label={t.form.quickCategoryAria}
          >
            {categorySuggestions.slice(0, 20).map((cat) => {
              const isSelected =
                form.category.trim().toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleChange('category', cat)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                    isSelected
                      ? 'bg-blue-700 text-white border-blue-700 dark:bg-blue-600 dark:border-blue-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700 dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {errors.category && (
            <p
              id="contact-category-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 dark:text-red-400"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.category}</span>
            </p>
          )}
        </div>

        {/* Item */}
        <div>
          <label
            htmlFor="contact-item"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
          >
            {t.form.itemLabel}{' '}
            <span className="text-slate-400 dark:text-slate-500 font-normal">{t.form.optionalTag}</span>
          </label>
          <div className="relative">
            <Package
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="contact-item"
              type="text"
              value={form.item}
              maxLength={CONTACT_LIMITS.ITEM_MAX}
              onChange={(e) => handleChange('item', e.target.value)}
              placeholder={t.form.itemPlaceholder}
              aria-invalid={Boolean(errors.item)}
              aria-describedby={errors.item ? 'contact-item-error' : undefined}
              className={`w-full h-11 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 border rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                errors.item
                  ? 'border-red-500'
                  : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
              }`}
            />
          </div>
          {itemSuggestions.length > 0 && (
            <div
              className="mt-2 flex flex-wrap gap-1.5"
              role="group"
              aria-label={t.form.quickItemAria}
            >
              {itemSuggestions.slice(0, 14).map((itemOption) => {
                const isSelected =
                  form.item.trim().toLowerCase() === itemOption.toLowerCase();
                return (
                  <button
                    key={itemOption}
                    type="button"
                    onClick={() => handleChange('item', itemOption)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                      isSelected
                        ? 'bg-blue-700 text-white border-blue-700 dark:bg-blue-600 dark:border-blue-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700 dark:hover:text-white'
                    }`}
                  >
                    {itemOption}
                  </button>
                );
              })}
            </div>
          )}

          {errors.item && (
            <p
              id="contact-item-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 dark:text-red-400"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.item}</span>
            </p>
          )}
        </div>

        {/* Optional Notes */}
        <div>
          <label
            htmlFor="contact-notes"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
          >
            {t.form.notesLabel}{' '}
            <span className="text-slate-400 dark:text-slate-500 font-normal">{t.form.optionalTag}</span>
          </label>
          <input
            id="contact-notes"
            type="text"
            value={form.notes}
            maxLength={CONTACT_LIMITS.NOTES_MAX}
            onChange={(e) => handleChange('notes', e.target.value)}
            placeholder={t.form.notesPlaceholder}
            aria-invalid={Boolean(errors.notes)}
            className="w-full h-11 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-300 hover:border-slate-400 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:border-slate-700 dark:hover:border-slate-600 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
          />
          {errors.notes && (
            <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 dark:text-red-400">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.notes}</span>
            </p>
          )}
        </div>

        {/* Customer Status Point + Last Contact Date + Get Ready */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-4">
          <div>
            <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
              {t.form.statusLabel}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2" role="radiogroup" aria-label={t.form.statusLabel}>
              {(
                [
                  {
                    value: 'new' as ContactStatus,
                    label: t.form.statusNew,
                    dotClass: 'bg-emerald-500',
                    activeClass:
                      'border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200',
                  },
                  {
                    value: 'follow_up' as ContactStatus,
                    label: t.form.statusFollowUp,
                    dotClass: 'bg-amber-400',
                    activeClass:
                      'border-amber-500 bg-amber-50 text-amber-900 dark:border-amber-500 dark:bg-amber-950/60 dark:text-amber-200',
                  },
                  {
                    value: 'old_customer' as ContactStatus,
                    label: t.form.statusOldCustomer,
                    dotClass: 'bg-red-500',
                    activeClass:
                      'border-red-600 bg-red-50 text-red-900 dark:border-red-500 dark:bg-red-950/60 dark:text-red-200',
                  },
                ] as const
              ).map((opt) => {
                const isSelected = form.status === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => {
                      setForm((prev) => ({ ...prev, status: opt.value }));
                      if (submitError) setSubmitError(null);
                      if (justSaved) setJustSaved(false);
                    }}
                    className={`h-10 px-3 rounded-lg border text-xs font-medium inline-flex items-center justify-center sm:justify-start gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                      isSelected
                        ? opt.activeClass
                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${opt.dotClass}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            <div>
              <label
                htmlFor="contact-last-date"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
              >
                {t.form.lastContactedLabel}
              </label>
              <div className="relative">
                <Calendar
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="contact-last-date"
                  type="date"
                  value={form.lastContactedDate}
                  onChange={(e) => handleChange('lastContactedDate', e.target.value)}
                  aria-invalid={Boolean(errors.lastContactedDate)}
                  className={`w-full h-11 pl-10 pr-3.5 text-sm font-mono text-slate-900 bg-white dark:bg-slate-800 dark:text-slate-100 border rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                    errors.lastContactedDate
                      ? 'border-red-500'
                      : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
                  }`}
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{t.form.lastContactedHint}</p>
              {errors.lastContactedDate && (
                <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 dark:text-red-400">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.lastContactedDate}</span>
                </p>
              )}
            </div>

            <div className="sm:pt-7">
              <label
                htmlFor="contact-get-ready"
                className={`flex items-center gap-2.5 h-11 px-3.5 rounded-lg border text-xs font-medium cursor-pointer select-none transition-colors ${
                  form.readyForFollowUp
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-950/60 dark:border-emerald-700 dark:text-emerald-200'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                <input
                  id="contact-get-ready"
                  type="checkbox"
                  checked={form.readyForFollowUp}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setForm((prev) => ({ ...prev, readyForFollowUp: checked }));
                    if (submitError) setSubmitError(null);
                    if (justSaved) setJustSaved(false);
                  }}
                  className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
                />
                <span>{t.form.getReadyLabel}</span>
              </label>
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

        <div className="pt-2 flex items-center justify-between gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 px-4 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            {isSubmitting
              ? editingContact
                ? t.form.updatingButton
                : t.form.savingButton
              : editingContact
                ? t.form.updateButton
                : t.form.saveButton}
          </button>
        </div>

        {justSaved && (
          <p
            role="status"
            className="flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400"
          >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{editingContact ? t.form.updatedMessage : t.form.savedMessage}</span>
          </p>
        )}
      </form>
    </section>
  );
}
