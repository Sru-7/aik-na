import { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';

const NAV_LINKS = [
  { to: '/',         label: 'Home',      exact: true },
  { to: '/hospital', label: '🏥 Hospital Appointment' },
  { to: '/email',    label: '✉️ Email Composer' },
];

export default function Layout() {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);

  return (
    <div className={`min-h-screen bg-warm-50 flex flex-col ${highContrast ? 'high-contrast' : ''} ${largeText ? 'text-lg' : ''}`}>
      {/* Top navigation bar */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-warm-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-3 group" aria-label="AIK NA Home">
            <div className="w-9 h-9 rounded-xl aikna-gradient flex items-center justify-center shadow-glow-teal">
              <span className="flex items-end gap-0.5 h-5" aria-hidden>
                {[8,14,20,14,8].map((h, i) => (
                  <span key={i} className="wave-bar bg-white" style={{ height: h, animationPlayState: 'paused' }} />
                ))}
              </span>
            </div>
            <div>
              <span className="font-display font-bold text-xl text-teal-800 group-hover:text-teal-600 transition-colors">
                AIK NA
              </span>
              <p className="text-xs text-warm-500 leading-none hidden sm:block">आईक ना — Listen</p>
            </div>
          </NavLink>

          {/* Nav links and accessibility toggles */}
          <div className="flex items-center gap-3">
            <nav className="flex items-center gap-1" aria-label="Main navigation">
              {NAV_LINKS.map(({ to, label, exact }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={exact}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 ` +
                    (isActive
                      ? 'bg-teal-50 text-teal-700 font-semibold'
                      : 'text-warm-600 hover:text-teal-700 hover:bg-warm-100')
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>

            {/* Accessibility Quick Controls */}
            <div className="hidden sm:flex items-center gap-1 pl-3 border-l border-warm-200">
              <button
                type="button"
                onClick={() => setHighContrast(!highContrast)}
                title="Toggle High Contrast Mode"
                aria-pressed={highContrast}
                className={`p-2 rounded-lg text-xs font-semibold border transition-all ${
                  highContrast ? 'bg-warm-900 text-white border-warm-900' : 'bg-warm-100 text-warm-700 border-warm-200 hover:bg-warm-200'
                }`}
              >
                🌓 Contrast
              </button>
              <button
                type="button"
                onClick={() => setLargeText(!largeText)}
                title="Toggle Large Text Size"
                aria-pressed={largeText}
                className={`p-2 rounded-lg text-xs font-semibold border transition-all ${
                  largeText ? 'bg-teal-600 text-white border-teal-600' : 'bg-warm-100 text-warm-700 border-warm-200 hover:bg-warm-200'
                }`}
              >
                🔍 A+
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Demo notice banner */}
      {!isHome && (
        <div className="bg-teal-600 text-white text-center py-2 text-sm font-medium">
          🎙️ Open the <strong>AIK NA Chrome Extension</strong> and start speaking to control this page with your voice
        </div>
      )}

      {/* Page content */}
      <main className="flex-1 page-enter">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-warm-900 text-warm-400 text-center py-6 text-sm mt-auto">
        <p className="font-display font-semibold text-white mb-1">AIK NA — आईक ना</p>
        <p className="text-xs">Your voice. Your language. Your independence.</p>
        <p className="text-xs mt-2 text-warm-600">Built for accessibility · No API keys required</p>
      </footer>
    </div>
  );
}
