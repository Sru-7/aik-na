import { Link } from 'react-router-dom';
import { Mic, Globe, Shield, Zap, Users, Heart } from 'lucide-react';

const FEATURES = [
  { icon: Mic,    title: 'Voice-First',      desc: 'Speak naturally in your language. No typing, no clicking, no memorizing commands.' },
  { icon: Globe,  title: 'Multilingual',     desc: 'Hindi, English, Marathi, Hinglish and more. AIK NA listens in the language you\'re most comfortable with.' },
  { icon: Shield, title: 'Privacy-First',    desc: 'Runs locally. No cloud processing required. Your voice stays on your device.' },
  { icon: Zap,    title: 'Smart Forms',      desc: 'Automatically identifies and fills form fields from natural conversation — no rigid commands.' },
  { icon: Users,  title: 'Accessibility',   desc: 'Designed for elderly users, Parkinson\'s patients, and anyone with limited hand mobility.' },
  { icon: Heart,  title: 'Conversational',  desc: 'Understands corrections: "Actually, change my pincode." No restarting required.' },
];

const DEMOS = [
  {
    to: '/hospital',
    emoji: '🏥',
    title: 'Hospital Appointment',
    desc: 'Book a doctor appointment by voice. Fill all 15 fields — name, phone, doctor, date — through natural Hindi/English conversation.',
    badge: 'Primary Demo',
    badgeColor: 'bg-teal-100 text-teal-700',
  },
  {
    to: '/email',
    emoji: '✉️',
    title: 'Email Composer',
    desc: 'Compose and send an email by voice. Say "Compose an email to doctor@example.com saying I\'ll be late" and watch it happen.',
    badge: 'Secondary Demo',
    badgeColor: 'bg-mint-100 text-green-700',
  },
];

const STEPS = [
  { step: '01', text: 'Open the AIK NA Chrome extension side panel' },
  { step: '02', text: 'Click the microphone and select your language' },
  { step: '03', text: 'Navigate to a demo page below' },
  { step: '04', text: 'Start speaking — AIK NA fills the form for you' },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero section */}
      <section className="relative overflow-hidden aikna-gradient text-white py-24 px-6">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-teal-200 blur-3xl" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          {/* Logo mark */}
          <div className="flex justify-center mb-8">
            <div className="w-20 h-20 rounded-3xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center shadow-glow-teal">
              <span className="flex items-end gap-1 h-10" aria-hidden>
                {[10, 18, 28, 18, 10].map((h, i) => (
                  <span
                    key={i}
                    className="wave-bar bg-white rounded-full"
                    style={{ height: h, width: 5 }}
                  />
                ))}
              </span>
            </div>
          </div>

          <div className="inline-block mb-4 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-sm text-sm font-medium border border-white/30">
            आईक ना — "Listen" in Marathi
          </div>

          <h1 className="font-display font-bold text-5xl sm:text-6xl lg:text-7xl mb-6 leading-tight">
            AIK NA
          </h1>

          <p className="text-xl sm:text-2xl font-light text-teal-100 mb-4">
            Your voice. Your language. Your independence.
          </p>
          <p className="text-teal-200 text-lg max-w-2xl mx-auto mb-10">
            A multilingual, AI-powered voice accessibility layer for the web.
            Technology that listens before it responds.
          </p>

          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/hospital" className="btn-primary text-lg px-8 py-4">
              🏥 Try Hospital Demo
            </Link>
            <Link to="/email" className="btn-secondary text-lg px-8 py-4">
              ✉️ Try Email Demo
            </Link>
          </div>

          {/* Supported languages */}
          <div className="mt-10 flex flex-wrap gap-2 justify-center">
            {['हिंदी', 'English', 'मराठी', 'বাংলা', 'தமிழ்', 'తెలుగు', 'ਪੰਜਾਬੀ', 'Hinglish'].map(lang => (
              <span key={lang} className="px-3 py-1 rounded-full bg-white/15 text-sm border border-white/20">
                {lang}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl sm:text-4xl text-warm-900 mb-3">How It Works</h2>
            <p className="text-warm-500 text-lg">Four simple steps to voice-powered web accessibility</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map(({ step, text }) => (
              <div key={step} className="relative">
                <div className="card p-6 h-full hover:shadow-card-hover transition-shadow duration-300">
                  <div className="w-12 h-12 rounded-2xl bg-teal-50 flex items-center justify-center mb-4">
                    <span className="font-display font-bold text-teal-600 text-lg">{step}</span>
                  </div>
                  <p className="text-warm-700 font-medium leading-snug">{text}</p>
                </div>
                {/* Connector arrow */}
                {step !== '04' && (
                  <div className="hidden lg:block absolute top-1/2 -right-3 -translate-y-1/2 text-warm-300 text-xl z-10">→</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo cards */}
      <section className="py-20 px-6 bg-warm-50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl sm:text-4xl text-warm-900 mb-3">Live Demonstrations</h2>
            <p className="text-warm-500 text-lg">Real interactive forms — controlled entirely by voice</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            {DEMOS.map(({ to, emoji, title, desc, badge, badgeColor }) => (
              <Link
                key={to}
                to={to}
                className="card p-8 hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1 group block"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="text-5xl">{emoji}</div>
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full ${badgeColor}`}>{badge}</span>
                </div>
                <h3 className="font-display text-xl font-bold text-warm-900 mb-2 group-hover:text-teal-700 transition-colors">
                  {title}
                </h3>
                <p className="text-warm-500 text-sm leading-relaxed mb-4">{desc}</p>
                <span className="text-teal-600 font-semibold text-sm group-hover:underline">
                  Open demo →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features grid */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl sm:text-4xl text-warm-900 mb-3">Key Features</h2>
            <p className="text-warm-500 text-lg">Built from the ground up for real-world accessibility needs</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card p-6 hover:shadow-card-hover transition-shadow duration-300">
                <div className="w-12 h-12 rounded-2xl bg-teal-50 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-teal-600" />
                </div>
                <h3 className="font-display font-bold text-warm-900 mb-2">{title}</h3>
                <p className="text-warm-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo conversation showcase */}
      <section className="py-20 px-6 bg-teal-950 text-white">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-display text-3xl sm:text-4xl mb-4">Natural Conversation</h2>
          <p className="text-teal-300 mb-10">Watch how AIK NA handles real corrections and mixed languages</p>
          <div className="text-left space-y-4">
            {[
              { who: 'User',   text: 'Mujhe Dr. Sharma ke saath appointment book karni hai.', color: 'bg-teal-800' },
              { who: 'AIK NA', text: 'Bilkul! Let\'s book your appointment. Please tell me your name.', color: 'bg-teal-700/60 border border-teal-600' },
              { who: 'User',   text: 'My name is Srujan. Mera pincode 221001 hai.', color: 'bg-teal-800' },
              { who: 'AIK NA', text: 'Got it! Name: Srujan, Pincode: 221001. ✓', color: 'bg-teal-700/60 border border-teal-600' },
              { who: 'User',   text: 'Wait, sorry — 221005 kar do.', color: 'bg-teal-800' },
              { who: 'AIK NA', text: "Done! I've updated your pincode to 221005. 🔄", color: 'bg-teal-700/60 border border-teal-600' },
            ].map(({ who, text, color }, i) => (
              <div key={i} className={`${color} rounded-2xl px-5 py-3 ${who === 'AIK NA' ? 'ml-8' : 'mr-8'}`}>
                <p className="text-xs font-semibold text-teal-300 mb-1">{who}</p>
                <p className="text-white text-sm leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
