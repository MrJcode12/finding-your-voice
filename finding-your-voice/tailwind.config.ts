import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";

const config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    fontFamily: {
      sans: ["var(--fyv-font-sans)", ...defaultTheme.fontFamily.sans],
      serif: ["var(--fyv-font-serif)", ...defaultTheme.fontFamily.serif],
    },
  },
  plugins: [],
} satisfies Config;

export default config;
