/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'Segoe UI', 'sans-serif'] },
      colors: {
        primary: { 50:'#eff6ff',100:'#dbeafe',200:'#bfdbfe',300:'#93c5fd',400:'#60a5fa',500:'#3b82f6',600:'#2563eb',700:'#1d4ed8',800:'#1e40af',900:'#1e3a8a' },
        navy: { 950:'#020617',900:'#0f172a',800:'#1e293b',700:'#334155' },
        accent: { 400:'#fbbf24',500:'#f59e0b' },
        soft: {
          white: '#f8fafc',
          blue: '#e0f2fe',
          navy: '#0f172a',
          card: '#f1f5f9',
        }
      },
      boxShadow: {
        card: '0 10px 30px -12px rgba(15,23,42,.18)',
        glow: '0 0 0 1px rgba(59,130,246,.15), 0 12px 30px -12px rgba(37,99,235,.35)',
        neo: '14px 14px 28px #cbd5e1, -14px -14px 28px #ffffff',
        neoDark: '14px 14px 28px #0a0c11, -14px -14px 28px #161c25',
        neoInner: 'inset 4px 4px 8px #cbd5e1, inset -4px -4px 8px #ffffff',
        neoInnerDark: 'inset 4px 4px 8px #0a0c11, inset -4px -4px 8px #161c25',
      },
      backgroundImage: {
        'hero-mesh': 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(59,130,246,.35), transparent), radial-gradient(ellipse 60% 40% at 90% 10%, rgba(245,158,11,.12), transparent)',
        'soft-blue': 'linear-gradient(135deg, #f8fafc 0%, #e0f2fe 40%, #dbeafe 70%, #f8fafc 100%)',
      },
      borderRadius: {
        'xl-premium': '28px',
        'lg-premium': '20px',
        'md-premium': '16px',
      }
    }
  },
  plugins: [],
}
