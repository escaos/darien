/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: "#0b132b",
        surfaceSoft: "#0f1a3d",
        card: "#111a3f",
        border: "#1f2a52",
        text: "#e5eaf5",
        muted: "#9fb3c8",
        accent: "#5cf4ff",
        accentStrong: "#49b6ff",
        success: "#3adb8a",
        warning: "#f8c15c",
        danger: "#ff7b7b",
      },
      boxShadow: {
        card: "0 10px 40px rgba(0, 0, 0, 0.35)",
        btn: "0 8px 20px rgba(73, 182, 255, 0.35)",
        btnHover: "0 10px 24px rgba(73, 182, 255, 0.4)",
      },
      borderRadius: {
        card: "16px",
      },
    },
  },
  plugins: [],
};
