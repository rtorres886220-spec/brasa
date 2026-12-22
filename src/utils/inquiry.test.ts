import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EMAIL_RE,
  MAX_MESSAGE_LENGTH,
  MAX_NAME_LENGTH,
  isHoneypotTriggered,
  isValidCalendarIsoDate,
  validateInquiryForm,
} from './inquiry';

const TODAY = '2026-12-22';

test('isHoneypotTriggered detects filled hidden company_fax_ref field', () => {
  assert.equal(isHoneypotTriggered(''), false);
  assert.equal(isHoneypotTriggered('   '), false);
  assert.equal(isHoneypotTriggered('555-0199'), true);
});

test('isValidCalendarIsoDate validates real calendar dates', () => {
  assert.equal(isValidCalendarIsoDate('2027-01-18'), true);
  assert.equal(isValidCalendarIsoDate('2026-02-29'), false);
  assert.equal(isValidCalendarIsoDate('2028-02-29'), true);
  assert.equal(isValidCalendarIsoDate('18-01-2027'), false);
  assert.equal(isValidCalendarIsoDate('2026-13-01'), false);
});

test('EMAIL_RE validates expected email shapes', () => {
  assert.equal(EMAIL_RE.test('elena@example.com'), true);
  assert.equal(EMAIL_RE.test('not-an-email'), false);
  assert.equal(EMAIL_RE.test('a@b.c'), false);
});

test('validateInquiryForm maps field-level errors cleanly', () => {
  const result = validateInquiryForm(
    {
      name: '',
      email: 'bad',
      inquiryType: '',
      eventDate: '2026-12-20',
      message: 'Hi',
      company_fax_ref: '',
    },
    TODAY
  );

  assert.equal(result.valid, false);
  assert.equal(result.isSpam, false);
  assert.ok(result.fieldErrors.name);
  assert.ok(result.fieldErrors.email);
  assert.ok(result.fieldErrors.inquiryType);
  assert.ok(result.fieldErrors.eventDate);
  assert.ok(result.fieldErrors.message);
});

test('validateInquiryForm checks past, invalid, valid, and empty eventDate values', () => {
  const base = {
    name: 'Elena Morales',
    email: 'elena@example.com',
    inquiryType: 'Order pickup (Tonight)',
    message: 'Four adobada tacos around 10pm.',
    company_fax_ref: '',
  };

  assert.equal(validateInquiryForm({ ...base, eventDate: '' }, TODAY).valid, true);
  assert.equal(validateInquiryForm({ ...base, eventDate: TODAY }, TODAY).valid, true);
  assert.equal(validateInquiryForm({ ...base, eventDate: '2027-01-18' }, TODAY).valid, true);

  const past = validateInquiryForm({ ...base, eventDate: '2026-12-21' }, TODAY);
  assert.equal(past.valid, false);
  assert.ok(past.fieldErrors.eventDate);

  const invalid = validateInquiryForm({ ...base, eventDate: '2026-02-30' }, TODAY);
  assert.equal(invalid.valid, false);
  assert.ok(invalid.fieldErrors.eventDate);
});

test('validateInquiryForm enforces max length guards', () => {
  const result = validateInquiryForm(
    {
      name: 'A'.repeat(MAX_NAME_LENGTH + 1),
      email: 'elena@example.com',
      inquiryType: 'Order pickup (Tonight)',
      eventDate: '',
      message: 'M'.repeat(MAX_MESSAGE_LENGTH + 1),
      company_fax_ref: '',
    },
    TODAY
  );

  assert.equal(result.valid, false);
  assert.ok(result.fieldErrors.name);
  assert.ok(result.fieldErrors.message);
});

test('validateInquiryForm accepts valid submission and silently traps company_fax_ref spam', () => {
  const ok = validateInquiryForm(
    {
      name: 'Mateo Rivera',
      email: 'mateo@example.com',
      inquiryType: 'Portable Trompo station (up to 60)',
      eventDate: '2027-01-18',
      message: 'Planning a courtyard dinner for 45 guests starting at 8pm.',
      company_fax_ref: '',
    },
    TODAY
  );
  assert.equal(ok.valid, true);
  assert.equal(ok.error, null);
  assert.deepEqual(ok.fieldErrors, {});
  assert.equal(ok.isSpam, false);

  const spam = validateInquiryForm(
    {
      name: 'Bot',
      email: 'bot@example.com',
      inquiryType: 'Order pickup (Tonight)',
      eventDate: '',
      message: 'Automatic submission test',
      company_fax_ref: 'fax-spam',
    },
    TODAY
  );
  assert.equal(spam.valid, false);
  assert.equal(spam.isSpam, true);
});
