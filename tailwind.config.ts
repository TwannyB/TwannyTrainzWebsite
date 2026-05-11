import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Brand accent color — change this hex to update the entire site's accent
      colors: {
        accent: {
          DEFAULT: "#DC2626", // red-600
          dark: "#B91C1C",    // slightly darker for hover states
        },
      },
      fontFamily: {
        // You can swap this for any Google Font later
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
