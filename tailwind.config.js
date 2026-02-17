/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "primary": "#ad2bee",
        "background-light": "#f7f6f8",
        "background-dark": "#120a16",
        "surface-dark": "#1c1122",
        "border-dark": "#2d1b36",
      },
      fontFamily: {
        "display": ["Space Grotesk", "sans-serif"]
      },
    },
  },
  plugins: [],
}
