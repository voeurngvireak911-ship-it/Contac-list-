import { TRANSLATIONS, Translations } from './i18n';

export type ContactStatus = 'new' | 'follow_up' | 'old_customer';

export const FOLLOW_UP_YELLOW_DAYS = 5;
export const FOLLOW_UP_ALERT_DAYS = 14;

export interface ContactRecord {
  id: string;
  name: string;
  phoneNumber: string;
  hasTelegram: boolean;
  location: string;
  category: string;
  item: string;
  notes: string;
  status: ContactStatus;
  readyForFollowUp: boolean;
  lastContactedDate: string;
  ownerId: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ContactInput {
  name: string;
  phoneNumber: string;
  hasTelegram: boolean;
  location: string;
  category: string;
  item: string;
  notes: string;
  status: ContactStatus;
  readyForFollowUp: boolean;
  lastContactedDate: string;
}

export interface ContactValidationErrors {
  name?: string;
  phoneNumber?: string;
  location?: string;
  category?: string;
  item?: string;
  notes?: string;
  lastContactedDate?: string;
}

export interface SaleRecord {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  customerName: string;
  location: string;
  category: string;
  saleDate: string;
  notes: string;
  ownerId: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface SaleInput {
  productName: string;
  quantity: number;
  unitPrice: number;
  customerName: string;
  location: string;
  category: string;
  saleDate: string;
  notes: string;
}

export interface SaleValidationErrors {
  productName?: string;
  quantity?: string;
  unitPrice?: string;
  customerName?: string;
  location?: string;
  category?: string;
  saleDate?: string;
  notes?: string;
}

export interface UserSettingRecord {
  displayName: string;
  businessPhone: string;
  defaultLocation: string;
  language: 'en' | 'km';
  displayCurrency: 'KHR' | 'USD';
  exchangeRate: number;
  ownerId: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface UserSettingInput {
  displayName: string;
  businessPhone: string;
  defaultLocation: string;
  language: 'en' | 'km';
  displayCurrency: 'KHR' | 'USD';
  exchangeRate: number;
}

export interface UserSettingValidationErrors {
  displayName?: string;
  businessPhone?: string;
  defaultLocation?: string;
  exchangeRate?: string;
}

// Synchronized verbatim with firebase-blueprint.json and firestore.rules
export const CONTACT_LIMITS = {
  NAME_MIN: 1,
  NAME_MAX: 100,
  PHONE_MIN: 3,
  PHONE_MAX: 32,
  PHONE_PATTERN: /^[0-9+()\-\s.]{3,32}$/,
  LOCATION_MIN: 1,
  LOCATION_MAX: 160,
  CATEGORY_MIN: 1,
  CATEGORY_MAX: 48,
  ITEM_MAX: 120,
  NOTES_MAX: 300,
  DATE_PATTERN: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
} as const;

export const SALE_LIMITS = {
  PRODUCT_MIN: 1,
  PRODUCT_MAX: 120,
  QUANTITY_MIN: 1,
  QUANTITY_MAX: 1000000,
  PRICE_MIN: 0,
  PRICE_MAX: 10000000,
  CUSTOMER_MAX: 100,
  LOCATION_MIN: 1,
  LOCATION_MAX: 160,
  CATEGORY_MIN: 1,
  CATEGORY_MAX: 48,
  DATE_PATTERN: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
  NOTES_MAX: 300,
} as const;

export const USER_SETTING_LIMITS = {
  DISPLAY_NAME_MIN: 1,
  DISPLAY_NAME_MAX: 100,
  PHONE_MAX: 32,
  PHONE_PATTERN: /^(|[0-9+()\-\s.]{3,32})$/,
  LOCATION_MAX: 160,
  EXCHANGE_RATE_MIN: 100,
  EXCHANGE_RATE_MAX: 100000,
} as const;

export const PRESET_CATEGORIES = ['Client'] as const;

export const PRESET_ITEMS = [
  'Machinery & Spare Parts',
  'Chemical Fertilizers & Agrochemicals',
  'Compost Fertilizers',
  'Raw Material & Harvests',
  'Animal Feed & Veterinary',
  'Mushroom Supplies',
  'Sugar',
] as const;

export function normalizeContactStatus(value: unknown): ContactStatus {
  if (value === 'follow_up' || value === 'old_customer' || value === 'new') {
    return value;
  }
  return 'new';
}

export function msToIsoDate(ms: number): string {
  const date = new Date(ms);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getTodayIsoDate(): string {
  return msToIsoDate(Date.now());
}

export function getDaysSinceDate(dateIso: string): number {
  if (!CONTACT_LIMITS.DATE_PATTERN.test(dateIso)) return 0;
  const [y, m, d] = dateIso.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = today.getTime() - target.getTime();
  return Math.max(0, Math.floor(diffMs / 86400000));
}

export function getEffectiveContactStatus(
  contact: Pick<ContactRecord, 'status' | 'lastContactedDate'>
): ContactStatus {
  const baseStatus = normalizeContactStatus(contact.status);
  if (baseStatus === 'old_customer') return 'old_customer';
  if (baseStatus === 'follow_up') return 'follow_up';
  if (getDaysSinceDate(contact.lastContactedDate) >= FOLLOW_UP_YELLOW_DAYS) {
    return 'follow_up';
  }
  return 'new';
}

export function isContactReady(
  contact: Pick<ContactRecord, 'readyForFollowUp' | 'lastContactedDate'>
): boolean {
  return (
    Boolean(contact.readyForFollowUp) &&
    getDaysSinceDate(contact.lastContactedDate) < FOLLOW_UP_YELLOW_DAYS
  );
}

export function sanitizeContactInput(input: ContactInput): ContactInput {
  const rawDate = (input.lastContactedDate || '').trim().slice(0, 10);
  return {
    name: input.name.trim().slice(0, CONTACT_LIMITS.NAME_MAX),
    phoneNumber: input.phoneNumber.trim().slice(0, CONTACT_LIMITS.PHONE_MAX),
    hasTelegram: Boolean(input.hasTelegram),
    location: input.location.trim().slice(0, CONTACT_LIMITS.LOCATION_MAX),
    category: input.category.trim().slice(0, CONTACT_LIMITS.CATEGORY_MAX),
    item: input.item.trim().slice(0, CONTACT_LIMITS.ITEM_MAX),
    notes: input.notes.trim().slice(0, CONTACT_LIMITS.NOTES_MAX),
    status: normalizeContactStatus(input.status),
    readyForFollowUp: Boolean(input.readyForFollowUp),
    lastContactedDate: CONTACT_LIMITS.DATE_PATTERN.test(rawDate) ? rawDate : getTodayIsoDate(),
  };
}

export function toTelegramUrl(phoneNumber: string): string {
  const cleaned = phoneNumber.replace(/[\s\-().]/g, '');
  if (!cleaned) return 'https://t.me/';
  if (cleaned.startsWith('+')) {
    return `https://t.me/${cleaned}`;
  }
  if (cleaned.startsWith('0') && cleaned.length >= 8) {
    return `https://t.me/+855${cleaned.slice(1)}`;
  }
  return `https://t.me/+${cleaned}`;
}

export function validateContactInput(
  input: ContactInput,
  messages: Translations['validation'] = TRANSLATIONS.en.validation
): ContactValidationErrors {
  const clean = sanitizeContactInput(input);
  const rawDate = (input.lastContactedDate || '').trim();
  const errors: ContactValidationErrors = {};

  if (clean.name.length < CONTACT_LIMITS.NAME_MIN) {
    errors.name = messages.nameRequired;
  } else if (clean.name.length > CONTACT_LIMITS.NAME_MAX) {
    errors.name = messages.nameMax(CONTACT_LIMITS.NAME_MAX);
  }

  if (clean.phoneNumber.length < CONTACT_LIMITS.PHONE_MIN) {
    errors.phoneNumber = messages.phoneMin;
  } else if (!CONTACT_LIMITS.PHONE_PATTERN.test(clean.phoneNumber)) {
    errors.phoneNumber = messages.phonePattern;
  }

  if (clean.location.length < CONTACT_LIMITS.LOCATION_MIN) {
    errors.location = messages.locationRequired;
  } else if (clean.location.length > CONTACT_LIMITS.LOCATION_MAX) {
    errors.location = messages.locationMax(CONTACT_LIMITS.LOCATION_MAX);
  }

  if (clean.category.length < CONTACT_LIMITS.CATEGORY_MIN) {
    errors.category = messages.categoryRequired;
  } else if (clean.category.length > CONTACT_LIMITS.CATEGORY_MAX) {
    errors.category = messages.categoryMax(CONTACT_LIMITS.CATEGORY_MAX);
  }

  if (clean.item.length > CONTACT_LIMITS.ITEM_MAX) {
    errors.item = messages.itemMax(CONTACT_LIMITS.ITEM_MAX);
  }

  if (clean.notes.length > CONTACT_LIMITS.NOTES_MAX) {
    errors.notes = messages.notesMax(CONTACT_LIMITS.NOTES_MAX);
  }

  if (!CONTACT_LIMITS.DATE_PATTERN.test(rawDate)) {
    errors.lastContactedDate = messages.dateInvalid;
  }

  return errors;
}

export function sanitizeSaleInput(input: SaleInput): SaleInput & { totalAmount: number } {
  const quantity = Math.max(
    SALE_LIMITS.QUANTITY_MIN,
    Math.min(SALE_LIMITS.QUANTITY_MAX, Math.round(Number(input.quantity) || 0))
  );
  const rawPrice = Number(input.unitPrice);
  const unitPrice = Math.max(
    SALE_LIMITS.PRICE_MIN,
    Math.min(SALE_LIMITS.PRICE_MAX, Number.isFinite(rawPrice) ? Math.round(rawPrice * 100) / 100 : 0)
  );
  const totalAmount = Math.round(quantity * unitPrice * 100) / 100;

  return {
    productName: input.productName.trim().slice(0, SALE_LIMITS.PRODUCT_MAX),
    quantity,
    unitPrice,
    totalAmount,
    customerName: input.customerName.trim().slice(0, SALE_LIMITS.CUSTOMER_MAX),
    location: input.location.trim().slice(0, SALE_LIMITS.LOCATION_MAX),
    category: input.category.trim().slice(0, SALE_LIMITS.CATEGORY_MAX),
    saleDate: input.saleDate.trim().slice(0, 10),
    notes: input.notes.trim().slice(0, SALE_LIMITS.NOTES_MAX),
  };
}

export function validateSaleInput(
  input: SaleInput,
  messages: Translations['saleValidation'] = TRANSLATIONS.en.saleValidation
): SaleValidationErrors {
  const errors: SaleValidationErrors = {};
  const productName = input.productName.trim();
  const location = input.location.trim();
  const category = input.category.trim();
  const customerName = input.customerName.trim();
  const saleDate = input.saleDate.trim();
  const notes = input.notes.trim();

  if (productName.length < SALE_LIMITS.PRODUCT_MIN) {
    errors.productName = messages.productRequired;
  } else if (productName.length > SALE_LIMITS.PRODUCT_MAX) {
    errors.productName = messages.productMax(SALE_LIMITS.PRODUCT_MAX);
  }

  if (!Number.isFinite(input.quantity) || input.quantity < SALE_LIMITS.QUANTITY_MIN) {
    errors.quantity = messages.quantityMin;
  } else if (input.quantity > SALE_LIMITS.QUANTITY_MAX) {
    errors.quantity = messages.quantityMax;
  }

  if (!Number.isFinite(input.unitPrice) || input.unitPrice < SALE_LIMITS.PRICE_MIN) {
    errors.unitPrice = messages.priceMin;
  } else if (input.unitPrice > SALE_LIMITS.PRICE_MAX) {
    errors.unitPrice = messages.priceMax;
  }

  if (customerName.length > SALE_LIMITS.CUSTOMER_MAX) {
    errors.customerName = messages.customerMax(SALE_LIMITS.CUSTOMER_MAX);
  }

  if (location.length < SALE_LIMITS.LOCATION_MIN) {
    errors.location = messages.locationRequired;
  } else if (location.length > SALE_LIMITS.LOCATION_MAX) {
    errors.location = messages.locationMax(SALE_LIMITS.LOCATION_MAX);
  }

  if (category.length < SALE_LIMITS.CATEGORY_MIN) {
    errors.category = messages.categoryRequired;
  } else if (category.length > SALE_LIMITS.CATEGORY_MAX) {
    errors.category = messages.categoryMax(SALE_LIMITS.CATEGORY_MAX);
  }

  if (!SALE_LIMITS.DATE_PATTERN.test(saleDate)) {
    errors.saleDate = messages.dateInvalid;
  }

  if (notes.length > SALE_LIMITS.NOTES_MAX) {
    errors.notes = messages.notesMax(SALE_LIMITS.NOTES_MAX);
  }

  return errors;
}

export function sanitizeUserSettingInput(input: UserSettingInput): UserSettingInput {
  const parsedRate = Number(input.exchangeRate);
  const exchangeRate = Number.isFinite(parsedRate)
    ? Math.max(
        USER_SETTING_LIMITS.EXCHANGE_RATE_MIN,
        Math.min(USER_SETTING_LIMITS.EXCHANGE_RATE_MAX, Math.round(parsedRate))
      )
    : 4100;

  return {
    displayName: input.displayName.trim().slice(0, USER_SETTING_LIMITS.DISPLAY_NAME_MAX),
    businessPhone: input.businessPhone.trim().slice(0, USER_SETTING_LIMITS.PHONE_MAX),
    defaultLocation: input.defaultLocation.trim().slice(0, USER_SETTING_LIMITS.LOCATION_MAX),
    language: input.language === 'km' ? 'km' : 'en',
    displayCurrency: input.displayCurrency === 'USD' ? 'USD' : 'KHR',
    exchangeRate,
  };
}

export function validateUserSettingInput(
  input: UserSettingInput,
  messages: Translations['settingsValidation'] = TRANSLATIONS.en.settingsValidation
): UserSettingValidationErrors {
  const errors: UserSettingValidationErrors = {};
  const name = input.displayName.trim();
  const phone = input.businessPhone.trim();
  const loc = input.defaultLocation.trim();
  const rate = Number(input.exchangeRate);

  if (name.length < USER_SETTING_LIMITS.DISPLAY_NAME_MIN) {
    errors.displayName = messages.displayNameRequired;
  } else if (name.length > USER_SETTING_LIMITS.DISPLAY_NAME_MAX) {
    errors.displayName = messages.displayNameMax(USER_SETTING_LIMITS.DISPLAY_NAME_MAX);
  }

  if (phone.length > USER_SETTING_LIMITS.PHONE_MAX || !USER_SETTING_LIMITS.PHONE_PATTERN.test(phone)) {
    errors.businessPhone = messages.phoneInvalid;
  }

  if (loc.length > USER_SETTING_LIMITS.LOCATION_MAX) {
    errors.defaultLocation = messages.locationMax(USER_SETTING_LIMITS.LOCATION_MAX);
  }

  if (
    !Number.isFinite(rate) ||
    rate < USER_SETTING_LIMITS.EXCHANGE_RATE_MIN ||
    rate > USER_SETTING_LIMITS.EXCHANGE_RATE_MAX
  ) {
    errors.exchangeRate = messages.exchangeRateInvalid;
  }

  return errors;
}
