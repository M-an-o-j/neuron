/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}", // Match JS/TS/JSX/TSX files in src
    "./public/index.html"         // If you're using an HTML file in public
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
