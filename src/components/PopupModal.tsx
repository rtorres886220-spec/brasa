import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { INQUIRY_TYPES, LOCATIONS } from '../data/truckData';
import {
  getLocalTodayIso,
  MAX_EMAIL_LENGTH,
  MAX_MESSAGE_LENGTH,
  MAX_NAME_LENGTH,
  validateInquiryForm,
  type InquiryFieldErrors,
  type InquiryFieldKey,
} from '../utils/inquiry';
import { ChevronDownIcon } from './Icons';
import { PillButton } from './PillButton';

export type PopupKind = 'contact' | 'locations';

interface PopupModalProps {
  kind: PopupKind;
  initialSubject?: string;
  onClose: () => void;
  onSwitchToContact: () => void;
}

const SUBMIT_TIMEOUT_MS = 10_000;

/**
 * Section 8.6: Paper sheet popup (max-width 480px, square, ink 40% overlay with 4px blur).
 * Section 7.4: Bottom-border-only form fields, plain ink errors (no red), hidden honeypot.
 * Posts JSON to VITE_CONTACT_ENDPOINT when configured; shows a plain-ink notice preserving input when unset.
 */
export function PopupModal({
  kind,
  initialSubject,
  onClose,
  onSwitchToContact,
}: PopupModalProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const typeSelectRef = useRef<HTMLSelectElement>(null);
  const dateInputRef = useRef<HTMLInputElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const headingId = useId();
  const nameErrorId = useId();
  const emailErrorId = useId();
  const typeErrorId = useId();
  const dateErrorId = useId();
  const messageErrorId = useId();
  const submitErrorId = useId();

  const todayIso = useMemo(() => getLocalTodayIso(), []);
  const localWeekday = useMemo(() => new Date().getDay(), []);

  const resolvedInitialType = useMemo(() => {
    if (!initialSubject) return '';
    const needle = initialSubject.toLowerCase();
    return INQUIRY_TYPES.find((t) => t.toLowerCase().includes(needle)) ?? '';
  }, [initialSubject]);

  const endpoint = (import.meta.env.VITE_CONTACT_ENDPOINT ?? '').trim();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [inquiryType, setInquiryType] = useState(resolvedInitialType);
  const [eventDate, setEventDate] = useState('');
  const [message, setMessage] = useState(
    initialSubject ? `Interested in: ${initialSubject}. ` : ''
  );
  const [companyFaxRef, setCompanyFaxRef] = useState(''); // hidden honeypot
  const [fieldErrors, setFieldErrors] = useState<InquiryFieldErrors>({});
  const [submitNotice, setSubmitNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Abort any in-flight request on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  // Move focus to confirmation heading when submission succeeds
  useEffect(() => {
    if (submitted) {
      successHeadingRef.current?.focus();
    }
  }, [submitted]);

  // Lock background scroll, manage Escape key & focus trap, focus first meaningful control
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const sheet = sheetRef.current;
    if (kind === 'contact' && nameInputRef.current) {
      nameInputRef.current.focus();
    } else {
      const firstFocusable = sheet?.querySelector<HTMLElement>(
        'a[href], button:not([disabled]), input:not([tabindex="-1"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      firstFocusable?.focus();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && sheet) {
        const focusables = Array.from(
          sheet.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([tabindex="-1"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null && !el.classList.contains('sr-only'));

        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [kind, onClose]);

  const clearFieldError = (field: InquiryFieldKey) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitNotice) {
      setSubmitNotice(null);
    }
  };

  const focusFirstInvalid = (errors: InquiryFieldErrors) => {
    if (errors.name) nameInputRef.current?.focus();
    else if (errors.email) emailInputRef.current?.focus();
    else if (errors.inquiryType) typeSelectRef.current?.focus();
    else if (errors.eventDate) dateInputRef.current?.focus();
    else if (errors.message) messageInputRef.current?.focus();
  };

  const handleResetForm = () => {
    setName('');
    setEmail('');
    setInquiryType(resolvedInitialType);
    setEventDate('');
    setMessage('');
    setCompanyFaxRef('');
    setFieldErrors({});
    setSubmitNotice(null);
    setSubmitted(false);
    window.setTimeout(() => nameInputRef.current?.focus(), 0);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const result = validateInquiryForm(
      {
        name,
        email,
        inquiryType,
        eventDate,
        message,
        company_fax_ref: companyFaxRef,
      },
      todayIso
    );

    if (result.isSpam) {
      setSubmitted(true);
      return;
    }

    if (!result.valid) {
      setFieldErrors(result.fieldErrors);
      setSubmitNotice(null);
      focusFirstInvalid(result.fieldErrors);
      return;
    }

    setFieldErrors({});

    if (!endpoint) {
      setSubmitNotice(
        'Online inquiry submission is not yet connected. Your details have been kept here — please configure VITE_CONTACT_ENDPOINT or connect your preferred form handler before going live.'
      );
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS);

    setSubmitNotice(null);
    setSubmitting(true);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          inquiryType: inquiryType.trim(),
          eventDate: eventDate.trim() || undefined,
          message: message.trim(),
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        setSubmitNotice(
          `Could not send your inquiry (HTTP ${response.status}). Your message is still saved below — please try again.`
        );
        return;
      }

      setSubmitted(true);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setSubmitNotice(
          'The request timed out. Your message is still saved below — please check your connection and try again.'
        );
      } else {
        setSubmitNotice(
          'Unable to reach the inquiry service right now. Your message is still saved below — please try again.'
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      setSubmitting(false);
      abortControllerRef.current = null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        backgroundColor: 'rgb(22 21 20 / 0.40)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        initial={{ opacity: 0, y: 14, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.985 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="paper-sheet max-h-[90dvh] w-full max-w-[480px] overflow-y-auto rounded-none p-[28px] md:p-[36px]"
      >
        {/* Top row: small caps label + Close word (no × icon) */}
        <div className="flex items-center justify-between border-b border-[rgb(22_21_20/0.14)] pb-2">
          <span className="text-[10.5px] font-light uppercase tracking-[0.16em] text-[rgb(22_21_20/0.72)]">
            {kind === 'contact' ? 'Order & Catering' : 'Weekly Schedule'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="text-link-locked focus-link inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-end bg-transparent px-1 text-[11px] font-light uppercase tracking-[0.14em] text-[#161514]"
          >
            Close
          </button>
        </div>

        {kind === 'locations' ? (
          <div className="pt-6">
            <h2
              id={headingId}
              className="font-display-locked m-0 text-[23px] leading-[1.25] tracking-[-0.025em] text-[#161514]"
            >
              Where the trompo burns
            </h2>
            <p className="m-0 mt-2 text-[14px] font-light leading-[1.6] text-[rgb(22_21_20/0.85)]">
              Walk-up window service runs after sunset. No reservation needed for individual tacos.
            </p>

            <div className="mt-6 border-t border-[rgb(22_21_20/0.14)]">
              {LOCATIONS.map((stop) => {
                const isTonight = stop.weekdays.includes(localWeekday);
                const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  stop.address
                )}`;

                return (
                  <div
                    key={stop.id}
                    className="border-b border-[rgb(22_21_20/0.14)] py-3.5 text-[12.5px] font-light"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-[10.5px] uppercase tracking-[0.06em] text-[rgb(22_21_20/0.75)]">
                        {stop.day}
                        {isTonight && (
                          <span className="ml-2 underline underline-offset-4 text-[#161514]">
                            Tonight
                          </span>
                        )}
                      </span>
                      <span className="text-[#161514]">{stop.hours}</span>
                    </div>
                    <div className="mt-1 text-[14px] text-[#161514]">{stop.neighborhood}</div>
                    <a
                      href={mapsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link-locked focus-link mt-0.5 inline-flex min-h-[32px] items-center text-[12.5px] text-[rgb(22_21_20/0.78)]"
                    >
                      {stop.address} →
                    </a>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex justify-end">
              <PillButton
                label="Reserve catering"
                size="standard"
                scale={1.12}
                icon="envelope"
                paused
                onClick={onSwitchToContact}
              />
            </div>
          </div>
        ) : submitted ? (
          <div className="py-8" role="status" aria-live="polite">
            <h2
              id={headingId}
              ref={successHeadingRef}
              tabIndex={-1}
              className="font-display-locked m-0 text-[23px] leading-[1.25] tracking-[-0.025em] text-[#161514] outline-none"
            >
              Inquiry received
            </h2>
            <p className="m-0 mt-3 text-[14px] font-light leading-[1.6] text-[rgb(22_21_20/0.85)]">
              We have your note for {name.trim() || 'your event'} and will reply before the grill lights tonight.
            </p>
            <dl className="m-0 mt-5 border-t border-[rgb(22_21_20/0.14)] text-[12.5px] font-light">
              <div className="flex items-baseline justify-between gap-4 border-b border-[rgb(22_21_20/0.14)] py-2">
                <dt className="text-[10.5px] uppercase tracking-[0.06em] text-[rgb(22_21_20/0.72)]">
                  Request
                </dt>
                <dd className="m-0 text-right text-[#161514]">{inquiryType}</dd>
              </div>
              {eventDate && (
                <div className="flex items-baseline justify-between gap-4 border-b border-[rgb(22_21_20/0.14)] py-2">
                  <dt className="text-[10.5px] uppercase tracking-[0.06em] text-[rgb(22_21_20/0.72)]">
                    Date
                  </dt>
                  <dd className="m-0 text-right text-[#161514]">{eventDate}</dd>
                </div>
              )}
            </dl>
            <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={handleResetForm}
                className="text-link-locked focus-link inline-flex min-h-[44px] cursor-pointer items-center bg-transparent text-[12px] font-light uppercase tracking-[0.1em] text-[#161514]"
              >
                Send another
              </button>
              <PillButton
                label="Back to truck"
                size="standard"
                scale={1.12}
                icon="arrow-right"
                paused
                onClick={onClose}
              />
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="pt-6"
            noValidate
            aria-describedby={submitNotice ? submitErrorId : undefined}
          >
            <h2
              id={headingId}
              className="font-display-locked m-0 text-[23px] leading-[1.25] tracking-[-0.025em] text-[#161514]"
            >
              Book the truck or order pickup
            </h2>
            <p className="m-0 mt-2 text-[14px] font-light leading-[1.6] text-[rgb(22_21_20/0.85)]">
              Replies come straight from the kitchen before evening prep begins.
            </p>

            {/* Hidden honeypot */}
            <label className="sr-only" aria-hidden="true">
              Leave this field blank
              <input
                type="text"
                name="company_fax_ref"
                tabIndex={-1}
                autoComplete="off"
                data-lpignore="true"
                data-1p-ignore="true"
                value={companyFaxRef}
                onChange={(e) => setCompanyFaxRef(e.target.value)}
              />
            </label>

            <div className="mt-6 grid grid-cols-1 gap-5 min-[640px]:grid-cols-2 min-[640px]:gap-[20px]">
              <label className="block">
                <span className="block text-[10.5px] font-light uppercase tracking-[0.04em] text-[rgb(22_21_20/0.72)]">
                  Name
                </span>
                <input
                  ref={nameInputRef}
                  type="text"
                  name="name"
                  autoComplete="name"
                  maxLength={MAX_NAME_LENGTH}
                  placeholder="Elena Morales"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearFieldError('name');
                  }}
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? nameErrorId : undefined}
                  className="field-locked mt-1"
                  required
                />
                {fieldErrors.name && (
                  <span
                    id={nameErrorId}
                    role="alert"
                    className="mt-1.5 block text-[11.5px] font-light text-[#161514]"
                  >
                    {fieldErrors.name}
                  </span>
                )}
              </label>

              <label className="block">
                <span className="block text-[10.5px] font-light uppercase tracking-[0.04em] text-[rgb(22_21_20/0.72)]">
                  Email
                </span>
                <input
                  ref={emailInputRef}
                  type="email"
                  name="email"
                  autoComplete="email"
                  maxLength={MAX_EMAIL_LENGTH}
                  placeholder="elena@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? emailErrorId : undefined}
                  className="field-locked mt-1"
                  required
                />
                {fieldErrors.email && (
                  <span
                    id={emailErrorId}
                    role="alert"
                    className="mt-1.5 block text-[11.5px] font-light text-[#161514]"
                  >
                    {fieldErrors.email}
                  </span>
                )}
              </label>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 min-[640px]:grid-cols-2 min-[640px]:gap-[20px]">
              <label className="relative block">
                <span className="block text-[10.5px] font-light uppercase tracking-[0.04em] text-[rgb(22_21_20/0.72)]">
                  Request
                </span>
                <select
                  ref={typeSelectRef}
                  name="inquiryType"
                  value={inquiryType}
                  onChange={(e) => {
                    setInquiryType(e.target.value);
                    clearFieldError('inquiryType');
                  }}
                  aria-invalid={Boolean(fieldErrors.inquiryType)}
                  aria-describedby={fieldErrors.inquiryType ? typeErrorId : undefined}
                  className="field-locked field-locked-select mt-1"
                  required
                >
                  <option value="">Choose a request</option>
                  {INQUIRY_TYPES.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-0 top-[28px] text-[rgb(22_21_20/0.60)]">
                  <ChevronDownIcon />
                </span>
                {fieldErrors.inquiryType && (
                  <span
                    id={typeErrorId}
                    role="alert"
                    className="mt-1.5 block text-[11.5px] font-light text-[#161514]"
                  >
                    {fieldErrors.inquiryType}
                  </span>
                )}
              </label>

              <label className="block">
                <span className="block text-[10.5px] font-light uppercase tracking-[0.04em] text-[rgb(22_21_20/0.72)]">
                  Date (optional)
                </span>
                <input
                  ref={dateInputRef}
                  type="date"
                  name="eventDate"
                  min={todayIso}
                  value={eventDate}
                  onChange={(e) => {
                    setEventDate(e.target.value);
                    clearFieldError('eventDate');
                  }}
                  aria-invalid={Boolean(fieldErrors.eventDate)}
                  aria-describedby={fieldErrors.eventDate ? dateErrorId : undefined}
                  className="field-locked mt-1"
                />
                {fieldErrors.eventDate && (
                  <span
                    id={dateErrorId}
                    role="alert"
                    className="mt-1.5 block text-[11.5px] font-light text-[#161514]"
                  >
                    {fieldErrors.eventDate}
                  </span>
                )}
              </label>
            </div>

            <label className="mt-5 block">
              <span className="block text-[10.5px] font-light uppercase tracking-[0.04em] text-[rgb(22_21_20/0.72)]">
                Details
              </span>
              <textarea
                ref={messageInputRef}
                name="message"
                rows={4}
                maxLength={MAX_MESSAGE_LENGTH}
                placeholder="Pickup time, taco count, or event address..."
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  clearFieldError('message');
                }}
                aria-invalid={Boolean(fieldErrors.message)}
                aria-describedby={fieldErrors.message ? messageErrorId : undefined}
                className="field-locked mt-1 resize-none leading-[1.5]"
                required
              />
              {fieldErrors.message && (
                <span
                  id={messageErrorId}
                  role="alert"
                  className="mt-1.5 block text-[11.5px] font-light text-[#161514]"
                >
                  {fieldErrors.message}
                </span>
              )}
            </label>

            {submitNotice && (
              <p
                id={submitErrorId}
                role="alert"
                className="m-0 mt-4 border border-[rgb(22_21_20/0.18)] px-3 py-2 text-[12.5px] font-light leading-[1.5] text-[#161514]"
              >
                {submitNotice}
              </p>
            )}

            <div className="mt-6 flex items-center justify-between gap-4 border-t border-[rgb(22_21_20/0.14)] pt-5">
              <span className="text-[11px] font-light text-[rgb(22_21_20/0.64)]">
                Pickup holds 20 min past window.
              </span>
              <PillButton
                type="submit"
                label={submitting ? 'Sending...' : 'Send inquiry'}
                disabled={submitting}
                size="standard"
                scale={1.12}
                icon="arrow-right"
                paused
              />
            </div>
          </form>
        )}
      </motion.div>
    </motion.div>
  );
}
