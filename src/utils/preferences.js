const STORAGE_KEY = 'expense-tracker-preferences';

export const defaultPreferences = {
  theme: 'light',
  currency: 'INR',
  dateFormat: 'en-IN'
};

const locales = {
  INR: 'en-IN',
  USD: 'en-US',
  EUR: 'de-DE',
  GBP: 'en-GB'
};

export function getPreferences() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      ...defaultPreferences,
      ...stored,
      theme: stored.theme || localStorage.getItem('theme') || defaultPreferences.theme
    };
  } catch {
    return defaultPreferences;
  }
}

export function savePreferences(preferences) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
}

export function formatCurrency(value) {
  const { currency } = getPreferences();
  return new Intl.NumberFormat(locales[currency] || locales.INR, {
    style: 'currency',
    currency,
    maximumFractionDigits: 2
  }).format(Number(value) || 0);
}

export function getCurrencySymbol() {
  const { currency } = getPreferences();
  return new Intl.NumberFormat(locales[currency] || locales.INR, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0
  }).formatToParts(0).find((part) => part.type === 'currency')?.value || currency;
}

export function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(getPreferences().dateFormat, {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(date);
}
