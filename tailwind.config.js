/** Rebuild: npx tailwindcss@3 -c tailwind.config.js -o assets/css/tailwind.css --minify */
module.exports = {
  content: ["./index.html", "./home.js", "./pages/** Rebuild: npx tailwindcss@3 -c tailwind.config.js -o assets/css/tailwind.css --minify */*.html", "./assets/js/**/*.js"],
  theme: {
    extend: {
      colors: {
        brand: { 50: "#fff7ed", 100: "#ffedd5", 200: "#fed7aa", 300: "#fdba74", 400: "#fb923c", 500: "#f97316", 600: "#ea580c", 700: "#c2410c" },
        charcoal: { 700: "#2b303b", 800: "#1f2430", 900: "#151821" }
      },
      fontFamily: { sans: ["Plus Jakarta Sans", "system-ui", "sans-serif"], display: ["Bricolage Grotesque", "Plus Jakarta Sans", "system-ui", "sans-serif"] }
    }
  },
  plugins: []
};
