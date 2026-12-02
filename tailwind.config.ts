import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          DEFAULT: '#F7F1E8',
          deep: '#EFE6D8',
        },
        background: '#F7F1E8',
        surface: '#FFFDF8',
        parchment: '#F8F1E3',
        text: {
          DEFAULT: '#3F3A45',
          muted: '#6E6774',
        },
        rose: {
          DEFAULT: '#C97B84',
          soft: '#F6E4E6',
        },
        primary: '#C97B84',
        marian: {
          DEFAULT: '#6B8CAE',
          soft: '#E4EEF6',
        },
        gold: {
          DEFAULT: '#C4A574',
          soft: '#F4EBD9',
        },
        sage: {
          DEFAULT: '#7BA39A',
          soft: '#E4F0ED',
        },
        secondary: '#7BA39A',
        lilac: {
          DEFAULT: '#8B7CB3',
          soft: '#EDE7F6',
        },
        accent: '#8B7CB3',
        border: '#E6DDD4',
        block1: '#F3E6D8',
        block2: '#E4EEF6',
        block3: '#F4EBD9',
      },
      fontFamily: {
        sans: ['"Source Sans 3"', 'ui-sans-serif', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'ui-serif', 'serif'],
      },
    },
  },
} satisfies Config
