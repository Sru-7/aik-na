export const BACKEND_URL = 'http://localhost:3001';

export const LANGUAGE_OPTIONS = [
  { code: 'auto',      label: 'Auto Detect Language', nativeLabel: 'Auto (आवाज पहचान)', flag: '🌐' },
  { code: 'en-IN',     label: 'English (India)',     nativeLabel: 'English',          flag: '🇮🇳' },
  { code: 'hi-IN',     label: 'Hindi',               nativeLabel: 'हिंदी',            flag: '🇮🇳' },
  { code: 'hinglish',  label: 'Hinglish (Code-Switch)', nativeLabel: 'हिंग्लिश',       flag: '🇮🇳' },
  { code: 'mr-IN',     label: 'Marathi',             nativeLabel: 'मराठी',            flag: '🇮🇳' },
  { code: 'bn-IN',     label: 'Bengali',             nativeLabel: 'বাংলা',            flag: '🇮🇳' },
  { code: 'ta-IN',     label: 'Tamil',               nativeLabel: 'தமிழ்',            flag: '🇮🇳' },
  { code: 'te-IN',     label: 'Telugu',              nativeLabel: 'తెలుగు',           flag: '🇮🇳' },
  { code: 'kn-IN',     label: 'Kannada',             nativeLabel: 'ಕನ್ನಡ',            flag: '🇮🇳' },
  { code: 'ml-IN',     label: 'Malayalam',           nativeLabel: 'മലയാളം',          flag: '🇮🇳' },
  { code: 'gu-IN',     label: 'Gujarati',            nativeLabel: 'ગુજરાતી',          flag: '🇮🇳' },
  { code: 'pa-IN',     label: 'Punjabi',             nativeLabel: 'ਪੰਜਾਬੀ',            flag: '🇮🇳' },
] as const;

export type LanguageCode = typeof LANGUAGE_OPTIONS[number]['code'];

export const DEFAULT_LANGUAGE: LanguageCode = 'en-IN';

export const GREETINGS: Record<LanguageCode, string> = {
  'auto':     "Namaskar! Aik Na — I'm here to listen. Tell me what you'd like to do, in the language you're most comfortable with.",
  'en-IN':    "Namaskar! Aik Na — I'm here to listen. Tell me what you'd like to do, in the language you're most comfortable with.",
  'hi-IN':    "नमस्कार! आईक ना — मैं आपकी बात सुनने के लिए तैयार हूँ। आप क्या करना चाहते हैं, मुझे बताएं।",
  'hinglish': "Namaskar! Aik Na — I'm here to listen. Tell me what you'd like to do, in the language you're most comfortable with.",
  'mr-IN':    "नमस्कार! आईक ना — मी तुमची मदत करण्यासाठी ऐकत आहे. तुम्हाला काय करायचे आहे ते सांगा.",
  'bn-IN':    "নমস্কার! আইক না — আমি শুনছি। আপনি কী করতে চান বলুন।",
  'ta-IN':    "வணக்கம்! ஐக் நா — நான் கேட்க தயாராக உள்ளேன். நீங்கள் என்ன செய்ய விரும்புகிறீர்கள் என்று சொல்லுங்கள்.",
  'te-IN':    "నమస్కారం! ఐక్ నా — నేను వింటున్నాను. మీరు ఏమి చేయాలనుకుంటున్నారో చెప్పండి.",
  'kn-IN':    "ನಮಸ್ಕಾರ! ಐಕ್ ನಾ — ನಾನು ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದ್ದೇನೆ. ನೀವು ಏನು ಮಾಡಲು ಬಯಸುತ್ತೀರಿ ಎಂದು ಹೇಳಿ.",
  'ml-IN':    "നമസ്കാരം! ഐക് നാ — ഞാൻ ശ്രദ്ധിക്കുന്നു. നിങ്ങൾ എന്താണ് ചെയ്യാൻ ആഗ്രഹിക്കുന്നതെന്ന് പറയൂ.",
  'gu-IN':    "નમસ્તે! આઇક ના — હું સાંભળવા તૈયાર છું. તમે શું કરવા માંગો છો તે જણાવો.",
  'pa-IN':    "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਆਈਕ ਨਾ — ਮੈਂ ਸੁਣਨ ਲਈ ਤਿਆਰ ਹਾਂ। ਦੱਸੋ, ਤੁਸੀਂ ਕੀ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ।",
};

export const FIELD_DISPLAY_NAMES: Record<string, string> = {
  'patient-name':     'Full Name',
  'phone':            'Phone Number',
  'email':            'Email',
  'age':              'Age',
  'gender':           'Gender',
  'doctor':           'Doctor',
  'department':       'Department',
  'appointment-date': 'Appointment Date',
  'appointment-time': 'Appointment Time',
  'address':          'Address',
  'city':             'City',
  'state':            'State',
  'pincode':          'Pincode',
  'symptoms':         'Symptoms',
  'email-recipient':  'Recipient',
  'email-subject':    'Subject',
  'email-body':       'Message',
};

export const MIC_STATES = ['idle', 'listening', 'processing', 'speaking', 'waiting', 'error'] as const;
export type MicState = typeof MIC_STATES[number];
