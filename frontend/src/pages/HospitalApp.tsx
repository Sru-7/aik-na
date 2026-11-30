import { useState, useEffect, useCallback } from 'react';
import FormField from '../components/FormField';
import ProgressBar from '../components/ProgressBar';
import SuccessModal from '../components/SuccessModal';

// ── Types ─────────────────────────────────────────────────────────────────────
interface FormData {
  'patient-name': string;
  'phone': string;
  'email': string;
  'age': string;
  'gender': string;
  'doctor': string;
  'department': string;
  'appointment-date': string;
  'appointment-time': string;
  'address': string;
  'city': string;
  'state': string;
  'pincode': string;
  'symptoms': string;
}

type FieldKey = keyof FormData;

const EMPTY_FORM: FormData = {
  'patient-name': '', phone: '', email: '', age: '', gender: '',
  doctor: '', department: '', 'appointment-date': '', 'appointment-time': '',
  address: '', city: '', state: '', pincode: '', symptoms: '',
};

const REQUIRED_FIELDS: FieldKey[] = ['patient-name', 'phone', 'gender', 'doctor', 'appointment-date'];

const DOCTORS = [
  { value: '', label: 'Select a doctor' },
  { value: 'Dr. Rahul Sharma', label: 'Dr. Rahul Sharma — Cardiology' },
  { value: 'Dr. Priya Mehta', label: 'Dr. Priya Mehta — Neurology' },
  { value: 'Dr. Anil Verma', label: 'Dr. Anil Verma — Orthopedics' },
  { value: 'Dr. Sunita Reddy', label: 'Dr. Sunita Reddy — General Medicine' },
  { value: 'Dr. Vikram Nair', label: 'Dr. Vikram Nair — Dermatology' },
  { value: 'Dr. Deepa Singh', label: 'Dr. Deepa Singh — Gynecology' },
  { value: 'Dr. Suresh Patel', label: 'Dr. Suresh Patel — Ophthalmology' },
  { value: 'Dr. Ananya Joshi', label: 'Dr. Ananya Joshi — Pediatrics' },
];

const DEPARTMENTS = ['Cardiology', 'Neurology', 'Orthopedics', 'General Medicine', 'Dermatology', 'Gynecology', 'Ophthalmology', 'Pediatrics', 'ENT', 'Psychiatry', 'Oncology'];
const TIME_SLOTS = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];
const STATES = ['Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];

// ── Helpers ───────────────────────────────────────────────────────────────────
function getProgress(form: FormData): number {
  const filled = Object.values(form).filter(v => v.trim() !== '').length;
  return Math.round((filled / 14) * 100);
}

function getFilledFields(form: FormData): Set<FieldKey> {
  return new Set(Object.entries(form).filter(([, v]) => v.trim() !== '').map(([k]) => k as FieldKey));
}

// ── Component ──────────────────────────────────────────────────────────────────
export default function HospitalApp() {
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const filledFields = getFilledFields(form);
  const progress = getProgress(form);

  // ── Listen for messages from the Chrome extension content script ────────────
  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.source !== window) return;
      const { type, field, value } = event.data ?? {};
      if (type === 'AIKNA_FILL_FIELD' && field && value !== undefined) {
        setForm(prev => ({ ...prev, [field]: value }));
        // Flash highlight on the element
        const el = document.querySelector<HTMLElement>(`[data-aik-field="${field}"]`);
        if (el) {
          el.classList.add('ring-4', 'ring-teal-400', 'ring-offset-2');
          setTimeout(() => el.classList.remove('ring-4', 'ring-teal-400', 'ring-offset-2'), 1500);
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
      if (type === 'AIKNA_SUBMIT_FORM') {
        handleSubmit();
      }
      if (type === 'AIKNA_READ_FIELDS') {
        // Respond with current form state
        window.postMessage({ type: 'AIKNA_FIELDS_STATE', fields: form, filledCount: filledFields.size }, '*');
      }
    }
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [form, filledFields.size]);

  // ── Validation ─────────────────────────────────────────────────────────────
  function validate(): boolean {
    const errs: Partial<Record<FieldKey, string>> = {};
    if (!form['patient-name'].trim()) errs['patient-name'] = 'Full name is required.';
    if (!form.phone.trim()) errs.phone = 'Phone number is required.';
    else if (!/^\d{10}$/.test(form.phone.replace(/\s/g, ''))) errs.phone = 'Enter a valid 10-digit number.';
    if (form.email && !/^[\w._%+\-]+@[\w.\-]+\.[a-zA-Z]{2,}$/.test(form.email)) errs.email = 'Enter a valid email address.';
    if (!form.gender) errs.gender = 'Please select gender.';
    if (!form.doctor) errs.doctor = 'Please select a doctor.';
    if (!form['appointment-date']) errs['appointment-date'] = 'Please select an appointment date.';
    if (form.pincode && !/^\d{6}$/.test(form.pincode)) errs.pincode = 'Enter a valid 6-digit pincode.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  // ── Submit ─────────────────────────────────────────────────────────────────
  const handleSubmit = useCallback(async () => {
    if (submitting || submitted) return;
    if (!validate()) {
      window.postMessage({ type: 'AIKNA_VALIDATION_ERROR', errors }, '*');
      return;
    }
    setSubmitting(true);
    // Simulate network delay
    await new Promise(r => setTimeout(r, 1200));
    setSubmitting(false);
    setSubmitted(true);
    setShowSuccess(true);
    window.postMessage({ type: 'AIKNA_SUBMIT_SUCCESS', form }, '*');
  }, [form, submitting, submitted, errors]);

  // ── Field update helper ─────────────────────────────────────────────────────
  function update(field: FieldKey, value: string) {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
  }

  const isFilled = (f: FieldKey) => filledFields.has(f);

  // ── Shared input props ─────────────────────────────────────────────────────
  function inputProps(field: FieldKey) {
    return {
      id: field,
      'data-aik-field': field,
      value: form[field],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => update(field, e.target.value),
      className: `form-input ${isFilled(field) ? 'field-filled' : ''} ${errors[field] ? 'border-red-400 focus:ring-red-400' : ''}`,
      'aria-required': REQUIRED_FIELDS.includes(field),
      'aria-invalid': !!errors[field],
      'aria-describedby': errors[field] ? `${field}-error` : undefined,
    };
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Page header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-4xl" aria-hidden>🏥</span>
          <div>
            <h1 className="font-display text-3xl font-bold text-warm-900">Hospital Appointment Booking</h1>
            <p className="text-warm-500">City Care General Hospital · Book your appointment by voice</p>
          </div>
        </div>
        <div className="mt-4">
          <ProgressBar value={progress} label="Form completion" />
        </div>
      </div>

      <form
        id="hospital-form"
        onSubmit={e => { e.preventDefault(); handleSubmit(); }}
        noValidate
        className="space-y-8"
        aria-label="Hospital appointment booking form"
      >
        {/* ── Section 1: Personal Information ─────────────────────────── */}
        <section className="card p-6">
          <h2 className="font-display text-lg font-bold text-warm-900 mb-5 flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-teal-100 text-teal-700 text-xs font-bold flex items-center justify-center">1</span>
            Personal Information
          </h2>
          <div className="grid sm:grid-cols-2 gap-5">
            <FormField id="patient-name" label="Full Name" required error={errors['patient-name']} filled={isFilled('patient-name')}>
              <input type="text" placeholder="e.g. Srujan Gawande" {...inputProps('patient-name')} autoComplete="name" />
            </FormField>

            <FormField id="phone" label="Phone Number" required error={errors.phone} filled={isFilled('phone')}>
              <input type="tel" placeholder="10-digit mobile number" {...inputProps('phone')} autoComplete="tel" />
            </FormField>

            <FormField id="email" label="Email Address" error={errors.email} filled={isFilled('email')}>
              <input type="email" placeholder="your@email.com" {...inputProps('email')} autoComplete="email" />
            </FormField>

            <FormField id="age" label="Age" filled={isFilled('age')}>
              <input type="number" min="1" max="120" placeholder="Your age in years" {...inputProps('age')} />
            </FormField>

            <FormField id="gender" label="Gender" required error={errors.gender} filled={isFilled('gender')}>
              <select {...inputProps('gender')} className={`form-select ${isFilled('gender') ? 'field-filled' : ''} ${errors.gender ? 'border-red-400' : ''}`}>
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other / Prefer not to say</option>
              </select>
            </FormField>
          </div>
        </section>

        {/* ── Section 2: Appointment Details ──────────────────────────── */}
        <section className="card p-6">
          <h2 className="font-display text-lg font-bold text-warm-900 mb-5 flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-teal-100 text-teal-700 text-xs font-bold flex items-center justify-center">2</span>
            Appointment Details
          </h2>
          <div className="grid sm:grid-cols-2 gap-5">
            <FormField id="department" label="Department" filled={isFilled('department')}>
              <select {...inputProps('department')} className={`form-select ${isFilled('department') ? 'field-filled' : ''}`}>
                <option value="">Select department</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </FormField>

            <FormField id="doctor" label="Doctor" required error={errors.doctor} filled={isFilled('doctor')}>
              <select {...inputProps('doctor')} className={`form-select ${isFilled('doctor') ? 'field-filled' : ''} ${errors.doctor ? 'border-red-400' : ''}`}>
                {DOCTORS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
              </select>
            </FormField>

            <FormField id="appointment-date" label="Appointment Date" required error={errors['appointment-date']} filled={isFilled('appointment-date')}>
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                {...inputProps('appointment-date')}
              />
            </FormField>

            <FormField id="appointment-time" label="Preferred Time" filled={isFilled('appointment-time')}>
              <select {...inputProps('appointment-time')} className={`form-select ${isFilled('appointment-time') ? 'field-filled' : ''}`}>
                <option value="">Select time slot</option>
                {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </FormField>

            <div className="sm:col-span-2">
              <FormField id="symptoms" label="Symptoms / Reason for Visit" filled={isFilled('symptoms')}>
                <textarea
                  id="symptoms"
                  data-aik-field="symptoms"
                  rows={3}
                  placeholder="Describe your symptoms or reason for the appointment..."
                  value={form.symptoms}
                  onChange={e => update('symptoms', e.target.value)}
                  className={`form-input resize-none ${isFilled('symptoms') ? 'field-filled' : ''}`}
                />
              </FormField>
            </div>
          </div>
        </section>

        {/* ── Section 3: Address ──────────────────────────────────────── */}
        <section className="card p-6">
          <h2 className="font-display text-lg font-bold text-warm-900 mb-5 flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-teal-100 text-teal-700 text-xs font-bold flex items-center justify-center">3</span>
            Address Details
          </h2>
          <div className="grid sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <FormField id="address" label="Street Address" filled={isFilled('address')}>
                <input type="text" placeholder="House no., Street, Locality" {...inputProps('address')} autoComplete="street-address" />
              </FormField>
            </div>

            <FormField id="city" label="City" filled={isFilled('city')}>
              <input type="text" placeholder="Your city" {...inputProps('city')} autoComplete="address-level2" />
            </FormField>

            <FormField id="state" label="State" filled={isFilled('state')}>
              <select {...inputProps('state')} className={`form-select ${isFilled('state') ? 'field-filled' : ''}`}>
                <option value="">Select state</option>
                {STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </FormField>

            <FormField id="pincode" label="Pincode" error={errors.pincode} filled={isFilled('pincode')} hint="6-digit postal code">
              <input type="text" inputMode="numeric" maxLength={6} placeholder="e.g. 221005" {...inputProps('pincode')} autoComplete="postal-code" />
            </FormField>
          </div>
        </section>

        {/* ── Voice tip ───────────────────────────────────────────────── */}
        <div className="bg-teal-50 border border-teal-200 rounded-2xl p-5 flex gap-4 items-start">
          <span className="text-2xl flex-shrink-0" aria-hidden>🎙️</span>
          <div>
            <p className="font-semibold text-teal-800 mb-1">Try Voice Input!</p>
            <p className="text-teal-700 text-sm leading-relaxed">
              Open the AIK NA extension and say: <em>"Mujhe Dr. Sharma ke saath appointment book karni hai. My name is Srujan, phone 9876543210, pincode 221005."</em>
            </p>
          </div>
        </div>

        {/* ── Submit ─────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            type="submit"
            id="hospital-submit-btn"
            disabled={submitting || submitted}
            className="btn-primary flex-1 py-4 text-lg flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
                  <circle cx="12" cy="12" r="10" strokeOpacity={0.3} />
                  <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
                </svg>
                Booking…
              </>
            ) : submitted ? '✓ Appointment Booked' : '📋 Book Appointment'}
          </button>
          <button
            type="button"
            onClick={() => { setForm(EMPTY_FORM); setErrors({}); setSubmitted(false); }}
            className="btn-secondary sm:w-auto px-8"
          >
            Reset
          </button>
        </div>
      </form>

      {/* Success modal */}
      {showSuccess && (
        <SuccessModal
          title="Appointment Confirmed! 🎉"
          message="Your appointment has been successfully booked. You will receive a confirmation shortly."
          details={form as unknown as Record<string, string>}
          onClose={() => setShowSuccess(false)}
          onReset={() => { setShowSuccess(false); setForm(EMPTY_FORM); setErrors({}); setSubmitted(false); }}
        />
      )}
    </div>
  );
}
