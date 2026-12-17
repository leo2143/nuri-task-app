/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          light: "#3BB6A2",
          DEFAULT: "#2F9685",
          dark: "#257D6F",
        },
        neutral: {
          DEFAULT: "#F7F6F2",
          dark: "#E3E2DD",
        },
        secondary: {
          light: "#003844",
          DEFAULT: "#003844",
          dark: "#002F39",
        },
        tertiary: {
          light: "#624033",
          DEFAULT: "#3A251D",
          dark: "#311F18",
        },
        brand: "#75BDC9",
        gray: {
          100: "#F1F3F2", // Paneles y Tarjetas sutiles
          300: "#D9E0DE", // Bordes y Dividers
          500: "#9AA4A2", // Iconos inactivos / placeholders
          700: "#5B6462", // Texto secundario / Labels
          900: "#2E3432", // Títulos / Headers / Texto principal
        },
        greenCheap: {
          light: "#BEE6DB",
          dark: "#1D5E52",
        },
        yellowCheap: "#F2C879",
        streak: {
          light: "#F4A06B",
          DEFAULT: "#D0411F",
        },
        blueCheap: {
          light: "#DBEAFE",
          dark: "#1e40af",
        },
      },
      boxShadow: {
        "brand-glow": "0 0 5px 0 #75BDC9",
        "brand-glow-lift": "0 10px 15px -3px #311F1840, 0 0 5px 0 #75BDC9",
        "brand-achievement": "0 4px 15px 0 #75BDC9",
        "toast-achievement": "0 0 8px #F2C8798C, 0 8px 20px rgba(58, 37, 29, 0.12)",
        "toast-goal": "0 0 8px #75BDC98C, 0 8px 20px rgba(58, 37, 29, 0.12)",
        "toast-streak": "0 0 8px #F4A06B8C, 0 8px 20px rgba(58, 37, 29, 0.12)",
        "toast-task": "0 0 8px #2F96858C, 0 8px 20px rgba(58, 37, 29, 0.12)",
      },
      fontFamily: {
        // títulos
        heading: ['"Montserrat Alternates"', "sans-serif"],
        //  texto general
        body: ['"Nunito Sans"', "sans-serif"],
      },
      padding: {
        "safe-top": "env(safe-area-inset-top)",
        "safe-bottom": "env(safe-area-inset-bottom)",
        "safe-left": "env(safe-area-inset-left)",
        "safe-right": "env(safe-area-inset-right)",
      },
      margin: {
        "safe-top": "env(safe-area-inset-top)",
        "safe-bottom": "env(safe-area-inset-bottom)",
        "safe-left": "env(safe-area-inset-left)",
        "safe-right": "env(safe-area-inset-right)",
      },
      animation: {
        "spin-slow": "spin 8s linear infinite",
      },
    },
  },
  plugins: [],
};
