/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    screens: { sm: "640px", lg: "1024px", xl: "1280px" },
    extend: {
      colors: {
        background: "#080809",
        surface: "#18181A",
        "surface-elevated": "#202124",
        primary: "#A2ABB8",
        "primary-hover": "#B7C1D0",
        border: "#303034",
        text: "#F3F3F4",
        "text-secondary": "#A1A1A7",
        success: "#42C99A",
        warning: "#E5A83B",
        danger: "#E16D75",
        "brand-gold": "#D6A52A",
      },
    },
  },
  plugins: [],
};
