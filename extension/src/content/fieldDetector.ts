/**
 * Field Detector — scans the active page for form elements and scores them
 * against natural-language field names using multiple heuristics.
 */
export interface DetectedField {
  element:     HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
  fieldKey:    string;
  score:       number;
  label:       string;
  type:        string;
}

// ── Field synonyms for scoring ────────────────────────────────────────────────
const FIELD_SYNONYMS: Record<string, string[]> = {
  'patient-name':     ['name', 'full name', 'patient name', 'patient-name', 'fullname', 'your name', 'naam'],
  'phone':            ['phone', 'mobile', 'telephone', 'contact', 'phone number', 'mobile number', 'tel', 'phone-number', 'phonenumber'],
  'email':            ['email', 'e-mail', 'email address', 'mail', 'emailaddress'],
  'age':              ['age', 'umar', 'umra', 'years', 'your age'],
  'gender':           ['gender', 'sex', 'ling'],
  'doctor':           ['doctor', 'physician', 'dr', 'doctor name', 'select doctor', 'choose doctor', 'preferred doctor'],
  'department':       ['department', 'dept', 'specialty', 'speciality', 'division'],
  'appointment-date': ['date', 'appointment date', 'visit date', 'booking date', 'schedule date', 'tarikh', 'din'],
  'appointment-time': ['time', 'appointment time', 'slot', 'time slot', 'preferred time', 'baje'],
  'address':          ['address', 'street', 'street address', 'home address', 'residential address', 'pata'],
  'city':             ['city', 'town', 'sheher', 'shahar'],
  'state':            ['state', 'province', 'rajya'],
  'pincode':          ['pincode', 'pin code', 'zip', 'postal', 'postal code', 'zip code'],
  'symptoms':         ['symptoms', 'reason', 'complaint', 'chief complaint', 'condition', 'notes', 'description', 'reason for visit', 'takleef', 'bimari'],
  'email-recipient':  ['to', 'recipient', 'send to', 'email to'],
  'email-subject':    ['subject', 'email subject', 're:', 'regarding', 'vishay'],
  'email-body':       ['body', 'message', 'content', 'email body', 'text', 'compose'],
};

// ── Type-based defaults ───────────────────────────────────────────────────────
const TYPE_TO_FIELD: Record<string, string> = {
  tel:   'phone',
  email: 'email',
  date:  'appointment-date',
  time:  'appointment-time',
  number: 'age',
};

function getElementText(el: Element): string {
  const parts: string[] = [];
  // Label via for attribute
  const id = (el as HTMLElement).id;
  if (id) {
    const label = document.querySelector<HTMLLabelElement>(`label[for="${id}"]`);
    if (label) parts.push(label.textContent ?? '');
  }
  // aria-label
  const ariaLabel = el.getAttribute('aria-label');
  if (ariaLabel) parts.push(ariaLabel);
  // aria-labelledby
  const labelledBy = el.getAttribute('aria-labelledby');
  if (labelledBy) {
    const refEl = document.getElementById(labelledBy);
    if (refEl) parts.push(refEl.textContent ?? '');
  }
  // placeholder
  const placeholder = (el as HTMLInputElement).placeholder;
  if (placeholder) parts.push(placeholder);
  // name attribute
  const name = (el as HTMLInputElement).name;
  if (name) parts.push(name);
  // data-aik-field
  const aikField = el.getAttribute('data-aik-field');
  if (aikField) parts.push(aikField);
  // nearby text (parent's text content)
  if (el.parentElement) {
    const parentText = el.parentElement.textContent ?? '';
    parts.push(parentText.slice(0, 100));
  }
  return parts.join(' ').toLowerCase();
}

function scoreElement(elementText: string, inputType: string, synonyms: string[]): number {
  let score = 0;
  for (const syn of synonyms) {
    if (elementText.includes(syn)) score += (syn.length > 4 ? 10 : 5);
  }
  if (TYPE_TO_FIELD[inputType] && synonyms.some(s => TYPE_TO_FIELD[inputType].includes(s.split('-')[0]))) {
    score += 8;
  }
  return score;
}

export function detectFields(): Map<string, DetectedField[]> {
  const result = new Map<string, DetectedField[]>();
  const inputs = Array.from(
    document.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="radio"]):not([disabled]), select:not([disabled]), textarea:not([disabled])'
    )
  ).filter(el => {
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && !el.closest('[aria-hidden="true"]');
  });

  for (const [fieldKey, synonyms] of Object.entries(FIELD_SYNONYMS)) {
    const candidates: DetectedField[] = [];

    // 1. Highest priority: data-aik-field attribute match
    const exact = document.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      `[data-aik-field="${fieldKey}"]`
    );
    if (exact && !exact.disabled) {
      candidates.push({ element: exact, fieldKey, score: 100, label: fieldKey, type: exact.tagName.toLowerCase() });
    }

    // 2. Score all visible inputs
    for (const el of inputs) {
      if (exact && el === exact) continue;
      const text = getElementText(el);
      const inputType = (el as HTMLInputElement).type ?? el.tagName.toLowerCase();
      const score = scoreElement(text, inputType, synonyms);
      if (score > 0) {
        candidates.push({ element: el, fieldKey, score, label: text.slice(0, 60), type: inputType });
      }
    }

    if (candidates.length > 0) {
      candidates.sort((a, b) => b.score - a.score);
      result.set(fieldKey, candidates);
    }
  }

  return result;
}

export function findBestMatch(fieldKey: string, fields: Map<string, DetectedField[]>): DetectedField | null {
  const candidates = fields.get(fieldKey);
  if (!candidates || candidates.length === 0) return null;
  return candidates[0];
}
