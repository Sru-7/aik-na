import { useState, useEffect, useCallback } from 'react';
import FormField    from '../components/FormField';
import SuccessModal from '../components/SuccessModal';

interface EmailForm {
  'email-recipient': string;
  'email-subject':   string;
  'email-body':      string;
}

const EMPTY: EmailForm = { 'email-recipient': '', 'email-subject': '', 'email-body': '' };

type FieldKey = keyof EmailForm;

const QUICK_TEMPLATES = [
  {
    label: "Doctor Appointment",
    recipient: "doctor@citycarehosp.in",
    subject:   "Appointment Request",
    body:      "Dear Doctor,\n\nI would like to schedule an appointment at your earliest convenience.\n\nThank you.",
  },
  {
    label: "Running Late",
    recipient: "reception@citycarehosp.in",
    subject:   "Running 10 minutes late",
    body:      "Hello,\n\nI wanted to let you know that I will be approximately 10 minutes late for my appointment today. Please hold my slot if possible.\n\nThank you for your understanding.",
  },
  {
    label: "Medical Records Request",
    recipient: "records@citycarehosp.in",
    subject:   "Request for Medical Records",
    body:      "Hello,\n\nI would like to request a copy of my medical records for the past year. Please let me know the process.\n\nThank you.",
  },
];

export default function EmailApp() {
  const [form,        setForm]        = useState<EmailForm>(EMPTY);
  const [errors,      setErrors]      = useState<Partial<Record<FieldKey, string>>>({});
  const [sending,     setSending]     = useState(false);
  const [sent,        setSent]        = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [charCount,   setCharCount]   = useState(0);

  const filledCount = Object.values(form).filter(v => v.trim() !== '').length;
  const isFilled = (f: FieldKey) => form[f].trim() !== '';

  // ── Extension message listener ────────────────────────────────────────────
  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.source !== window) return;
      const { type, field, value } = event.data ?? {};
      if (type === 'AIKNA_FILL_FIELD' && field && value !== undefined) {
        const emailFields: FieldKey[] = ['email-recipient', 'email-subject', 'email-body'];
        if (emailFields.includes(field as FieldKey)) {
          update(field as FieldKey, value);
          const el = document.querySelector<HTMLElement>(`[data-aik-field="${field}"]`);
          if (el) {
            el.classList.add('ring-4', 'ring-teal-400', 'ring-offset-2');
            setTimeout(() => el.classList.remove('ring-4', 'ring-teal-400', 'ring-offset-2'), 1500);
          }
        }
      }
      if (type === 'AIKNA_SUBMIT_FORM') handleSend();
      if (type === 'AIKNA_READ_FIELDS') {
        window.postMessage({ type: 'AIKNA_FIELDS_STATE', fields: form, filledCount }, '*');
      }
    }
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [form, filledCount]);

  function update(field: FieldKey, value: string) {
    setForm(prev => ({ ...prev, [field]: value }));
    if (field === 'email-body') setCharCount(value.length);
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
  }

  function validate(): boolean {
    const errs: Partial<Record<FieldKey, string>> = {};
    if (!form['email-recipient'].trim()) errs['email-recipient'] = 'Recipient is required.';
    else if (!/^[\w._%+\-]+@[\w.\-]+\.[a-zA-Z]{2,}$/.test(form['email-recipient'])) errs['email-recipient'] = 'Enter a valid email address.';
    if (!form['email-subject'].trim()) errs['email-subject'] = 'Subject is required.';
    if (!form['email-body'].trim())    errs['email-body']    = 'Message body is required.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  const handleSend = useCallback(async () => {
    if (sending || sent) return;
    if (!validate()) {
      window.postMessage({ type: 'AIKNA_VALIDATION_ERROR', errors }, '*');
      return;
    }
    setSending(true);
    await new Promise(r => setTimeout(r, 1000));
    setSending(false);
    setSent(true);
    setShowSuccess(true);
    window.postMessage({ type: 'AIKNA_SUBMIT_SUCCESS', form }, '*');
  }, [form, sending, sent, errors]);

  function applyTemplate(t: typeof QUICK_TEMPLATES[0]) {
    setForm({ 'email-recipient': t.recipient, 'email-subject': t.subject, 'email-body': t.body });
    setCharCount(t.body.length);
    setErrors({});
    setSent(false);
  }

  function inputProps(field: FieldKey) {
    return {
      id:               field,
      'data-aik-field': field,
      value:            form[field],
      onChange:         (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => update(field, e.target.value),
      className:        `form-input ${isFilled(field) ? 'field-filled' : ''} ${errors[field] ? 'border-red-400 focus:ring-red-400' : ''}`,
      'aria-required':  true,
      'aria-invalid':   !!errors[field],
    };
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-4xl" aria-hidden>✉️</span>
          <div>
            <h1 className="font-display text-3xl font-bold text-warm-900">Email Composer</h1>
            <p className="text-warm-500">Compose and send emails entirely by voice — no typing needed</p>
          </div>
        </div>

        {/* Progress indicator */}
        <div className="flex gap-2 mt-4">
          {(['email-recipient', 'email-subject', 'email-body'] as FieldKey[]).map(f => (
            <div
              key={f}
              className={`flex-1 h-1.5 rounded-full transition-all duration-500 ${isFilled(f) ? 'bg-teal-500' : 'bg-warm-200'}`}
              title={f.replace('email-', '')}
            />
          ))}
        </div>
        <p className="text-xs text-warm-400 mt-1">{filledCount}/3 fields filled</p>
      </div>

      {/* Quick templates */}
      <div className="mb-6">
        <p className="text-sm font-semibold text-warm-600 mb-2">Quick Templates</p>
        <div className="flex flex-wrap gap-2">
          {QUICK_TEMPLATES.map(t => (
            <button
              key={t.label}
              type="button"
              onClick={() => applyTemplate(t)}
              className="px-3 py-1.5 rounded-lg border border-warm-200 bg-white text-sm text-warm-600 hover:border-teal-400 hover:text-teal-700 hover:bg-teal-50 transition-all duration-150"
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Email compose card */}
      <form
        id="email-form"
        onSubmit={e => { e.preventDefault(); handleSend(); }}
        noValidate
        className="card"
        aria-label="Email composition form"
      >
        {/* Email header area */}
        <div className="border-b border-warm-100 p-6 space-y-4">
          <FormField id="email-recipient" label="To" required error={errors['email-recipient']} filled={isFilled('email-recipient')}>
            <input
              type="email"
              placeholder="recipient@example.com"
              autoComplete="email"
              {...inputProps('email-recipient')}
            />
          </FormField>

          <FormField id="email-subject" label="Subject" required error={errors['email-subject']} filled={isFilled('email-subject')}>
            <input
              type="text"
              placeholder="Email subject line"
              {...inputProps('email-subject')}
            />
          </FormField>
        </div>

        {/* Body */}
        <div className="p-6">
          <FormField id="email-body" label="Message" required error={errors['email-body']} filled={isFilled('email-body')}>
            <textarea
              id="email-body"
              data-aik-field="email-body"
              rows={10}
              placeholder="Type your message here, or use the AIK NA extension to compose by voice..."
              value={form['email-body']}
              onChange={e => { update('email-body', e.target.value); setCharCount(e.target.value.length); }}
              className={`form-input resize-y min-h-[200px] ${isFilled('email-body') ? 'field-filled' : ''} ${errors['email-body'] ? 'border-red-400' : ''}`}
              aria-required
              aria-invalid={!!errors['email-body']}
            />
          </FormField>
          <p className="text-xs text-warm-400 mt-1 text-right">{charCount} characters</p>
        </div>

        {/* Voice tip */}
        <div className="mx-6 mb-4 bg-teal-50 border border-teal-100 rounded-xl p-4 flex gap-3 items-start">
          <span className="text-xl flex-shrink-0" aria-hidden>🎙️</span>
          <div className="text-sm">
            <p className="font-semibold text-teal-800 mb-0.5">Try it by voice!</p>
            <p className="text-teal-700">Say: <em>"Compose an email to doctor@example.com saying I'll be ten minutes late."</em></p>
          </div>
        </div>

        {/* Footer actions */}
        <div className="border-t border-warm-100 p-6 flex gap-3">
          <button
            type="submit"
            id="email-send-btn"
            disabled={sending || sent}
            className="btn-primary flex-1 py-3.5 flex items-center justify-center gap-2"
          >
            {sending ? (
              <>
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
                  <circle cx="12" cy="12" r="10" strokeOpacity={0.3} />
                  <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
                </svg>
                Sending…
              </>
            ) : sent ? '✓ Email Sent' : '✈️ Send Email'}
          </button>
          <button
            type="button"
            onClick={() => { setForm(EMPTY); setErrors({}); setSent(false); setCharCount(0); }}
            className="btn-secondary px-5"
          >
            Clear
          </button>
        </div>
      </form>

      {/* Disclaimer */}
      <p className="text-center text-xs text-warm-400 mt-4">
        📌 This is a demo — no real emails are sent. Everything stays local.
      </p>

      {showSuccess && (
        <SuccessModal
          title="Email Sent! ✉️"
          message={`Your email to ${form['email-recipient']} has been sent successfully. (This is a demo — no real email was sent.)`}
          details={{ To: form['email-recipient'], Subject: form['email-subject'] }}
          onClose={() => setShowSuccess(false)}
          onReset={() => { setShowSuccess(false); setForm(EMPTY); setErrors({}); setSent(false); setCharCount(0); }}
        />
      )}
    </div>
  );
}
