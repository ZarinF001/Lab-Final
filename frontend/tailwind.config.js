/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1c1915",
        paper: "#f4efe4",
        pine: "#1d4336",
        moss: "#e7f0ea",
        brass: "#9a6230",
        line: "#e2d8c8"
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        sans: ["Outfit", "Segoe UI", "sans-serif"]
      },
      boxShadow: {
        card: "0 18px 50px rgba(28, 25, 21, 0.08)"
      }
    }
  },
  plugins: []
};
