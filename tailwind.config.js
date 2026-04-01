/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        matrix: '#00ff41',
        dark: '#020617',
      }
    },
  },
  plugins: [],
}