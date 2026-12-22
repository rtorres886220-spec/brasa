export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const MAX_NAME_LENGTH = 120;
export const MAX_EMAIL_LENGTH = 254;
export const MAX_MESSAGE_LENGTH = 2000;

export type InquiryFieldKey = 'name' | 'email' | 'inquiryType' | 'eventDate' | 'message';

export type InquiryFieldErrors = Partial<Record<InquiryFieldKey, string>>;

export interface InquiryFormValues {
  name: string;
  email: string;
  inquiryType: string;
  eventDate: string;
  message: string;
  company_fax_ref: string; // hidden honeypot
}

export interface ValidationResult {
  valid: boolean;
  error: string | null;
  fieldErrors: InquiryFieldErrors;
  isSpam: boolean;
}

export function getLocalTodayIso(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidCalendarIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

export function isHoneypotTriggered(honeypotValue: string): boolean {
  return honeypotValue.trim().length > 0;
}

export function validateInquiryForm(
  values: InquiryFormValues,
  todayIso: string = getLocalTodayIso()
): ValidationResult {
  if (isHoneypotTriggered(values.company_fax_ref)) {
    return { valid: false, error: null, fieldErrors: {}, isSpam: true };
  }

  const fieldErrors: InquiryFieldErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const inquiryType = values.inquiryType.trim();
  const eventDate = values.eventDate.trim();
  const message = values.message.trim();

  if (name.length < 2) {
    fieldErrors.name = 'Please enter your name.';
  } else if (name.length > MAX_NAME_LENGTH) {
    fieldErrors.name = `Name must be ${MAX_NAME_LENGTH} characters or fewer.`;
  }

  if (!EMAIL_RE.test(email) || email.length > MAX_EMAIL_LENGTH) {
    fieldErrors.email = 'Please enter a valid email address.';
  }

  if (!inquiryType) {
    fieldErrors.inquiryType = 'Please choose an inquiry type.';
  }

  if (eventDate) {
    if (!isValidCalendarIsoDate(eventDate)) {
      fieldErrors.eventDate = 'Please choose a valid calendar date.';
    } else if (eventDate < todayIso) {
      fieldErrors.eventDate = 'Date cannot be in the past.';
    }
  }

  if (message.length < 8) {
    fieldErrors.message = 'Please add a short note with timing or guest count.';
  } else if (message.length > MAX_MESSAGE_LENGTH) {
    fieldErrors.message = `Details must be ${MAX_MESSAGE_LENGTH} characters or fewer.`;
  }

  const firstError =
    fieldErrors.name ??
    fieldErrors.email ??
    fieldErrors.inquiryType ??
    fieldErrors.eventDate ??
    fieldErrors.message ??
    null;

  return {
    valid: firstError === null,
    error: firstError,
    fieldErrors,
    isSpam: false,
  };
}
