/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50:      '#eef4ff',
          100:     '#dce8ff',
          200:     '#b3ccff',
          300:     '#80aaff',
          400:     '#4d80ff',
          500:     '#2660f0',
          600:     '#1B4F8A',   // ← brand default
          700:     '#163d6b',
          800:     '#0f2d52',
          900:     '#091e38',
          950:     '#050f1e',
          DEFAULT: '#1B4F8A',
          dark:    '#163d6b',
          light:   '#2563eb',
        },
        // Semantic surface tokens
        background:     '#f4f7fc',
        surface:        '#ffffff',
        'surface-2':    '#f8faff',
        border:         '#e1e8f4',
        'border-light': '#f0f4fa',
        // Text scale
        'text-primary':   '#0d1b2e',
        'text-secondary': '#3d5270',
        'text-muted':     '#7a90b0',
        'text-subtle':    '#aabace',
        // Status semantic
        success:  '#059669',
        warning:  '#d97706',
        danger:   '#dc2626',
        info:     '#0ea5e9',
      },
      fontFamily: {
        sans: ['Arial', 'Helvetica', 'sans-serif'],
        mono: ['Courier New', 'Courier', 'monospace'],
      },
      fontSize: {
        '2xs': ['10px', { lineHeight: '14px' }],
      },
      spacing: {
        '4.5': '18px',
        '18':  '72px',
      },
      minHeight: {
        touch: '44px',
      },
      minWidth: {
        touch: '44px',
      },
      borderRadius: {
        '3xl': '24px',
        '4xl': '32px',
      },
      boxShadow: {
        // Layered, premium shadows
        'xs':       '0 1px 2px 0 rgba(13,27,46,0.04)',
        'sm':       '0 1px 3px 0 rgba(13,27,46,0.06), 0 1px 2px 0 rgba(13,27,46,0.04)',
        'md':       '0 4px 12px 0 rgba(13,27,46,0.08), 0 2px 4px 0 rgba(13,27,46,0.04)',
        'lg':       '0 10px 28px 0 rgba(13,27,46,0.10), 0 4px 10px 0 rgba(13,27,46,0.06)',
        'xl':       '0 20px 48px 0 rgba(13,27,46,0.12), 0 8px 16px 0 rgba(13,27,46,0.06)',
        '2xl':      '0 32px 64px 0 rgba(13,27,46,0.16)',
        // Brand-colored glow
        'glow-xs':  '0 0 12px rgba(27,79,138,0.12)',
        'glow-sm':  '0 0 20px rgba(27,79,138,0.18)',
        'glow':     '0 0 40px rgba(27,79,138,0.22)',
        // Inner shadow for inset inputs
        'inner-sm': 'inset 0 1px 2px rgba(13,27,46,0.06)',
        'inner':    'inset 0 2px 4px rgba(13,27,46,0.08)',
        // Card shadows
        'card':     '0 1px 3px rgba(13,27,46,0.06), 0 1px 2px rgba(13,27,46,0.04)',
        'card-md':  '0 4px 16px rgba(13,27,46,0.08), 0 2px 6px rgba(13,27,46,0.04)',
        'card-lg':  '0 12px 32px rgba(13,27,46,0.10), 0 4px 12px rgba(13,27,46,0.06)',
        // Navbar
        'nav':      '0 1px 0 rgba(255,255,255,0.06), 0 4px 24px rgba(13,27,46,0.3)',
      },
      backgroundImage: {
        // Brand gradients
        'gradient-brand':     'linear-gradient(135deg, #091e38 0%, #163d6b 50%, #1B4F8A 100%)',
        'gradient-brand-h':   'linear-gradient(90deg,  #091e38 0%, #1B4F8A 100%)',
        'gradient-hero':      'linear-gradient(135deg, #050f1e 0%, #091e38 40%, #163d6b 100%)',
        // Light surface gradients
        'gradient-surface':   'linear-gradient(135deg, #f8faff 0%, #eef4ff 100%)',
        'gradient-card':      'linear-gradient(135deg, #ffffff 0%, #f8faff 100%)',
        // Status gradients
        'gradient-success':   'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
        'gradient-warning':   'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
        'gradient-danger':    'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
        'gradient-info':      'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)',
        // Mesh backgrounds
        'mesh-dark':          'radial-gradient(at 20% 30%, rgba(27,79,138,0.8) 0px, transparent 60%), radial-gradient(at 80% 70%, rgba(9,30,56,0.9) 0px, transparent 60%)',
        'mesh-light':         'radial-gradient(at 0% 50%, rgba(238,244,255,0.8) 0px, transparent 50%), radial-gradient(at 100% 0%, rgba(220,232,255,0.6) 0px, transparent 50%)',
      },
      animation: {
        'fade-in':      'fadeIn 0.2s ease-out forwards',
        'fade-up':      'fadeUp 0.3s ease-out forwards',
        'fade-down':    'fadeDown 0.3s ease-out forwards',
        'scale-in':     'scaleIn 0.2s ease-out forwards',
        'slide-right':  'slideRight 0.3s ease-out forwards',
        'shimmer':      'shimmer 1.8s ease-in-out infinite',
        'pulse-slow':   'pulse 3s ease-in-out infinite',
        'spin-slow':    'spin 3s linear infinite',
        'bounce-sm':    'bounceSm 0.4s ease-out',
        'glow-pulse':   'glowPulse 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:    { from: { opacity: '0' },                                           to: { opacity: '1' } },
        fadeUp:    { from: { opacity: '0', transform: 'translateY(12px)' },            to: { opacity: '1', transform: 'translateY(0)' } },
        fadeDown:  { from: { opacity: '0', transform: 'translateY(-8px)' },            to: { opacity: '1', transform: 'translateY(0)' } },
        scaleIn:   { from: { opacity: '0', transform: 'scale(0.95)' },                to: { opacity: '1', transform: 'scale(1)' } },
        slideRight:{ from: { opacity: '0', transform: 'translateX(-12px)' },           to: { opacity: '1', transform: 'translateX(0)' } },
        shimmer:   {
          '0%':   { backgroundPosition: '-600px 0' },
          '100%': { backgroundPosition: '600px 0' },
        },
        bounceSm:  {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-4px)' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 12px rgba(27,79,138,0.15)' },
          '50%':      { boxShadow: '0 0 28px rgba(27,79,138,0.30)' },
        },
      },
      transitionDuration: {
        '0':   '0ms',
        '150': '150ms',
        '250': '250ms',
        '350': '350ms',
        '400': '400ms',
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      backdropBlur: {
        xs: '2px',
        sm: '6px',
        DEFAULT: '12px',
        lg: '20px',
        xl: '32px',
      },
    },
  },
  plugins: [],
};