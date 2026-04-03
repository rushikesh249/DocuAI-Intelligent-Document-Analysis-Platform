/** @type {import('tailwindcss').Config} */
export default {
    content: [
      "./index.html",
      "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
      extend: {
        colors: {
          brand: {
            blue: "#2563EB",
            indigo: "#4F46E5",
          },
          bg: {
            main: "#0F172A",
            card: "#1E293B",
          },
          border: "#334155",
          text: {
            primary: "#E2E8F0",
            muted: "#94A3B8",
          },
          status: {
            success: "#22C55E",
            warning: "#F59E0B",
            error: "#EF4444",
          },
        },
        fontFamily: {
          sans: ["Inter", "sans-serif"],
          mono: ["JetBrains Mono", "monospace"],
        },
        borderRadius: {
          card: "12px",
        },
      },
    },
    plugins: [],
  };
