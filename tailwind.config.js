/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Cormorant Garamond"', "Georgia", "serif"],
        sans: ['"Source Sans 3"', "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        arabic: ['"Amiri"', '"IBM Plex Sans Arabic"', "serif"],
        kufi: ['"Reem Kufi"', '"IBM Plex Sans Arabic"', "sans-serif"],
        urdu: ['"Noto Nastaliq Urdu"', '"Amiri"', "serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
