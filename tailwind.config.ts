import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";

export default {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        // Logo and hero headline only. Body text keeps the default sans.
        display: ["Coiny", ...defaultTheme.fontFamily.sans],
      },
      colors: {
        // Ice cream inspired colors with orange theme
        cream: "#FFF5E6",
        orange: {
          50: "#FFF7ED",
          100: "#FFEDD5",
          200: "#FED7AA",
          300: "#FDBA74",
          400: "#FB923C",
          500: "#F97316", // Primary orange
          600: "#EA580C",
          700: "#C2410C",
          800: "#9A3412",
          900: "#7C2D12",
        },
        strawberry: "#FFB6C1",
        mint: "#98FF98",
        chocolate: "#7B3F00",
        vanilla: "#F3E5AB",
        // The logo colours: orange sauce, and the darker browns under it.
        sauce: { DEFAULT: "#D64309", dark: "#8F2A05" },
        cocoa: "#6B2A12",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      backgroundImage: {
        // Lines of a waffle. Lay them over the biscuit colour #FBDDB0.
        waffle: "repeating-linear-gradient(58deg, #F7D198 0 3px, transparent 3px 46px), repeating-linear-gradient(-58deg, #F7D198 0 3px, transparent 3px 46px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        /* Pressed onto the paper once. */
        stamp: {
          from: { opacity: "0", scale: "1.7" },
          to: { opacity: "1", scale: "1" },
        },
        pour: {
          from: { transform: "translateY(-190px)" },
          "80%": { transform: "translateY(5px)" },
          to: { transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        stamp: "stamp 0.35s cubic-bezier(0.5, 0, 0.8, 0.4) 0.25s both",
        pour: "pour 1.4s cubic-bezier(0.3, 0.1, 0.2, 1) both",
        float: "float 3s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

