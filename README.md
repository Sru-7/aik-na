# AIK NA (आईक ना) — Multilingual Voice-First Web Accessibility Assistant

> **"Your voice. Your language. Your independence."**  
> *"Technology that listens before it responds."*

AIK NA (from Marathi *आईक ना*, meaning *"Listen"*) is a multilingual, AI-powered, voice-first web accessibility assistant. It bridges the gap between digital services and users who struggle with conventional input methods — including elderly citizens, people with Parkinson’s disease, arthritis, hand tremors, limited hand mobility, or those more comfortable speaking regional Indian languages.

Instead of demanding rigid bot commands or mouse dexterity, AIK NA enables natural, conversational navigation, intelligent form inspection, semantic field mapping, contextual self-correction, and secure confirmation workflows across the web.

---

## 🌟 Key Features

1. **Multilingual Speech & Code-Switching Engine**:
   - Supports 11 Indian language settings: Hindi, English, Hinglish, Marathi, Bengali, Tamil, Telugu, Kannada, Malayalam, Gujarati, and Punjabi.
   - Handles natural Hinglish code-switching (e.g., *"Mujhe Dr. Sharma ke saath appointment book karni hai. My name is Srujan"*).
   - Automatic language detection support with browser-supported locale fallback.
   - Spoken audio responses via SpeechSynthesis API with mute and pause controls.

2. **Intelligent Webpage Understanding & Safe DOM Interaction**:
   - Content script inspects interactive elements using HTML `<label>`, placeholders, ARIA attributes (`aria-label`, `aria-labelledby`), input types, and nearby textual cues.
   - Maps natural-language descriptions to DOM fields without relying on fragile fixed element coordinates.
   - Safe input dispatching (`input`, `change`, `focus`, `blur` events + native property setters) compatible with modern reactive UI frameworks (React, Vue, Angular).
   - Supports text, tel, email, date, number, textarea, select dropdowns, and checkboxes.

3. **Conversational Self-Correction & Undo**:
   - Understands mid-flow amendments: *"Wait, pincode 221006 kar do"* updates the previous entry without restarting the task.
   - Full stack-based undo history: revert individual fields or step back previous answers.

4. **Accessibility First (Elderly & Motor-Impaired Friendly)**:
   - Built-in High Contrast mode.
   - Adjustable text sizing (`A+` scale toggle).
   - Large interactive touch targets (minimum 48px).
   - Visible keyboard focus rings (`focus-visible`).
   - Screen-reader friendly semantic tags and live region announcements (`aria-live="polite"`, `role="log"`).
   - Full Text Input Fallback for noisy environments or microphone failures.

5. **Safety Gate & Confirmation Interface**:
   - Explicit user confirmation required before executing irreversible actions (submitting applications, booking appointments, or sending messages).
   - Clear summary readout of all entered fields prior to submission.

6. **Two Interactive Demonstration Environments**:
   - **Primary Demo — City Care General Hospital**: Realistic, 15-element multi-section appointment booking form with live progress tracking and simulated submission.
   - **Secondary Demo — Quick Email Composer**: Voice-driven recipient, subject, and message composition with pre-built accessibility templates.

7. **Zero Mandatory Cloud Dependencies**:
   - Runs 100% offline using deterministic local intent parsing and browser APIs.
   - Optional Gemini API integration via provider abstraction if `GEMINI_API_KEY` is provided.

---

## 🏛️ Architecture & Project Structure

```
aik-na/
├── backend/                       # Node.js + Express + TypeScript API
│   ├── src/
│   │   ├── routes/                # Health, Intent, Demo routes
│   │   ├── services/              # Rule-based & Gemini intent engine
│   │   ├── types/                 # Shared domain types
│   │   └── server.ts              # Express application entry
│   ├── Dockerfile
│   └── package.json
├── frontend/                      # React + TypeScript + Vite + Tailwind CSS
│   ├── src/
│   │   ├── components/            # Layout, FormField, ProgressBar, SuccessModal
│   │   ├── pages/                 # Home, HospitalApp (Primary), EmailApp (Secondary)
│   │   ├── App.tsx                # Client-side router
│   │   └── index.css              # Custom brand styles & accessibility themes
│   ├── Dockerfile
│   ├── nginx.conf                 # Production reverse proxy & SPA router
│   └── vite.config.ts
├── extension/                     # Chrome Extension Manifest V3
│   ├── manifest.json              # Extension Manifest V3
│   ├── sidepanel.html             # Side panel HTML shell
│   ├── scripts/                   # Build and bundling orchestration scripts
│   ├── src/
│   │   ├── background/            # Service worker (message routing, panel behavior)
│   │   ├── content/               # DOM field detector & safe event interactor
│   │   ├── shared/                # Multilingual intent engine, constants, greetings
│   │   └── sidepanel/             # React side panel app, components, hooks
│   └── Dockerfile
├── docker-compose.yml             # Single-command multi-container startup
├── .env.example                   # Environment variable documentation
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start with Docker (Recommended)

Start the entire system (backend, demonstration frontend, and extension build) in reproducible Docker containers:

```bash
docker compose up --build
```

- **Demonstration Web App**: [http://localhost:3000](http://localhost:3000)
  - Hospital Appointment: [http://localhost:3000/hospital](http://localhost:3000/hospital)
  - Email Composer: [http://localhost:3000/email](http://localhost:3000/email)
- **Backend API**: [http://localhost:3001](http://localhost:3001)
  - Health check: [http://localhost:3001/api/health](http://localhost:3001/api/health)
- **Extension Build Artifacts**: automatically placed into `./extension/dist`

---

## 💻 Manual Local Development (Without Docker)

### Prerequisites
- Node.js 18+ or 20+
- npm 9+
- Google Chrome browser (v114+ with Manifest V3 SidePanel API support)

### 1. Start Backend
```bash
cd backend
npm install
npm run dev
# Running on http://localhost:3001
```

### 2. Start Frontend Demonstration App
```bash
cd frontend
npm install
npm run dev
# Running on http://localhost:5173
```

### 3. Build the Chrome Extension
```bash
cd extension
npm install
npm run build
# Outputs loadable unpacked extension in extension/dist
```

---

## 🧩 Loading the Chrome Extension into Google Chrome

1. Open Google Chrome and navigate to: `chrome://extensions/`
2. Enable **Developer mode** using the toggle switch in the top-right corner.
3. Click the **Load unpacked** button in the top-left toolbar.
4. Select the `extension/dist` folder (or the `extension` root folder if built).
5. The **AIK NA — Multilingual Voice Accessibility Assistant** card will appear.
6. Click the Extensions (puzzle piece) icon in Chrome's toolbar, locate **AIK NA**, and click the Pin icon.
7. Click the **AIK NA** icon on any web page to open the assistant in the Chrome Side Panel.

---

## 🎙️ Demonstration Walkthroughs

### 1. Hospital Appointment Booking (Primary Demo)
Open `http://localhost:3000/hospital` in Chrome and open the AIK NA extension panel:

1. **Greeting**: AIK NA greets:  
   *"Namaskar! Aik Na — I'm here to listen. Tell me what you'd like to do..."*
2. **Task & Doctor Selection**:  
   User says: *"Mujhe Dr. Sharma ke saath appointment book karni hai."*  
   AIK NA: *"Bilkul! Let's book your appointment with Dr. Sharma. Please tell me your full name."* (Selects Dr. Rahul Sharma).
3. **Personal Name**:  
   User says: *"My name is Srujan."*  
   AIK NA: Fills Patient Name as `Srujan`.
4. **Phone Number**:  
   User says: *"Mera phone number 9876543210 hai."*  
   AIK NA: Fills Phone with `9876543210`.
5. **Conversational Self-Correction**:  
   User says: *"My pincode is 221001. Wait, sorry, 221005 kar do."*  
   AIK NA: *"Done! I've updated your pincode to 221005."* Updates the pincode field in place.
6. **Date & Navigation**:  
   User says: *"Appointment date kal kar do and scroll down."*  
   AIK NA: Computes tomorrow's date, sets the date input, and smoothly scrolls the viewport.
7. **Read Aloud**:  
   User says: *"Read the page."*  
   AIK NA reads aloud the currently filled details.
8. **Confirmation & Safe Submission**:  
   User says: *"Submit the form."*  
   AIK NA summarizes details and asks for explicit confirmation:  
   *"I'm about to submit the form... Please say 'yes' to confirm, or 'no' to cancel."*  
   User says *"Haan"* or clicks **✓ Yes, Proceed**. The page validates, submits, and displays the success modal!

### 2. Email Composition (Secondary Demo)
Open `http://localhost:3000/email`:
1. Say: *"Compose an email to doctor@example.com saying I will be ten minutes late."*
2. AIK NA extracts recipient, fills subject and message body.
3. User confirms with *"Yes, send"* to dispatch.

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` in the root or `backend/` directory:

| Variable | Description | Required? | Default |
|---|---|---|---|
| `PORT` | Backend HTTP service port | No | `3001` |
| `NODE_ENV` | Environment mode (`development` or `production`) | No | `production` |
| `CORS_ORIGINS` | Allowed frontend and preview origins | No | `http://localhost:3000,http://localhost:5173` |
| `GEMINI_API_KEY` | Optional Google Gemini API Key for LLM-enhanced understanding | No | *(empty — uses offline rule engine)* |
| `OPENAI_API_KEY` | Optional OpenAI API Key | No | *(empty)* |

---

## 🧪 Quality Assurance & Test Checklist

- [x] Application builds and starts via `docker compose up --build`.
- [x] Web demo loads and operates with zero mandatory API keys.
- [x] Backend `/api/health` returns operational status and AI provider state.
- [x] Chrome extension builds to `dist/` with Manifest V3 compatibility.
- [x] Microphone permission flow displays proper user prompts and error recovery.
- [x] Web Speech API speech-to-text works in Chrome for supported locales.
- [x] Text Input Fallback allows full interaction without microphone access.
- [x] Language selector switches between 11 languages with tailored greetings.
- [x] Mixed-language (Hinglish) commands and self-corrections are recognized.
- [x] Semantic DOM field detection identifies inputs without coordinate hardcoding.
- [x] Native value setters safely update React controlled form components.
- [x] High Contrast mode and Font Size (A+) controls work in both frontend and extension.
- [x] Full undo stack reverses field modifications on voice command or click.
- [x] Screen reader aria labels, aria-describedby, and role alerts properly structured.
- [x] Form submission is gated behind explicit user confirmation.
- [x] Secondary Email composition demo works end-to-end.
- [x] Clean error states when browser speech synthesis or speech recognition is unavailable.

---

## 🔍 Known Limitations & Technical Notes

1. **Browser Engine Support**:
   - The Web Speech API (`SpeechRecognition`) is natively supported in Google Chrome, Chromium, and Edge. In browsers without Web Speech API support (e.g., Firefox), AIK NA detects the absence and seamlessly provides the Text Fallback input.
2. **Cross-Origin Iframes**:
   - Content scripts operate within the primary top-level window. Form elements nested inside cross-origin third-party iframes are restricted by Chrome extension security sandboxes.
3. **CAPTCHA & Security Controls**:
   - In accordance with hackathon guidelines, AIK NA does not attempt to bypass CAPTCHAs, biometric verification, or 2FA OTP prompts, instead prompting the user for direct completion.

---

## 📜 License

Created for the Round 2 AI Hackathon. Open-source under the MIT License.
