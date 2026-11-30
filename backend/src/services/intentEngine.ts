/**
 * Backend rule-based intent engine for AIK NA.
 * Supports English, pure Hindi, pure Marathi, and Hinglish.
 * When a specific language is chosen, speaks strictly in that language without English repetition.
 */
import { IntentResult, IntentType, ConversationContext } from '../types';

// ── Field patterns ────────────────────────────────────────────────────────────
const FIELD_PATTERNS: Record<string, RegExp[]> = {
  'gender': [
    // Standalone and direct gender matching (evaluated first to prevent any 'male' inside 'female' collision)
    /\b(female|mahila|aurat|stree)\b/i,
    /\b(male|purush|aadmi)\b/i,
    /\b(other)\b/i,
    /(?:change|update|set|select|badal\s*do|karo)\s+(?:gender|ling)?\s*(?:to|as|into|ko)?\s*(female|male|other|purush|mahila|stree)/i,
    /(?:gender|ling)\s*(?:change\s*(?:karke|kar\s*do)|badal\s*(?:ke|do))?\s*(?:is|hai|to|as|into|ko|:)?\s*(female|male|other|purush|mahila|stree)/i,
    /(?:main|mein)\s+(female|male|purush|mahila|aadmi|aurat)\s+(?:hoon|hun|hu)/i,
    /I\s+am\s+(?:a\s+)?(female|male|man|woman)/i,
  ],
  'pincode': [
    /(?:change|update|correct|badal\s*(?:do|ke)|badlo)?\s*(?:mera|my)?\s*(?:pincode|pin\s*code|zip|postal\s*code|pin)\s*(?:change\s*(?:karke|kar\s*do|karo))?\s*(?:is|hai|to|as|into|ko|:)?\s*(\d{6})/i,
    /(?:pincode|pin)\s+(\d{6})/i,
    /(\d{6})\s+(?:pincode|pin\s*code|hai|pin|kar\s*do)/i,
    /\b(\d{6})\b/,
  ],
  'phone': [
    /(?:change|update|correct|badal\s*(?:do|ke)|badlo)?\s*(?:mera|my)?\s*(?:phone|mobile|number|contact)\s*(?:number|no\.?)?\s*(?:change\s*(?:karke|kar\s*do|karo))?\s*(?:is|hai|to|as|into|ko|:)?\s*([\d]{10})/i,
    /(?:phone|mobile|number)\s+([\d]{10})/i,
    /([\d]{10})\s+(?:hai\s+)?(?:mera|my)\s+(?:number|phone)/i,
    /\b([\d]{10})\b/,
  ],
  'patient-name': [
    /(?:change|update|correct|badal\s*(?:do|ke)|badlo)\s*(?:mera|my)?\s*(?:name|naam)\s*(?:to|as|into|ko|:)?\s*([A-Za-z\s]+?)(?:\s+(?:kar\s*do|karo|hai))?\.?$/i,
    /(?:name|naam)\s*(?:change\s*(?:karke|kar\s*do|karo)|badal\s*(?:ke|do|karo))\s*(?:to|as|into|ko|:)?\s*([A-Za-z\s]+?)(?:\s+(?:kar\s*do|karo|hai))?\.?$/i,
    /(?:name|naam)\s+([A-Za-z\s]+?)\s+(?:kar\s*do|karo)/i,
    /(?:mera|meri|my|apna|apni)\s+naam\s+(?:hai\s+|to\s+)?(.+?)(?:\s+(?:hai|kar\s*do))?\.?$/i,
    /(?:name|naam)\s+(?:is|hai|to|as|:)?\s*([A-Za-z\s]+?)(?:\s+(?:kar\s*do|karo|hai))?\.?$/i,
    /(?:fill|enter|put)\s+(?:my\s+)?name\s+(?:as\s+|is\s+|to\s+)?([A-Za-z\s]+?)\.?$/i,
    /naam\s+([A-Za-z\s]+?)\s+(?:hai|likho|dalo|enter|kar\s*do)/i,
    /I\s+am\s+([A-Za-z\s]{2,40}?)(?:\.|$)/i,
  ],
  'email': [
    /(?:change|update|badal\s*do)?\s*(?:mera|my)?\s*(?:email|mail)\s+(?:address\s+)?(?:is|hai|to|as|:)?\s*([\w._%+\-]+@[\w.\-]+\.[a-zA-Z]{2,})/i,
    /([\w._%+\-]+@[\w.\-]+\.[a-zA-Z]{2,})/,
  ],
  'age': [
    /(?:change|update|badal\s*(?:do|ke))?\s*(?:meri|my|mera)?\s*(?:age|umra|umar)\s*(?:change\s*(?:kar\s*do|karo))?\s*(?:is|hai|to|as|:)?\s*(\d{1,3})/i,
    /main\s+(\d{1,3})\s+(?:saal|year|yr)s?\s+(?:ka|ki|old)/i,
    /I\s+am\s+(\d{1,3})\s+years?\s+old/i,
  ],
  'doctor': [
    /(?:change|update|select|choose|badal\s*(?:do|ke))\s*(?:doctor|dr\.?)\s*(?:to\s+|as\s+|ko\s+)?([A-Za-z]+(?:\s+[A-Za-z]+)?)/i,
    /(?:doctor|dr\.?)\s*(?:change\s*(?:karke|kar\s*do)|badal\s*(?:ke|do))\s*(?:to\s+|as\s+|ko\s+)?([A-Za-z]+(?:\s+[A-Za-z]+)?)/i,
    /(?:dr\.?|doctor|डॉक्टर)\s+([A-Za-z]+(?:\s+[A-Za-z]+)?)/i,
    /(?:appointment|milna|consult)\s+(?:with|se|ke\s+saath)\s+(?:dr\.?|doctor)?\s*([A-Za-z]+(?:\s+[A-Za-z]+)?)/i,
  ],
  'department': [
    /(?:change|update|select)?\s*(?:department|vibhag)\s+(?:is|hai|select|to|as|:)?\s*(cardiology|neurology|orthopedics|pediatrics|general\s*medicine|gynecology|dermatology|ophthalmology|ent|psychiatry|oncology)/i,
    /(cardiology|neurology|orthopedics|pediatrics|general\s*medicine|gynecology|dermatology|ophthalmology|ent|psychiatry|oncology)/i,
  ],
  'appointment-date': [
    /(?:change|update|set)?\s*(?:date|tarikh)\s+(?:is|hai|to|as|:)?\s*(\d{4}-\d{2}-\d{2})/i,
    /(?:change|update|set)?\s*(?:date|tarikh)\s+(?:is|hai|to|as|:)?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
  ],
  'appointment-time': [
    /(?:change|update|set)?\s*(?:time|samay|baje)\s+(?:is|hai|to|as|:)?\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm|baje)?)/i,
    /at\s+(\d{1,2}(?::\d{2})?\s*(?:am|pm))/i,
  ],
  'address': [
    /(?:change|update)?\s*(?:address|pata|ghar\s*ka\s*pata)\s+(?:is|hai|to|as|:)?\s*(.{10,80}?)(?:\.|$)/i,
    /(?:mera|my)\s+(?:address|pata)\s+(?:is|hai)?\s*(.{10,80}?)(?:\.|$)/i,
  ],
  'city': [
    /(?:change|update)?\s*(?:city|sheher|shahar)\s+(?:is|hai|to|as|:)?\s*([A-Za-z\s]{3,30}?)(?:\.|$)/i,
    /(?:in|mein)\s+([A-Za-z]{3,20})\s+(?:city|sheher)/i,
  ],
  'state': [
    /(?:change|update)?\s*(?:state|rajya)\s+(?:is|hai|to|as|:)?\s*([A-Za-z\s]+?)(?:\.|$)/i,
    /(maharashtra|gujarat|rajasthan|uttar\s+pradesh|up|delhi|karnataka|tamil\s+nadu|kerala|west\s+bengal|andhra\s+pradesh|telangana|punjab|haryana|bihar|odisha|madhya\s+pradesh|goa)/i,
  ],
  'symptoms': [
    /(?:symptoms|lakshan|problem|issue|takleef|reason)\s+(?:is|hai|are|hain|:)?\s*(.{5,200}?)(?:\.|$)/i,
    /(?:mujhe)\s+(.{5,100}?)\s+(?:hai|hain|problem|takleef)/i,
    /reason\s+(?:for\s+)?(?:visit|appointment)\s*(?:is|:)?\s*(.{5,100}?)(?:\.|$)/i,
  ],
  'email-recipient': [
    /(?:to|recipient)\s+(?:is|hai|:)?\s*([\w._%+\-]+@[\w.\-]+\.[a-zA-Z]{2,})/i,
    /email\s+(?:to|ko)\s+([\w._%+\-]+@[\w.\-]+\.[a-zA-Z]{2,})/i,
    /compose\s+(?:an?\s+)?email\s+to\s+([\w._%+\-]+@[\w.\-]+\.[a-zA-Z]{2,})/i,
  ],
  'email-subject': [
    /subject\s+(?:is|hai|:)?\s*(.{3,100}?)(?:\.|$)/i,
    /(?:vishay|topic)\s+(?:is|hai|:)?\s*(.{3,100}?)(?:\.|$)/i,
  ],
  'email-body': [
    /(?:body|message|text)\s+(?:is|hai|saying|:)?\s*(.{10,}?)(?:\.|$)/i,
    /saying\s+(.{10,}?)(?:\.|$)/i,
  ],
};

const CORRECTION_PATTERNS = [
  /actually/i, /sorry/i, /wait[,\s]/i, /ruko/i, /nahi[,\s]/i, /galat/i,
  /badal\s*(?:do|dena|kar\s*do|lo|ke)/i, /change\s*(?:kar\s*do|karo|karna|it|that|to)?/i,
  /correct\s*(?:kar\s*do|karo|that)?/i, /sahi\s*(?:kar\s*do|karo)?/i,
  /update\s+(?:the|mera|my)?/i, /make\s+(?:it|the)/i, /instead/i,
];

const SCROLL_PATTERNS = {
  down: [/scroll\s+down/i, /neeche/i, /neechay/i, /aage\s+(?:jao|badho)/i, /next\s+section/i, /go\s+down/i, /khali\s+ja/i],
  up:   [/scroll\s+up/i, /upar/i, /peeche\s+jao/i, /go\s+up/i, /back\s+to\s+top/i, /var\s+ja/i],
};

const SUBMIT_PATTERNS  = [/(?:please\s+)?submit/i, /book\s+(?:appointment|now|kar\s*do)/i, /confirm\s+(?:booking)?/i, /send\s+(?:email|form|it|now)/i, /bhejo/i, /go\s+ahead/i, /finalize/i, /jama\s*karo/i];
const CONFIRM_PATTERNS = [/^(?:yes|haan|ha|okay|ok|bilkul|zaroor|theek\s*hai|sure|proceed|correct|haan\s+ji|ji\s+haan|hoy|chale)\.?$/i];
const CANCEL_PATTERNS  = [/^(?:no|nahi|na|cancel|mat|rukho|stop|nope|na\s+ji|nako)\.?$/i, /cancel\s+(?:it|that|kar\s*do)/i];
const READ_PATTERNS    = [/read\s+(?:it|page|form|out)?/i, /padho/i, /vacha/i, /batao/i, /bolo/i, /sunao/i, /tell\s+me/i, /read\s+(?:back|aloud)/i];
const REPEAT_PATTERNS  = [/repeat/i, /phir\s*se\s*(?:bolo|kaho|batao)/i, /dobara\s*(?:bolo|batao)/i, /say\s+(?:that\s+)?again/i, /puna:\s*sanga/i];
const STOP_PATTERNS    = [/^(?:stop|pause|ruk\s*jao|chup|shant|bas|thamb)\.?$/i, /stop\s+listening/i, /pause\s+listening/i];
const UNDO_PATTERNS    = [/undo/i, /wapas\s+(?:karo|kar\s*do|lo)/i, /reverse\s+that/i, /pehle\s+wala/i, /cancel\s+that/i, /mage\s+ghya/i];
const TASK_APPOINTMENT = [/appointment\s*(?:book|lena|chahiye|karni\s*hai|schedule)/i, /(?:doctor|dr\.?)\s+se\s+milna/i, /(?:book|schedule)\s+(?:an?\s+)?appointment/i];
const TASK_EMAIL       = [/(?:compose|write|send|type)\s+(?:an?\s+)?email/i, /email\s+(?:likhna|bhejo|send)/i];

// ── Helpers ───────────────────────────────────────────────────────────────────
function normalizeValue(field: string, raw: string): string {
  const v = raw.trim();
  if (field === 'phone')   return v.replace(/\D/g, '').slice(0, 10);
  if (field === 'pincode') return v.replace(/\D/g, '').slice(0, 6);
  if (field === 'age')     return v.replace(/\D/g, '');

  if (field === 'gender') {
    const l = v.toLowerCase().trim();
    // Check female first with word boundaries so "female" never returns "male"
    if (/\b(?:female|mahila|woman|aurat|stree)\b/i.test(l)) return 'female';
    if (/\b(?:male|purush|man|aadmi)\b/i.test(l)) return 'male';
    if (/\b(?:other)\b/i.test(l)) return 'other';
    return l;
  }

  if (field === 'doctor') {
    return v.replace(/\s+(?:ke|se|ko|ka|ki|ji|saath|sahab|sir)$/i, '').trim();
  }

  if (field === 'appointment-date') {
    const slashMatch = v.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
    if (slashMatch) {
      const [, d, m, y] = slashMatch;
      const year = y.length === 2 ? `20${y}` : y;
      return `${year}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    }
    return v;
  }
  return v;
}

function fieldLabel(field: string, lang: string): string {
  if (lang.startsWith('hi')) {
    const m: Record<string, string> = {
      'patient-name': 'नाम', phone: 'फ़ोन नंबर', email: 'ईमेल',
      age: 'उम्र', gender: 'लिंग', doctor: 'डॉक्टर', department: 'विभाग',
      'appointment-date': 'अपॉइंटमेंट की तारीख', 'appointment-time': 'समय',
      address: 'पता', city: 'शहर', state: 'राज्य', pincode: 'पिनकोड',
      symptoms: 'लक्षण', 'email-recipient': 'प्राप्तकर्ता', 'email-subject': 'विषय', 'email-body': 'संदेश',
    };
    return m[field] ?? field;
  }
  if (lang.startsWith('mr')) {
    const m: Record<string, string> = {
      'patient-name': 'नाव', phone: 'फोन नंबर', email: 'ईमेल',
      age: 'वय', gender: 'लिंग', doctor: 'डॉक्टर', department: 'विभाग',
      'appointment-date': 'तारीख', 'appointment-time': 'वेळ',
      address: 'पत्ता', city: 'शहर', state: 'राज्य', pincode: 'पिनकोड',
      symptoms: 'लक्षणे', 'email-recipient': 'प्राप्तकर्ता', 'email-subject': 'विषय', 'email-body': 'संदेश',
    };
    return m[field] ?? field;
  }
  const m: Record<string, string> = {
    'patient-name': 'name', phone: 'phone number', email: 'email',
    age: 'age', gender: 'gender', doctor: 'doctor', department: 'department',
    'appointment-date': 'appointment date', 'appointment-time': 'appointment time',
    address: 'address', city: 'city', state: 'state', pincode: 'pincode',
    symptoms: 'symptoms', 'email-recipient': 'recipient', 'email-subject': 'subject', 'email-body': 'message',
  };
  return m[field] ?? field;
}

function buildFieldResponse(fieldKey: string, value: string, isUpdate: boolean, lang: string): string {
  const label = fieldLabel(fieldKey, lang);
  if (lang.startsWith('hi')) {
    return isUpdate
      ? `हो गया! मैंने आपका ${label} बदलकर '${value}' कर दिया है।`
      : `हो गया! मैंने आपका ${label} '${value}' भर दिया है।`;
  }
  if (lang.startsWith('mr')) {
    return isUpdate
      ? `झाले! मी तुमचे ${label} बदलून '${value}' केले आहे.`
      : `झाले! मी तुमचे ${label} '${value}' भरले आहे.`;
  }
  return isUpdate
    ? `Done! I've updated your ${label} to "${value}".`
    : `Got it! I've filled in your ${label} as "${value}".`;
}

// ── Main export ───────────────────────────────────────────────────────────────
export function processIntent(
  text: string,
  context: ConversationContext,
  language: string = 'en-IN'
): IntentResult {
  const trimmed = text.trim();
  const isHi = language.startsWith('hi');
  const isMr = language.startsWith('mr');

  // Confirm / cancel when awaiting
  if (context.awaitingConfirmation) {
    if (CONFIRM_PATTERNS.some(p => p.test(trimmed))) {
      const resp = isHi ? 'बहुत बढ़िया! आगे बढ़ रहे हैं।' : isMr ? 'उत्तम! पुढे जात आहोत.' : 'Perfect! Proceeding now.';
      return { intent: 'CONFIRM', responseText: resp, language, confidence: 0.95 };
    }
    if (CANCEL_PATTERNS.some(p => p.test(trimmed))) {
      const resp = isHi
        ? 'ठीक है, मैंने इसे रद्द कर दिया है। आप आगे क्या करना चाहते हैं?'
        : isMr
        ? 'ठीक आहे, मी ते रद्द केले आहे. तुम्हाला पुढे काय करायचे आहे?'
        : "Okay, I've cancelled that. What else can I help you with?";
      return { intent: 'CANCEL', responseText: resp, language, confidence: 0.95 };
    }
  }

  // Undo
  if (UNDO_PATTERNS.some(p => p.test(trimmed))) {
    if (context.undoStack.length === 0) {
      const resp = isHi
        ? 'पूर्ववत करने के लिए कुछ नहीं है।'
        : isMr
        ? 'मागे घेण्यासाठी काहीही नाही.'
        : 'There is nothing to undo right now.';
      return { intent: 'UNDO', responseText: resp, language, confidence: 0.9 };
    }
    const last = context.undoStack[context.undoStack.length - 1];
    const lbl = fieldLabel(last.field, language);
    let resp = '';
    if (isHi) {
      resp = last.previousValue
        ? `हो गया! मैंने आपका ${lbl} वापस '${last.previousValue}' कर दिया है।`
        : `हो गया! मैंने आपका ${lbl} हटा दिया है।`;
    } else if (isMr) {
      resp = last.previousValue
        ? `झाले! मी तुमचे ${lbl} पुन्हा '${last.previousValue}' केले आहे.`
        : `झाले! मी तुमचे ${lbl} काढून टाकले आहे.`;
    } else {
      resp = last.previousValue
        ? `Done! I've restored your ${lbl} to "${last.previousValue}".`
        : `Done! I've cleared your ${lbl}.`;
    }
    return {
      intent: 'UNDO', field: last.field, value: last.previousValue,
      responseText: resp,
      language, confidence: 0.9,
    };
  }

  // Stop / Pause
  if (STOP_PATTERNS.some(p => p.test(trimmed))) {
    const resp = isHi
      ? 'सुनना रोक दिया गया है। शुरू करने के लिए माइक दबाएं।'
      : isMr
      ? 'ऐकणे थांबवले आहे.'
      : 'Listening paused. Click the microphone to resume.';
    return { intent: 'STOP', responseText: resp, language, confidence: 0.95 };
  }

  // Repeat
  if (REPEAT_PATTERNS.some(p => p.test(trimmed))) {
    const lastMsg = context.lastIntent?.responseText;
    let resp = '';
    if (isHi) {
      resp = lastMsg ? `दोहरा रहा हूँ: ${lastMsg}` : 'मैं सुन रहा हूँ। कृपया बताएं कि आप क्या करना चाहते हैं।';
    } else if (isMr) {
      resp = lastMsg ? `पुन्हा सांगत आहे: ${lastMsg}` : 'मी ऐकत आहे. कृपया सांगा तुम्हाला काय करायचे आहे.';
    } else {
      resp = lastMsg ? `Repeating: ${lastMsg}` : "I'm listening. Please let me know what you'd like to do.";
    }
    return { intent: 'REPEAT', responseText: resp, language, confidence: 0.95 };
  }

  // Read
  if (READ_PATTERNS.some(p => p.test(trimmed))) {
    const resp = isHi ? 'मैं आपके लिए यह पृष्ठ पढ़ रहा हूँ।' : isMr ? 'मी तुमच्यासाठी हे पृष्ठ वाचत आहे.' : 'Let me read that for you.';
    return { intent: 'READ_PAGE', responseText: resp, language, confidence: 0.85 };
  }

  // Scroll
  for (const dir of ['down', 'up'] as const) {
    if (SCROLL_PATTERNS[dir].some(p => p.test(trimmed))) {
      let resp = '';
      if (isHi) {
        resp = dir === 'down' ? 'नीचे स्क्रॉल किया जा रहा है।' : 'ऊपर स्क्रॉल किया जा रहा है।';
      } else if (isMr) {
        resp = dir === 'down' ? 'खाली स्क्रोल करत आहे.' : 'वर स्क्रोल करत आहे.';
      } else {
        resp = dir === 'down' ? 'Scrolling down.' : 'Scrolling up.';
      }
      return { intent: 'SCROLL', direction: dir, responseText: resp, language, confidence: 0.85 };
    }
  }

  // Submit
  if (SUBMIT_PATTERNS.some(p => p.test(trimmed))) {
    let resp = '';
    if (isHi) {
      resp = 'मैं यह फ़ॉर्म जमा करने जा रहा हूँ। कृपया पुष्टि के लिए "हाँ" कहें, या रद्द करने के लिए "ना" कहें।';
    } else if (isMr) {
      resp = 'मी हा फॉर्म सबमिट करत आहे. कृपया पुष्टीसाठी "होय" म्हणा, किंवा रद्द करण्यासाठी "नाही" म्हणा.';
    } else {
      resp = 'I\'m about to submit the form. Please say "yes" to confirm, or "no" to cancel.';
    }
    return {
      intent: 'SUBMIT_FORM', requiresConfirmation: true,
      responseText: resp,
      language, confidence: 0.85,
    };
  }

  // Task start — appointment
  if (TASK_APPOINTMENT.some(p => p.test(trimmed))) {
    const doctorMatch = trimmed.match(/(?:dr\.?|doctor|डॉक्टर)\s+([A-Za-z]+(?:\s+[A-Za-z]+)?)/i);
    const docName = doctorMatch ? doctorMatch[1].replace(/\s+(?:ke|se|ko|ka|ki|ji|saath|sahab|sir)$/i, '').trim() : undefined;
    let resp = '';
    if (isHi) {
      resp = docName
        ? `बिल्कुल! आइए डॉ. ${docName} के साथ आपका अपॉइंटमेंट बुक करते हैं। कृपया अपना पूरा नाम बताएं।`
        : 'बिल्कुल! आइए आपका अपॉइंटमेंट बुक करते हैं। कृपया अपना पूरा नाम बताएं।';
    } else if (isMr) {
      resp = docName
        ? `नक्कीच! चला डॉ. ${docName} यांच्यासोबत अपॉइंटमेंट बुक करूया. कृपया तुमचे पूर्ण नाव सांगा.`
        : 'नक्कीच! चला तुमची अपॉइंटमेंट बुक करूया. कृपया तुमचे पूर्ण नाव सांगा.';
    } else {
      resp = docName
        ? `Bilkul! Let's book your appointment with Dr. ${docName}. Please tell me your full name.`
        : "Bilkul! Let's book your appointment. Please tell me your full name.";
    }
    return {
      intent: 'GREET',
      field: docName ? 'doctor' : undefined,
      value: docName,
      responseText: resp,
      language, confidence: 0.9,
    };
  }

  // Task start — email
  if (TASK_EMAIL.some(p => p.test(trimmed))) {
    const recipientMatch = trimmed.match(/to\s+([\w._%+\-]+@[\w.\-]+\.[a-zA-Z]{2,})/i);
    const bodyMatch      = trimmed.match(/saying\s+(.{10,})/i);
    if (recipientMatch && bodyMatch) {
      const resp = isHi
        ? `ज़रूर! मैं ${recipientMatch[1]} को ईमेल लिख रहा हूँ: "${bodyMatch[1]}"। क्या मैं इसे भरूँ?`
        : `Sure! I'll compose an email to ${recipientMatch[1]} saying: "${bodyMatch[1]}". Shall I confirm?`;
      return {
        intent: 'GREET', field: 'email-recipient', value: recipientMatch[1],
        responseText: resp,
        language, confidence: 0.9,
      };
    }
    const resp = isHi
      ? 'ज़रूर! आइए ईमेल लिखते हैं। कृपया प्राप्तकर्ता का ईमेल पता बताएं।'
      : "Sure! Let's compose your email. Please tell me the recipient's email address.";
    return { intent: 'GREET', responseText: resp, language, confidence: 0.9 };
  }

  // Tomorrow / kal for date
  const isCorrection = CORRECTION_PATTERNS.some(p => p.test(trimmed));
  if (/\b(?:tomorrow|kal|udya)\b/i.test(trimmed) && /\b(?:date|tarikh|appointment)\b/i.test(trimmed)) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split('T')[0];
    let resp = '';
    if (isHi) {
      resp = isCorrection ? 'हो गया! मैंने अपॉइंटमेंट की तारीख कल कर दी है।' : 'हो गया! अपॉइंटमेंट की तारीख कल तय कर दी गई है।';
    } else if (isMr) {
      resp = isCorrection ? 'झाले! मी अपॉइंटमेंटची तारीख उद्या केली आहे.' : 'झाले! अपॉइंटमेंटची तारीख उद्या निश्चित केली आहे.';
    } else {
      resp = `${isCorrection ? 'Updated' : 'Set'} the appointment date to tomorrow.`;
    }
    return {
      intent: isCorrection ? 'UPDATE_FIELD' : 'FILL_FIELD',
      field: 'appointment-date', value: dateStr,
      responseText: resp,
      language, confidence: 0.8,
    };
  }

  // Field extraction & Updating
  for (const [fieldKey, patterns] of Object.entries(FIELD_PATTERNS)) {
    for (const pattern of patterns) {
      const match = trimmed.match(pattern);
      if (match && match[1]) {
        const value = normalizeValue(fieldKey, match[1].trim());
        if (!value) continue;
        // If field was already filled OR correction pattern detected, mark as UPDATE_FIELD
        const isAlreadyFilled = Boolean(context.filledFields && context.filledFields[fieldKey]);
        const shouldUpdate = isCorrection || isAlreadyFilled;
        const intentType: IntentType = shouldUpdate ? 'UPDATE_FIELD' : 'FILL_FIELD';

        return {
          intent: intentType,
          field: fieldKey,
          value,
          requiresConfirmation: false,
          responseText: buildFieldResponse(fieldKey, value, shouldUpdate, language),
          language,
          confidence: 0.85,
        };
      }
    }
  }

  // Fallback unknown
  const fallback = isHi
    ? 'माफ़ कीजिए, मैं समझ नहीं पाया। कृपया दोबारा बोलें।'
    : isMr
    ? 'माफ करा, मला समजले नाही. कृपया पुन्हा सांगा.'
    : "I didn't quite catch that. Could you please repeat?";
  return {
    intent: 'UNKNOWN',
    responseText: fallback,
    language, confidence: 0.1,
  };
}
